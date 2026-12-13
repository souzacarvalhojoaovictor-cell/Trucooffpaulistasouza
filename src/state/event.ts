/**
 * Evento sazonal de Natal e Réveillon (pedido 32, item 1).
 * Vale pela data do aparelho: Natal de 01/12 a 30/12, Réveillon de 31/12 a 06/01.
 * 10 missões de Natal (cada uma dá uma peça da coleção "Natal no Boteco"; todas → baú
 * Lendário) e 3 de Réveillon (só na fase do Réveillon). O Chefão de Natal dá o kit.
 * Depois do evento, quem ganhou fica com as peças; as que faltaram aparecem no inventário
 * como "Evento passado".
 */
import type { JourneyLevel } from './journey';
import { matchEvents, type MatchContext, type MissionEvent } from './missions';
import { grantChest } from './chests';
import { claimed as isClaimed, record, rid } from './rewards';
import type { SaveData } from './store';

export type EventPhase = 'natal' | 'reveillon' | 'fora';

export interface EventMission {
  id: string;
  text: string;
  event: MissionEvent | 'bossWin';
  target: number;
  /** Peça entregue ao resgatar. */
  item: string;
  phase: 'natal' | 'reveillon';
}

export const EVENT_MISSIONS: EventMission[] = [
  { id: 'n1', text: 'Jogar 3 partidas', event: 'play', target: 3, item: 'phrases:natal', phase: 'natal' },
  { id: 'n2', text: 'Vencer 3 partidas', event: 'win', target: 3, item: 'team:duendes', phase: 'natal' },
  { id: 'n3', text: 'Fazer 10 sinais para o parceiro', event: 'signals', target: 10, item: 'suits:natal', phase: 'natal' },
  { id: 'n4', text: 'Ganhar 5 mãos trucadas', event: 'trucada', target: 5, item: 'name:natal', phase: 'natal' },
  { id: 'n5', text: 'Jogar 2 partidas em dupla (2x2)', event: 'playDupla', target: 2, item: 'front:natal', phase: 'natal' },
  { id: 'n6', text: 'Vencer 3 rodadas com o Zap', event: 'zap', target: 3, item: 'frame:natal', phase: 'natal' },
  { id: 'n7', text: 'Ganhar 30 mãos', event: 'handWin', target: 30, item: 'table:natal', phase: 'natal' },
  { id: 'n8', text: 'Vencer uma mão de 11', event: 'mao11', target: 1, item: 'avatar:natal-gorro', phase: 'natal' },
  { id: 'n9', text: 'Vencer 2 partidas no Difícil ou no Mestre', event: 'winHard', target: 2, item: 'back:natal', phase: 'natal' },
  { id: 'n10', text: 'Vencer o Chefão de Natal: Noel do Zap', event: 'bossWin', target: 1, item: 'kit:natal', phase: 'natal' },
  { id: 'r1', text: 'Vencer 2 partidas no Réveillon', event: 'win', target: 2, item: 'frame:fogos', phase: 'reveillon' },
  { id: 'r2', text: 'Ganhar uma mão valendo 9 ou mais', event: 'hand9', target: 1, item: 'back:virada', phase: 'reveillon' },
  { id: 'r3', text: 'Pedir truco e ganhar a mão 5 vezes', event: 'trucoPedido', target: 5, item: 'name:reveillon', phase: 'reveillon' },
];
const NATAL_COUNT = EVENT_MISSIONS.filter((m) => m.phase === 'natal').length;

export interface EventSave {
  /** Ano do evento (ano do mês de dezembro em que começou). */
  year: number;
  progress: Record<string, number>;
  claimed: string[];
  /** Baú Lendário de completar as 10 missões de Natal já entregue. */
  chest: boolean;
}

/** Fase do evento pela data do aparelho (ou ?evento=natal|reveillon|fora para testes). */
export function eventPhase(now = new Date()): EventPhase {
  if (typeof location !== 'undefined') {
    const o = new URLSearchParams(location.search).get('evento');
    if (o === 'natal' || o === 'reveillon' || o === 'fora') return o;
  }
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 11 && d <= 30) return 'natal';
  if ((m === 11 && d === 31) || (m === 0 && d <= 6)) return 'reveillon';
  return 'fora';
}

