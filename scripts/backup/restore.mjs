// Pedido 170: restauração a partir de um backup (.trb).
//
//   Ver o que tem (não escreve nada):
//     node scripts/backup/restore.mjs AAAA-MM-DD.trb --info
//   Restaurar SÓ UMA CONTA (casos individuais) — mostra o que vai gravar; só grava com --confirm:
//     node scripts/backup/restore.mjs AAAA-MM-DD.trb --user nome --to <URL do banco> [--confirm]
//   Restaurar O BANCO INTEIRO de uma data (substitui tudo!) — só grava com --confirm:
//     node scripts/backup/restore.mjs AAAA-MM-DD.trb --full --to <URL do banco> [--confirm]
//
// Ambiente: BACKUP_PASSWORD; para o banco real também FIREBASE_SERVICE_ACCOUNT.
// Para testar numa CÓPIA: --to "http://127.0.0.1:9000/?ns=copia" (emulador do Firebase) — sem credencial.
import { readFileSync } from 'node:fs';
import { accessToken, client } from './fbdb.mjs';
import { decrypt } from './crypt.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const has = (k) => args.includes(k);
const file = args[0];
if (!file) throw new Error('Informe o arquivo .trb');
const pass = process.env.BACKUP_PASSWORD;
if (!pass) throw new Error('Falta BACKUP_PASSWORD.');
const dump = JSON.parse(decrypt(readFileSync(file), pass));
const data = dump.data ?? {};
const n = (k) => Object.keys(data[k] ?? {}).length;
console.log(`backup de ${dump.at} (${dump.source}): contas=${n('users')} saves=${n('saves')} amigos=${n('friends')} duelos=${n('duels')}`);

/** Tudo que pertence a uma conta (pelo uid e pelo nome de usuário). */
export function userSlice(data, username) {
  const user = username.trim().toLowerCase();
  const uid = data.names?.[user];
  if (!uid) throw new Error(`Usuário "${user}" não existe neste backup.`);
  const out = {};
  const put = (path, v) => { if (v !== undefined && v !== null) out[path] = v; };
  put(`names/${user}`, uid);
  for (const k of ['users', 'profiles', 'saves', 'friends', 'requests', 'outbox', 'unfriended', 'notes']) put(`${k}/${uid}`, data[k]?.[uid]);
  for (const k of ['invites', 'duelBox', 'giftBox']) put(`${k}/${user}`, data[k]?.[user]);
  for (const k of ['ranking', 'daily']) for (const [period, rows] of Object.entries(data[k] ?? {})) put(`${k}/${period}/${uid}`, rows?.[uid]);
  // amizade é dos dois lados: o lado do amigo também volta
  for (const other of Object.keys(data.friends?.[uid] ?? {})) put(`friends/${other}/${uid}`, data.friends?.[other]?.[uid]);
  for (const [id, d] of Object.entries(data.duels ?? {})) if (JSON.stringify(d).includes(`"${user}"`)) put(`duels/${id}`, d);
  return { uid, updates: out };
}

if (has('--info')) process.exit(0);
const to = opt('--to');
if (!to) throw new Error('Informe --to <URL do banco ou da cópia>.');
const local = /^http:\/\/(127\.0\.0\.1|localhost)/.test(to);
const db = client(to, local ? null : await accessToken(process.env.FIREBASE_SERVICE_ACCOUNT ?? (() => { throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.'); })()));

if (opt('--user')) {
  const { uid, updates } = userSlice(data, opt('--user'));
  console.log(`conta ${opt('--user')} (uid ${uid}): ${Object.keys(updates).length} caminhos`);
  for (const p of Object.keys(updates)) console.log('  ', p);
  if (!has('--confirm')) { console.log('Nada gravado (simulação). Rode de novo com --confirm.'); process.exit(0); }
  await db.patch('', updates); // grava só esses caminhos; o resto do banco não muda
  console.log('ok: conta restaurada.');
} else if (has('--full')) {
  if (!has('--confirm')) { console.log(`Simulação: substituiria o banco INTEIRO em ${to}. Rode com --confirm.`); process.exit(0); }
  await db.put('', data);
  console.log('ok: banco inteiro restaurado.');
} else {
  throw new Error('Use --info, --user <nome> ou --full.');
}
