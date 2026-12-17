'use strict';

/**
 * sdpromptreader — server-side extraction of Stable Diffusion generation
 * parameters from image files.
 *
 * Supported sources:
 *  - PNG tEXt/zTXt/iTXt chunks: "parameters" (A1111/Forge), "prompt"/"Workflow"
 *    (ComfyUI), "generation_data" (Forge), Comment/Description fallbacks.
 *  - JPEG EXIF UserComment (A1111 JPEG saves) via exifr, plus
 *    ImageDescription/Description fallbacks. (WebP EXIF is not read:
 *    exifr does not support the WebP container.)
 *
 * Returns a normalized object:
 * { format, positive, negative, model, sampler, steps, cfg, seed, size, raw }
 */

const zlib = require('zlib');
const exifr = require('exifr');

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_CHUNK = 64 * 1024 * 1024;

function isPng(buf) {
  return buf.length > 8 && buf.subarray(0, 8).equals(PNG_SIG);
}

function decodeText(buf) {
  return new TextDecoder('utf-8', { fatal: false }).decode(buf);
}

function pngChunks(buf) {
  const chunks = [];
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    if (len > MAX_CHUNK) break;
    const type = buf.toString('latin1', off + 4, off + 8);
    const start = off + 8;
    if (start + len > buf.length) break;
    chunks.push({ type, data: buf.subarray(start, start + len) });
    off = start + len + 4; // skip CRC
    if (type === 'IEND') break;
  }
  return chunks;
}

function parsePngTextChunks(buf) {
  const out = {};
  for (const { type, data } of pngChunks(buf)) {
    if (type === 'tEXt') {
      const nul = data.indexOf(0);
      if (nul > 0) out[decodeText(data.subarray(0, nul))] = decodeText(data.subarray(nul + 1));
    } else if (type === 'zTXt') {
      const nul = data.indexOf(0);
      if (nul > 0) {
        const key = decodeText(data.subarray(0, nul));
        try {
          out[key] = decodeText(zlib.inflateSync(data.subarray(nul + 2)));
        } catch (_) { /* keep other chunks */ }
      }
    } else if (type === 'iTXt') {
      // keyword \0 compFlag \0 compMethod \0 language \0 translatedKeyword \0 text
      const parts = [];
      let i = 0;
      let ok = true;
      for (let f = 0; f < 5; f++) {
        const nul = data.indexOf(0, i);
        if (nul < 0) { ok = false; break; }
        parts.push(data.subarray(i, nul));
        i = nul + 1;
      }
      if (!ok || parts.length !== 5) continue;
      const key = decodeText(parts[0]);
      let text = parts[4];
      if (parts[1][0] === 1) {
        try {
          text = zlib.inflateSync(text);
        } catch (_) { continue; }
      }
      out[key] = decodeText(text);
    }
  }
  return out;
}

/** Split "Key: value, Key: value" strings where values may contain commas. */
const FIELD_SPLIT = /,\s*(?=[A-Za-z][A-Za-z0-9 .()/+-]*:\s)/;

function fieldsFromParams(paramsPart) {
  const fields = {};
  for (const part of paramsPart.split(FIELD_SPLIT)) {
    const m = part.match(/^([A-Za-z][A-Za-z0-9 .()/+-]*):\s*([\s\S]*)$/);
    if (m) fields[m[1].trim().toLowerCase()] = m[2].trim();
  }
  return fields;
}

