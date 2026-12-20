'use strict';

const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const exifr = require('exifr');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const { Store } = require('./lib/store');
const { parseSdMetadata, promptSimilarity } = require('./lib/sdmeta');
const { Auth, parseCookies, COOKIE_NAME, SESSION_TTL_MS } = require('./lib/auth');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const ITEMS_DIR = path.join(MEDIA_DIR, 'items');
const THUMBS_DIR = path.join(MEDIA_DIR, 'thumbs');
const EXTRAS_DIR = path.join(MEDIA_DIR, 'extras');
const EXTRA_THUMBS_DIR = path.join(MEDIA_DIR, 'extra-thumbs');
const TMP_DIR = path.join(DATA_DIR, 'tmp');

const THUMB_MAX_EDGE = 512;      // gallery card thumbnails
const EXTRA_THUMB_EDGE = 320;    // extra-image thumbnails
const GENERATED_MATCH_THRESHOLD = 0.9; // "Upload Generated": minimum prompt similarity to file a child
const JPEG_QUALITY = 82;
const THUMB_JPEG_QUALITY = 80;

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.tif', '.tiff']);
// Formats <img> displays natively. Anything else (e.g. TIFF) is transcoded
// at full resolution on upload so the gallery can still render it.
const VIEWABLE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif']);
const MIME_EXTS = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
  'image/avif': '.avif',
  'image/tiff': '.tiff',
};

for (const dir of [DATA_DIR, MEDIA_DIR, ITEMS_DIR, THUMBS_DIR, EXTRAS_DIR, EXTRA_THUMBS_DIR, TMP_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// Two independent libraries: Caption (bare /api/... routes) and CivAI
// (/api/civiai/... routes). Media files are shared (item ids are UUIDs).
const store = new Store(path.join(DATA_DIR, 'library.json'));
const civiaiStore = new Store(path.join(DATA_DIR, 'civiai-library.json'));
const auth = new Auth(path.join(DATA_DIR, 'auth.json'));

const dirUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, TMP_DIR),
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(safeName(file.originalname) || '')),
  }),
  limits: { fileSize: 64 * 1024 * 1024, files: 5000 },
  // Keep the browser-sent relative path (webkitdirectory) so we can pair
  // image + .txt within the same subdirectory.
  preservePath: true,
}).any();

const extraUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 64 * 1024 * 1024, files: 100 },
}).any();

/** Browsers send UTF-8 filenames; busboy decodes them as latin1 by default. */
function safeName(name) {
  if (!name) return '';
  let out = String(name).replace(/\\/g, '/');
  if (/[\u0080-\u00ff]/.test(out)) {
    const round = Buffer.from(out, 'latin1').toString('utf8');
    if (!round.includes('\uFFFD')) out = round;
  }
  return path.posix.normalize(out).replace(/^(?:\.\.\/)+/, '');
}

function stemOf(base) {
  return base.replace(/\.[^.]+$/, '');
}

function extOf(name) {
  return path.posix.extname(String(name || '')).toLowerCase();
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Creation date embedded in the image itself (EXIF DateTimeOriginal & co.).
 * Returns an ISO string, or null when the file carries no usable date.
 */
async function readImageCreatedAt(buf) {
  try {
    const exif = await exifr.parse(buf, { reviveValues: true });
    if (!exif || typeof exif !== 'object') return null;
    for (const key of ['DateTimeOriginal', 'CreateDate', 'ModifyDate', 'DateTime']) {
      const v = exif[key];
      const t = v instanceof Date ? v.getTime() : Date.parse(v);
      if (Number.isFinite(t)) return new Date(t).toISOString();
    }
  } catch (_) { /* no readable EXIF block */ }
  return null;
}

/** Remove every file an item owns: primary image, thumb, extras, extra thumbs. */
async function removeItemFiles(item) {
  const targets = [
    path.join(ITEMS_DIR, item.id + (item.ext || '')),
    path.join(THUMBS_DIR, item.id + (item.thumbExt || item.ext || '')),
  ];
  for (const x of item.extras || []) {
    targets.push(path.join(EXTRAS_DIR, x.id + (x.ext || '')));
    if (x.thumbUrl) targets.push(path.join(EXTRA_THUMBS_DIR, path.posix.basename(x.thumbUrl)));
  }
  for (const t of targets) await fsp.unlink(t).catch(() => {});
}

/**
 * Re-encode an image, optionally resized — `maxEdge` 0 keeps the full
 * resolution. Alpha images become PNG, everything else JPEG.
 */
async function writeResized(buf, outPath, maxEdge, quality) {
  let pipeline = sharp(buf).rotate();
  if (maxEdge > 0) {
    pipeline = pipeline.resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true });
  }
  const resized = await pipeline.toBuffer({ resolveWithObject: true });
  const meta = await sharp(resized.data).metadata();
  const hasAlpha = meta.hasAlpha !== undefined ? meta.hasAlpha : meta.channels >= 4;
  const out = hasAlpha ? outPath.replace(/\.[^.]+$/, '') + '.png' : outPath.replace(/\.[^.]+$/, '') + '.jpg';
  if (hasAlpha) {
    await sharp(resized.data).png({ compressionLevel: 9 }).toFile(out);
  } else {
    await sharp(resized.data).jpeg({ quality }).toFile(out);
  }
  return {
    file: out,
    ext: path.extname(out),
    width: resized.info.width,
    height: resized.info.height,
    bytes: (await fsp.stat(out)).size,
  };
}

/**
 * Store a primary image at full resolution. Browser-viewable formats keep
 * their original bytes untouched (no resize, no re-encode — animated GIFs
 * and embedded metadata survive); anything else is transcoded without
 * resizing so the gallery can still display it.
 */
async function writePrimary(buf, outBase, ext) {
  if (VIEWABLE_EXTS.has(ext)) {
    const out = outBase + ext;
    await fsp.writeFile(out, buf);
    const meta = await sharp(buf).metadata();
    return { ext, width: meta.width || 0, height: meta.height || 0, bytes: buf.length };
  }
  return writeResized(buf, outBase, 0, JPEG_QUALITY);
}

function publicExtra(extra) {
  return {
    id: extra.id,
    name: extra.name,
    bytes: extra.bytes,
    thumbUrl: extra.thumbUrl,
    imageUrl: extra.imageUrl,
    sdFormat: extra.sdMeta ? extra.sdMeta.format : 'No embedded metadata',
    hasMeta: !!(extra.sdMeta && (extra.sdMeta.positive || extra.sdMeta.negative || extra.sdMeta.sampler)),
  };
}

