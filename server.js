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

const PRIMARY_MAX_EDGE = 1280;   // resized image shown in the detail view
const THUMB_MAX_EDGE = 512;      // gallery card thumbnails
const EXTRA_THUMB_EDGE = 320;    // extra-image thumbnails
const GENERATED_MATCH_THRESHOLD = 0.9; // "Upload Generated": minimum prompt similarity to file a child
const JPEG_QUALITY = 82;
const THUMB_JPEG_QUALITY = 80;

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.tif', '.tiff']);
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

const store = new Store(path.join(DATA_DIR, 'library.json'));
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
    path.join(THUMBS_DIR, item.id + (item.ext || '')),
  ];
  for (const x of item.extras || []) {
    targets.push(path.join(EXTRAS_DIR, x.id + (x.ext || '')));
    if (x.thumbUrl) targets.push(path.join(EXTRA_THUMBS_DIR, path.posix.basename(x.thumbUrl)));
  }
  for (const t of targets) await fsp.unlink(t).catch(() => {});
}

async function writeResized(buf, outPath, maxEdge, quality) {
  const resized = await sharp(buf)
    .rotate()
    .resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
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
    imageCount: 1 + extras.length,
    deletedAt: item.deletedAt || null,
    thumbUrl: '/media/thumbs/' + item.id + item.ext,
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

/** Active (non-trashed) items; trashed ones live under /api/trash. */
app.get('/api/items', (req, res) => {
  res.json(store.data.items.filter((i) => !i.deletedAt).map((item) => publicItem(item)));
});

app.get('/api/items/:id', (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(publicItem(item, { withSdMeta: true }));
});

/**
 * Directory upload: pairs every image with a same-stem .txt from the same
 * directory, resizes the image, and stores it in the library.
 *
 * Dedupe: an image whose bytes AND description content both match an existing
 * active item is skipped; the same image with a different .txt is imported.
 * When no .txt is present the prompt falls back to embedded SD metadata.
 * Optional multipart fields `galleryId` / `galleryName` pick the destination.
 */
app.post('/api/upload', dirUpload, async (req, res) => {
  const files = req.files || [];
  const result = { imported: 0, withDescription: 0, duplicates: [], skipped: [], errors: [] };

  // ---- Destination gallery ----
  let targetGalleryId = null;
  let targetGalleryName = null;
  const bodyGalleryId = String((req.body && req.body.galleryId) || '').trim();
  const bodyGalleryName = String((req.body && req.body.galleryName) || '').trim();
  if (bodyGalleryName) {
    const gallery = { id: crypto.randomUUID(), name: bodyGalleryName.slice(0, 80), createdAt: new Date().toISOString() };
    store.data.galleries.push(gallery);
    targetGalleryId = gallery.id;
    targetGalleryName = gallery.name;
  } else if (bodyGalleryId) {
    const gallery = store.data.galleries.find((g) => g.id === bodyGalleryId);
    if (!gallery) {
      for (const f of files) await fsp.unlink(f.path).catch(() => {});
      return res.status(400).json({ error: 'Unknown gallery' });
    }
    targetGalleryId = gallery.id;
    targetGalleryName = gallery.name;
  }

  const entries = files.map((f) => {
    const name = safeName(f.originalname) || f.filename;
    const base = path.posix.basename(name);
    const dir = path.posix.dirname(name);
    const ext = extOf(base);
    return {
      tmpPath: f.path,
      name,
      base,
      ext,
      stem: stemOf(base).toLowerCase(),
      dir: (dir === '.' ? '' : dir).toLowerCase(),
      isTxt: ext === '.txt',
      isImage: IMAGE_EXTS.has(ext),
    };
  });

  const txtByKey = new Map();
  for (const e of entries) {
    if (e.isTxt) txtByKey.set(e.dir + '/' + e.stem, e);
  }

  // Dedupe keys of every active item: image bytes + description content.
  // Legacy items without imageHash can never match.
  const dupKeys = new Set();
  for (const item of store.data.items) {
    if (!item.deletedAt && item.imageHash) {
      dupKeys.add(item.imageHash + '|' + (item.txtName ? item.prompt : ''));
    }
  }

  for (const e of entries) {
    if (!e.isImage) continue; // .txt and unknown files are consumed below
    try {
      const buf = await fsp.readFile(e.tmpPath);

      // ---- Pair the .txt and dedupe BEFORE any resizing work ----
      const txt = txtByKey.get(e.dir + '/' + e.stem);
      let prompt = '';
      let txtName = null;
      if (txt) {
        try {
          prompt = (await fsp.readFile(txt.tmpPath, 'utf8')).trim();
          txtName = txt.base;
        } catch (_) { /* unreadable txt: fall back to embedded metadata */ }
      }
      const imageHash = crypto.createHash('sha256').update(buf).digest('hex');
      const dupKey = imageHash + '|' + (txtName ? prompt : '');
      if (dupKeys.has(dupKey)) {
        result.duplicates.push({
          file: e.name,
          reason: txtName ? 'Duplicate image and description' : 'Duplicate image',
        });
        continue;
      }
      dupKeys.add(dupKey);

      // SD metadata doubles as the prompt fallback when there is no .txt.
      const sdMeta = await parseSdMetadata(buf, e.base);
      if (!prompt && sdMeta) prompt = sdMeta.positive || '';

      const id = crypto.randomUUID();
      const primary = await writeResized(buf, path.join(ITEMS_DIR, id), PRIMARY_MAX_EDGE, JPEG_QUALITY);
      await writeResized(buf, path.join(THUMBS_DIR, id), THUMB_MAX_EDGE, THUMB_JPEG_QUALITY);

      store.data.items.unshift({
        id,
        imageName: e.base,
        sourcePath: e.name,
        txtName,
        prompt,
        imageHash,
        sdMeta: sdMeta && (sdMeta.positive || sdMeta.negative || sdMeta.sampler) ? sdMeta : null,
        ext: primary.ext,
        width: primary.width,
        height: primary.height,
        bytes: primary.bytes,
        createdAt: new Date().toISOString(),
        fileCreatedAt: await readImageCreatedAt(buf),
        galleryId: targetGalleryId,
        favorite: false,
        deletedAt: null,
        extras: [],
      });
      result.imported++;
      if (prompt) result.withDescription++;
    } catch (err) {
      result.errors.push({ file: e.name, error: err.message || String(err) });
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

  await store.save();
  res.json({ ...result, galleryId: targetGalleryId, galleryName: targetGalleryName });
});

/**
 * "Upload Generated": bulk-upload generated variant images. Each image's
 * embedded SD prompt is compared (character-trigram Dice similarity) with
 * the prompt text of every active library item; a score of at least
 * GENERATED_MATCH_THRESHOLD files the image as a child (extra) of the
 * best-matching item. Images without an embedded SD prompt are ignored,
 * and so are images that match nothing — this route never creates items.
 */
app.post('/api/upload-generated', dirUpload, async (req, res) => {
  const files = req.files || [];
  const result = { filed: [], ignored: [], unmatched: [], skipped: [], errors: [] };

  // Newest first so equal scores deterministically prefer the newest item.
  const candidates = store.data.items
    .filter((i) => !i.deletedAt && (i.prompt || '').trim())
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  for (const f of files) {
    const name = safeName(f.originalname) || f.filename;
    const base = path.posix.basename(name);
    const ext = extOf(base);
    try {
      if (!IMAGE_EXTS.has(ext)) {
        result.skipped.push({ file: name, reason: 'Not an image' });
        continue;
      }
      const buf = await fsp.readFile(f.path);
      const sdMeta = await parseSdMetadata(buf, base);
      const prompt = sdMeta && (sdMeta.positive || '').trim();
      if (!prompt) {
        result.ignored.push({ file: name, reason: 'No embedded SD prompt' });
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
        continue;
      }
      await saveExtraToItem(best, buf, base, { ext: ext || '.img', sdMeta });
      result.filed.push({ file: name, parent: best.imageName, similarity: Number(bestScore.toFixed(3)) });
    } catch (err) {
      result.errors.push({ file: name, error: err.message || String(err) });
    } finally {
      await fsp.unlink(f.path).catch(() => {});
    }
  }

  await store.save();
  res.json(result);
});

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

/** Remove a single extra image (original + thumbnail) from an item. */
app.delete('/api/items/:id/extras/:extraId', async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const idx = (item.extras || []).findIndex((x) => x.id === req.params.extraId);
  if (idx === -1) return res.status(404).json({ error: 'Extra image not found' });
  const [extra] = item.extras.splice(idx, 1);
  await fsp.unlink(path.join(EXTRAS_DIR, extra.id + (extra.ext || ''))).catch(() => {});
  if (extra.thumbUrl) {
    await fsp.unlink(path.join(EXTRA_THUMBS_DIR, path.posix.basename(extra.thumbUrl))).catch(() => {});
  }
  await store.save();
  res.json({ ok: true });
});

/** Attach extra images (kept original so SD metadata survives) to an item. */
app.post('/api/items/:id/extras', extraUpload, async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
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

  await store.save();
  res.json({ created, errors });
});

// ---- Galleries ----

app.get('/api/galleries', (req, res) => {
  res.json(store.data.galleries);
});

app.post('/api/galleries', async (req, res) => {
  const name = String((req.body && req.body.name) || '').trim();
  if (!name) return res.status(400).json({ error: 'Gallery name is required' });
  const gallery = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
  store.data.galleries.push(gallery);
  await store.save();
  res.json(gallery);
});

/** Delete a gallery; its images return to the main library. */
app.delete('/api/galleries/:id', async (req, res) => {
  const idx = store.data.galleries.findIndex((g) => g.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Gallery not found' });
  store.data.galleries.splice(idx, 1);
  let moved = 0;
  for (const item of store.data.items) {
    if (item.galleryId === req.params.id) {
      item.galleryId = null;
      moved++;
    }
  }
  await store.save();
  res.json({ ok: true, moved });
});

/** Move an item into a gallery, or back to the main library with galleryId: null. */
app.patch('/api/items/:id', async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const body = req.body || {};
  if (!('galleryId' in body)) return res.status(400).json({ error: 'galleryId is required (null for the main library)' });
  const { galleryId } = body;
  if (galleryId !== null) {
    if (typeof galleryId !== 'string' || !store.data.galleries.some((g) => g.id === galleryId)) {
      return res.status(400).json({ error: 'Unknown gallery' });
    }
  }
  item.galleryId = galleryId;
  await store.save();
  res.json(publicItem(item));
});

app.post('/api/items/:id/favorite', async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  item.favorite = !!(req.body && req.body.favorite);
  await store.save();
  res.json(publicItem(item));
});

/** Soft-delete an item (and its extras stay attached) into the trash. */
app.delete('/api/items/:id', async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (!item.deletedAt) {
    item.deletedAt = new Date().toISOString();
    await store.save();
  }
  res.json({ ok: true });
});

app.post('/api/items/:id/restore', async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  item.deletedAt = null;
  await store.save();
  res.json(publicItem(item));
});

app.get('/api/trash', (req, res) => {
  res.json(store.data.items.filter((i) => i.deletedAt).map((item) => publicItem(item)));
});

/** Permanently delete every trashed item, including its files on disk. */
app.delete('/api/trash', async (req, res) => {
  const doomed = store.data.items.filter((i) => i.deletedAt);
  for (const item of doomed) {
    await removeItemFiles(item);
    const idx = store.data.items.indexOf(item);
    if (idx !== -1) store.data.items.splice(idx, 1);
  }
  await store.save();
  res.json({ deleted: doomed.length });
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
    console.log(`PromptGallery running at http://localhost:${PORT} (${store.data.items.length} items in library)`);
  });
}

main().catch((err) => {
  console.error('Failed to start PromptGallery:', err);
  process.exit(1);
});