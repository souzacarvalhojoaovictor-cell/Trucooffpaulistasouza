/**
 * Conta com usuário e senha, com os dados guardados num repositório SEPARADO no GitHub
 * (um arquivo por usuário: users/<usuario>.json), via API de conteúdo.
 *
 * Configuração (no build, vinda dos "Secrets and variables" do GitHub Actions):
 *   VITE_SAVES_REPO  = "dono/truco-saves"
 *   VITE_SAVES_TOKEN = token fine-grained com permissão só de Contents (leitura e escrita) nesse repositório
 *
 * Senha: guardada só como hash PBKDF2-SHA256 com salt aleatório (nunca em texto).
 * Offline-first: o jogo salva local; ao conectar, junta local + nuvem:
 *   números (moedas, estatísticas) somam o que mudou de cada lado desde a última sincronização;
 *   listas de itens (inventário, conquistas…) viram a união; o resto fica com o lado que mudou.
 */
import { localDate, migrate, type SaveData } from './store';
import { summarize, stripDama, type PublicSummary } from './friends';
import { duelFile, duelInvolves, type Duel, type DuelResult } from './duel';
import { giftFile, giftIsFor, type Gift } from './presents';
import { doubleCountedCoins } from './rewards';
import { mergeStreak } from './loginStreak';

const REPO = (import.meta.env.VITE_SAVES_REPO as string | undefined) ?? '';
const TOKEN = (import.meta.env.VITE_SAVES_TOKEN as string | undefined) ?? '';
export const cloudConfigured = (): boolean => !!REPO && !!TOKEN;

const SESSION_KEY = 'truco-offline:conta';
const BASE_KEY = 'truco-offline:conta:base';
const PENDING_KEY = 'truco-offline:conta:enviando';
const ITER = 150_000;

export interface Session {
  username: string;
  /** Prova de login guardada no aparelho (o hash, não a senha). */
  hash: string;
  lastSync: string | null;
}

export interface UserFile {
  username: string;
  salt: string;
  hash: string;
  iterations: number;
  createdAt: string;
  updatedAt: string;
  save: SaveData;
}

// ---------------------------------------------------------------- senha
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, '0')).join('');
export async function hashPassword(password: string, salt: string, iterations = ITER): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations }, key, 256);
  return hex(bits);
}
export const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export const normUser = (u: string) => u.trim().toLowerCase();
export const validUser = (u: string) => /^[a-z0-9_.-]{3,20}$/.test(normUser(u));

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
  const out = migrate({ ...m, version: Math.max(local.version, remote.version) });
  out.coins = Math.max(0, out.coins);
  out.profile = local.profile ?? remote.profile;
  return out;
}

