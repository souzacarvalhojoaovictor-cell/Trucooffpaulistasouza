import { isTestAccount } from '../avatar/v2/flag';
/**
 * Pedido 74: pedidos de amizade e ranking global (em cima do Firebase).
 *
 * Caminhos no banco (as regras ficam em database.rules.json):
 *   names/<usuário> = uid                 users/<uid> = { name, since }
 *   profiles/<uid> = resumo público (sem Primeira Dama)
 *   requests/<para>/<de> = { name, at }    caixa de entrada (Recebidos)
 *   outbox/<de>/<para> = { name, at }      Enviados
 *   friends/<uid>/<amigo> = nome do amigo  (os dois lados)
 *   unfriended/<para>/<de> = nome          aviso para tirar da lista antiga do save
 *   ranking/<temporada>/<uid> = linha do ranking     rankHist/<temporada>/<pontos> = quantos
 */
import type { PublicSummary } from '../state/friends';
import { divisionOf, seasonOf, LOSS_PR, STREAK_BONUS, WIN_PR } from '../state/ranked';
import { SERVER_TS, type SocialDb } from './socialDb';

/** Maior variação de pontos numa partida ranqueada (vitória com sequência máxima / derrota). */
export const MAX_GAIN = WIN_PR + 3 * STREAK_BONUS;
export const MAX_LOSS = LOSS_PR;
/** Primeira entrada na temporada (não dá para conferir a partida): teto de pontos e vitórias. */
export const FIRST_PTS_CAP = 1000;
export const FIRST_WINS_CAP = 500;
/** Intervalo mínimo entre duas partidas ranqueadas publicadas. */
export const MIN_GAP_MS = 60_000;

export interface RankRowG {
  uid: string;
  name: string;
  avatar: string;
  frame: string;
  title: string;
  pts: number;
  wins: number;
  since: number;
  at: number;
}

export interface Pending {
  uid: string;
  name: string;
  at: number;
}

const val = <T,>(v: unknown, d: T): T => (v === null || v === undefined ? d : (v as T));

/** Garante o nome do jogador ligado a este uid. */
export async function register(db: SocialDb, username: string): Promise<void> {
  const owner = await db.get(`names/${username}`);
  if (owner === db.uid) return;
  if (owner) throw new Error('nome em uso');
  await db.update({ [`names/${username}`]: db.uid, [`users/${db.uid}`]: { name: username, since: SERVER_TS } });
}

export const uidOf = async (db: SocialDb, username: string) => (await db.get(`names/${username.trim().toLowerCase()}`)) as string | null;

export async function publishProfile(db: SocialDb, p: PublicSummary): Promise<void> {
  // pedido 227: conta de teste fora de perfis públicos e rankings
  if (isTestAccount()) return;
  const clean = JSON.parse(JSON.stringify({ ...p, me: null })) as PublicSummary;
  await db.update({ [`profiles/${db.uid}`]: clean });
}

export async function profileOf(db: SocialDb, uid: string): Promise<PublicSummary | null> {
  const p = (await db.get(`profiles/${uid}`)) as PublicSummary | null;
  return p;
}

export type SendResult = 'sent' | 'friends' | 'self' | 'notfound' | 'already' | 'isFriend';

/** Envia pedido. Se o outro já tinha pedido para mim, viramos amigos na hora. */
export async function sendRequest(db: SocialDb, me: string, to: string, legacyFriends: string[] = []): Promise<SendResult> {
  const name = to.trim().toLowerCase();
  if (name === me) return 'self';
  if (legacyFriends.includes(name)) return 'isFriend';
  const toUid = await uidOf(db, name);
  if (!toUid) return 'notfound';
  if (toUid === db.uid) return 'self';
  if (await db.get(`friends/${db.uid}/${toUid}`)) return 'isFriend';
  if (await db.get(`requests/${db.uid}/${toUid}`)) {
    await accept(db, me, toUid, name);
    return 'friends';
  }
  if (await db.get(`outbox/${db.uid}/${toUid}`)) return 'already';
  await db.update({
    [`requests/${toUid}/${db.uid}`]: { name: me, at: SERVER_TS },
    [`outbox/${db.uid}/${toUid}`]: { name, at: SERVER_TS },
  });
  return 'sent';
}

export async function accept(db: SocialDb, me: string, fromUid: string, fromName: string): Promise<void> {
  await db.update({
    [`friends/${db.uid}/${fromUid}`]: fromName,
    [`friends/${fromUid}/${db.uid}`]: me,
    [`requests/${db.uid}/${fromUid}`]: null,
    [`outbox/${fromUid}/${db.uid}`]: null,
  });
}

/** Recusar: o pedido só some (quem mandou não é avisado). */
export async function refuse(db: SocialDb, fromUid: string): Promise<void> {
  await db.update({ [`requests/${db.uid}/${fromUid}`]: null, [`outbox/${fromUid}/${db.uid}`]: null });
}

export async function cancel(db: SocialDb, toUid: string): Promise<void> {
  await db.update({ [`requests/${toUid}/${db.uid}`]: null, [`outbox/${db.uid}/${toUid}`]: null });
}

/** Remove dos dois lados (e avisa o outro aparelho para tirar da lista antiga do save). */
export async function unfriend(db: SocialDb, me: string, otherUid: string): Promise<void> {
  await db.update({ [`friends/${db.uid}/${otherUid}`]: null, [`friends/${otherUid}/${db.uid}`]: null, [`unfriended/${otherUid}/${db.uid}`]: me });
}

const pendList = (v: unknown): Pending[] =>
  Object.entries(val<Record<string, { name: string; at: number }>>(v, {})).map(([uid, x]) => ({ uid, name: x.name, at: x.at })).sort((a, b) => b.at - a.at);

