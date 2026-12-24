/**
 * Conta com usuário e senha (pedido 80): Firebase Auth + Realtime Database, no mesmo projeto do online.
 *
 * - Login: e-mail técnico `usuario@jogadores.truco-paulista.app` e senha DERIVADA da senha do jogo
 *   (PBKDF2 no aparelho; a senha de verdade nunca sai do aparelho).
 * - Save: `saves/<uid>` (só o dono lê e grava), guardado como texto JSON.
 * - Contas antigas (repositório truco-saves): copiadas para `legacy/<id>`, onde o id é o SHA-256 de
 *   usuário + hash PBKDF2 da senha antiga. Só quem sabe a senha chega no id. No primeiro login o
 *   progresso antigo é juntado com o do aparelho (nunca fica o menor).
 * Offline-first: o jogo salva local; ao conectar, junta local + nuvem:
 *   números (moedas, estatísticas) somam o que mudou de cada lado desde a última sincronização;
 *   listas de itens (inventário, conquistas…) viram a união; o resto fica com o lado que mudou.
 */
import { claimAccountChest } from './accountInvite';
import { localDate, migrate, type SaveData } from './store';
import { summarize, type PublicSummary } from './friends';
import type { Duel, DuelResult } from './duel';
import type { Gift } from './presents';
import { doubleCountedCoins } from './rewards';
import { mergeStreak } from './loginStreak';
import { connectSocial, socialLoginLost as loginLost, SERVER_TS, socialConfigured, socialDeleteMe, socialSignIn, socialSignOut, type SocialDb } from '../social/socialDb';
import { logSyncError, flushSyncLog } from './syncLog';
import { APP_VERSION } from '../version';
import { profileOf, publishProfile, register, uidOf } from '../social/social';
import { mergeLegacy } from '../avatar/v2/save';
import { isTestAccount } from '../avatar/v2/flag';

export const cloudConfigured = (): boolean => socialConfigured();

const SESSION_KEY = 'truco-offline:conta';
const BASE_KEY = 'truco-offline:conta:base';
const PENDING_KEY = 'truco-offline:conta:enviando';

export interface Session {
  username: string;
  /** Hash da senha antiga (contas de antes da migração): serve para achar o progresso antigo. */
  hash?: string;
  uid?: string;
  lastSync: string | null;
}

// ---------------------------------------------------------------- senha
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, '0')).join('');
export async function hashPassword(password: string, salt: string, iterations = 150_000): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations }, key, 256);
  return hex(bits);
}
export const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export const normUser = (u: string) => u.trim().toLowerCase();
export const validUser = (u: string) => /^[a-z0-9_.-]{3,20}$/.test(normUser(u));
/** Endereço do progresso antigo: só quem sabe a senha antiga chega nele. */
export async function legacyId(username: string, oldHash: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`truco-legado:${normUser(username)}:${oldHash}`)));
}

// ---------------------------------------------------------------- junção offline-first
type J = unknown;
const isObj = (x: J): x is Record<string, J> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Junta três versões: base (última sincronizada), local e remota. */
export function mergeValue(base: J, local: J, remote: J): J {
  if (remote === undefined) return local;
  if (local === undefined) return remote;
  if (typeof local === 'number' && typeof remote === 'number') {
    // sem base conhecida (primeira junção, depois de sair da conta…) nada se soma: fica o maior
    if (typeof base !== 'number') return Math.max(local, remote);
    return remote + (local - base);
  }
  if (Array.isArray(local) && Array.isArray(remote)) {
    if (local.every((x) => typeof x === 'boolean') && remote.every((x) => typeof x === 'boolean') && local.length === remote.length) return local.map((x, i) => x || (remote[i] as boolean));
    if (local.every((x) => typeof x === 'number') && remote.every((x) => typeof x === 'number')) return JSON.stringify(local) !== JSON.stringify(base) ? local : remote;
    const seen = new Set<string>();
    const out: J[] = [];
    for (const x of [...remote, ...local]) {
      const k = JSON.stringify(x);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(x);
      }
    }
    return out;
  }
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {};
    const out: Record<string, J> = {};
    for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) out[k] = mergeValue(b[k], local[k], remote[k]);
    return out;
  }
  return JSON.stringify(local) !== JSON.stringify(base) ? local : remote;
}

