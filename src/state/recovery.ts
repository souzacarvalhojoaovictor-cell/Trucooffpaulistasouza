/**
 * Pedido 171: recuperação de conta (lado do jogo).
 * - Código de recuperação: gerado no aparelho, mostrado uma vez; no banco fica só o hash (recovery/<uid>).
 * - "Esqueci minha senha": o pedido (usuário + código + chave nova) vai criptografado com a chave pública do
 *   servidor para resetRequests/<id>; o GitHub Actions confere e troca a senha. A senha de verdade nunca sai do aparelho.
 * - Código novo só depois de usar o atual (as regras do banco só aceitam gravar se não houver código ou se ele já foi usado).
 */
import { socialKey } from '../social/socialDb';

export interface ReqDb {
  readonly uid: string;
  get(path: string): Promise<unknown>;
  write(path: string, v: unknown): Promise<void>;
  on(path: string, cb: (v: unknown) => void): () => void;
}

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // sem I, L, O, U (não confunde)
export const normCode = (c: string) => c.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
/** 16 caracteres (80 bits) em 4 grupos: XXXX-XXXX-XXXX-XXXX. */
export function newCode(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  const s = Array.from(b, (x) => ALPHA[x % 32]).join('');
  return s.match(/.{4}/g)!.join('-');
}
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
export async function codeHash(uid: string, code: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`truco-rec:${uid}:${normCode(code)}`)));
}

export type RecState = 'none' | 'active' | 'used';
export async function recoveryState(db: { uid: string; get(p: string): Promise<unknown> }): Promise<RecState> {
  const r = (await db.get(`recovery/${db.uid}`)) as { h?: string; used?: number } | null;
  return !r ? 'none' : r.used ? 'used' : 'active';
}
/** Grava o hash de um código novo e devolve o código (para mostrar uma vez). */
export async function issueCode(db: { uid: string; update(v: Record<string, unknown>): Promise<void> }): Promise<string> {
  const code = newCode();
  await db.update({ [`recovery/${db.uid}`]: { h: await codeHash(db.uid, code), at: Date.now() } });
  return code;
}

// ---------------------------------------------------------------- pedidos
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function sealFor(pubB64: string, payload: unknown): Promise<string> {
  const key = await crypto.subtle.importKey('spki', unb64(pubB64), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  return b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, new TextEncoder().encode(JSON.stringify(payload)))));
}

export type ReqStatus = 'ok' | 'nao' | 'bloqueado' | 'expirado' | 'enviado' | 'negado' | 'erro';
export const STATUS_TEXT: Record<ReqStatus, string> = {
  ok: 'Senha trocada! Já pode entrar com a senha nova.',
  nao: 'Não deu certo: confira o usuário e o código.',
  bloqueado: 'Muitas tentativas erradas para esse usuário. Tente de novo amanhã.',
  expirado: 'O pedido expirou. Faça de novo.',
  enviado: 'Se essa conta tiver um e-mail confirmado, o link chega em alguns minutos.',
  negado: 'Pedido negado.',
  erro: 'Não deu certo agora. Tente de novo mais tarde.',
};

export interface RecConfig { pub?: string; email?: boolean }
export const recoveryConfig = async (db: ReqDb) => ((await db.get('config/recovery')) as RecConfig | null) ?? {};

/** Manda um pedido e avisa quando o servidor responder. Devolve a função para parar de ouvir. */
export async function sendRequest(
  db: ReqDb,
  t: 'code' | 'email' | 'link' | 'admin',
  user: string,
  secret: Record<string, string> | null,
  done: (st: ReqStatus) => void,
): Promise<() => void> {
  const cfg = await recoveryConfig(db);
  if (!cfg.pub) throw new Error('A recuperação de conta ainda não está ligada neste site.');
  const u = user.trim().toLowerCase();
  const id = `${Date.now().toString(36)}${hex(crypto.getRandomValues(new Uint8Array(8)).buffer)}`;
  const enc = secret ? await sealFor(cfg.pub, secret) : undefined;
  await db.write(`resetRequests/${id}`, { by: db.uid, t, user: u, at: Date.now(), ...(enc ? { enc } : {}) });
  return db.on(`resetRequests/${id}`, (v) => {
    const st = (v as { st?: ReqStatus } | null)?.st;
    if (st) done(st);
  });
}
export const newKey = (user: string, password: string) => socialKey(user.trim().toLowerCase(), password);

// ---------------------------------------------------------------- links do e-mail (#redefinir=… / #confirmar-email=…)
export function linkFromHash(h: string): { kind: 'reset'; user: string; token: string } | { kind: 'confirm'; v: string } | null {
  let m = /^#redefinir=([a-z0-9_.-]{3,20})\.([A-Za-z0-9_-]{20,64})$/.exec(h);
  if (m) return { kind: 'reset', user: m[1], token: m[2] };
  m = /^#confirmar-email=([A-Za-z0-9]{1,40}\.[A-Za-z0-9_-]{20,64})$/.exec(h);
  if (m) return { kind: 'confirm', v: m[1] };
  return null;
}