function publicItem(item, { withSdMeta = false } = {}) {
  const extras = item.extras || [];
  const out = {
    id: item.id,
    imageName: item.imageName,
    sourcePath: item.sourcePath,
    txtName: item.txtName,
    prompt: item.prompt,
    width: item.width,
    height: item.height,
    bytes: item.bytes,
    bytesLabel: formatBytes(item.bytes),
    createdAt: item.createdAt,
    fileCreatedAt: item.fileCreatedAt || null,
    galleryId: item.galleryId || null,
    favorite: !!item.favorite,
    rating: item.rating || 0,
    imageCount: 1 + extras.length,
    deletedAt: item.deletedAt || null,
    thumbUrl: '/media/thumbs/' + item.id + (item.thumbExt || item.ext),
    imageUrl: '/media/items/' + item.id + item.ext,
    extras: extras.map((x) => {
      const pub = publicExtra(x);
      if (withSdMeta) pub.sdMeta = x.sdMeta;
      return pub;
    }),
  };
  if (withSdMeta && item.sdMeta) out.sdMeta = item.sdMeta;
  return out;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json());

// The static shell (login/setup page + assets) stays public; everything
// under /api and /media requires a session cookie.
// The shell itself must never be served from a stale cache, or UI fixes
// silently fail to appear after a deploy.
app.use((req, res, next) => {
  const p = req.path;
  if (p === '/' || p === '/index.html' || p === '/app.js' || p === '/app.css') {
    res.set('Cache-Control', 'no-cache');
  }
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

const PUBLIC_API = new Set([
  '/api/health',
  '/api/auth/status',
  '/api/auth/setup',
  '/api/auth/login',
  '/api/auth/logout',
]);

app.use((req, res, next) => {
  const isProtected = req.path.startsWith('/api') || req.path.startsWith('/media');
  if (!isProtected || PUBLIC_API.has(req.path)) return next();
  const cookies = parseCookies(req.headers.cookie);
  const session = auth.getSession(cookies[COOKIE_NAME]);
  if (!session) return res.status(401).json({ error: 'Authentication required' });
  req.session = session;
  next();
});

// mime 1.6 (under send) does not know AVIF, and primaries are now stored in
// their original format — set the type explicitly so browsers render .avif
// instead of downloading it. send skips its own lookup when Content-Type is
// already set.
const MEDIA_MIME_OVERRIDES = { '.avif': 'image/avif' };
app.use('/media', (req, res, next) => {
  const type = MEDIA_MIME_OVERRIDES[path.posix.extname(req.path).toLowerCase()];
  if (type) res.setHeader('Content-Type', type);
  next();
});
app.use('/media', express.static(MEDIA_DIR, { maxAge: '1h', index: false, fallthrough: false }));

app.get('/api/health', (req, res) => res.json({ ok: true, items: store.data.items.filter((i) => !i.deletedAt).length }));

// ---- Auth ----

const loginAttempts = new Map(); // ip -> { count, resetAt }
const MAX_LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;

/** Small in-memory brute-force limiter for the credential endpoints. */
function rateLimitAuth(req, res, next) {
  const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
  const now = Date.now();
  let rec = loginAttempts.get(ip);
  if (!rec || rec.resetAt < now) {
    rec = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(ip, rec);
  }
  if (rec.count >= MAX_LOGIN_ATTEMPTS) {
    return res.status(429).json({ error: 'Too many attempts — try again in a few minutes' });
  }
  rec.count += 1;
  next();
}

function setSessionCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    COOKIE_NAME + '=' + token + '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + Math.floor(SESSION_TTL_MS / 1000)
  );
}

app.get('/api/auth/status', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const session = auth.getSession(cookies[COOKIE_NAME]);
  res.json({
    hasUsers: auth.hasUsers,
    authenticated: !!session,
    username: session ? session.username : null,
  });
});

/** First-run account creation; requires the one-time setup token from the logs. */
app.post('/api/auth/setup', rateLimitAuth, async (req, res) => {
  if (auth.hasUsers) return res.status(409).json({ error: 'An account already exists — sign in instead' });
  const body = req.body || {};
  if (!auth.checkSetupToken(String(body.token || ''))) {
    return res.status(403).json({ error: 'Invalid setup token' });
  }
  let username;
  try {
    username = await auth.createUser(body.username, body.password);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Setup failed' });
  }
  setSessionCookie(res, auth.createSession(username));
  res.json({ ok: true, username });
});

app.post('/api/auth/login', rateLimitAuth, (req, res) => {
  const body = req.body || {};
  const user = auth.verifyUser(body.username, body.password);
  if (!user) return res.status(401).json({ error: 'Invalid username or password' });
  setSessionCookie(res, auth.createSession(user.username));
  res.json({ ok: true, username: user.username });
});

app.post('/api/auth/logout', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[COOKIE_NAME]) auth.destroySession(cookies[COOKIE_NAME]);
  res.setHeader('Set-Cookie', COOKIE_NAME + '=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ ok: true });
});

/**
 * Start the ndjson progress stream for a directory upload. The response is
 * one JSON object per line: a `start` event, a `progress` event per processed
 * file, and a final `result` event carrying the route's usual JSON payload.
 * Errors raised before streaming begins (auth, unknown gallery, multer
 * limits) still return their normal single-JSON responses.
 */
function startUploadStream(res, total) {
  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  const send = (obj) => {
    if (res.writableEnded) return;
    try { res.write(JSON.stringify(obj) + '\n'); } catch (_) { /* client disconnected */ }
  };
  send({ type: 'start', total });
  return send;
}

/** Every library store (Caption and CivAI). "Upload Generated" matches an
 *  image's embedded prompt against every section, not just the one the
 *  route happens to be mounted under. Populated where the stores are wired. */
const libraryStores = [];

/**
 * Register the library routes for one section. `base` is the path prefix
 * ('/api' for Caption, '/api/civiai' for CivAI), `st` is the section's
 * store, and `mode` selects the directory-upload rules:
 *   caption — an image is imported only with a readable .txt next to it;
 *   civiai  — an image is imported only with an embedded SD prompt (a .txt,
 *             when present, overrides the embedded prompt).
 */
