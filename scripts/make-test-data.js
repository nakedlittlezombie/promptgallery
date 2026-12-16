'use strict';

/**
 * Generates testdata/ for manual verification:
 *  - testdata/photos/       : flat directory upload fixture (images + .txt)
 *  - testdata/photos/sub/   : nested fixture (dir-scoped pairing check)
 *  - testdata/extras/       : PNGs with injected A1111 / ComfyUI metadata chunks
 *
 * Usage: node scripts/make-test-data.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', 'testdata');

// ---- CRC32 (for PNG chunk injection) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function textChunk(keyword, text) {
  const data = Buffer.concat([Buffer.from(keyword, 'latin1'), Buffer.from([0]), Buffer.from(text, 'utf8')]);
  const type = Buffer.from('tEXt', 'latin1');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([len, type, data, crc]);
}

/** Insert a chunk right after IHDR (PNG spec requires tEXt before IDAT anyway). */
function insertAfterIHDR(png, chunk) {
  const sigEnd = 8;
  const ihdrLen = png.readUInt32BE(sigEnd);
  const insertAt = sigEnd + 4 + 4 + ihdrLen + 4;
  return Buffer.concat([png.subarray(0, insertAt), chunk, png.subarray(insertAt)]);
}

async function gradientPng(width, height, from, to) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3); // filter byte 0 + RGB
    const t = y / Math.max(1, height - 1);
    const r = Math.round(from[0] + (to[0] - from[0]) * t);
    const g = Math.round(from[1] + (to[1] - from[1]) * t);
    const b = Math.round(from[2] + (to[2] - from[2]) * t);
    for (let x = 0; x < width; x++) {
      row[1 + x * 3] = r;
      row[1 + x * 3 + 1] = g;
      row[1 + x * 3 + 2] = b;
    }
    rows.push(row);
  }
  return sharp(Buffer.concat(rows), { raw: { width, height, channels: 3 } }).png().toBuffer();
}

const A1111_PARAMS =
  'masterpiece, best quality, cinematic sunset over calm ocean, golden hour lighting, photorealistic, 8k detail, soft rim light, wide angle\n' +
  'Negative prompt: painting, censored, regular resolution, low quality, jpeg artifacts, blurry, text, watermark\n' +
  'Steps: 28, Sampler: DPM++ 2M Karras, CFG scale: 6.5, Seed: 1234567890, Size: 1024x768, Model: dreamshaper_8.safetensors, Model hash: 8c4b758c, VAE: vae-ft-mse-840000-ema-pruned.safetensors, Version: v1.6.0-222-g7a96ab9';

const COMFY_PROMPT = JSON.stringify({
  '3': {
    class_type: 'KSampler',
    inputs: {
      seed: 987654321, steps: 20, cfg: 7.0, sampler_name: 'euler_ancestral', scheduler: 'normal',
      positive: ['6', 0], negative: ['7', 0], latent_image: ['5', 0], denoise: 1.0,
    },
  },
  '4': { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: 'sd_xl_base_1.0.safetensors' } },
  '5': { class_type: 'EmptyLatentImage', inputs: { width: 1024, height: 1024, batch_size: 1 } },
  '6': { class_type: 'CLIPTextEncode', inputs: { text: 'ethereal forest glade, bioluminescent plants, misty morning light, highly detailed' }, },
  '7': { class_type: 'CLIPTextEncode', inputs: { text: 'blurry, low quality, oversaturated' } },
  '9': { class_type: 'SaveImage', inputs: { images: ['3', 0] } },
});

async function main() {
  fs.rmSync(ROOT, { recursive: true, force: true });
  const photos = path.join(ROOT, 'photos');
  const sub = path.join(photos, 'sub');
  const extras = path.join(ROOT, 'extras');
  for (const d of [photos, sub, extras]) fs.mkdirSync(d, { recursive: true });

  // Flat directory: image + same-stem .txt pairs
  await sharp({ create: { width: 2000, height: 1500, channels: 3, background: { r: 255, g: 120, b: 40 } } })
    .jpeg({ quality: 90 }).toFile(path.join(photos, 'sunset.jpg'));
  fs.writeFileSync(path.join(photos, 'sunset.txt'),
    'A beautiful sunset over the ocean, golden hour photography, warm color grading.\nNegative: none\n\nShot on 35mm film simulation.');

  await gradientPng(1600, 1200, [30, 60, 120], [200, 220, 255])
    .then((buf) => sharp(buf).jpeg({ quality: 90 }).toFile(path.join(photos, 'mountains.jpg')));
  fs.writeFileSync(path.join(photos, 'mountains.txt'), 'Mountain range at dawn with layered ridges and morning fog.');

  // Image WITHOUT a description (fallback path)
  await gradientPng(1000, 800, [20, 90, 60], [140, 220, 170]).then((b) => fs.promises.writeFile(path.join(photos, 'forest.png'), b));

  // PNG with alpha channel (exercises PNG output path + alpha preservation)
  await sharp({ create: { width: 900, height: 900, channels: 4, background: { r: 240, g: 30, b: 90, alpha: 0.0 } } })
    .png().toFile(path.join(photos, 'logo-alpha.png'));

  // Cross-directory stem collision: sub/city.png vs city.txt at parent level.
  // Pairing is dir-scoped, so city.png must NOT pick up the parent city.txt.
  await gradientPng(1200, 800, [80, 40, 120], [230, 200, 255]).then((b) => fs.promises.writeFile(path.join(sub, 'city.png'), b));
  fs.writeFileSync(path.join(sub, 'city.txt'), 'Night skyline of a futuristic city, neon reflections on wet streets.');
  fs.writeFileSync(path.join(photos, 'city.txt'), 'This txt has no matching image in the SAME directory (sub/city.png must not use it).');

  // Extra images with injected SD metadata
  const a1111 = insertAfterIHDR(await gradientPng(1024, 768, [255, 140, 0], [40, 10, 80]), textChunk('parameters', A1111_PARAMS));
  fs.writeFileSync(path.join(extras, 'a1111-render.png'), a1111);

  const comfy = insertAfterIHDR(await gradientPng(1024, 1024, [10, 80, 90], [180, 255, 220]), textChunk('prompt', COMFY_PROMPT));
  fs.writeFileSync(path.join(extras, 'comfy-render.png'), comfy);

  // Plain PNG with no metadata (empty-state path)
  fs.writeFileSync(path.join(extras, 'plain.png'), await gradientPng(800, 600, [60, 60, 60], [200, 200, 200]));

  // Keep zTXt round-trip covered by the unit check script.
  console.log('Wrote testdata/ :');
  console.log('  photos/  : sunset.jpg+txt, mountains.jpg+txt, forest.png (no txt), logo-alpha.png (alpha)');
  console.log('  photos/  : sub/city.png+txt (dir-scoped pairing), city.txt (parent, no same-dir image)');
  console.log('  extras/  : a1111-render.png (A1111 parameters), comfy-render.png (ComfyUI prompt), plain.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});