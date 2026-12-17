'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const COOKIE_NAME = 'pg_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SCRYPT_KEYLEN = 64;

/**
 * Basic single-account auth for PromptGallery.
 *
 * First run: a one-time setup token is generated, persisted in auth.json and
 * printed to the Docker logs. The first browser visit shows an account-creation
 * form that requires that token; once the account exists the token is gone for
 * good and every request needs a session cookie.
 *
 * Passwords are stored as scrypt hashes (random per-user salt, timing-safe
 * compare). Sessions are opaque random tokens held in memory — a server
 * restart simply requires logging in again.
 */
class Auth {
  constructor(filePath) {
    this.filePath = filePath;
    this.users = []; // [{ username, salt, hash, createdAt }]
    this.setupToken = null; // cleared once the first account is created
    this.sessions = new Map(); // token -> { username, expiresAt }
    this._writeChain = Promise.resolve();
  }

  get hasUsers() {
    return this.users.length > 0;
  }

  async load() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users)) this.users = parsed.users;
      if (parsed && typeof parsed.setupToken === 'string' && parsed.setupToken) {
        this.setupToken = parsed.setupToken;
      }
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    if (this.users.length === 0 && !this.setupToken) {
      this.setupToken = crypto.randomBytes(8).toString('hex');
      await this.save();
    }
  }

  /** Serialized atomic write (same pattern as lib/store.js). */
  save() {
    this._writeChain = this._writeChain.then(() => this._writeNow(), () => this._writeNow());
    return this._writeChain;
  }

  async _writeNow() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const payload = JSON.stringify(
      { users: this.users, setupToken: this.setupToken, version: 1 },
      null,
      2
    );
    const tmp = this.filePath + '.tmp';
    await fs.writeFile(tmp, payload, 'utf8');
    await fs.rename(tmp, this.filePath);
  }

  hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  }

  /** Creates the single account. Returns the stored (lowercase) username. */
  async createUser(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    if (!uname) {
      throw Object.assign(new Error('Username is required'), { status: 400 });
    }
    if (String(password || '').length < 8) {
      throw Object.assign(new Error('Password must be at least 8 characters'), { status: 400 });
    }
    if (this.users.some((u) => u.username === uname)) {
      throw Object.assign(new Error('Username already exists'), { status: 409 });
    }
    const salt = crypto.randomBytes(16);
    this.users.push({
      username: uname,
      salt: salt.toString('hex'),
      hash: this.hashPassword(password, salt).toString('hex'),
      createdAt: new Date().toISOString(),
    });
    this.setupToken = null; // the setup token is single-use
    await this.save();
    return uname;
  }

  /** Returns the user record on success, null on failure (case-insensitive username). */
  verifyUser(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    const user = this.users.find((u) => u.username === uname);
    if (!user) return null;
    const expected = Buffer.from(user.hash, 'hex');
    const actual = this.hashPassword(String(password || ''), Buffer.from(user.salt, 'hex'));
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return null;
    }
    return user;
  }

  /** Length-independent constant-time comparison against the setup token. */
  checkSetupToken(token) {
    if (!this.setupToken || typeof token !== 'string' || !token) return false;
    const a = crypto.createHash('sha256').update(this.setupToken).digest();
    const b = crypto.createHash('sha256').update(token).digest();
    return crypto.timingSafeEqual(a, b);
  }

  createSession(username) {
    const token = crypto.randomBytes(32).toString('hex');
    this.sessions.set(token, { username, expiresAt: Date.now() + SESSION_TTL_MS });
    return token;
  }

  getSession(token) {
    if (!token) return null;
    const session = this.sessions.get(token);
    if (!session) return null;
    if (session.expiresAt < Date.now()) {
      this.sessions.delete(token);
      return null;
    }
    return session;
  }

  destroySession(token) {
    this.sessions.delete(token);
  }

  pruneSessions() {
    const now = Date.now();
    for (const [token, session] of this.sessions) {
      if (session.expiresAt < now) this.sessions.delete(token);
    }
  }
}

function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

module.exports = { Auth, parseCookies, COOKIE_NAME, SESSION_TTL_MS };