function registerLibraryUploadRoutes(base, st, mode) {
  /** Active (non-trashed) items; trashed ones live under <base>/trash. */
  app.get(base + '/items', (req, res) => {
    res.json(st.data.items.filter((i) => !i.deletedAt).map((item) => publicItem(item)));
  });

  app.get(base + '/items/:id', (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(publicItem(item, { withSdMeta: true }));
  });

  /**
   * Directory upload: pairs every image with a same-stem .txt from the same
   * directory and stores the image in the library at full resolution.
   *
   * Section rules: Caption imports only images that have a readable .txt
   * description; CivAI imports only images with an embedded SD prompt (a .txt,
   * when present, overrides the embedded prompt).
   *
   * Dedupe: an image whose bytes AND prompt text both match an existing
   * active item is skipped; the same image with a different description is
   * imported. Optional multipart fields `galleryId` / `galleryName` pick the
   * destination.
   */
  app.post(base + '/upload', dirUpload, async (req, res) => {
    const files = req.files || [];
    const result = { imported: 0, withDescription: 0, importedFiles: [], duplicates: [], skipped: [], errors: [] };

    // ---- Destination gallery ----
    let targetGalleryId = null;
    let targetGalleryName = null;
    const bodyGalleryId = String((req.body && req.body.galleryId) || '').trim();
    const bodyGalleryName = String((req.body && req.body.galleryName) || '').trim();
    if (bodyGalleryName) {
      const gallery = { id: crypto.randomUUID(), name: bodyGalleryName.slice(0, 80), createdAt: new Date().toISOString() };
      st.data.galleries.push(gallery);
      targetGalleryId = gallery.id;
      targetGalleryName = gallery.name;
    } else if (bodyGalleryId) {
      const gallery = st.data.galleries.find((g) => g.id === bodyGalleryId);
      if (!gallery) {
        for (const f of files) await fsp.unlink(f.path).catch(() => {});
        return res.status(400).json({ error: 'Unknown gallery' });
      }
      targetGalleryId = gallery.id;
      targetGalleryName = gallery.name;
    }

    const entries = files.map((f) => {
      const name = safeName(f.originalname) || f.filename;
      const entryBase = path.posix.basename(name);
      const dir = path.posix.dirname(name);
      const ext = extOf(entryBase);
      return {
        tmpPath: f.path,
        name,
        base: entryBase,
        ext,
        stem: stemOf(entryBase).toLowerCase(),
        dir: (dir === '.' ? '' : dir).toLowerCase(),
        isTxt: ext === '.txt',
        isImage: IMAGE_EXTS.has(ext),
      };
    });

    const txtByKey = new Map();
    for (const e of entries) {
      if (e.isTxt) txtByKey.set(e.dir + '/' + e.stem, e);
    }

    // Dedupe keys of every active item: image bytes + prompt text.
    // Legacy items without imageHash can never match.
    const dupKeys = new Set();
    for (const item of st.data.items) {
      if (!item.deletedAt && item.imageHash) {
        const desc = mode === 'civiai' ? (item.prompt || '') : (item.txtName ? item.prompt : '');
        dupKeys.add(item.imageHash + '|' + desc);
      }
    }

    // Stream per-file progress while the (slow) parse/thumbnail loop runs.
    const totalImages = entries.filter((e) => e.isImage).length;
    const sendProgress = startUploadStream(res, totalImages);
    let processed = 0;
    const emit = (file, status) => sendProgress({ type: 'progress', done: ++processed, total: totalImages, file, status });

    for (const e of entries) {
      if (!e.isImage) continue; // .txt and unknown files are consumed below
      try {
        const buf = await fsp.readFile(e.tmpPath);

        // ---- Pair the .txt, apply the section rule, dedupe — before resizing ----
        const txt = txtByKey.get(e.dir + '/' + e.stem);
        let prompt = '';
        let txtName = null;
        let txtError = false;
        if (txt) {
          try {
            prompt = (await fsp.readFile(txt.tmpPath, 'utf8')).trim();
            txtName = txt.base;
          } catch (_) { txtError = true; }
        }
        const sdMeta = await parseSdMetadata(buf, e.base);
        if (mode === 'caption') {
          // Caption imports require a readable .txt description next to the image.
          if (!txtName) {
            result.skipped.push({ file: e.name, reason: txtError ? 'Could not read the .txt description' : 'No matching .txt description' });
            emit(e.base, 'skipped');
            continue;
          }
        } else if (!sdMeta || !(sdMeta.positive || '').trim()) {
          // CivAI imports require an embedded SD prompt.
          result.skipped.push({ file: e.name, reason: 'No embedded SD prompt' });
          emit(e.base, 'skipped');
          continue;
        } else if (!txtName) {
          prompt = sdMeta.positive || '';
        }
        const imageHash = crypto.createHash('sha256').update(buf).digest('hex');
        const dupKey = imageHash + '|' + prompt;
        if (dupKeys.has(dupKey)) {
          result.duplicates.push({
            file: e.name,
            reason: txtName ? 'Duplicate image and description' : 'Duplicate image',
          });
          emit(e.base, 'duplicate');
          continue;
        }
        dupKeys.add(dupKey);

        const id = crypto.randomUUID();
        const primary = await writePrimary(buf, path.join(ITEMS_DIR, id), e.ext);
        const thumb = await writeResized(buf, path.join(THUMBS_DIR, id), THUMB_MAX_EDGE, THUMB_JPEG_QUALITY);

        st.data.items.unshift({
          id,
          imageName: e.base,
          sourcePath: e.name,
          txtName,
          prompt,
          imageHash,
          sdMeta: sdMeta && (sdMeta.positive || sdMeta.negative || sdMeta.sampler) ? sdMeta : null,
          ext: primary.ext,
          thumbExt: thumb.ext,
          width: primary.width,
          height: primary.height,
          bytes: primary.bytes,
          createdAt: new Date().toISOString(),
          fileCreatedAt: await readImageCreatedAt(buf),
          galleryId: targetGalleryId,
          favorite: false,
          rating: 0,
          deletedAt: null,
          extras: [],
        });
        result.imported++;
        result.importedFiles.push({
          file: e.base,
          id,
          thumbUrl: '/media/thumbs/' + id + thumb.ext,
          dimensions: primary.width + ' \u00d7 ' + primary.height,
          bytesLabel: formatBytes(primary.bytes),
        });
        if (mode === 'civiai' ? txtName : prompt) result.withDescription++;
        emit(e.base, 'imported');
      } catch (err) {
        result.errors.push({ file: e.name, error: err.message || String(err) });
        emit(e.base, 'error');
      } finally {
        await fsp.unlink(e.tmpPath).catch(() => {});
      }
    }

    for (const e of entries) {
      if (!e.isImage) {
        // .txt files are description candidates; anything else is noise.
        if (!e.isTxt) result.skipped.push({ file: e.name, reason: 'Not an image or .txt description' });
        await fsp.unlink(e.tmpPath).catch(() => {});
      }
    }

    await st.save();
    sendProgress({ type: 'result', ...result, galleryId: targetGalleryId, galleryName: targetGalleryName });
    res.end();
  });

  /**
   * "Upload Generated": bulk-upload generated variant images. Each image's
   * embedded SD prompt is compared (character-trigram Dice similarity) with
   * the prompt text of every active item across ALL library sections
   * (Caption and CivAI); a score of at least
   * GENERATED_MATCH_THRESHOLD files the image as a child (extra) of the
   * best-matching item. Images without an embedded SD prompt are ignored,
   * and so are images that match nothing — this route never creates items.
   */
  app.post(base + '/upload-generated', dirUpload, async (req, res) => {
    const files = req.files || [];
    const result = { filed: [], ignored: [], unmatched: [], skipped: [], errors: [] };

    // Match against every library section (Caption AND CivAI). Newest first
    // so equal scores deterministically prefer the newest item.
    const candidates = libraryStores
      .flatMap((libStore) => libStore.data.items)
      .filter((i) => !i.deletedAt && (i.prompt || '').trim())
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    // Stream per-file progress while the (slow) parse + similarity-match loop runs.
    const sendProgress = startUploadStream(res, files.length);
    let processed = 0;
    const emit = (file, status) => sendProgress({ type: 'progress', done: ++processed, total: files.length, file, status });

    for (const f of files) {
      const name = safeName(f.originalname) || f.filename;
      const entryBase = path.posix.basename(name);
      const ext = extOf(entryBase);
      try {
        if (!IMAGE_EXTS.has(ext)) {
          result.skipped.push({ file: name, reason: 'Not an image' });
          emit(name, 'skipped');
          continue;
        }
        const buf = await fsp.readFile(f.path);
        const sdMeta = await parseSdMetadata(buf, entryBase);
        const prompt = sdMeta && (sdMeta.positive || '').trim();
        if (!prompt) {
          result.ignored.push({ file: name, reason: 'No embedded SD prompt' });
          emit(name, 'ignored');
          continue;
        }
        let best = null;
        let bestScore = 0;
        for (const item of candidates) {
          const score = promptSimilarity(prompt, item.prompt);
          if (score > bestScore) {
            bestScore = score;
            best = item;
          }
        }
        if (!best || bestScore < GENERATED_MATCH_THRESHOLD) {
          result.unmatched.push({ file: name, best: Number(bestScore.toFixed(2)) });
          emit(name, 'unmatched');
          continue;
        }
        // Don't attach a duplicate: skip when the parent already has this
        // exact image (identical bytes) among its extras.
        const uploadHash = crypto.createHash('sha256').update(buf).digest('hex');
        let alreadyAttached = false;
        for (const ex of best.extras || []) {
          if (ex.bytes !== buf.length) continue;
          try {
            const existing = await fsp.readFile(path.join(EXTRAS_DIR, ex.id + (ex.ext || '')));
            if (crypto.createHash('sha256').update(existing).digest('hex') === uploadHash) { alreadyAttached = true; break; }
          } catch (_) { /* unreadable extra — treat as not a duplicate */ }
        }
        if (alreadyAttached) {
          result.skipped.push({ file: name, reason: 'Already attached to ' + best.imageName });
          emit(name, 'skipped');
          continue;
        }
        const extra = await saveExtraToItem(best, buf, entryBase, { ext: ext || '.img', sdMeta });
        result.filed.push({ file: name, parent: best.imageName, similarity: Number(bestScore.toFixed(3)), thumbUrl: extra.thumbUrl || null });
        emit(name, 'filed');
      } catch (err) {
        result.errors.push({ file: name, error: err.message || String(err) });
        emit(name, 'error');
      } finally {
        await fsp.unlink(f.path).catch(() => {});
      }
    }

    // Extras may have been filed to items in either section; persist both.
    await Promise.all(libraryStores.map((libStore) => libStore.save()));
    sendProgress({ type: 'result', ...result });
    res.end();
  });
}