/** Ano do evento em curso (dezembro): o de janeiro pertence ao do ano anterior. */
export function eventYear(now = new Date()): number {
  return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
}

/** Fim do evento: 06/01 às 23:59:59 (fim da fase de Natal: 30/12). */
export function eventEnds(now = new Date()): { natal: Date; fim: Date } {
  const y = eventYear(now);
  return { natal: new Date(y, 11, 31, 0, 0, 0), fim: new Date(y + 1, 0, 7, 0, 0, 0) };
}

export function eventState(s: SaveData, now = new Date()): EventSave {
  const y = eventYear(now);
  return s.event && s.event.year === y ? s.event : { year: y, progress: {}, claimed: [], chest: false };
}

/** Avança as missões do evento com uma partida (fora do evento não faz nada). */
export function applyEventMatch(s: SaveData, ctx: MatchContext & { eventBoss?: boolean }, now = new Date()): SaveData {
  const phase = eventPhase(now);
  if (phase === 'fora') return s;
  const ev = matchEvents(ctx);
  const st = eventState(s, now);
  const progress = { ...st.progress };
  for (const m of EVENT_MISSIONS) {
    if (m.phase === 'reveillon' && phase !== 'reveillon') continue;
    const n = m.event === 'bossWin' ? (ctx.eventBoss && ctx.summary.won ? 1 : 0) : ev[m.event] ?? 0;
    progress[m.id] = Math.min(m.target, (progress[m.id] ?? 0) + n);
  }
  return { ...s, event: { ...st, progress } };
}

export function missionDone(st: EventSave, m: EventMission): boolean {
  return (st.progress[m.id] ?? 0) >= m.target;
}

/** Resgata a peça da missão; ao completar as 10 de Natal, entrega o baú Lendário. */
export function claimEventMission(s: SaveData, id: string, now = new Date()): { save: SaveData; item?: string; chest: boolean } {
  const m = EVENT_MISSIONS.find((x) => x.id === id);
  const st = eventState(s, now);
  if (!m || eventPhase(now) === 'fora' || st.claimed.includes(id) || isClaimed(s, rid.event(st.year, id)) || !missionDone(st, m)) return { save: s, chest: false };
  const claimed = [...st.claimed, id];
  let next: SaveData = record({ ...s, owned: s.owned.includes(m.item) ? s.owned : [...s.owned, m.item], event: { ...st, claimed } }, rid.event(st.year, id));
  let chest = false;
  const natalDone = EVENT_MISSIONS.filter((x) => x.phase === 'natal' && claimed.includes(x.id)).length === NATAL_COUNT;
  if (natalDone && !st.chest) {
    next = grantChest(next, 'lendario', 'Evento de Natal: todas as missões');
    next = { ...next, event: { ...next.event!, chest: true } };
    chest = true;
  }
  return { save: next, item: m.item, chest };
}

export function claimableEvent(s: SaveData, now = new Date()): number {
  const phase = eventPhase(now);
  if (phase === 'fora') return 0;
  const st = eventState(s, now);
  return EVENT_MISSIONS.filter((m) => (m.phase === 'natal' || phase === 'reveillon') && !st.claimed.includes(m.id) && missionDone(st, m)).length;
}

/** Fase especial do evento (fora da Jornada: não conta estrelas nem libera fases). */
export const EVENT_BOSS_ID = 9001;
export const EVENT_BOSS_LEVEL: JourneyLevel = {
  id: EVENT_BOSS_ID,
  name: 'Chefão de Natal: Noel do Zap',
  mode: '2x2',
  level: 'dificil',
  bossLevel: 'dificil',
  target: 12,
  modifiers: [{ id: 'TODOS_SAO_ZAP' }, { id: 'TRUCO_DOBRADO' }],
  boss: 'noel',
  intro: 'O Noel do Zap chegou de trenó: todas as manilhas são Zap, truco vale 6 e ele e o parceiro jogam no Difícil. Vença e leve o kit Natal do Zap!',
  stars: [{ goal: 'win' }, { goal: 'trucadaWon', n: 2 }, { goal: 'oppBelow', n: 6 }],
  reward: { coins: 150 },
};
