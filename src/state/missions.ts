/**
 * Missões diárias (3, renovam à meia-noite) e semanais (5, renovam segunda à meia-noite).
 * Sorteio com semente pela data: iguais o período inteiro, mesmo offline.
 * A recompensa só entra quando o jogador toca em "Resgatar".
 */
import type { Level } from '../bots/ai';
import { makeRng } from '../engine/rng';
import { rotationStart, type ShopRotation } from './catalog';
import { grantChest, type ChestTier } from './chests';
import { countMythic } from './mythic';
import { claimed as isClaimed, record, rid } from './rewards';
import type { MatchSummary } from './controller';
import { localDate, type MissionSet, type ModeKey, type SaveData } from './store';

export type MissionEvent =
  | 'play'
  | 'win'
  | 'winApostado'
  | 'playDupla'
  | 'winTrio'
  | 'playTrio'
  | 'trucada'
  | 'zap'
  | 'signals'
  | 'handWin'
  | 'hand9'
  | 'winMestre'
  | 'winHard'
  | 'mao11'
  | 'trucoPedido'
  | 'jornadaStar'
  | 'jornadaWin'
  /** Fase vencida nos mundos novos (3 em diante); quem ainda não chegou lá conta qualquer fase. */
  | 'jornadaNova';

export interface MissionDef {
  id: string;
  text: string;
  event: MissionEvent;
  target: number;
  reward: number;
  /** Baú extra de recompensa (missões semanais da Jornada). */
  chest?: ChestTier;
  /** Missões do mesmo grupo não saem juntas. */
  group: string;
}

export const DAILY_MISSIONS: MissionDef[] = [
  { id: 'd-vencer2', text: 'Vencer 2 partidas (qualquer modo)', event: 'win', target: 2, reward: 40, group: 'win' },
  { id: 'd-vencer3', text: 'Vencer 3 partidas', event: 'win', target: 3, reward: 60, group: 'win' },
  { id: 'd-jogar3', text: 'Jogar 3 partidas', event: 'play', target: 3, reward: 30, group: 'play' },
  { id: 'd-trucada', text: 'Ganhar uma mão trucada', event: 'trucada', target: 1, reward: 30, group: 'trucada' },
  { id: 'd-trucada3', text: 'Ganhar 3 mãos trucadas', event: 'trucada', target: 3, reward: 50, group: 'trucada' },
  { id: 'd-zap', text: 'Vencer uma rodada usando o Zap', event: 'zap', target: 1, reward: 40, group: 'zap' },
  { id: 'd-dupla', text: 'Jogar uma partida em dupla (2x2)', event: 'playDupla', target: 1, reward: 20, group: 'modo' },
  { id: 'd-trio', text: 'Jogar uma partida em trio (3x3)', event: 'playTrio', target: 1, reward: 25, group: 'modo' },
  { id: 'd-sinais', text: 'Fazer 3 sinais para o parceiro', event: 'signals', target: 3, reward: 20, group: 'sinais' },
  { id: 'd-maos', text: 'Ganhar 8 mãos', event: 'handWin', target: 8, reward: 30, group: 'maos' },
  { id: 'd-truco', text: 'Pedir truco e ganhar a mão 2 vezes', event: 'trucoPedido', target: 2, reward: 40, group: 'trucada' },
  { id: 'd-apostada', text: 'Vencer uma partida apostada', event: 'winApostado', target: 1, reward: 50, group: 'win' },
  { id: 'd-jornada', text: 'Vencer uma fase da Jornada', event: 'jornadaWin', target: 1, reward: 30, group: 'jornada' },
  { id: 'd-dificil', text: 'Vencer no Difícil ou no Mestre', event: 'winHard', target: 1, reward: 60, group: 'win' },
];