/**
 * Store one extra image on an item: original bytes untouched (resizing
 * would strip the PNG/EXIF chunks sdpromptreader parses), a 320px
 * thumbnail, and parsed SD metadata. `opts.ext` overrides the extension
 * (e.g. from a multipart mimetype); `opts.sdMeta` supplies already-parsed
 * metadata to avoid a second parse.
 */
async function saveExtraToItem(item, buf, name, opts = {}) {
  const id = crypto.randomUUID();
  const ext = opts.ext || '.img';

  const origPath = path.join(EXTRAS_DIR, id + ext);
  await fsp.writeFile(origPath, buf);

  let thumbUrl = null;
  try {
    const thumb = await sharp(buf)
      .rotate()
      .resize({ width: EXTRA_THUMB_EDGE, height: EXTRA_THUMB_EDGE, fit: 'inside', withoutEnlargement: true })
      .toBuffer({ resolveWithObject: true });
    const tExt = thumb.info.format === 'png' ? '.png' : '.jpg';
    const tPath = path.join(EXTRA_THUMBS_DIR, id + tExt);
    if (tExt === '.png') await sharp(thumb.data).png({ compressionLevel: 9 }).toFile(tPath);
    else await sharp(thumb.data).jpeg({ quality: THUMB_JPEG_QUALITY }).toFile(tPath);
    thumbUrl = '/media/extra-thumbs/' + id + tExt;
  } catch (_) { /* thumbnail is optional */ }

  const sdMeta = opts.sdMeta !== undefined ? opts.sdMeta : await parseSdMetadata(buf, name);
  const extra = {
    id,
    name: path.posix.basename(name),
    ext,
    bytes: buf.length,
    thumbUrl,
    imageUrl: '/media/extras/' + id + ext,
    sdMeta,
    createdAt: new Date().toISOString(),
  };
  item.extras.unshift(extra);
  return extra;
}

/**
 * Register the remaining library routes (extras, galleries, item CRUD and
 * trash) for one section. Same `base`/`st` contract as the upload routes.
 */
