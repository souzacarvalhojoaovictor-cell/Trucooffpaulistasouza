import { isTestAccount } from '../avatar/v2/flag';
/**
 * Pedido 169: estatísticas do jogo para o Painel do Desenvolvedor (só a conta souza lê; as regras do banco garantem).
 *   stats/seen/<uid>    = último acesso de quem tem conta (ms)
 *   stats/anon/<uid>    = { f: primeiro, l: último } — aparelho que jogou online SEM conta (uid anônimo)
 *   stats/matches/<id>  = fim de uma partida online (ms), gravado pelo anfitrião
 * Nada de dado pessoal: só uid, horários e (em users/) o nome de usuário.
 */
import { connectSocial, SERVER_TS, type SocialDb } from './socialDb';

export const DEV_USER = 'souza';
const SEEN_KEY = 'truco:stats-seen';
const DAY = 86_400_000;

/** Marca o último acesso da conta (no máx. 1x por hora por aparelho). */
export async function markSeen(username: string | null | undefined) {
  if (!username || isTestAccount()) return; // pedido 227: conta de teste fora dos contadores
  try {
    const last = Number(localStorage.getItem(SEEN_KEY) ?? 0);
    if (Date.now() - last < 3_600_000) return;
    const db = await connectSocial();
    if (!db) return;
    await db.update({ [`stats/seen/${db.uid}`]: SERVER_TS });
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    /* estatística nunca atrapalha o jogo */
  }
}

/** Aparelho sem conta que entrou no online (uid anônimo das salas). */
export async function markAnon(db: { uid: string; get: (p: string) => Promise<unknown>; update: (p: string, v: Record<string, unknown>) => Promise<void> }) {
  try {
    const cur = (await db.get(`stats/anon/${db.uid}`)) as { f?: number } | null;
    await db.update(`stats/anon/${db.uid}`, { f: cur?.f ?? Date.now(), l: Date.now() });
  } catch {
    /* ignore */
  }
}

/** Uma partida online terminou (o anfitrião grava). */
export async function markMatch(db: { set: (p: string, v: unknown) => Promise<void> }, code: string) {
  if (isTestAccount()) return;
  try {
    await db.set(`stats/matches/${code}_${Date.now().toString(36)}`, Date.now());
  } catch {
    /* ignore */
  }
}

export interface DevStats {
  accounts: number;
  new7: number;
  new30: number;
  anon: number;
  active1: number;
  active7: number;
  active30: number;
  matches: number;
  matches7: number;
  /** Contas mais recentes (só o nome de usuário). */
  recent: { name: string; since: number }[];
}

export function computeStats(
  users: Record<string, { name?: string; since?: number }> | null,
  seen: Record<string, number> | null,
  anon: Record<string, { f?: number; l?: number }> | null,
  matches: Record<string, number> | null,
  now = Date.now(),
): DevStats {
  const u = Object.values(users ?? {});
  const within = (t: number | undefined, d: number) => typeof t === 'number' && now - t <= d * DAY;
  // ativos: último acesso de conta ou de aparelho anônimo
  const last = [...Object.values(seen ?? {}), ...Object.values(anon ?? {}).map((a) => a?.l ?? 0)];
  const m = Object.values(matches ?? {});
  return {
    accounts: u.length,
    new7: u.filter((x) => within(x.since, 7)).length,
    new30: u.filter((x) => within(x.since, 30)).length,
    anon: Object.keys(anon ?? {}).length,
    active1: last.filter((t) => within(t, 1)).length,
    active7: last.filter((t) => within(t, 7)).length,
    active30: last.filter((t) => within(t, 30)).length,
    matches: m.length,
    matches7: m.filter((t) => within(t, 7)).length,
    recent: u
      .filter((x) => x.name)
      .map((x) => ({ name: x.name!, since: x.since ?? 0 }))
      .sort((a, b) => b.since - a.since)
      .slice(0, 10),
  };
}

/** Lê o que der: contas (users/) sempre; acessos, anônimos e partidas só com as regras novas publicadas. */
export async function loadDevStats(db?: SocialDb | null): Promise<DevStats & { pending: boolean }> {
  const d = db ?? (await connectSocial());
  if (!d) throw new Error('Sem conexão com a conta.');
  const [users, seen, anon, matches] = await Promise.allSettled(['users', 'stats/seen', 'stats/anon', 'stats/matches'].map((p) => d.get(p)));
  if (users.status === 'rejected') throw users.reason;
  const val = (r: PromiseSettledResult<unknown>) => (r.status === 'fulfilled' ? r.value : null);
  const pending = [seen, anon, matches].some((r) => r.status === 'rejected');
  return { ...computeStats(val(users) as never, val(seen) as never, val(anon) as never, val(matches) as never), pending };
}
