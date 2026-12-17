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
const { parseSdMetadata } = require('./lib/sdmeta');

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
    const exif = await exifr.parse(buf, { translateKeys: false, mergeOutput: false, reviveValues: true });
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
  return {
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
}

const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));
app.use('/media', express.static(MEDIA_DIR, { maxAge: '1h', index: false, fallthrough: false }));

app.get('/api/health', (req, res) => res.json({ ok: true, items: store.data.items.filter((i) => !i.deletedAt).length }));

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
 */
app.post('/api/upload', dirUpload, async (req, res) => {
  const files = req.files || [];
  const result = { imported: 0, withDescription: 0, skipped: [], errors: [] };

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

  for (const e of entries) {
    if (!e.isImage) continue; // .txt and unknown files are consumed below
    try {
      const buf = await fsp.readFile(e.tmpPath);
      const id = crypto.randomUUID();
      const primary = await writeResized(buf, path.join(ITEMS_DIR, id), PRIMARY_MAX_EDGE, JPEG_QUALITY);
      await writeResized(buf, path.join(THUMBS_DIR, id), THUMB_MAX_EDGE, THUMB_JPEG_QUALITY);

      const txt = txtByKey.get(e.dir + '/' + e.stem);
      let prompt = '';
      let txtName = null;
      if (txt) {
        try {
          prompt = (await fsp.readFile(txt.tmpPath, 'utf8')).trim();
          txtName = txt.base;
        } catch (_) { /* unreadable txt: import image without description */ }
      }

      store.data.items.unshift({
        id,
        imageName: e.base,
        sourcePath: e.name,
        txtName,
        prompt,
        ext: primary.ext,
        width: primary.width,
        height: primary.height,
        bytes: primary.bytes,
        createdAt: new Date().toISOString(),
        fileCreatedAt: await readImageCreatedAt(buf),
        galleryId: null,
        favorite: false,
        deletedAt: null,
        extras: [],
      });
      result.imported++;
      if (txtName && prompt) result.withDescription++;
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
  res.json(result);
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
      const id = crypto.randomUUID();
      const ext = MIME_EXTS[f.mimetype] || extOf(name) || '.img';

      // Store the original bytes untouched — resizing would strip the
      // PNG/EXIF chunks sdpromptreader parses.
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

      const sdMeta = await parseSdMetadata(buf, name);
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
  app.listen(PORT, () => {
    console.log(`PromptGallery running at http://localhost:${PORT} (${store.data.items.length} items in library)`);
  });
}

main().catch((err) => {
  console.error('Failed to start PromptGallery:', err);
  process.exit(1);
});