function registerLibraryCrudRoutes(base, st) {
  /** Remove a single extra image (original + thumbnail) from an item. */
  app.delete(base + '/items/:id/extras/:extraId', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    const idx = (item.extras || []).findIndex((x) => x.id === req.params.extraId);
    if (idx === -1) return res.status(404).json({ error: 'Extra image not found' });
    const [extra] = item.extras.splice(idx, 1);
    await fsp.unlink(path.join(EXTRAS_DIR, extra.id + (extra.ext || ''))).catch(() => {});
    if (extra.thumbUrl) {
      await fsp.unlink(path.join(EXTRA_THUMBS_DIR, path.posix.basename(extra.thumbUrl))).catch(() => {});
    }
    await st.save();
    res.json({ ok: true });
  });

  /** Attach extra images (kept original so SD metadata survives) to an item. */
  app.post(base + '/items/:id/extras', extraUpload, async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    const created = [];
    const errors = [];

    for (const f of req.files || []) {
      const name = safeName(f.originalname) || 'extra';
      try {
        if (!f.mimetype || !f.mimetype.startsWith('image/')) {
          errors.push({ file: name, error: 'Not an image file' });
          continue;
        }
        const buf = f.buffer;
        const extra = await saveExtraToItem(item, buf, name, {
          ext: MIME_EXTS[f.mimetype] || extOf(name) || '.img',
        });
        created.push(publicExtra(extra));
      } catch (err) {
        errors.push({ file: name, error: err.message || String(err) });
      }
    }

    await st.save();
    res.json({ created, errors });
  });

  // ---- Galleries ----

  app.get(base + '/galleries', (req, res) => {
    res.json(st.data.galleries);
  });

  app.post(base + '/galleries', async (req, res) => {
    const name = String((req.body && req.body.name) || '').trim();
    if (!name) return res.status(400).json({ error: 'Gallery name is required' });
    const gallery = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
    st.data.galleries.push(gallery);
    await st.save();
    res.json(gallery);
  });

  /** Delete a gallery; its images return to the main library. */
  app.delete(base + '/galleries/:id', async (req, res) => {
    const idx = st.data.galleries.findIndex((g) => g.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Gallery not found' });
    st.data.galleries.splice(idx, 1);
    let moved = 0;
    for (const item of st.data.items) {
      if (item.galleryId === req.params.id) {
        item.galleryId = null;
        moved++;
      }
    }
    await st.save();
    res.json({ ok: true, moved });
  });

  /** Move an item into a gallery, or back to the main library with galleryId: null. */
  app.patch(base + '/items/:id', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    const body = req.body || {};
    if (!('galleryId' in body)) return res.status(400).json({ error: 'galleryId is required (null for the main library)' });
    const { galleryId } = body;
    if (galleryId !== null) {
      if (typeof galleryId !== 'string' || !st.data.galleries.some((g) => g.id === galleryId)) {
        return res.status(400).json({ error: 'Unknown gallery' });
      }
    }
    item.galleryId = galleryId;
    await st.save();
    res.json(publicItem(item));
  });

  app.post(base + '/items/:id/favorite', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.favorite = !!(req.body && req.body.favorite);
    await st.save();
    res.json(publicItem(item));
  });

  /** Set a 1–5 star rating; 0 clears the rating. */
  app.post(base + '/items/:id/rating', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    const rating = req.body && req.body.rating;
    if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 0 and 5' });
    }
    item.rating = rating;
    await st.save();
    res.json(publicItem(item));
  });

  /** Soft-delete an item (and its extras stay attached) into the trash. */
  app.delete(base + '/items/:id', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (!item.deletedAt) {
      item.deletedAt = new Date().toISOString();
      await st.save();
    }
    res.json({ ok: true });
  });

  app.post(base + '/items/:id/restore', async (req, res) => {
    const item = st.data.items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.deletedAt = null;
    await st.save();
    res.json(publicItem(item));
  });

  app.get(base + '/trash', (req, res) => {
    res.json(st.data.items.filter((i) => i.deletedAt).map((item) => publicItem(item)));
  });

  /** Permanently delete every trashed item, including its files on disk. */
  app.delete(base + '/trash', async (req, res) => {
    const doomed = st.data.items.filter((i) => i.deletedAt);
    for (const item of doomed) {
      await removeItemFiles(item);
      const idx = st.data.items.indexOf(item);
      if (idx !== -1) st.data.items.splice(idx, 1);
    }
    await st.save();
    res.json({ deleted: doomed.length });
  });
}

// Caption keeps the bare /api/... paths; CivAI lives under /api/civiai/...
libraryStores.push(store, civiaiStore);
registerLibraryUploadRoutes('/api', store, 'caption');
registerLibraryCrudRoutes('/api', store);
registerLibraryUploadRoutes('/api/civiai', civiaiStore, 'civiai');
registerLibraryCrudRoutes('/api/civiai', civiaiStore);

// ---- ComfyUI integration ----
const COMFY_DIR = path.join(DATA_DIR, 'comfyui');
fs.mkdirSync(COMFY_DIR, { recursive: true });

const COMFY_PROBE_TIMEOUT_MS = 4000;
const COMFY_PROBE_CACHE_MS = 15 * 1000;
const COMFY_POLL_INTERVAL_MS = 1500;
const COMFY_JOB_TIMEOUT_MS = 10 * 60 * 1000;
const COMFY_JOB_HISTORY_CAP = 200;

/** In-memory generation queue. Jobs stay here (terminal included) so the
 *  client can poll their outcomes by id; only the most recent CAP are kept. */
const comfyJobs = [];
let comfyProcessing = false;
let comfyProbeCache = { at: 0, url: '', ok: false, error: null, info: null };

function comfyConfig() {
  if (!store.data.comfyui) store.data.comfyui = { url: '', workflows: [], activeWorkflowId: null };
  return store.data.comfyui;
}

function comfyActiveWorkflow() {
  const cfg = comfyConfig();
  return cfg.activeWorkflowId ? (cfg.workflows.find((w) => w.id === cfg.activeWorkflowId) || null) : null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Probe a ComfyUI server. Tries /system_stats first (richer), falls back to
 *  the root URL so older builds without the endpoint still count as reachable. */
async function comfyProbe(cfg) {
  const url = String(cfg.url || '').trim().replace(/\/+$/, '');
  if (!url) return { ok: false, error: 'No ComfyUI URL set' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), COMFY_PROBE_TIMEOUT_MS);
  try {
    let res;
    try {
      res = await fetch(url + '/system_stats', { signal: ctrl.signal });
    } catch (_) {
      res = null;
    }
    if (res && res.ok) {
      let info = null;
      try { info = await res.json(); } catch (_) { /* body may not be JSON */ }
      const sys = info && info.system;
      return {
        ok: true,
        info: sys ? {
          comfyui_version: sys.comfyui_version || null,
          python_version: sys.python_version || null,
          devices: Array.isArray(sys.devices) ? sys.devices.map((d) => d.name).filter(Boolean) : [],
        } : null,
      };
    }
    // Fallback: any HTTP answer from the root means the server is up.
    const root = await fetch(url + '/', { signal: ctrl.signal, redirect: 'manual' }).catch(() => null);
    if (root && root.status < 500) return { ok: true, info: null };
    return { ok: false, error: 'HTTP ' + (root ? root.status : 'no response') };
  } catch (err) {
    if (err && err.name === 'AbortError') return { ok: false, error: 'Timed out after ' + COMFY_PROBE_TIMEOUT_MS / 1000 + 's' };
    return { ok: false, error: 'Could not reach server' };
  } finally {
    clearTimeout(timer);
  }
}

async function comfyReachability(force) {
  const cfg = comfyConfig();
  const now = Date.now();
  if (!force && comfyProbeCache.url === String(cfg.url || '').trim() && now - comfyProbeCache.at < COMFY_PROBE_CACHE_MS) {
    return comfyProbeCache;
  }
  const r = await comfyProbe(cfg);
  comfyProbeCache = { at: now, url: String(cfg.url || '').trim(), ok: r.ok, error: r.error || null, info: r.info || null };
  return comfyProbeCache;
}

/**
 * Inject the generation prompts into an API-format workflow graph.
 * Finds every sampler-ish node, follows its `positive` (and, when present,
 * `negative`) input to the CLIPTextEncode node and overwrites that node's
 * `text`. The negative prompt is only applied when it is non-empty and the
 * workflow actually references a negative input — workflows without one
 * simply ignore it.
 */
