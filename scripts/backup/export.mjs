// Pedido 170: exporta o banco inteiro, criptografa e grava em <dir>/AAAA-MM-DD.trb (horário de Brasília).
// Uso (no workflow): node scripts/backup/export.mjs <pasta>
// Ambiente: FIREBASE_SERVICE_ACCOUNT, FIREBASE_DATABASE_URL, BACKUP_PASSWORD
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { accessToken, client } from './fbdb.mjs';
import { decrypt, encrypt } from './crypt.mjs';

const dir = process.argv[2] ?? 'backups';
const { FIREBASE_SERVICE_ACCOUNT: sa, FIREBASE_DATABASE_URL: url, BACKUP_PASSWORD: pass } = process.env;
if (!sa || !url || !pass) throw new Error('Faltam secrets: FIREBASE_SERVICE_ACCOUNT, FIREBASE_DATABASE_URL, BACKUP_PASSWORD.');

const db = client(url, await accessToken(sa));
const data = await db.get('');
if (!data || typeof data !== 'object') throw new Error('Banco vazio ou ilegível: backup NÃO gravado.');
const json = JSON.stringify({ v: 1, at: new Date().toISOString(), source: new URL(url).host, data });
const enc = encrypt(json, pass);
// confere antes de gravar: o arquivo abre com a senha e tem o mesmo conteúdo
if (decrypt(enc, pass) !== json) throw new Error('Conferência do arquivo falhou.');
const day = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10); // dia em Brasília
mkdirSync(dir, { recursive: true });
const file = join(dir, `${day}.trb`);
writeFileSync(file, enc);
const count = (k) => Object.keys(data[k] ?? {}).length;
console.log(`ok ${file} — ${(enc.length / 1024).toFixed(1)} KB; contas=${count('users')} saves=${count('saves')} amigos=${count('friends')} duelos=${count('duels')}`);