export function mergeSaves(base: SaveData | null, local: SaveData, remote: SaveData): SaveData {
  if (!local.profile) return migrate(remote); // aparelho novo, sem jogo local: fica com a conta
  const m = mergeValue(base ?? {}, local, remote) as SaveData;
  // resgates (pedido 34): o registro é a UNIÃO dos dois lados e nunca diminui;
  // os baús abertos de qualquer lado saem da lista (migrate → reconcile)
  m.rewards = { ...(remote.rewards ?? {}), ...(local.rewards ?? {}) };
  // missões: cada período é um conjunto só; período diferente fica o mais novo
  for (const which of ['daily', 'weekly'] as const) {
    const a = local.missions?.[which];
    const b = remote.missions?.[which];
    if (a && b && a.key !== b.key) m.missions = { ...m.missions, [which]: a.key > b.key ? a : b };
  }
  // desafio diário: fica a tentativa do dia mais recente (números não se somam)
  if (local.daily || remote.daily) m.daily = (local.daily?.date ?? '') >= (remote.daily?.date ?? '') ? local.daily : remote.daily;
  // sequência diária (v1.27): fica o resgate mais recente
  if (local.loginStreak || remote.loginStreak) m.loginStreak = mergeStreak(local.loginStreak, remote.loginStreak);
  // ranqueado: temporadas diferentes não se misturam (fica a mais nova inteira)
  if (local.ranked && remote.ranked && local.ranked.season !== remote.ranked.season) m.ranked = local.ranked.season > remote.ranked.season ? local.ranked : remote.ranked;
  // resgate feito nos dois aparelhos antes de sincronizar: as moedas contam uma vez só
  if (base) m.coins -= doubleCountedCoins(base, local, remote);
  // pedido 227: avatar v2 — a cópia dos avatares antigos que vale é a mais antiga; o visual em uso fica o do aparelho
  if (local.legacyAvatars || remote.legacyAvatars) m.legacyAvatars = mergeLegacy(local.legacyAvatars, remote.legacyAvatars);
  if (local.av2 && remote.av2) m.av2 = { ...m.av2!, eq: local.av2.eq, notice: (Math.min(local.av2.notice, remote.av2.notice) as 0 | 1) };
  const out = migrate({ ...m, version: Math.max(local.version, remote.version) });
  out.coins = Math.max(0, out.coins);
  out.profile = local.profile ?? remote.profile;
  return out;
}

// ---------------------------------------------------------------- sessão
export class CloudError extends Error {}

