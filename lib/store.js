'use strict';

const fs = require('fs/promises');
const path = require('path');

/**
 * Tiny JSON-file backed library store with atomic, serialized writes.
 * Shape: { items: Item[] } where Item = {
 *   id, imageName, sourcePath, txtName, prompt, ext, width, height, bytes,
 *   createdAt, extras: Extra[]
 * } and Extra = {
 *   id, name, ext, bytes, thumbUrl, imageUrl, sdMeta, createdAt
 * }
 */
class Store {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = { items: [] };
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