export const WEEKLY_MISSIONS: MissionDef[] = [
  { id: 's-vencer15', text: 'Vencer 15 partidas', event: 'win', target: 15, reward: 300, group: 'win' },
  { id: 's-apostadas5', text: 'Vencer 5 partidas apostadas', event: 'winApostado', target: 5, reward: 400, group: 'apostado' },
  { id: 's-mao9', text: 'Ganhar uma mão valendo 9 ou mais', event: 'hand9', target: 1, reward: 250, group: 'mao9' },
  { id: 's-mestre', text: 'Vencer uma partida no Mestre', event: 'winMestre', target: 1, reward: 300, group: 'mestre' },
  { id: 's-mao11', text: 'Vencer uma mão de 11', event: 'mao11', target: 1, reward: 200, group: 'mao11' },
  { id: 's-jogar25', text: 'Jogar 25 partidas', event: 'play', target: 25, reward: 250, group: 'play' },
  { id: 's-trucadas10', text: 'Ganhar 10 mãos trucadas', event: 'trucada', target: 10, reward: 250, group: 'trucada' },
  { id: 's-zap5', text: 'Vencer 5 rodadas com o Zap', event: 'zap', target: 5, reward: 200, group: 'zap' },
  { id: 's-sinais20', text: 'Fazer 20 sinais para o parceiro', event: 'signals', target: 20, reward: 150, group: 'sinais' },
  { id: 's-trio3', text: 'Vencer 3 partidas no 3x3', event: 'winTrio', target: 3, reward: 300, group: 'modo' },
  { id: 's-estrelas5', text: 'Conquistar 5 estrelas na Jornada', event: 'jornadaStar', target: 5, reward: 200, chest: 'incomum', group: 'jornada' },
  { id: 's-estrelas10', text: 'Conquistar 10 estrelas na Jornada', event: 'jornadaStar', target: 10, reward: 250, chest: 'raro', group: 'jornada' },
  { id: 's-fases3', text: 'Vencer 3 fases da Jornada', event: 'jornadaWin', target: 3, reward: 200, chest: 'incomum', group: 'jornada' },
  { id: 's-mundos-novos', text: 'Vencer 2 fases do Cassino Clandestino em diante', event: 'jornadaNova', target: 2, reward: 300, chest: 'raro', group: 'jornada' },
  { id: 's-maos40', text: 'Ganhar 40 mãos', event: 'handWin', target: 40, reward: 200, group: 'maos' },
];

export const MISSION_COUNT: Record<ShopRotation, number> = { dia: 3, semana: 5 };

const defsOf = (kind: ShopRotation) => (kind === 'dia' ? DAILY_MISSIONS : WEEKLY_MISSIONS);

export function missionDef(id: string): MissionDef | undefined {
  return DAILY_MISSIONS.find((m) => m.id === id) ?? WEEKLY_MISSIONS.find((m) => m.id === id);
}

