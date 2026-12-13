/**
 * Evento sazonal de Natal e Réveillon (pedido 32, item 1).
 * Vale pela data do aparelho: Natal de 01/12 a 30/12, Réveillon de 31/12 a 06/01.
 * 10 missões de Natal (cada uma dá uma peça da coleção "Natal no Boteco"; todas → baú
 * Lendário) e 3 de Réveillon (só na fase do Réveillon). O Chefão de Natal dá o kit.
 * Depois do evento, quem ganhou fica com as peças; as que faltaram aparecem no inventário
 * como "Evento passado".
 */
import { evaluateStars, type JourneyLevel } from './journey';
import type { MatchSummary } from './controller';
import type { ChestTier } from './chests';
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
  /** Peça entregue ao resgatar (ou moedas, quando a peça foi para a Trilha). */
  item?: string;
  coins?: number;
  phase: 'natal' | 'reveillon';
}

export const EVENT_MISSIONS: EventMission[] = [
  { id: 'n1', text: 'Jogar 3 partidas', event: 'play', target: 3, item: 'phrases:natal', phase: 'natal' },
  { id: 'n2', text: 'Vencer 3 partidas', event: 'win', target: 3, item: 'team:duendes', phase: 'natal' },
  { id: 'n3', text: 'Fazer 10 sinais para o parceiro', event: 'signals', target: 10, item: 'suits:natal', phase: 'natal' },
  { id: 'n4', text: 'Ganhar 5 mãos trucadas', event: 'trucada', target: 5, item: 'name:natal', phase: 'natal' },
  { id: 'n5', text: 'Jogar 2 partidas em dupla (2x2)', event: 'playDupla', target: 2, item: 'front:natal', phase: 'natal' },
  { id: 'n6', text: 'Vencer 3 rodadas com o Zap', event: 'zap', target: 3, item: 'frame:natal', phase: 'natal' },
  { id: 'n7', text: 'Ganhar 30 mãos', event: 'handWin', target: 30, coins: 150, phase: 'natal' },
  { id: 'n8', text: 'Vencer uma mão de 11', event: 'mao11', target: 1, item: 'avatar:natal-gorro', phase: 'natal' },
  { id: 'n9', text: 'Vencer 2 partidas no Difícil ou no Mestre', event: 'winHard', target: 2, coins: 200, phase: 'natal' },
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
export function claimEventMission(s: SaveData, id: string, now = new Date()): { save: SaveData; item?: string; coins?: number; chest: boolean } {
  const m = EVENT_MISSIONS.find((x) => x.id === id);
  const st = eventState(s, now);
  if (!m || eventPhase(now) === 'fora' || st.claimed.includes(id) || isClaimed(s, rid.event(st.year, id)) || !missionDone(st, m)) return { save: s, chest: false };
  const claimed = [...st.claimed, id];
  const owned = !m.item || s.owned.includes(m.item) ? s.owned : [...s.owned, m.item];
  let next: SaveData = record({ ...s, coins: s.coins + (m.coins ?? 0), owned, event: { ...st, claimed } }, rid.event(st.year, id), m.coins ?? 0);
  let chest = false;
  const natalDone = EVENT_MISSIONS.filter((x) => x.phase === 'natal' && claimed.includes(x.id)).length === NATAL_COUNT;
  if (natalDone && !st.chest) {
    next = grantChest(next, 'lendario', 'Evento de Natal: todas as missões');
    next = { ...next, event: { ...next.event!, chest: true } };
    chest = true;
  }
  return { save: next, item: m.item, coins: m.coins, chest };
}

export function claimableEvent(s: SaveData, now = new Date()): number {
  const phase = eventPhase(now);
  if (phase === 'fora') return 0;
  const st = eventState(s, now);
  return claimableTrail(s, now) + EVENT_MISSIONS.filter((m) => (m.phase === 'natal' || phase === 'reveillon') && !st.claimed.includes(m.id) && missionDone(st, m)).length;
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

// ---------------------------------------------------------------- Trilha de Natal (pedido 37)
/**
 * Mini jornada do evento: 7 fases com regras especiais e um adversário diferente em cada,
 * terminando no Noel do Zap. Cada fase vale até 3 biscoitos de Natal (as "estrelas" do evento);
 * os prêmios saem pelo total — quanto melhor o prêmio, mais biscoitos ele pede.
 * Os biscoitos ficam no registro de resgates (evento:<ano>:f<fase>-<estrela>): nunca se perdem
 * nem duplicam na sincronização.
 */
const T = (l: Omit<JourneyLevel, 'target' | 'reward'> & { target?: number; coins?: number }): JourneyLevel => ({ target: 12, reward: { coins: l.coins ?? 60 }, ...l });
export const TRAIL_LEVELS: JourneyLevel[] = [
  T({ id: 9101, name: 'Feira de Natal', mode: '1x1', level: 'medio', boss: 'duende', modifiers: [{ id: 'BARALHO_LIMPO' }],
    intro: 'O Duende Pimpão montou a mesa na feira: só Q, J, K, A, 2 e 3 no baralho.',
    stars: [{ goal: 'win' }, { goal: 'trucadaWon', n: 1 }, { goal: 'oppBelow', n: 8 }] }),
  T({ id: 9102, name: 'Corrida das Renas', mode: '1x1', level: 'medio', boss: 'rena', modifiers: [{ id: 'PARTIDA_CURTA', points: 6 }, { id: 'TEMPO_CURTO', seconds: 8 }],
    intro: 'A Rena Faísca tem pressa: partida até 6 pontos e só 8 segundos por jogada.',
    stars: [{ goal: 'win' }, { goal: 'noRun' }, { goal: 'oppBelow', n: 3 }] }),
  T({ id: 9103, name: 'Guerra de Bola de Neve', mode: '2x2', level: 'medio', boss: 'boneco', modifiers: [{ id: 'SEM_MANILHA' }],
    intro: 'O Boneco de Neve congelou as manilhas: sem vira, vale só a força normal das cartas.',
    stars: [{ goal: 'win' }, { goal: 'handsWon', n: 6 }, { goal: 'signals', n: 4 }] }),
  T({ id: 9104, name: 'Biscoitos da Vovó', mode: '2x2', level: 'medio', boss: 'mamae', modifiers: [{ id: 'MANILHA_FIXA', rank: 'K' }, { id: 'COMECA_PERDENDO', scores: [0, 4] }],
    intro: 'A Mamãe Noel só deixa jogar com o Rei de manilha — e já começa ganhando de 4 a 0.',
    stars: [{ goal: 'win' }, { goal: 'trucoAskedWon', n: 1 }, { goal: 'oppBelow', n: 9 }] }),
  T({ id: 9105, name: 'Coral Desafinado', mode: '3x3', level: 'medio', boss: 'coral', modifiers: [{ id: 'PARCEIRO_MUDO' }],
    intro: 'O Coral cantou tão alto que ninguém ouve os sinais: jogue sem combinar com os parceiros.',
    stars: [{ goal: 'win' }, { goal: 'zapRounds', n: 1 }, { goal: 'trucadaWon', n: 2 }] }),
  T({ id: 9106, name: 'Oficina de Brinquedos', mode: '2x2', level: 'dificil', boss: 'chefe-duende', modifiers: [{ id: 'TRUCO_DOBRADO' }], coins: 80,
    intro: 'O Chefe dos Duendes não brinca em serviço: truco vale 6 e ele joga no Difícil.',
    stars: [{ goal: 'win' }, { goal: 'handWorth', n: 6 }, { goal: 'noRun' }] }),
  T({ id: 9107, name: 'Trenó Atrasado', mode: '1x1', level: 'dificil', boss: 'rena', modifiers: [{ id: 'COMECA_PERDENDO', scores: [2, 8] }, { id: 'TEMPO_CURTO', seconds: 8 }], coins: 80,
    intro: 'O trenó saiu atrasado: você começa perdendo de 8 a 2 e tem 8 segundos por jogada.',
    stars: [{ goal: 'win' }, { goal: 'mao11Won', n: 1 }, { goal: 'oppBelow', n: 11 }] }),
  EVENT_BOSS_LEVEL,
];
export const isTrailLevel = (id: number | undefined) => TRAIL_LEVELS.some((l) => l.id === id);

const starKey = (id: number, k: number) => `f${id}-${k}`;

/** Estrelas de cada fase da trilha (lidas do registro do evento). */
export function trailStars(st: EventSave, id: number): [boolean, boolean, boolean] {
  return [0, 1, 2].map((k) => st.claimed.includes(starKey(id, k))) as [boolean, boolean, boolean];
}
export function trailTotal(st: EventSave): number {
  return TRAIL_LEVELS.reduce((n, l) => n + trailStars(st, l.id).filter(Boolean).length, 0);
}
/** Fase liberada: a primeira sempre; as outras depois de vencer a anterior. */
export function trailUnlocked(st: EventSave, id: number): boolean {
  const i = TRAIL_LEVELS.findIndex((l) => l.id === id);
  return i === 0 || (i > 0 && trailStars(st, TRAIL_LEVELS[i - 1].id)[0]);
}

export interface TrailPrize {
  stars: number;
  coins?: number;
  chest?: ChestTier;
  item?: string;
  label: string;
}
/** Prêmios por biscoitos (24 no total): quanto melhor, mais biscoitos. */
export const TRAIL_PRIZES: TrailPrize[] = [
  { stars: 3, coins: 100, label: '100 moedas' },
  { stars: 6, chest: 'incomum', label: 'Baú Incomum' },
  { stars: 9, coins: 250, label: '250 moedas' },
  { stars: 12, chest: 'raro', label: 'Baú Raro' },
  { stars: 15, item: 'table:natal', label: 'Mesa de Natal' },
  { stars: 18, chest: 'epico', label: 'Baú Épico' },
  { stars: 21, item: 'back:natal', label: 'Verso Noite Feliz' },
  { stars: 24, chest: 'lendario', label: 'Baú Lendário' },
];
const prizeKey = (n: number) => `e${n}`;
export const trailPrizeClaimed = (st: EventSave, n: number) => st.claimed.includes(prizeKey(n));

/** Resultado de uma fase da trilha: estrelas novas e moedas da primeira vitória. */
export function applyTrail(s: SaveData, l: JourneyLevel, summary: MatchSummary, now = new Date()): { save: SaveData; newStars: [boolean, boolean, boolean]; coins: number } {
  const st = eventState(s, now);
  const got = evaluateStars(l, summary);
  const before = trailStars(st, l.id);
  const newStars = got.map((g, k) => g && !before[k] && !isClaimed(s, rid.event(st.year, starKey(l.id, k)))) as [boolean, boolean, boolean];
  const coins = newStars[0] ? l.reward.coins : 0;
  let next: SaveData = { ...s, coins: s.coins + coins, event: { ...st, claimed: [...st.claimed, ...newStars.flatMap((n, k) => (n ? [starKey(l.id, k)] : []))] } };
  newStars.forEach((n, k) => {
    if (n) next = record(next, rid.event(st.year, starKey(l.id, k)), k === 0 ? coins : 0);
  });
  return { save: next, newStars, coins };
}

/** Resgata o prêmio de estrelas (item repetido vira moedas). */
export function claimTrailPrize(s: SaveData, n: number, now = new Date()): { save: SaveData; prize?: TrailPrize; coins: number } {
  const st = eventState(s, now);
  const p = TRAIL_PRIZES.find((x) => x.stars === n);
  if (!p || eventPhase(now) === 'fora' || trailTotal(st) < n || trailPrizeClaimed(st, n) || isClaimed(s, rid.event(st.year, prizeKey(n)))) return { save: s, coins: 0 };
  let coins = p.coins ?? 0;
  let next: SaveData = { ...s, event: { ...st, claimed: [...st.claimed, prizeKey(n)] } };
  if (p.item) {
    if (next.owned.includes(p.item)) coins += 300;
    else next = { ...next, owned: [...next.owned, p.item] };
  }
  if (p.chest) next = grantChest(next, p.chest, `Trilha de Natal: ${n} biscoitos`);
  next = record({ ...next, coins: next.coins + coins }, rid.event(st.year, prizeKey(n)), coins);
  return { save: next, prize: p, coins };
}
export function claimableTrail(s: SaveData, now = new Date()): number {
  if (eventPhase(now) === 'fora') return 0;
  const st = eventState(s, now);
  const t = trailTotal(st);
  return TRAIL_PRIZES.filter((p) => p.stars <= t && !trailPrizeClaimed(st, p.stars)).length;
}
