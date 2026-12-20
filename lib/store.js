'use strict';

const fs = require('fs/promises');
const path = require('path');

/**
 * Tiny JSON-file backed library store with atomic, serialized writes.
 * Shape: { items: Item[], galleries: Gallery[] } where Item = {
 *   id, imageName, sourcePath, txtName, prompt, ext, width, height, bytes,
 *   createdAt, fileCreatedAt (ISO|null), galleryId (string|null),
 *   favorite (bool), rating (0–5, 0 = unrated), deletedAt (ISO|null = active),
 *   extras: Extra[],
 *   imageHash (sha256 hex used for upload dedupe), sdMeta (object|null)
 * } and Extra = {
 *   id, name, ext, bytes, thumbUrl, imageUrl, sdMeta, createdAt
 * } and Gallery = { id, name, createdAt }
 */
class Store {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = { items: [], galleries: [] };
    this._writeChain = Promise.resolve();
  }

  async load() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) this.data = parsed;
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    // Backward compatibility: data written before galleries existed.
    if (!Array.isArray(this.data.galleries)) this.data.galleries = [];
  }

  /** Queue an atomic write (tmp file + rename); serialized against other saves. */
  save() {
    this._writeChain = this._writeChain.then(() => this._writeNow(), () => this._writeNow());
    return this._writeChain;
  }

  async _writeNow() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = this.filePath + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(this.data, null, 2));
    await fs.rename(tmp, this.filePath);
  }
}

module.exports = { Store };