function seedOf(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Sorteia as missões do período, sem repetir grupo. */
export function drawMissions(kind: ShopRotation, now = new Date()): MissionSet {
  const key = localDate(rotationStart(kind, now));
  const rng = makeRng(seedOf(`missao-${kind}:${key}`));
  const pool = defsOf(kind).slice();
  const ids: string[] = [];
  const groups = new Set<string>();
  while (ids.length < MISSION_COUNT[kind] && pool.length) {
    const i = Math.floor(rng() * pool.length);
    const [m] = pool.splice(i, 1);
    if (groups.has(m.group)) continue;
    groups.add(m.group);
    ids.push(m.id);
  }
  return { key, ids, progress: ids.map(() => 0), claimed: ids.map(() => false) };
}

/** Troca as missões vencidas (outro dia/semana) pelas do período atual. */
export function refreshMissions(s: SaveData, now = new Date()): SaveData {
  const dKey = localDate(rotationStart('dia', now));
  const wKey = localDate(rotationStart('semana', now));
  if (s.missions.daily.key === dKey && s.missions.weekly.key === wKey) return s;
  return {
    ...s,
    missions: {
      daily: s.missions.daily.key === dKey ? s.missions.daily : drawMissions('dia', now),
      weekly: s.missions.weekly.key === wKey ? s.missions.weekly : drawMissions('semana', now),
    },
  };
}

export interface MatchContext {
  mode: ModeKey;
  level: Level;
  stake: number | null;
  summary: MatchSummary;
  /** Partida da Jornada: vitória e estrelas novas. */
  journey?: { won: boolean; newStars: number; boss: boolean; series?: [number, number]; world?: number; reachedNew?: boolean };
}

/** Quanto cada evento avançou nesta partida. Partida abandonada não conta como jogada nem vencida. */
export function matchEvents({ mode, level, stake, summary, journey }: MatchContext): Record<MissionEvent, number> {
  const done = summary.aborted ? 0 : 1;
  const won = summary.won ? 1 : 0;
  const ev = summary.events;
  return {
    play: done,
    win: won,
    winApostado: stake !== null ? won : 0,
    playDupla: mode === '2x2' ? done : 0,
    playTrio: mode === '3x3' ? done : 0,
    winTrio: mode === '3x3' ? won : 0,
    trucada: ev.trucadaWon,
    zap: summary.stats.zapWins ?? 0,
    signals: ev.signals,
    handWin: ev.handsWon,
    hand9: ev.bestHandWon >= 9 ? 1 : 0,
    winMestre: level === 'mestre' || level === 'lenda' ? won : 0,
    winHard: level === 'mestre' || level === 'lenda' || level === 'dificil' ? won : 0,
    mao11: summary.stats.mao11Won ?? 0,
    trucoPedido: summary.stats.trucosAskedWon ?? 0,
    jornadaWin: journey?.won ? 1 : 0,
    jornadaStar: journey?.newStars ?? 0,
    jornadaNova: journey?.won && ((journey.world ?? 0) >= 3 || !journey.reachedNew) ? 1 : 0,
  };
}

function advance(set: MissionSet, ev: Record<MissionEvent, number>): MissionSet {
  const progress = set.ids.map((id, i) => {
    const d = missionDef(id);
    if (!d) return set.progress[i] ?? 0;
    return Math.min(d.target, (set.progress[i] ?? 0) + (ev[d.event] ?? 0));
  });
  return { ...set, progress };
}

/** Pedido 84: guarda a vitória com maior diferença no placar real ("Maior lavada"). */
export function nextBestLavada(best: [number, number] | undefined, summary: MatchContext['summary']): [number, number] | null {
  if (!summary.won || summary.aborted || summary.technical) return null;
  const r = summary.realScores ?? summary.scores;
  if (best && r[0] - r[1] <= best[0] - best[1]) return null;
  return [r[0], r[1]];
}

/** Soma a partida no progresso das missões do período atual. */
export function applyMatch(s: SaveData, ctx: MatchContext, now = new Date()): SaveData {
  const r = countMythic(refreshMissions(s, now), { level: ctx.level, stake: ctx.stake, won: ctx.summary.won, aborted: ctx.summary.aborted, doze12: ctx.summary.events?.doze12Won ?? 0 });
  const ev = matchEvents(ctx);
  const lav = nextBestLavada(r.bestLavada, ctx.summary);
  return { ...r, ...(lav ? { bestLavada: lav } : {}), missions: { daily: advance(r.missions.daily, ev), weekly: advance(r.missions.weekly, ev) } };
}

export function isComplete(set: MissionSet, i: number): boolean {
  const d = missionDef(set.ids[i]);
  return !!d && (set.progress[i] ?? 0) >= d.target;
}

export function claimMission(s: SaveData, which: 'daily' | 'weekly', i: number): { save: SaveData; reward: number } {
  const set = s.missions[which];
  const d = missionDef(set.ids[i]);
  const id = rid.mission(which, set.key, set.ids[i] ?? '');
  if (!d || set.claimed[i] || isClaimed(s, id) || !isComplete(set, i)) return { save: s, reward: 0 };
  const claimed = set.claimed.slice();
  claimed[i] = true;
  const base = d.chest ? grantChest(s, d.chest, `Missão: ${d.text}`) : s;
  return { save: record({ ...base, coins: s.coins + d.reward, missions: { ...s.missions, [which]: { ...set, claimed } } }, id, d.reward), reward: d.reward };
}

/** "Resgatar tudo": todas as missões completas do período (cada uma uma vez só). */
export function claimAllMissions(s: SaveData, which: 'daily' | 'weekly'): { save: SaveData; reward: number; count: number } {
  let save = s;
  let reward = 0;
  let count = 0;
  s.missions[which].ids.forEach((_, i) => {
    const r = claimMission(save, which, i);
    if (r.save !== save) count++;
    save = r.save;
    reward += r.reward;
  });
  return { save, reward, count };
}

export function claimableMissions(s: SaveData): number {
  let n = 0;
  for (const which of ['daily', 'weekly'] as const) {
    const set = s.missions[which];
    set.ids.forEach((_, i) => {
      if (!set.claimed[i] && isComplete(set, i)) n++;
    });
  }
  return n;
}


/**
 * Pedido 73 (fim de partida): missões que andaram nesta partida, com o progresso antes e depois.
 * O save já tem a partida somada; o "antes" sai descontando o que a partida deu.
 */
export function missionsMoved(s: SaveData, ctx: MatchContext): { id: string; text: string; before: number; after: number; target: number }[] {
  const ev = matchEvents(ctx);
  const out: { id: string; text: string; before: number; after: number; target: number }[] = [];
  for (const set of [s.missions?.daily, s.missions?.weekly]) {
    if (!set) continue;
    set.ids.forEach((id, i) => {
      const d = missionDef(id);
      const add = d ? ev[d.event] ?? 0 : 0;
      if (!d || add <= 0) return;
      const after = Math.min(d.target, set.progress[i] ?? 0);
      out.push({ id, text: d.text, before: Math.max(0, after - add), after, target: d.target });
    });
  }
  return out;
}