function parseA1111(raw, format) {
  const text = String(raw).replace(/\r\n/g, '\n').trim();
  let positive = text;
  let negative = '';
  let paramsPart = '';

  const negIdx = text.search(/Negative prompt:\s*/i);
  if (negIdx >= 0) {
    positive = text.slice(0, negIdx).replace(/,\s*$/, '').trim();
    const rest = text.slice(negIdx).replace(/^Negative prompt:\s*/i, '');
    // Params start either after ", " (single-line exports) or on a new line
    // (real A1111/Forge chunks put "Steps: ..." on its own line).
    const pIdx = rest.search(/(?:^|,\s*|\n\s*)(?=Steps:\s|\bSampler:\s|\bCFG scale:\s|\bSeed:\s|\bSize:\s|\bModel:\s)/i);
    if (pIdx >= 0) {
      negative = rest.slice(0, pIdx).replace(/[\s,]+$/, '').trim();
      paramsPart = rest.slice(pIdx).replace(/^[,\s]+/, '');
    } else {
      negative = rest.trim();
    }
  } else if (text.includes('\n')) {
    // Some generators write one field per line (Forge generation_data style).
    const lines = text.split('\n');
    positive = lines[0].trim();
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (/^Negative prompt:\s*/i.test(line)) {
        negative = line.replace(/^Negative prompt:\s*/i, '').trim();
      } else if (/\bSteps:\s/.test(line)) {
        paramsPart = line.trim();
      }
    }
  }

  const fields = paramsPart ? fieldsFromParams(paramsPart) : {};
  return {
    format: format || 'A1111 WebUI',
    positive,
    negative,
    model: fields['model'] || fields['model hash'] || fields['full model hash'] || '',
    sampler: fields['sampler'] || '',
    steps: fields['steps'] || '',
    cfg: fields['cfg scale'] || fields['cfg'] || fields['guidance scale'] || '',
    seed: fields['seed'] || '',
    size: fields['size'] || '',
    raw: text,
  };
}

function parseForgeGenerationData(raw) {
  const text = String(raw).replace(/\r\n/g, '\n').trim();
  if (!text) return null;
  const lines = text.split('\n');
  let positive = '';
  let negative = '';
  const paramLines = [];
  for (const line of lines) {
    if (/^Prompt:\s*/i.test(line)) positive = line.replace(/^Prompt:\s*/i, '').trim();
    else if (/^Negative prompt:\s*/i.test(line)) negative = line.replace(/^Negative prompt:\s*/i, '').trim();
    else if (/^[A-Za-z][A-Za-z0-9 .()/+-]*:\s/.test(line)) paramLines.push(line);
  }
  if (!positive && !negative && paramLines.length === 0) return null;
  const fields = fieldsFromParams(paramLines.join('\n').replace(/\n/g, ', '));
  return {
    format: 'Forge',
    positive,
    negative,
    model: fields['model'] || '',
    sampler: fields['sampler'] || '',
    steps: fields['steps'] || '',
    cfg: fields['cfg scale'] || fields['cfg'] || '',
    seed: fields['seed'] || '',
    size: fields['size'] || '',
    raw: text,
  };
}

function parseComfyUi(promptSource) {
  let nodes;
  try {
    nodes = typeof promptSource === 'string' ? JSON.parse(promptSource) : promptSource;
  } catch (_) {
    return null;
  }
  if (!nodes || typeof nodes !== 'object' || Array.isArray(nodes)) return null;

  const byId = (id) => nodes[String(id)];
  const textOf = (ref) => {
    if (!Array.isArray(ref) || ref.length === 0) return '';
    const node = byId(ref[0]);
    return node && node.inputs && typeof node.inputs.text === 'string' ? node.inputs.text : '';
  };

  let positive = '';
  let negative = '';
  let sampler = '';
  let steps = '';
  let cfg = '';
  let seed = '';
  let size = '';
  let model = '';

  for (const node of Object.values(nodes)) {
    if (!node || typeof node !== 'object') continue;
    const classType = String(node.class_type || '');
    const inputs = node.inputs && typeof node.inputs === 'object' ? node.inputs : {};
    if (/^KSampler/i.test(classType)) {
      if (!positive) positive = textOf(inputs.positive);
      if (!negative) negative = textOf(inputs.negative);
      if (!sampler) sampler = String(inputs.sampler_name ?? inputs.sampler ?? '');
      if (!steps) steps = String(inputs.steps ?? '');
      if (!cfg) cfg = String(inputs.cfg ?? inputs.guidance ?? '');
      if (!seed) seed = String(inputs.seed ?? inputs.noise_seed ?? '');
    } else if (classType === 'CheckpointLoaderSimple' || classType === 'CheckpointLoader') {
      if (!model) model = String(inputs.ckpt_name ?? '');
    } else if (classType === 'EmptyLatentImage') {
      if (!size && inputs.width && inputs.height) size = inputs.width + 'x' + inputs.height;
    }
  }

  if (!positive && !negative && !sampler && !model) return null;
  return {
    format: 'ComfyUI PNG',
    positive,
    negative,
    model,
    sampler,
    steps,
    cfg,
    seed,
    size,
    raw: null,
  };
}