// ---------------------------------------------------------------- GitHub
const api = (path: string) => `https://api.github.com/repos/${REPO}/contents/${path}`;
const headers = () => ({ Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
const userPath = (u: string) => `users/${normUser(u)}.json`;

export class CloudError extends Error {}

async function readUser(username: string): Promise<{ file: UserFile; sha: string } | null> {
  const r = await fetch(`${api(userPath(username))}?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new CloudError(r.status === 401 || r.status === 403 ? 'Acesso aos dados recusado (token).' : `Erro ${r.status} ao ler a conta.`);
  const j = (await r.json()) as { content: string; sha: string };
  return { file: JSON.parse(unb64(j.content)) as UserFile, sha: j.sha };
}

async function writeUser(file: UserFile, sha?: string): Promise<string> {
  const r = await fetch(api(userPath(file.username)), {
    method: 'PUT',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `save ${file.username}`, content: b64(JSON.stringify(file, null, 1)), ...(sha ? { sha } : {}) }),
  });
  if (r.status === 409 || r.status === 422) throw new CloudError('conflito');
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao salvar a conta.`);
  return ((await r.json()) as { content: { sha: string } }).content.sha;
}

// ---------------------------------------------------------------- sessão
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
        return JSON.parse(raw) as Session;
      } catch {
        /* ignore */
      }
    }
  }
  return null;
}
function setSession(s: Session, keep: boolean) {
  storeFor(true)?.removeItem(SESSION_KEY);
  storeFor(false)?.removeItem(SESSION_KEY);
  storeFor(keep)?.setItem(SESSION_KEY, JSON.stringify(s));
}
function updateSession(patch: Partial<Session>) {
  const keep = !!storeFor(true)?.getItem(SESSION_KEY);
  const cur = getSession();
  if (cur) storeFor(keep)?.setItem(SESSION_KEY, JSON.stringify({ ...cur, ...patch }));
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
}
function getBase(): SaveData | null {
  try {
    const raw = localStorage.getItem(BASE_KEY);
    return raw ? (JSON.parse(raw) as SaveData) : null;
  } catch {
    return null;
  }
}
function getPending(): SaveData | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as SaveData) : null;
  } catch {
    return null;
  }
}
function setPending(s: SaveData | null) {
  try {
    if (s) localStorage.setItem(PENDING_KEY, JSON.stringify(s));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}
function setBase(s: SaveData) {
  try {
    localStorage.setItem(BASE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------- ações
/** Cria a conta enviando o progresso local atual. */
export async function createAccount(username: string, password: string, local: SaveData, keep: boolean): Promise<SaveData> {
  if (!cloudConfigured()) throw new CloudError('Contas ainda não configuradas neste site.');
  if (!validUser(username)) throw new CloudError('Usuário: 3 a 20 letras, números, ponto, traço ou _.');
  if (password.length < 4) throw new CloudError('Senha: pelo menos 4 caracteres.');
  if (await readUser(username)) throw new CloudError('Esse usuário já existe.');
  const salt = newSalt();
  const hash = await hashPassword(password, salt);
  const now = new Date().toISOString();
  await writeUser({ username: normUser(username), salt, hash, iterations: ITER, createdAt: now, updatedAt: now, save: local });
  setSession({ username: normUser(username), hash, lastSync: now }, keep);
  setBase(local);
  return local;
}

/** Confere a senha da conta (pedido 74: antes de ativar amigos/ranking global neste aparelho). */
export async function verifyPassword(username: string, password: string): Promise<boolean> {
  if (!cloudConfigured()) return false;
  const got = await readUser(username);
  if (!got) return false;
  return (await hashPassword(password, got.file.salt, got.file.iterations || ITER)) === got.file.hash;
}

/** Entra e junta o progresso deste aparelho com o da conta (primeiro login envia o local). */
export async function login(username: string, password: string, local: SaveData, keep: boolean): Promise<SaveData> {
  if (!cloudConfigured()) throw new CloudError('Contas ainda não configuradas neste site.');
  const got = await readUser(username);
  if (!got) throw new CloudError('Usuário ou senha incorretos.');
  const hash = await hashPassword(password, got.file.salt, got.file.iterations || ITER);
  if (hash !== got.file.hash) throw new CloudError('Usuário ou senha incorretos.');
  setSession({ username: normUser(username), hash, lastSync: null }, keep);
  return sync(local);
}

/** Sincroniza: junta base/local/nuvem, grava na nuvem e devolve o save juntado. */
export async function sync(local: SaveData, tries = 3): Promise<SaveData> {
  const ses = getSession();
  if (!ses || !cloudConfigured()) return local;
  const got = await readUser(ses.username);
  if (!got || got.file.hash !== ses.hash) {
    logout();
    throw new CloudError('Sessão expirada: entre de novo na conta.');
  }
  const remote = migrate(got.file.save);
  // envio anterior que chegou na nuvem mas cuja resposta se perdeu: a base é o que foi enviado
  // (sem isso, tudo que mudou desde a base seria somado de novo — moedas e baús duplicando)
  const pending = getPending();
  const base = pending && remote.syncRev && pending.syncRev === remote.syncRev ? pending : getBase();
  if (base !== getBase() && base) setBase(base);
  const merged = { ...mergeSaves(base, local, remote), syncRev: newSalt().slice(0, 12) };
  setPending(merged);
  try {
    await writeUser({ ...got.file, updatedAt: new Date().toISOString(), save: merged }, got.sha);
  } catch (e) {
    if (e instanceof CloudError && e.message === 'conflito' && tries > 1) return sync(local, tries - 1);
    throw e;
  }
  setBase(merged);
  setPending(null);
  updateSession({ lastSync: new Date().toISOString() });
  return merged;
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

/** Ranking do desafio do dia: lê o resumo de cada conta (nunca a senha). Guarda o resultado para a coroa. */
export async function dailyRanking(date: string, max = 40): Promise<RankRow[]> {
  if (!cloudConfigured()) return [];
  const r = await fetch(`${api('users')}?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao ler o ranking.`);
  const files = ((await r.json()) as { name: string }[]).filter((f) => f.name.endsWith('.json')).slice(0, max);
  const rows = await Promise.all(
    files.map(async (f) => {
      const u = await readUser(f.name.replace(/\.json$/, '')).catch(() => null);
      const sv = u?.file.save;
      if (!sv?.daily || sv.daily.date !== date || !sv.profile) return null;
      return { username: u!.file.username, name: sv.profile.name, avatar: sv.profile.avatar, frame: sv.equipped?.frame, score: sv.daily.score } as RankRow;
    }),
  );
  const out = rows.filter((x): x is RankRow => !!x).sort((a, b) => b.score - a.score);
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
/** Resumo público de uma conta (nunca senha, hash ou salt). null = conta não existe. */
export async function fetchSummary(username: string): Promise<PublicSummary | null> {
  if (!cloudConfigured()) throw new CloudError('Contas não configuradas neste site.');
  if (!validUser(username)) return null;
  const u = await readUser(username);
  if (!u) return null;
  // pedido 73: quem vê de fora nunca vê a Primeira Dama
  return stripDama(summarize(u.file.username, migrate(u.file.save), localDate()));
}

// ---------------------------------------------------------------- código único no jogo inteiro (pedido 57)
/**
 * Trava global: cria claims/<hash>.json. A API do GitHub só cria o arquivo se ele ainda não existe
 * (sem "sha" ela recusa sobrescrever), então só a primeira conta consegue. Se a trava já é da mesma
 * conta (resgate interrompido no meio), vale de novo para ela.
 */
export async function claimGlobalCode(hash: string, username: string): Promise<'ok' | 'taken'> {
  const path = `claims/${hash}.json`;
  const by = normUser(username);
  const r = await fetch(api(path), {
    method: 'PUT',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `codigo unico ${hash.slice(0, 8)}`, content: b64(JSON.stringify({ by, at: new Date().toISOString() })) }),
  });
  if (r.ok) return 'ok';
  if (r.status === 409 || r.status === 422) {
    const cur = await readJson<{ by?: string }>(`claims/${hash}.json`);
    return cur?.data.by === by ? 'ok' : 'taken';
  }
  throw new CloudError(`Erro ${r.status} ao validar o código.`);
}

// ---------------------------------------------------------------- duelos (pedido 32.7)
async function readJson<T>(path: string): Promise<{ data: T; sha: string } | null> {
  const r = await fetch(`${api(path)}?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao ler.`);
  const j = (await r.json()) as { content: string; sha: string };
  return { data: JSON.parse(unb64(j.content)) as T, sha: j.sha };
}
async function writeJson(path: string, data: unknown, sha?: string): Promise<void> {
  const r = await fetch(api(path), {
    method: 'PUT',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `duelo ${path}`, content: b64(JSON.stringify(data, null, 1)), ...(sha ? { sha } : {}) }),
  });
  if (r.status === 409 || r.status === 422) throw new CloudError('conflito');
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao salvar.`);
}

/** Duelos em que eu estou (como desafiante ou desafiado). */
export async function listDuels(me: string, max = 60): Promise<Duel[]> {
  if (!cloudConfigured()) return [];
  const r = await fetch(`${api('duels')}?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return [];
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao ler os duelos.`);
  const names = ((await r.json()) as { name: string }[]).map((f) => f.name).filter((n) => n.endsWith('.json') && duelInvolves(n, me)).slice(-max);
  const got = await Promise.all(names.map((n) => readJson<Duel>(`duels/${n}`).catch(() => null)));
  return got.filter((x): x is { data: Duel; sha: string } => !!x).map((x) => x.data).sort((a, b) => b.created.localeCompare(a.created));
}

/** Grava meu resultado no duelo (cria o arquivo se for o desafiante). */
export async function saveDuelResult(duel: Duel, me: string, result: DuelResult, tries = 3): Promise<Duel> {
  const path = duelFile(duel);
  const cur = await readJson<Duel>(path);
  const next: Duel = { ...(cur?.data ?? duel), results: { ...(cur?.data.results ?? {}), [me]: result } };
  try {
    await writeJson(path, next, cur?.sha);
  } catch (e) {
    if (e instanceof CloudError && e.message === 'conflito' && tries > 1) return saveDuelResult(duel, me, result, tries - 1);
    throw e;
  }
  return next;
}

// ---------------------------------------------------------------- presentes (pedido 32.9)
export async function sendGift(g: Gift): Promise<void> {
  if (!cloudConfigured()) throw new CloudError('Contas não configuradas neste site.');
  await writeJson(giftFile(g), g);
}
/** Presentes endereçados a mim (os já resgatados são filtrados pelo registro de prêmios). */
export async function listGifts(me: string, max = 40): Promise<Gift[]> {
  if (!cloudConfigured() || !me) return [];
  const r = await fetch(`${api('gifts')}?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return [];
  if (!r.ok) throw new CloudError(`Erro ${r.status} ao ler os presentes.`);
  const names = ((await r.json()) as { name: string }[]).map((f) => f.name).filter((n) => n.endsWith('.json') && giftIsFor(n, me)).slice(-max);
  const got = await Promise.all(names.map((n) => readJson<Gift>(`gifts/${n}`).catch(() => null)));
  return got.filter((x): x is { data: Gift; sha: string } => !!x && x.data.to === me).map((x) => x.data);
}