function storeFor(keep: boolean): Storage | null {
  try {
    return keep ? localStorage : sessionStorage;
  } catch {
    return null;
  }
}
export function getSession(): Session | null {
  for (const st of [storeFor(true), storeFor(false)]) {
    const raw = st?.getItem(SESSION_KEY);
    if (raw) {
      try {
        const s = JSON.parse(raw) as Session;
        // pedido 111.4: sessão antiga só da aba (sem "Manter conectado") passa a ficar salva até tocar em Sair
        if (st !== storeFor(true)) setSession(s, true);
        return s;
      } catch {
        /* ignore */
      }
    }
  }
  return null;
}
function setSession(s: Session, _keep: boolean) {
  // pedido 111.4: o login fica salvo até tocar em "Sair" (o iOS apaga o sessionStorage ao fechar o PWA)
  storeFor(true)?.removeItem(SESSION_KEY);
  storeFor(false)?.removeItem(SESSION_KEY);
  storeFor(true)?.setItem(SESSION_KEY, JSON.stringify(s));
}
function updateSession(patch: Partial<Session>) {
  const cur = getSession();
  if (cur) storeFor(true)?.setItem(SESSION_KEY, JSON.stringify({ ...cur, ...patch }));
}
export function logout() {
  storeFor(true)?.removeItem(SESSION_KEY);
  storeFor(false)?.removeItem(SESSION_KEY);
  try {
    localStorage.removeItem(BASE_KEY);
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
  void socialSignOut().catch(() => undefined);
}
const readLS = (k: string): SaveData | null => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as SaveData) : null;
  } catch {
    return null;
  }
};
const writeLS = (k: string, s: SaveData | null) => {
  try {
    if (s) localStorage.setItem(k, JSON.stringify(s));
    else localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
};
const getBase = () => readLS(BASE_KEY);
const setBase = (s: SaveData) => writeLS(BASE_KEY, s);
const getPending = () => readLS(PENDING_KEY);

/**
 * Pedido 199: login perdido neste aparelho. Na próxima junção a base antiga não vale: nada é subtraído,
 * cada número fica no MAIOR dos dois lados e listas/itens viram a união (o aparelho nunca perde progresso).
 */
const RELOGIN_KEY = 'truco-offline:conta:relogin';
export function markLoginLost() {
  try {
    localStorage.setItem(RELOGIN_KEY, new Date().toISOString());
  } catch {
    /* ignore */
  }
}
const loginWasLost = () => {
  try {
    return !!localStorage.getItem(RELOGIN_KEY);
  } catch {
    return false;
  }
};
const clearLoginLost = () => {
  try {
    localStorage.removeItem(RELOGIN_KEY);
  } catch {
    /* ignore */
  }
};

/** Pedido 199: cópias do save local antes de juntar com a nuvem (a de antes do relogin não é sobrescrita pelas rotineiras). */
export const BACKUP_KEY = 'truco-offline:copia-antes-da-nuvem';
export const BACKUP_RELOGIN_KEY = 'truco-offline:copia-antes-do-relogin';
export function backupLocal(s: SaveData, relogin: boolean) {
  try {
    const v = JSON.stringify({ at: new Date().toISOString(), save: s });
    localStorage.setItem(BACKUP_KEY, v);
    if (relogin) localStorage.setItem(BACKUP_RELOGIN_KEY, v);
  } catch {
    /* sem espaço: segue, a junção nunca diminui o local */
  }
}
const setPending = (s: SaveData | null) => writeLS(PENDING_KEY, s);

// ---------------------------------------------------------------- banco
interface SaveRec {
  u: string;
  data: string;
  at?: unknown;
}
interface LegacyRec {
  u: string;
  data: string;
}

async function readSave(db: SocialDb): Promise<SaveData | null> {
  const r = (await db.get(`saves/${db.uid}`)) as SaveRec | null;
  return r?.data ? migrate(JSON.parse(r.data) as SaveData) : null;
}
async function readLegacy(db: SocialDb, username: string, oldHash: string): Promise<SaveData | null> {
  const r = (await db.get(`legacy/${await legacyId(username, oldHash)}`)) as LegacyRec | null;
  return r?.data && r.u === normUser(username) ? migrate(JSON.parse(r.data) as SaveData) : null;
}
/** Hash antigo a partir da senha (só para contas que existiam no truco-saves). */
async function oldHashOf(db: SocialDb, username: string, password: string): Promise<string | null> {
  const s = (await db.get(`legacySalt/${normUser(username)}`)) as { salt: string; iter: number } | null;
  return s ? hashPassword(password, s.salt, s.iter) : null;
}

/** Entra no Firebase. Conta antiga ainda sem login no Firebase: cria, mas só fica se a senha antiga conferir. */
async function signIn(username: string, password: string): Promise<{ db: SocialDb; legacy: SaveData | null; oldHash: string | null }> {
  const user = normUser(username);
  let created = false;
  let db: SocialDb;
  try {
    db = await socialSignIn(user, password, false);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    if (/network|unavailable/.test(code)) throw new CloudError('Sem conexão. Tente de novo.');
    try {
      db = await socialSignIn(user, password, true);
      created = true;
    } catch {
      throw new CloudError('Usuário ou senha incorretos.');
    }
  }
  // falha de rede aqui não pode virar "conta sem progresso antigo"
  let oldHash: string | null;
  let legacy: SaveData | null;
  try {
    oldHash = await oldHashOf(db, user, password);
    legacy = oldHash ? await readLegacy(db, user, oldHash) : null;
  } catch {
    if (created) await socialDeleteMe().catch(() => undefined);
    else await socialSignOut().catch(() => undefined);
    throw new CloudError('Sem conexão. Tente de novo.');
  }
  if (created && !legacy) {
    await socialDeleteMe().catch(() => undefined);
    throw new CloudError('Usuário ou senha incorretos.');
  }
  return { db, legacy, oldHash };
}

// ---------------------------------------------------------------- ações
/** Cria a conta enviando o progresso local atual. */
export async function createAccount(username: string, password: string, local: SaveData, keep: boolean): Promise<SaveData> {
  if (!cloudConfigured()) throw new CloudError('Contas ainda não configuradas neste site.');
  if (!validUser(username)) throw new CloudError('Usuário: 3 a 20 letras, números, ponto, traço ou _.');
  if (password.length < 4) throw new CloudError('Senha: pelo menos 4 caracteres.');
  const user = normUser(username);
  let db: SocialDb;
  try {
    db = await socialSignIn(user, password, true);
  } catch {
    throw new CloudError('Esse usuário já existe.');
  }
  // usuário de conta antiga ou já registrado por outra pessoa
  const taken = (await db.get(`legacySalt/${user}`)) || ((await db.get(`names/${user}`)) && (await db.get(`names/${user}`)) !== db.uid) || (await readSave(db));
  if (taken) {
    if (!(await readSave(db))) await socialDeleteMe().catch(() => undefined);
    else await socialSignOut().catch(() => undefined);
    throw new CloudError('Esse usuário já existe.');
  }
  await register(db, user);
  // pedido 169: o progresso deste aparelho vai inteiro para a conta nova, com o baú de boas-vindas (uma vez só)
  local = claimAccountChest(local);
  await db.update({ [`saves/${db.uid}`]: { u: user, data: JSON.stringify(local), at: SERVER_TS } });
  const now = new Date().toISOString();
  setSession({ username: user, uid: db.uid, lastSync: now }, keep);
  setBase(local);
  await publish(db, user, local);
  return local;
}

/** Confere a senha da conta (pedido 74: antes de ativar amigos/ranking global neste aparelho). */
export async function verifyPassword(username: string, password: string): Promise<boolean> {
  if (!cloudConfigured()) return false;
  try {
    await signIn(username, password);
    return true;
  } catch {
    return false;
  }
}

/** Entra e junta o progresso deste aparelho com o da conta (primeiro login envia o local). */
export async function login(username: string, password: string, local: SaveData, keep: boolean): Promise<SaveData> {
  if (!cloudConfigured()) throw new CloudError('Contas ainda não configuradas neste site.');
  const user = normUser(username);
  const { db, oldHash } = await signIn(user, password);
  await register(db, user).catch(() => undefined);
  setSession({ username: user, uid: db.uid, ...(oldHash ? { hash: oldHash } : {}), lastSync: null }, keep);
  backupLocal(local, true);
  try {
    localStorage.removeItem(BASE_KEY); // primeira junção neste aparelho: nada se soma, fica o maior
  } catch {
    /* ignore */
  }
  return sync(local);
}

/** Sincroniza: junta base/local/nuvem, grava na nuvem e devolve o save juntado. */
export async function sync(local: SaveData): Promise<SaveData> {
  const ses = getSession();
  if (!ses || !cloudConfigured()) return local;
  const db = await connectSocial().catch(() => null);
  // pedido 111.4: sem conexão / Firebase sem a conta neste momento NÃO tira o login (só "Sair" tira)
  if (!db) {
    // pedido 198: sem o login da conta neste aparelho nada sincroniza (nem o perfil público) — registra e avisa
    const lost = loginLost();
    if (lost) markLoginLost();
    logSyncError('conectar', lost ? 'login da conta perdido neste aparelho' : 'sem conexão', APP_VERSION);
    throw new CloudError(lost ? 'Sessão da conta perdida neste aparelho: entre de novo para sincronizar progresso e perfil.' : 'Sem conexão com a conta agora. Tente sincronizar de novo depois.');
  }
  if (ses.uid && ses.uid !== db.uid) {
    // aparelho entrou em outra conta no Firebase: a sessão do jogo não vale mais
    logout();
    throw new CloudError('Sessão expirada: entre de novo na conta.');
  }
  if (!ses.uid) updateSession({ uid: db.uid });
  let remote = await readSave(db);
  // conta que veio do truco-saves e ainda não foi juntada: o progresso antigo entra como nuvem
  const fromLegacy = !remote && !!ses.hash;
  // erro de leitura aqui NÃO pode virar "sem progresso antigo": tenta de novo depois, sem gravar nada
  if (fromLegacy) remote = await readLegacy(db, ses.username, ses.hash!).catch(() => {
    throw new CloudError('Sem conexão. Tente de novo.');
  });
  let merged: SaveData;
  const relogin = loginWasLost();
  backupLocal(local, relogin);
  if (!remote) merged = { ...local, syncRev: newSalt().slice(0, 12) };
  else {
    // envio anterior que chegou na nuvem mas cuja resposta se perdeu: a base é o que foi enviado
    const pending = getPending();
    // pedido 199: depois de login perdido, sem base (maior valor de cada lado + união dos itens)
    const base = relogin ? null : pending && remote.syncRev && pending.syncRev === remote.syncRev ? pending : getBase();
    merged = { ...mergeSaves(base, local, remote), syncRev: newSalt().slice(0, 12) };
  }
  setPending(merged);
  try {
    await db.update({ [`saves/${db.uid}`]: { u: ses.username, data: JSON.stringify(merged), at: SERVER_TS } });
  } catch (e) {
    logSyncError('save', e, APP_VERSION);
    throw e;
  }
  setBase(merged);
  setPending(null);
  if (relogin) clearLoginLost();
  updateSession({ lastSync: new Date().toISOString() });
  // já está em saves/<uid>: o progresso antigo sai do banco (pedido 80, limpeza)
  if (ses.hash) {
    await db.update({ [`legacy/${await legacyId(ses.username, ses.hash)}`]: null, [`legacySalt/${normUser(ses.username)}`]: null }).catch(() => undefined);
    updateSession({ hash: undefined });
  }
  await publish(db, ses.username, merged).catch((e) => logSyncError('perfil', e, APP_VERSION));
  void flushSyncLog(db, ses.username);
  return merged;
}

/** Pedido 198: regrava o perfil público agora (ao abrir o jogo e quando muda equipado, coleção ou título). */
export async function publishMine(s: SaveData): Promise<void> {
  if (isTestAccount()) return; // pedido 227: conta de teste fora do ranking diário e das estatísticas públicas
  const ses = getSession();
  if (!ses || !cloudConfigured() || !s.profile) return;
  const db = await connectSocial().catch(() => null);
  if (!db) {
    if (loginLost()) markLoginLost();
    if (loginLost()) logSyncError('perfil', 'login da conta perdido neste aparelho', APP_VERSION);
    return;
  }
  try {
    await publishProfile(db, summarize(ses.username, s, localDate()));
  } catch (e) {
    logSyncError('perfil', e, APP_VERSION);
    return;
  }
  void flushSyncLog(db, ses.username);
}

/** Perfil público (sem Primeira Dama) e linha do desafio do dia. */
async function publish(db: SocialDb, username: string, s: SaveData) {
  if (!s.profile) return;
  await publishProfile(db, summarize(username, s, localDate()));
  if (s.daily && s.daily.date === localDate()) {
    // pedido 110: o ranking do dia mostra o visual que a pessoa equipou (exclusivos inclusive)
    const pub = { avatar: s.profile.avatar, frame: s.equipped?.frame ?? 'frame:nenhuma' };
    await db.update({ [`daily/${s.daily.date}/${db.uid}`]: { u: username, n: s.profile.name, a: pub.avatar, f: pub.frame ?? null, s: s.daily.score } });
  }
}

// ---------------------------------------------------------------- ranking do desafio diário
export interface RankRow {
  username: string;
  name: string;
  avatar: string;
  frame?: string;
  score: number;
}
const RANK_KEY = 'truco-offline:ranking-dia';

/** Ranking do desafio do dia. Guarda o resultado para a coroa. */
export async function dailyRanking(date: string, max = 40): Promise<RankRow[]> {
  if (!cloudConfigured()) return [];
  const db = await connectSocial().catch(() => null);
  if (!db) return [];
  const raw = (await db.top(`daily/${date}`, 's', max)) as Record<string, { u: string; n: string; a: string; f?: string; s: number }>;
  const out = Object.values(raw)
    .map((r) => ({ username: r.u, name: r.n, avatar: r.a, frame: r.f ?? undefined, score: r.s }) as RankRow)
    .sort((a, b) => b.score - a.score);
  try {
    localStorage.setItem(RANK_KEY, JSON.stringify({ date, top: out[0]?.username ?? null }));
  } catch {
    /* ignore */
  }
  return out;
}

/** Coroa do dia: este jogador ficou em 1º no último ranking lido de hoje. */
export function hasDailyCrown(today: string): boolean {
  try {
    const j = JSON.parse(localStorage.getItem(RANK_KEY) ?? 'null') as { date: string; top: string | null } | null;
    const me = getSession()?.username;
    return !!j && !!me && j.date === today && j.top === me;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- amigos (pedido 32.6)
async function needDb(): Promise<SocialDb> {
  const db = cloudConfigured() ? await connectSocial().catch(() => null) : null;
  if (!db) throw new CloudError('Entre na sua conta (Perfil) e conecte-se à internet.');
  return db;
}

/** Resumo público de uma conta (nunca senha). null = conta não existe. Quem vê de fora nunca vê a Primeira Dama. */
export async function fetchSummary(username: string): Promise<PublicSummary | null> {
  if (!validUser(username)) return null;
  const db = await needDb();
  const uid = await uidOf(db, normUser(username));
  return uid ? profileOf(db, uid) : null;
}

// ---------------------------------------------------------------- código único no jogo inteiro (pedido 57)
/** Trava global: só a primeira conta grava `codeClaims/<hash>` (as regras recusam sobrescrever). */
export async function claimGlobalCode(hash: string, username: string): Promise<'ok' | 'taken'> {
  const db = await needDb();
  const by = normUser(username);
  try {
    await db.update({ [`codeClaims/${hash}`]: { by, uid: db.uid, at: SERVER_TS } });
    return 'ok';
  } catch {
    const cur = (await db.get(`codeClaims/${hash}`)) as { by?: string } | null;
    if (!cur) throw new CloudError('Não deu para validar o código agora.');
    return cur.by === by ? 'ok' : 'taken';
  }
}

// ---------------------------------------------------------------- duelos (pedido 32.7)
/** Duelos em que eu estou (como desafiante ou desafiado). */
export async function listDuels(me: string, max = 60): Promise<Duel[]> {
  const db = cloudConfigured() ? await connectSocial().catch(() => null) : null;
  if (!db) return [];
  const ids = Object.keys(((await db.get(`duelBox/${me}`)) as Record<string, true> | null) ?? {}).slice(-max);
  const got = await Promise.all(ids.map((id) => db.get(`duels/${id}`).catch(() => null) as Promise<Duel | null>));
  return got.filter((d): d is Duel => !!d).map((d) => ({ ...d, results: d.results ?? {} })).sort((a, b) => b.created.localeCompare(a.created));
}

/** Grava meu resultado no duelo (cria o duelo se for o desafiante). */
export async function saveDuelResult(duel: Duel, me: string, result: DuelResult): Promise<Duel> {
  const db = await needDb();
  const cur = (await db.get(`duels/${duel.id}`)) as Duel | null;
  const next: Duel = { ...(cur ?? duel), results: { ...(cur?.results ?? {}), [me]: result } };
  await db.update({ [`duels/${duel.id}`]: next, [`duelBox/${next.from}/${duel.id}`]: true, [`duelBox/${next.to}/${duel.id}`]: true });
  return next;
}

// ---------------------------------------------------------------- presentes (pedido 32.9)
export async function sendGift(g: Gift): Promise<void> {
  if (isTestAccount()) throw new CloudError('Conta de teste não pode presentear nem transferir.');
  const db = await needDb();
  await db.update({ [`giftBox/${g.to}/${g.id}`]: g });
}
/** Presentes endereçados a mim (os já resgatados são filtrados pelo registro de prêmios). */
export async function listGifts(me: string, max = 40): Promise<Gift[]> {
  const db = me && cloudConfigured() ? await connectSocial().catch(() => null) : null;
  if (!db) return [];
  const all = Object.values(((await db.get(`giftBox/${me}`)) as Record<string, Gift> | null) ?? {});
  return all.filter((g) => g.to === me).slice(-max);
}
