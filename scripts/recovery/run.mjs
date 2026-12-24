// Pedido 171: recuperação de conta, processada pelo GitHub Actions com a credencial de serviço (a mesma do backup).
// Lê os pedidos em resetRequests/<id> e troca a senha no Firebase Auth. O jogo nunca vê esta credencial.
//
//  t = 'code'  : usuário + código de recuperação (+ chave nova) — criptografado com a chave pública
//  t = 'email' : usuário → se houver e-mail confirmado, manda um link de troca (vale 1 h)
//  t = 'link'  : usuário + token do link (+ chave nova), criptografado
//  t = 'admin' : só a conta souza (names/souza); usuário + chave nova, criptografado
//  e-mail      : emailReq/<uid> → manda link de confirmação; emailConfirm/<id> → confirma (recoveryEmail/<uid>)
//
// "Chave nova" = a senha do Firebase derivada da senha nova no aparelho (PBKDF2); a senha de verdade nunca sai do aparelho.
// Ambiente: FIREBASE_SERVICE_ACCOUNT, FIREBASE_DATABASE_URL, BACKUP_PASSWORD (protege a chave privada guardada no banco),
//           SITE_URL, opcional SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM (sem eles, o e-mail fica desligado).
//           Testes: AUTH_EMULATOR=127.0.0.1:9099 e PROJECT_ID (sem credencial).
import { constants, createHash, generateKeyPairSync, privateDecrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { accessToken, client } from '../backup/fbdb.mjs';
import { decrypt, encrypt } from '../backup/crypt.mjs';
import { sendMail } from './smtp.mjs';

const env = process.env;
const LOG = (...a) => console.log(new Date().toISOString(), ...a);
const sha = (s) => createHash('sha256').update(s).digest('hex');
const eqHex = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const codeHash = (uid, code) => sha(`truco-rec:${uid}:${normCode(code)}`);
export const normCode = (c) => String(c).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const MAX_FAIL = 5; // tentativas erradas por usuário em 24 h
const DAY = 24 * 3600 * 1000;
const MAX_MAIL_DAY = 3;

export async function run({ db, setPassword, mail, site, now = Date.now(), pass }) {
  const out = { done: 0 };
  // ---- chave do servidor (gerada uma vez; a privada fica no banco, criptografada com BACKUP_PASSWORD)
  let privPem;
  const stored = await db.get('recoveryKeys/priv');
  if (stored) privPem = decrypt(Buffer.from(stored, 'base64'), pass);
  else {
    const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    privPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
    await db.put('recoveryKeys/priv', encrypt(privPem, pass).toString('base64'));
    await db.put('config/recovery/pub', publicKey.export({ type: 'spki', format: 'der' }).toString('base64'));
    LOG('chave nova da recuperação criada');
  }
  await db.patch('config/recovery', { email: !!mail, at: now });
  const open = (enc) => JSON.parse(privateDecrypt({ key: privPem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(enc, 'base64')).toString());
  const uidOf = async (user) => (typeof user === 'string' && /^[a-z0-9_.-]{3,20}$/.test(user) ? (await db.get(`names/${user}`)) : null);
  const status = (id, st) => db.patch(`resetRequests/${id}`, { st, done: now, enc: null, user: null });

  // ---- limite de tentativas por usuário
  const attempts = async (uid) => {
    const a = (await db.get(`recoveryAttempts/${uid}`)) ?? {};
    return now - (a.since ?? 0) > DAY ? { since: now, fail: 0, mail: 0 } : { since: a.since, fail: a.fail ?? 0, mail: a.mail ?? 0 };
  };
  const putAttempts = (uid, a) => db.put(`recoveryAttempts/${uid}`, a);

  const reqs = (await db.get('resetRequests')) ?? {};
  const ids = Object.keys(reqs).filter((id) => !reqs[id].st).slice(0, 200);
  for (const id of ids) {
    const r = reqs[id];
    try {
      if (now - (r.at ?? 0) > DAY) { await status(id, 'expirado'); continue; }
      const uid = await uidOf(r.user);
      if (r.t === 'admin') {
        const souza = await db.get('names/souza');
        const p = open(r.enc);
        if (!souza || r.by !== souza || !uid || !/^[0-9a-f]{64}$/.test(p.key)) { await status(id, 'negado'); continue; }
        await setPassword(uid, p.key);
        await status(id, 'ok');
        LOG('senha redefinida manualmente', r.user);
      } else if (r.t === 'code') {
        if (!uid) { await status(id, 'nao'); continue; }
        const a = await attempts(uid);
        if (a.fail >= MAX_FAIL) { await status(id, 'bloqueado'); continue; }
        const p = open(r.enc);
        const rec = await db.get(`recovery/${uid}`);
        if (!rec?.h || !/^[0-9a-f]{64}$/.test(p.key ?? '') || !eqHex(rec.h, codeHash(uid, p.code ?? ''))) {
          a.fail++;
          await putAttempts(uid, a);
          await status(id, a.fail >= MAX_FAIL ? 'bloqueado' : 'nao');
          continue;
        }
        await setPassword(uid, p.key);
        // o código foi usado: deixa de valer (o jogo oferece gerar outro)
        await db.put(`recovery/${uid}`, { used: now, at: rec.at ?? now });
        await putAttempts(uid, { since: now, fail: 0, mail: a.mail });
        await status(id, 'ok');
        LOG('senha trocada com o código');
      } else if (r.t === 'email') {
        // a resposta é sempre a mesma (não revela se a conta tem e-mail)
        const em = uid ? await db.get(`recoveryEmail/${uid}`) : null;
        if (uid && em?.email && mail) {
          const a = await attempts(uid);
          if (a.mail < MAX_MAIL_DAY) {
            a.mail++;
            await putAttempts(uid, a);
            const token = randomBytes(24).toString('base64url');
            await db.put(`emailReset/${uid}`, { h: sha(token), exp: now + 3600 * 1000 });
            await mail(em.email, 'Truco Paulista: trocar a senha', `Para trocar a senha da conta "${r.user}", abra este link (vale 1 hora):\n\n${site}#redefinir=${r.user}.${token}\n\nSe não foi você, ignore este e-mail: nada muda na sua conta.`);
          }
        }
        await status(id, 'enviado');
      } else if (r.t === 'link') {
        if (!uid) { await status(id, 'nao'); continue; }
        const p = open(r.enc);
        const er = await db.get(`emailReset/${uid}`);
        if (!er?.h || er.exp < now || !/^[0-9a-f]{64}$/.test(p.key ?? '') || !eqHex(er.h, sha(String(p.token ?? '')))) { await status(id, 'nao'); continue; }
        await setPassword(uid, p.key);
        await db.put(`emailReset/${uid}`, null);
        await status(id, 'ok');
        LOG('senha trocada pelo link do e-mail');
      } else await status(id, 'nao');
      out.done++;
    } catch (e) {
      LOG('pedido com erro', id, String(e).slice(0, 160));
      await status(id, 'erro').catch(() => undefined);
    }
  }

  // ---- e-mail opcional: confirmação
  if (mail) {
    const ereq = (await db.get('emailReq')) ?? {};
    for (const [uid, q] of Object.entries(ereq)) {
      try {
        await db.put(`emailReq/${uid}`, null);
        if (typeof q?.email !== 'string' || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(q.email)) continue;
        const a = await attempts(uid);
        if (a.mail >= MAX_MAIL_DAY) continue;
        a.mail++;
        await putAttempts(uid, a);
        const token = randomBytes(24).toString('base64url');
        await db.put(`emailPending/${uid}`, { email: q.email, h: sha(token), exp: now + 2 * DAY });
        await mail(q.email, 'Truco Paulista: confirme seu e-mail', `Para usar este e-mail na recuperação da sua conta do Truco Paulista, abra o link:\n\n${site}#confirmar-email=${uid}.${token}\n\nSe não foi você, ignore: o e-mail não será usado.`);
      } catch (e) {
        LOG('e-mail com erro', String(e).slice(0, 160));
      }
    }
  }
  const conf = (await db.get('emailConfirm')) ?? {};
  for (const [id, c] of Object.entries(conf)) {
    await db.put(`emailConfirm/${id}`, null);
    const [uid, token] = String(c?.v ?? '').split('.');
    if (!uid || !token) continue;
    const pend = await db.get(`emailPending/${uid}`);
    if (!pend?.h || pend.exp < now || !eqHex(pend.h, sha(token))) continue;
    await db.put(`recoveryEmail/${uid}`, { email: pend.email, at: now });
    await db.put(`emailPending/${uid}`, null);
    LOG('e-mail confirmado');
  }
  // ---- limpeza: pedidos respondidos há mais de 1 dia
  for (const [id, r] of Object.entries(reqs)) if (r.st && now - (r.done ?? 0) > DAY) await db.put(`resetRequests/${id}`, null);
  return out;
}

// ---------------------------------------------------------------- execução
if (import.meta.url === `file://${process.argv[1]}`) {
  const emu = env.AUTH_EMULATOR;
  const token = emu ? null : await accessToken(env.FIREBASE_SERVICE_ACCOUNT, 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform');
  const projectId = env.PROJECT_ID || JSON.parse(env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
  const db = client(env.FIREBASE_DATABASE_URL, token);
  const idt = emu ? `http://${emu}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com';
  const setPassword = async (uid, key) => {
    const r = await fetch(`${idt}/v1/projects/${projectId}/accounts:update`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token ?? 'owner'}` },
      body: JSON.stringify({ localId: uid, password: key }),
    });
    if (!r.ok) throw new Error(`auth: ${r.status} ${(await r.text()).slice(0, 160)}`);
  };
  const mail = env.SMTP_USER && env.SMTP_PASS ? (to, subject, text) => sendMail({ host: env.SMTP_HOST || 'smtp.gmail.com', port: Number(env.SMTP_PORT || 465), user: env.SMTP_USER, pass: env.SMTP_PASS, from: env.SMTP_FROM || env.SMTP_USER }, to, subject, text) : null;
  const out = await run({ db, setPassword, mail, site: env.SITE_URL, pass: env.BACKUP_PASSWORD });
  LOG(`ok: ${out.done} pedido(s)`);
}