function applyComfyPrompt(workflow, promptText, negativeText) {
  const graph = JSON.parse(JSON.stringify(workflow));
  const targets = { positive: new Set(), negative: new Set() };
  for (const id of Object.keys(graph)) {
    const node = graph[id];
    if (!node || typeof node.class_type !== 'string' || !/sampler/i.test(node.class_type)) continue;
    const inputs = node.inputs || {};
    if (Array.isArray(inputs.positive) && inputs.positive[0] != null) targets.positive.add(String(inputs.positive[0]));
    if (Array.isArray(inputs.negative) && inputs.negative[0] != null) targets.negative.add(String(inputs.negative[0]));
  }
  if (!targets.positive.size) throw new Error('Workflow has no sampler node with a positive prompt input');
  let touched = 0;
  for (const id of targets.positive) {
    const node = graph[id];
    if (node && node.inputs && Object.prototype.hasOwnProperty.call(node.inputs, 'text')) {
      node.inputs.text = promptText;
      touched++;
    }
  }
  if (!touched) throw new Error('The workflow\u2019s prompt node has no "text" input');
  const negative = String(negativeText || '').trim();
  if (negative) {
    for (const id of targets.negative) {
      const node = graph[id];
      if (node && node.inputs && Object.prototype.hasOwnProperty.call(node.inputs, 'text')) {
        node.inputs.text = negative;
      }
    }
  }
  return graph;
}

/**
 * Validate the optional per-request sampler overrides ({ steps, cfg,
 * samplerName, seed }) sent with /api/comfyui/generate. Empty/missing keys
 * mean "keep the workflow's own value"; seed -1 means "randomize".
 * Returns { value } (null when nothing is set) or { error } for 400s.
 */
function parseComfyGenParams(raw) {
  if (raw == null) return { value: null };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Generation params must be an object' };
  const value = {};
  if (raw.steps != null && raw.steps !== '') {
    const n = Number(raw.steps);
    if (!Number.isInteger(n) || n < 1 || n > 200) return { error: 'Steps must be a whole number from 1 to 200' };
    value.steps = n;
  }
  if (raw.cfg != null && raw.cfg !== '') {
    const n = Number(raw.cfg);
    if (!Number.isFinite(n) || n < 0 || n > 30) return { error: 'CFG must be a number from 0 to 30' };
    value.cfg = n;
  }
  if (raw.samplerName != null && String(raw.samplerName).trim()) {
    value.samplerName = String(raw.samplerName).trim().slice(0, 80);
  }
  if (raw.seed != null && raw.seed !== '') {
    const n = Number(raw.seed);
    if (!Number.isSafeInteger(n) || n < -1) return { error: 'Seed must be a whole number of -1 or more (-1 randomizes)' };
    value.seed = n;
  }
  return { value: Object.keys(value).length ? value : null };
}

/**
 * Apply sampler overrides (steps, cfg, sampler_name, seed) to every
 * sampler-ish node that actually carries the input — nodes without a given
 * input keep the workflow's value. The seed is resolved by the caller before
 * this runs, so -1 never reaches the graph.
 */
function applyComfyParams(graph, params) {
  if (!params) return graph;
  const out = JSON.parse(JSON.stringify(graph));
  for (const id of Object.keys(out)) {
    const node = out[id];
    if (!node || typeof node.class_type !== 'string' || !/sampler/i.test(node.class_type)) continue;
    const inputs = node.inputs;
    if (!inputs || typeof inputs !== 'object') continue;
    if (params.steps != null && Object.prototype.hasOwnProperty.call(inputs, 'steps')) inputs.steps = params.steps;
    if (params.cfg != null && Object.prototype.hasOwnProperty.call(inputs, 'cfg')) inputs.cfg = params.cfg;
    if (params.samplerName != null && Object.prototype.hasOwnProperty.call(inputs, 'sampler_name')) inputs.sampler_name = params.samplerName;
    if (params.seed != null && Object.prototype.hasOwnProperty.call(inputs, 'seed')) inputs.seed = params.seed;
  }
  return out;
}

async function fetchComfyOutputs(base, outputs) {
  const bufs = [];
  for (const nodeId of Object.keys(outputs || {})) {
    const images = (outputs[nodeId] && outputs[nodeId].images) || [];
    for (const img of images) {
      if (img.type && img.type !== 'output') continue;
      const qs = new URLSearchParams({
        filename: img.filename || '',
        subfolder: img.subfolder || '',
        type: img.type || 'output',
      });
      try {
        const res = await fetch(base + '/view?' + qs.toString());
        if (!res.ok) continue;
        bufs.push(Buffer.from(await res.arrayBuffer()));
      } catch (_) { /* skip unreadable outputs */ }
    }
  }
  return bufs;
}

async function pollComfyHistory(base, promptId) {
  const deadline = Date.now() + COMFY_JOB_TIMEOUT_MS;
  let completed = false;
  while (Date.now() < deadline) {
    await sleep(COMFY_POLL_INTERVAL_MS);
    let entry = null;
    try {
      const res = await fetch(base + '/history/' + encodeURIComponent(promptId));
      if (res.ok) entry = (await res.json())[promptId] || null;
    } catch (_) { /* transient; keep polling */ }
    if (!entry) continue;
    const st = entry.status || {};
    if (st.status_str === 'error') {
      throw new Error('ComfyUI reported an error: ' + JSON.stringify(st.status_msg || st.messages || st.status_str).slice(0, 240));
    }
    if (entry.outputs && Object.keys(entry.outputs).length) return entry.outputs;
    if (st.completed || st.status_str === 'success') { completed = true; break; }
  }
  if (completed) throw new Error('Workflow finished but returned no output images');
  throw new Error('Timed out after ' + Math.round(COMFY_JOB_TIMEOUT_MS / 60000) + ' minutes');
}

/**
 * Sampler/checkpoint/latent parameters for the SD data card of generated
 * images. ComfyUI does not embed prompts in its output PNGs, so
 * runComfyJob rebuilds the card from the job and the workflow graph that
 * was submitted. Values are strings to match parseSdMetadata's shape.
 */
function comfyWorkflowParams(graph) {
  const out = { model: '', sampler: '', steps: '', cfg: '', seed: '', size: '' };
  let unetModel = '';
  for (const id of Object.keys(graph || {})) {
    const node = graph[id];
    if (!node || typeof node.class_type !== 'string') continue;
    const inputs = node.inputs || {};
    const ct = node.class_type;
    if (/checkpointloader/i.test(ct) && inputs.ckpt_name != null && !out.model) {
      out.model = String(inputs.ckpt_name);
    }
    // Split-checkpoint graphs (UNETLoader + CLIPLoader + VAELoader) carry no
    // CheckpointLoaderSimple node; remember the UNet as a fallback model.
    if (!out.model && /unetloader/i.test(ct) && inputs.unet_name != null && !unetModel) {
      unetModel = String(inputs.unet_name);
    }
    if (/sampler/i.test(ct)) {
      if (inputs.sampler_name != null && !out.sampler) out.sampler = String(inputs.sampler_name);
      if (inputs.steps != null && !out.steps) out.steps = String(inputs.steps);
      if (inputs.cfg != null && !out.cfg) out.cfg = String(inputs.cfg);
      if (inputs.seed != null && !out.seed) out.seed = String(inputs.seed);
    }
    if (/emptylatentimage/i.test(ct) && inputs.width != null && inputs.height != null && !out.size) {
      out.size = inputs.width + 'x' + inputs.height;
    }
  }
  if (!out.model) out.model = unetModel;
  return out;
}