async function parseExif(buf) {
  let exif;
  try {
    // Defaults give friendly flat keys; userComment is opt-in and comes back
    // as a Uint8Array (exifr does not translate it to a string for us).
    exif = await exifr.parse(buf, { userComment: true });
  } catch (_) {
    return null;
  }
  if (!exif || typeof exif !== 'object') return null;

  let comment = exif.userComment;
  if (comment instanceof Uint8Array) comment = Buffer.from(comment).toString('utf8');
  if (typeof comment === 'string' && comment) {
    comment = comment.replace(/^[A-Za-z]{4,8}\x00{0,4}/, '').replace(/^[\x00-\x1f]+/, '');
    if (/Steps:\s|Sampler:\s|Negative prompt:/i.test(comment)) {
      return parseA1111(comment, 'A1111 WebUI (JPEG EXIF)');
    }
  }

  const desc = exif.ImageDescription || exif.Description;
  if (typeof desc === 'string' && desc.trim()) {
    return {
      format: 'EXIF description',
      positive: desc.trim(),
      negative: '',
      model: typeof exif.Software === 'string' ? exif.Software : '',
      sampler: '', steps: '', cfg: '', seed: '', size: '',
      raw: desc.trim(),
    };
  }
  return null;
}

function noMetadata() {
  return {
    format: 'No embedded metadata',
    positive: '', negative: '', model: '', sampler: '',
    steps: '', cfg: '', seed: '', size: '',
    raw: null,
  };
}

/**
 * Parse generation metadata from an image buffer.
 * @param {Buffer} buf raw image bytes
 * @param {string} [filename] original file name (hint only)
 */
async function parseSdMetadata(buf, filename) {
  if (!Buffer.isBuffer(buf) || buf.length === 0) return noMetadata();

  if (isPng(buf)) {
    const texts = parsePngTextChunks(buf);
    if (texts.parameters) return parseA1111(texts.parameters);
    if (texts.generation_data) {
      const forge = parseForgeGenerationData(texts.generation_data);
      if (forge) return forge;
    }
    if (texts.prompt) {
      const comfy = parseComfyUi(texts.prompt);
      if (comfy) return comfy;
    }
    if (texts.Workflow) {
      const comfy = parseComfyUi(texts.Workflow);
      if (comfy) return comfy;
    }
    const comment = texts.Comment || texts.Description;
    if (typeof comment === 'string' && comment.trim()) {
      return {
        ...noMetadata(),
        format: texts.Comment ? 'PNG comment chunk' : 'PNG description chunk',
        positive: comment.trim(),
        raw: comment.trim(),
      };
    }
    return noMetadata();
  }

  const exif = await parseExif(buf);
  if (exif) return exif;
  return noMetadata();
}

/**
 * Similarity in [0, 1] between two prompt texts: the Dice coefficient of
 * character trigrams over whitespace-normalized, lowercased strings.
 * 1 means identical; unrelated prompts score near 0. Used by the
 * "Upload Generated" route to match embedded SD prompts against library
 * item prompts.
 */
function promptSimilarity(a, b) {
  const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  const A = norm(a);
  const B = norm(b);
  if (!A || !B) return 0;
  if (A === B) return 1;
  if (A.length < 3 || B.length < 3) return 0;
  const grams = (s) => {
    const set = new Set();
    for (let i = 0; i + 3 <= s.length; i++) set.add(s.slice(i, i + 3));
    return set;
  };
  const ga = grams(A);
  const gb = grams(B);
  let inter = 0;
  for (const g of ga) if (gb.has(g)) inter++;
  return (2 * inter) / (ga.size + gb.size);
}

module.exports = { parseSdMetadata, parseA1111, parseComfyUi, promptSimilarity };