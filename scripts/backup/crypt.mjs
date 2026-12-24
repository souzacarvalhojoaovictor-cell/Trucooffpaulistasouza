// Pedido 170: gzip + AES-256-GCM com chave derivada da senha (scrypt). Formato: "TRB1" | salt(16) | iv(12) | tag(16) | dados.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';

const MAGIC = Buffer.from('TRB1');
const key = (pass, salt) => scryptSync(pass, salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

export function encrypt(json, pass) {
  if (!pass || pass.length < 12) throw new Error('BACKUP_PASSWORD: use pelo menos 12 caracteres.');
  const salt = randomBytes(16), iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(pass, salt), iv);
  const data = Buffer.concat([c.update(gzipSync(Buffer.from(json))), c.final()]);
  return Buffer.concat([MAGIC, salt, iv, c.getAuthTag(), data]);
}

export function decrypt(buf, pass) {
  if (!buf.subarray(0, 4).equals(MAGIC)) throw new Error('Arquivo não é um backup do truco.');
  const salt = buf.subarray(4, 20), iv = buf.subarray(20, 32), tag = buf.subarray(32, 48);
  const d = createDecipheriv('aes-256-gcm', key(pass, salt), iv);
  d.setAuthTag(tag);
  return gunzipSync(Buffer.concat([d.update(buf.subarray(48)), d.final()])).toString();
}