async function runComfyJob(job) {
  const cfg = comfyConfig();
  const wf = comfyActiveWorkflow();
  if (!wf) throw new Error('No workflow is loaded');
  let graph;
  try {
    graph = JSON.parse(await fsp.readFile(path.join(COMFY_DIR, wf.id + '.json'), 'utf8'));
  } catch (_) {
    throw new Error('Workflow file is missing or unreadable — upload it again');
  }
  const st = job.section === 'civiai' ? civiaiStore : store;
  const promptGraph = applyComfyPrompt(graph, job.prompt, job.negative || '');
  // Seed -1 becomes a fresh random int per submission, so every image in a
  // batch gets its own seed while all sampler nodes in one graph agree.
  const genParams = job.params ? { ...job.params } : null;
  if (genParams && genParams.seed === -1) genParams.seed = crypto.randomInt(0, 2 ** 32);
  const finalGraph = applyComfyParams(promptGraph, genParams);
  const base = String(cfg.url || '').trim().replace(/\/+$/, '');

  const submitRes = await fetch(base + '/prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: finalGraph, client_id: 'promptgallery-' + job.id }),
  });
  if (!submitRes.ok) {
    const body = await submitRes.json().catch(() => ({}));
    const detail = body.error ? (body.error.message || body.error) : ('HTTP ' + submitRes.status);
    throw new Error('ComfyUI rejected the prompt: ' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 240));
  }
  const submitBody = await submitRes.json().catch(() => ({}));
  if (!submitBody.prompt_id) throw new Error('ComfyUI did not return a prompt id');

  const outputs = await pollComfyHistory(base, submitBody.prompt_id);
  const bufs = await fetchComfyOutputs(base, outputs);
  if (!bufs.length) throw new Error('Workflow produced no downloadable output images');

  const item = st.data.items.find((i) => i.id === job.itemId && !i.deletedAt);
  if (!item) throw new Error('Image no longer exists');
  const stem = job.itemName.replace(/\.[^.]+$/, '') || 'generated';
  // ComfyUI does not embed the prompt in its output PNGs, so the generated
  // children's SD card is rebuilt from the job and the graph actually
  // submitted (parameter overrides included, randomized seed and all).
  const params = comfyWorkflowParams(finalGraph);
  const sdMeta = {
    format: 'ComfyUI (generated)',
    positive: job.prompt,
    negative: job.negative || '',
    model: params.model,
    sampler: params.sampler,
    steps: params.steps,
    cfg: params.cfg,
    seed: params.seed,
    size: params.size,
    raw: '',
  };
  let imported = 0;
  for (let i = 0; i < bufs.length; i++) {
    const name = (bufs.length > 1 ? stem + '-comfy-' + (i + 1) : stem + '-comfy') + '.png';
    await saveExtraToItem(item, bufs[i], name, { ext: '.png', sdMeta });
    imported++;
  }
  await st.save();
  job.status = 'done';
  job.imported = imported;
  job.error = null;
  job.finishedAt = Date.now();
}

/** Serial pump: one job at a time, so a single generate queues behind a
 *  running batch exactly like another batch job would. */
async function processComfyQueue() {
  if (comfyProcessing) return;
  comfyProcessing = true;
  try {
    for (;;) {
      const job = comfyJobs.find((j) => j.status === 'queued');
      if (!job) break;
      job.status = 'running';
      job.startedAt = Date.now();
      try {
        await runComfyJob(job);
      } catch (err) {
        job.status = 'error';
        job.error = String((err && err.message) || err).slice(0, 300);
        job.finishedAt = Date.now();
        console.error('ComfyUI job ' + job.id + ' failed:', job.error);
      }
    }
  } finally {
    comfyProcessing = false;
  }
}

function comfyJobPublic(j) {
  return {
    id: j.id,
    itemId: j.itemId,
    itemName: j.itemName,
    status: j.status,
    error: j.error || null,
    imported: j.imported || 0,
  };
}

const comfyWorkflowUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
}).any();

app.get('/api/comfyui/status', async (req, res) => {
  const cfg = comfyConfig();
  const reach = await comfyReachability(false);
  res.json({
    url: cfg.url,
    connected: reach.ok,
    error: reach.error,
    info: reach.info,
    workflow: comfyActiveWorkflow() ? { id: comfyActiveWorkflow().id, name: comfyActiveWorkflow().name } : null,
  });
});

app.post('/api/comfyui/settings', async (req, res) => {
  const cfg = comfyConfig();
  cfg.url = String((req.body && req.body.url) || '').trim().slice(0, 300);
  await store.save();
  res.json({ url: cfg.url });
});

app.post('/api/comfyui/test', async (req, res) => {
  const cfg = comfyConfig();
  const url = req.body && typeof req.body.url === 'string' ? req.body.url.trim().slice(0, 300) : cfg.url;
  if (url !== cfg.url) {
    cfg.url = url;
    await store.save();
  }
  const reach = await comfyReachability(true);
  res.json({ ok: reach.ok, error: reach.error, info: reach.info, url: cfg.url });
});

app.get('/api/comfyui/workflows', (req, res) => {
  const cfg = comfyConfig();
  res.json({ workflows: cfg.workflows, activeWorkflowId: cfg.activeWorkflowId });
});

app.post('/api/comfyui/workflows', comfyWorkflowUpload, async (req, res) => {
  const cfg = comfyConfig();
  const files = req.files || [];
  const file = files.find((f) => f.originalname && f.originalname.toLowerCase().endsWith('.json')) || files[0];
  if (!file) return res.status(400).json({ error: 'No workflow file provided' });
  let parsed;
  try {
    parsed = JSON.parse(file.buffer.toString('utf8'));
  } catch (_) {
    return res.status(400).json({ error: 'That file is not valid JSON' });
  }
  const isGraph = parsed && typeof parsed === 'object' && !Array.isArray(parsed) &&
    Object.values(parsed).some((v) => v && typeof v === 'object' && typeof v.class_type === 'string');
  if (!isGraph) {
    return res.status(400).json({ error: 'Not a ComfyUI API-format workflow — export it with "Save (API Format)"' });
  }
  const fallbackName = path.posix.basename(file.originalname || 'workflow').replace(/\.json$/i, '');
  const name = String((req.body && req.body.name) || '').trim().slice(0, 80) || fallbackName.slice(0, 80) || 'workflow';
  const id = crypto.randomUUID();
  try {
    await fsp.writeFile(path.join(COMFY_DIR, id + '.json'), JSON.stringify(parsed, null, 2));
  } catch (err) {
    return res.status(500).json({ error: 'Could not store the workflow: ' + err.message });
  }
  const wf = { id, name, createdAt: new Date().toISOString() };
  cfg.workflows.push(wf);
  await store.save();
  res.json({ workflow: wf });
});

