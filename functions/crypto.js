// CommonJS module providing AES-256-GCM helpers and key management
const crypto = require('crypto');
const functions = require('firebase-functions');

function hexToBuf(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error('crypt.secret must be 32-byte hex (64 chars)');
  }
  return Buffer.from(hex, 'hex');
}

function loadConfigKey(name) {
  // Prefer functions.config in prod; fallback to env (e.g., CRYPT_SECRET) for emulators
  let cfg = {};
  try { cfg = functions.config(); } catch (_) { cfg = {}; }
  // If functions.config() is empty (emulator misconfigured), try loading functions/.runtimeconfig.json
  if (!cfg || Object.keys(cfg).length === 0) {
    try {
      // eslint-disable-next-line global-require,import/no-dynamic-require
      const path = require('path');
      const fs = require('fs');
      const rcPath = path.join(__dirname, '.runtimeconfig.json');
      if (fs.existsSync(rcPath)) {
        const raw = fs.readFileSync(rcPath, 'utf8');
        cfg = JSON.parse(raw || '{}');
      }
    } catch (e) {
      // ignore and continue to env fallback
    }
  }
  const crypt = cfg.crypt || {};
  const fromConfig = crypt[name];
  const fromEnv = process.env[(name === 'secret' ? 'CRYPT_SECRET' : name === 'secret_prev' ? 'CRYPT_SECRET_PREV' : name).toUpperCase()] || undefined;
  return fromConfig || fromEnv || '';
}

function getActiveKeys() {
  const activeHex = loadConfigKey('secret');
  if (!activeHex) {
    throw new Error('Missing crypt.secret in functions config or CRYPT_SECRET env');
  }
  const keys = [hexToBuf(activeHex)];
  const prevHex = loadConfigKey('secret_prev');
  if (prevHex) {
    try { keys.push(hexToBuf(prevHex)); }
    catch { console.warn('crypt.secret_prev present but invalid'); }
  }
  return keys;
}

function makeKeys(activeHex, prevHex) {
  const keys = [hexToBuf(activeHex)];
  if (prevHex) keys.push(hexToBuf(prevHex));
  return keys;
}

function encryptJson(obj, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(obj), 'utf8');
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
  };
}

function decryptJson(enc, keys) {
  const { ciphertext, iv, tag } = enc || {};
  const ct = Buffer.from(String(ciphertext || ''), 'base64');
  const ivBuf = Buffer.from(String(iv || ''), 'base64');
  const tagBuf = Buffer.from(String(tag || ''), 'base64');
  let lastErr;
  for (const key of keys) {
    try {
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, ivBuf);
      decipher.setAuthTag(tagBuf);
      const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
      return JSON.parse(pt.toString('utf8'));
    } catch (e) {
      lastErr = e;
      continue;
    }
  }
  throw lastErr || new Error('Decryption failed');
}

module.exports = {
  getActiveKeys,
  makeKeys,
  encryptJson,
  decryptJson,
};
