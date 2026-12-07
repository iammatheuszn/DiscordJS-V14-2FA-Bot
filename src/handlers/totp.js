const crypto = require('node:crypto');

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function decodeBase32(secret) {
  let bits = 0;
  let value = 0;
  const bytes = [];

  for (const character of secret) {
    const index = alphabet.indexOf(character);

    if (index === -1) return null;

    value = (value << 5) | index;
    bits += 5;

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
      value &= (1 << bits) - 1;
    }
  }

  return bytes.length > 0 ? Buffer.from(bytes) : null;
}

function normalizeSecret(input) {
  let secret = String(input ?? '').trim();

  if (/^otpauth:\/\//i.test(secret)) {
    try {
      secret = new URL(secret).searchParams.get('secret') ?? '';
    } catch {
      return null;
    }
  }

  secret = secret.replace(/[\s-]+/g, '').replace(/=+$/g, '').toUpperCase();

  if (!/^[A-Z2-7]+$/.test(secret)) return null;

  const key = decodeBase32(secret);

  if (!key || key.length < 10) return null;

  return secret;
}

function generateCode(secret, timestamp = Date.now(), period = 30) {
  const key = decodeBase32(secret);

  if (!key) throw new Error('Chave 2FA invalida');

  const counter = Math.floor(timestamp / 1000 / period);
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));

  const digest = crypto.createHmac('sha1', key).update(buffer).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  const code = String(binary % 1000000);

  return code.padStart(6, '0');
}

function secondsRemaining(timestamp = Date.now(), period = 30) {
  return period - (Math.floor(timestamp / 1000) % period);
}

module.exports = { normalizeSecret, generateCode, secondsRemaining };