export const received = async (db: SocialDb) => pendList(await db.get(`requests/${db.uid}`));
export const sent = async (db: SocialDb) => pendList(await db.get(`outbox/${db.uid}`));
export const watchReceived = (db: SocialDb, cb: (n: Pending[]) => void) => db.on(`requests/${db.uid}`, (v) => cb(pendList(v)));

export async function friendsOf(db: SocialDb): Promise<{ uid: string; name: string }[]> {
  return Object.entries(val<Record<string, string>>(await db.get(`friends/${db.uid}`), {})).map(([uid, name]) => ({ uid, name }));
}

/** Quem me removeu (para tirar também da lista antiga do save). Limpa os avisos lidos. */
export async function takeUnfriended(db: SocialDb): Promise<string[]> {
  const v = val<Record<string, string>>(await db.get(`unfriended/${db.uid}`), {});
  const ks = Object.keys(v);
  if (ks.length) await db.update(Object.fromEntries(ks.map((k) => [`unfriended/${db.uid}/${k}`, null])));
  return Object.values(v);
}

// ---------------------------------------------------------------- ranking global

/** Pontos que dá para publicar agora a partir do valor anterior (dentro do limite de uma partida). */
export function nextPoints(prev: { pts: number; wins: number } | null, local: { points: number; wins: number }): { pts: number; wins: number } {
  if (!prev) return { pts: Math.max(0, Math.min(FIRST_PTS_CAP, Math.floor(local.points))), wins: Math.max(0, Math.min(FIRST_WINS_CAP, local.wins)) };
  const won = local.wins > prev.wins;
  if (won) return { pts: Math.min(prev.pts + MAX_GAIN, Math.max(prev.pts + 1, local.points)), wins: prev.wins + 1 };
  return { pts: Math.max(0, Math.max(prev.pts - MAX_LOSS, Math.min(prev.pts, local.points))), wins: prev.wins };
}

export interface Look {
  name: string;
  avatar: string;
  frame: string;
  title: string;
}

/** Publica a linha do jogador (pedido 110: com o visual que ele equipou, exclusivos inclusive). */
export async function publishRanking(db: SocialDb, look: Look, local: { points: number; wins: number }, now = new Date()): Promise<RankRowG | null> {
  // pedido 227: conta de teste fora de perfis públicos e rankings
  if (isTestAccount()) return null;
  const season = seasonOf(now);
  const path = `ranking/${season}/${db.uid}`;
  const prev = (await db.get(path)) as RankRowG | null;
  const nx = nextPoints(prev, local);
  const clean = { avatar: look.avatar, frame: look.frame, title: look.title };
  const row = { name: look.name, avatar: clean.avatar, frame: clean.frame ?? '', title: clean.title ?? '', pts: nx.pts, wins: nx.wins, since: prev?.since ?? SERVER_TS, at: SERVER_TS };
  if (prev && prev.pts === row.pts && prev.wins === row.wins && prev.avatar === row.avatar && prev.frame === row.frame && prev.title === row.title) return prev;
  try {
    // as regras do banco recusam se a partida anterior foi há menos de 1 minuto ou se os pontos pularem
    await db.update({ [path]: row });
  } catch {
    return prev;
  }
  if (!prev || prev.pts !== row.pts) {
    if (prev) await db.add(`rankHist/${season}/${prev.pts}`, -1);
    await db.add(`rankHist/${season}/${row.pts}`, 1);
  }
  return { ...(row as unknown as RankRowG), uid: db.uid };
}

export const rankSort = (a: RankRowG, b: RankRowG) => b.pts - a.pts || b.wins - a.wins || a.since - b.since;

/** Top N da temporada (só esses N são lidos do banco). */
export async function topRanking(db: SocialDb, n = 100, now = new Date()): Promise<RankRowG[]> {
  // lê um pouco além do N para desempatar certo quem está no limite
  const v = await db.top(`ranking/${seasonOf(now)}`, 'pts', n + 20);
  return Object.entries(val<Record<string, RankRowG>>(v, {}))
    .map(([uid, r]) => ({ ...r, uid }))
    .sort(rankSort)
    .slice(0, n);
}

/** Posição do jogador: 1 + quantos têm mais pontos (lê só o contador por pontos, nunca a lista). */
export async function myPosition(db: SocialDb, top: RankRowG[], now = new Date()): Promise<{ pos: number; row: RankRowG } | null> {
  const season = seasonOf(now);
  const row = (await db.get(`ranking/${season}/${db.uid}`)) as RankRowG | null;
  if (!row) return null;
  const inTop = top.findIndex((r) => r.uid === db.uid);
  if (inTop >= 0) return { pos: inTop + 1, row: { ...row, uid: db.uid } };
  const hist = val<Record<string, number>>(await db.get(`rankHist/${season}`), {});
  const above = Object.entries(hist).reduce((a, [p, c]) => (Number(p) > row.pts ? a + Number(c) : a), 0);
  return { pos: above + 1, row: { ...row, uid: db.uid } };
}

/** Pedido 84: ranking só dos amigos (+ você), lendo a linha de cada um. */
export async function friendsRanking(db: SocialDb, now = new Date()): Promise<RankRowG[]> {
  const season = seasonOf(now);
  const fr = await friendsOf(db);
  const uids = [db.uid, ...fr.map((f) => f.uid)];
  const rows = await Promise.all(uids.map(async (uid) => ({ uid, row: (await db.get(`ranking/${season}/${uid}`).catch(() => null)) as RankRowG | null })));
  return rows.filter((x) => x.row).map((x) => ({ ...(x.row as RankRowG), uid: x.uid })).sort(rankSort);
}

export const divisionName = (pts: number) => divisionOf(pts).name;