app.post('/api/comfyui/workflows/:id/load', async (req, res) => {
  const cfg = comfyConfig();
  const wf = cfg.workflows.find((w) => w.id === req.params.id);
  if (!wf) return res.status(404).json({ error: 'Workflow not found' });
  cfg.activeWorkflowId = wf.id;
  await store.save();
  res.json({ workflow: { id: wf.id, name: wf.name } });
});

app.delete('/api/comfyui/workflows/:id', async (req, res) => {
  const cfg = comfyConfig();
  const idx = cfg.workflows.findIndex((w) => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Workflow not found' });
  const [wf] = cfg.workflows.splice(idx, 1);
  if (cfg.activeWorkflowId === wf.id) cfg.activeWorkflowId = null;
  await fsp.rm(path.join(COMFY_DIR, wf.id + '.json'), { force: true });
  await store.save();
  res.json({ ok: true });
});

/**
 * First loader node carrying a model-name input, e.g.
 * CheckpointLoaderSimple.ckpt_name. Checkpoints win over UNet loaders:
 * split-checkpoint graphs (UNETLoader + CLIPLoader + VAELoader) have no
 * CheckpointLoaderSimple node, so their model lives in unet_name.
 */
function findModelField(graph) {
  const entries = Object.entries(graph || {});
  for (const loader of [/checkpointloader/i, /unetloader/i]) {
    for (const [id, node] of entries) {
      if (!node || typeof node.class_type !== 'string' || !loader.test(node.class_type)) continue;
      const inputs = node.inputs || {};
      for (const key of Object.keys(inputs)) {
        if (typeof inputs[key] === 'string' && /name$/i.test(key)) return { nodeId: id, field: key };
      }
    }
  }
  return null;
}

async function readWorkflowGraph(id) {
  return JSON.parse(await fsp.readFile(path.join(COMFY_DIR, id + '.json'), 'utf8'));
}

app.get('/api/comfyui/workflows/:id/model', async (req, res) => {
  const cfg = comfyConfig();
  const wf = cfg.workflows.find((w) => w.id === req.params.id);
  if (!wf) return res.status(404).json({ error: 'Workflow not found' });
  let graph;
  try {
    graph = await readWorkflowGraph(wf.id);
  } catch (_) {
    return res.status(404).json({ error: 'Workflow file is missing — upload it again' });
  }
  const found = findModelField(graph);
  if (!found) return res.json({ field: null, value: '' });
  res.json({ field: found.field, value: String(graph[found.nodeId].inputs[found.field]) });
});

app.post('/api/comfyui/workflows/:id/model', async (req, res) => {
  const cfg = comfyConfig();
  const wf = cfg.workflows.find((w) => w.id === req.params.id);
  if (!wf) return res.status(404).json({ error: 'Workflow not found' });
  const value = String((req.body && req.body.value) || '').trim();
  if (!value) return res.status(400).json({ error: 'Enter a model name' });
  let graph;
  try {
    graph = await readWorkflowGraph(wf.id);
  } catch (_) {
    return res.status(404).json({ error: 'Workflow file is missing — upload it again' });
  }
  const found = findModelField(graph);
  if (!found) return res.status(400).json({ error: 'This workflow has no model field to edit' });
  graph[found.nodeId].inputs[found.field] = value;
  try {
    await fsp.writeFile(path.join(COMFY_DIR, wf.id + '.json'), JSON.stringify(graph, null, 2));
  } catch (err) {
    return res.status(500).json({ error: 'Could not save the workflow: ' + err.message });
  }
  res.json({ field: found.field, value });
});

app.post('/api/comfyui/generate', async (req, res) => {
  const cfg = comfyConfig();
  const wf = comfyActiveWorkflow();
  if (!cfg.url || !wf) return res.status(400).json({ error: 'Set a ComfyUI URL and load a workflow first' });
  const ids = Array.isArray(req.body && req.body.itemIds) ? req.body.itemIds.map(String) : [];
  if (!ids.length) return res.status(400).json({ error: 'No images selected' });
  const genParams = parseComfyGenParams(req.body && req.body.params);
  if (genParams.error) return res.status(400).json({ error: genParams.error });
  // The section picks which library the selected images live in; CivAI jobs
  // additionally carry the item's embedded negative prompt.
  const section = String((req.body && req.body.section) || '') === 'civiai' ? 'civiai' : 'caption';
  const st = section === 'civiai' ? civiaiStore : store;
  const reach = await comfyReachability(false);
  if (!reach.ok) return res.status(503).json({ error: 'The ComfyUI server is not reachable' });

  const jobs = [];
  for (const id of ids) {
    const item = st.data.items.find((i) => i.id === id && !i.deletedAt);
    if (!item) {
      jobs.push({ id: crypto.randomUUID(), itemId: id, itemName: id, prompt: '', negative: '', section, status: 'error', error: 'Image no longer exists', imported: 0, enqueuedAt: Date.now(), finishedAt: Date.now() });
      continue;
    }
    const prompt = String(item.prompt || '').trim();
    if (!prompt) {
      jobs.push({ id: crypto.randomUUID(), itemId: item.id, itemName: item.imageName, prompt: '', negative: '', section, status: 'error', error: 'This image has no prompt text', imported: 0, enqueuedAt: Date.now(), finishedAt: Date.now() });
      continue;
    }
    const negative = section === 'civiai' ? String((item.sdMeta && item.sdMeta.negative) || '').trim() : '';
    jobs.push({ id: crypto.randomUUID(), itemId: item.id, itemName: item.imageName, prompt, negative, section, status: 'queued', error: null, imported: 0, enqueuedAt: Date.now(), params: genParams.value });
  }
  comfyJobs.push(...jobs);
  while (comfyJobs.length > COMFY_JOB_HISTORY_CAP) comfyJobs.shift();
  res.json({ queued: jobs.filter((j) => j.status === 'queued').length, jobs: jobs.map(comfyJobPublic) });
  processComfyQueue();
});

app.get('/api/comfyui/queue', (req, res) => {
  res.json({ jobs: comfyJobs.map(comfyJobPublic) });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 64 MB)' : err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function main() {
  await store.load();
  await civiaiStore.load();
  await auth.load();
  if (auth.setupToken) {
    console.log('');
    console.log('==============================================================');
    console.log('  PromptGallery first-run setup token:');
    console.log('');
    console.log('    ' + auth.setupToken);
    console.log('');
    console.log('  Open the web UI and create the account with this token.');
    console.log('  It stops working once the first account exists.');
    console.log('==============================================================');
    console.log('');
  }
  const pruner = setInterval(() => auth.pruneSessions(), 60 * 60 * 1000);
  pruner.unref();
  app.listen(PORT, () => {
    console.log(`PromptGallery running at http://localhost:${PORT} (caption: ${store.data.items.length} items, civai: ${civiaiStore.data.items.length} items)`);
  });
}

main().catch((err) => {
  console.error('Failed to start PromptGallery:', err);
  process.exit(1);
});