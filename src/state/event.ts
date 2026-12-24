import { isTestAccount } from '../avatar/v2/flag';
/**
 * Evento sazonal de Natal e Réveillon (pedido 32, item 1).
 * Vale pela data do aparelho: Natal de 01/12 a 30/12, Réveillon de 31/12 a 06/01.
 * 10 missões de Natal (cada uma dá uma peça da coleção "Natal no Boteco"; todas → baú
 * Lendário) e 3 de Réveillon (só na fase do Réveillon). O Chefão de Natal dá o kit.
 * Depois do evento, quem ganhou fica com as peças; as que faltaram aparecem no inventário
 * como "Evento passado".
 */
import { noteAcq } from './acq';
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

/**
 * Pedido 39: o evento não tem mais missões — os prêmios saem só da Trilha de Natal
 * (vencendo cada fase pela primeira vez e juntando biscoitos). Mantido vazio para
 * compatibilidade com saves antigos (o que já foi resgatado continua seu).
 */
export const EVENT_MISSIONS: EventMission[] = [];
const NATAL_COUNT = 10;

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

/** Pedido 123: letreiro da tela inicial — evento atual e o próximo (vazio sem eventos). Natal 01/12–30/12; Réveillon 31/12–06/01;
 *  o Natal aparece como "próximo" a partir de 20/11. */
export interface EventNews { phase: 'natal' | 'reveillon'; text: string; current: boolean }
export function eventNews(now = new Date()): EventNews[] {
  const m = now.getMonth();
  const d = now.getDate();
  const natal = 'Evento de Natal no Boteco';
  const rev = 'Evento de Ano Novo no Boteco';
  // pedido 193: a partir de 26/12 a home já é de Ano Novo — o letreiro não mostra mais o Natal
  if (m === 11 && d >= 26 && d <= 30) return [{ phase: 'reveillon', text: `${rev} de 31/12 a 06/01`, current: false }];
  if (m === 11 && d <= 30)
    return [
      { phase: 'natal', text: `${natal} até 30/12`, current: true },
      { phase: 'reveillon', text: `${rev} de 31/12 a 06/01`, current: false },
    ];
  if ((m === 11 && d === 31) || (m === 0 && d <= 6)) return [{ phase: 'reveillon', text: `${rev} até 06/01`, current: true }];
  if (m === 10 && d >= 20) return [{ phase: 'natal', text: `${natal} de 01/12 a 30/12`, current: false }];
  return [];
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
  return claimableTrail(s, now) + [0, 1, 2].filter((k) => reveillonReady(s, k, now)).length + TRAIL_LEVELS.filter((l) => trailLevelPrizeReady(s, l.id, now)).length + EVENT_MISSIONS.filter((m) => (m.phase === 'natal' || phase === 'reveillon') && !st.claimed.includes(m.id) && missionDone(st, m)).length;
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
  reward: { coins: 150, item: 'kit:natal' },
};

// ---------------------------------------------------------------- Trilha de Natal (pedido 37)
/**
 * Mini jornada do evento: 7 fases com regras especiais e um adversário diferente em cada,
 * terminando no Noel do Zap. Cada fase vale até 3 biscoitos de Natal (as "estrelas" do evento);
 * os prêmios saem pelo total — quanto melhor o prêmio, mais biscoitos ele pede.
 * Os biscoitos ficam no registro de resgates (evento:<ano>:f<fase>-<estrela>): nunca se perdem
 * nem duplicam na sincronização.
 */
const T = ({ item, coins, ...l }: Omit<JourneyLevel, 'target' | 'reward'> & { target?: number; coins?: number; item?: string }): JourneyLevel => ({ target: 12, reward: { coins: coins ?? 60, item }, ...l });
export const TRAIL_LEVELS: JourneyLevel[] = [
  T({ id: 9101, item: 'phrases:natal', name: 'Feira de Natal', mode: '1x1', level: 'medio', boss: 'duende', modifiers: [{ id: 'BARALHO_LIMPO' }],
    intro: 'O Duende Pimpão montou a mesa na feira: só Q, J, K, A, 2 e 3 no baralho.',
    stars: [{ goal: 'win' }, { goal: 'trucadaWon', n: 1 }, { goal: 'oppBelow', n: 8 }] }),
  T({ id: 9102, item: 'suits:natal', name: 'Corrida das Renas', mode: '1x1', level: 'medio', boss: 'rena', modifiers: [{ id: 'PARTIDA_CURTA', points: 6 }, { id: 'TEMPO_CURTO', seconds: 8 }],
    intro: 'A Rena Faísca tem pressa: partida até 6 pontos e só 8 segundos por jogada.',
    stars: [{ goal: 'win' }, { goal: 'noRun' }, { goal: 'oppBelow', n: 3 }] }),
  T({ id: 9103, item: 'team:duendes', name: 'Guerra de Bola de Neve', mode: '2x2', level: 'medio', boss: 'boneco', modifiers: [{ id: 'SEM_MANILHA' }],
    intro: 'O Boneco de Neve congelou as manilhas: sem vira, vale só a força normal das cartas.',
    stars: [{ goal: 'win' }, { goal: 'handsWon', n: 6 }, { goal: 'signals', n: 4 }] }),
  T({ id: 9104, item: 'front:natal', name: 'Biscoitos da Vovó', mode: '2x2', level: 'medio', boss: 'mamae', modifiers: [{ id: 'MANILHA_FIXA', rank: 'K' }, { id: 'COMECA_PERDENDO', scores: [0, 4] }],
    intro: 'A Mamãe Noel só deixa jogar com o Rei de manilha — e já começa ganhando de 4 a 0.',
    stars: [{ goal: 'win' }, { goal: 'trucoAskedWon', n: 1 }, { goal: 'oppBelow', n: 9 }] }),
  T({ id: 9105, item: 'name:natal', name: 'Coral Desafinado', mode: '3x3', level: 'medio', boss: 'coral', modifiers: [{ id: 'PARCEIRO_MUDO' }],
    intro: 'O Coral cantou tão alto que ninguém ouve os sinais: jogue sem combinar com os parceiros.',
    stars: [{ goal: 'win' }, { goal: 'zapRounds', n: 1 }, { goal: 'trucadaWon', n: 2 }] }),
  T({ id: 9106, item: 'frame:natal', name: 'Oficina de Brinquedos', mode: '2x2', level: 'dificil', boss: 'chefe-duende', modifiers: [{ id: 'TRUCO_DOBRADO' }], coins: 80,
    intro: 'O Chefe dos Duendes não brinca em serviço: truco vale 6 e ele joga no Difícil.',
    stars: [{ goal: 'win' }, { goal: 'handWorth', n: 6 }, { goal: 'noRun' }] }),
  T({ id: 9107, item: 'avatar:natal-gorro', name: 'Trenó Atrasado', mode: '1x1', level: 'dificil', boss: 'rena', modifiers: [{ id: 'COMECA_PERDENDO', scores: [2, 8] }, { id: 'TEMPO_CURTO', seconds: 8 }], coins: 80,
    intro: 'O trenó saiu atrasado: você começa perdendo de 8 a 2 e tem 8 segundos por jogada.',
    stars: [{ goal: 'win' }, { goal: 'mao11Won', n: 1 }, { goal: 'oppBelow', n: 11 }] }),
  EVENT_BOSS_LEVEL,
];
export const isTrailLevel = (id: number | undefined) => TRAIL_LEVELS.some((l) => l.id === id);

// ---------------------------------------------------------------- Réveillon (pedido 64)
/**
 * Fase especial do Réveillon (31/12 a 06/01): 2x2 contra o Seu Champanhe. Cada objetivo cumprido
 * libera uma peça de Ano Novo (fica esperando o resgate na tela do evento). Não conta biscoitos.
 */
export const REVEILLON_ID = 9201;
export const REVEILLON_LEVEL: JourneyLevel = {
  id: REVEILLON_ID,
  name: 'Contagem Regressiva',
  mode: '2x2',
  level: 'dificil',
  bossLevel: 'dificil',
  target: 12,
  boss: 'champanhe',
  modifiers: [{ id: 'PARTIDA_CURTA', points: 10 }, { id: 'TRUCO_DOBRADO' }],
  intro: 'Faltam 10 pontos para a meia-noite! O Seu Champanhe estoura a rolha: partida até 10 e truco valendo 6.',
  stars: [{ goal: 'win' }, { goal: 'trucadaWon', n: 2 }, { goal: 'oppBelow', n: 5 }],
  reward: { coins: 150 },
};
/** Peça de cada objetivo da Contagem Regressiva (o melhor prêmio no objetivo mais difícil). */
export const REVEILLON_PRIZES: string[] = ['name:reveillon', 'frame:fogos', 'back:virada'];
/** Todas as fases do evento (trilha + Réveillon). */
export const EVENT_LEVELS: JourneyLevel[] = [...TRAIL_LEVELS, REVEILLON_LEVEL];

const rvKey = (k: number) => `rv${k}`;
export const reveillonClaimed = (s: SaveData, k: number, now = new Date()) => {
  const st = eventState(s, now);
  return st.claimed.includes(rvKey(k)) || isClaimed(s, rid.event(st.year, rvKey(k)));
};
/** Objetivo k cumprido e peça ainda não resgatada (só no Réveillon). */
export function reveillonReady(s: SaveData, k: number, now = new Date()): boolean {
  if (eventPhase(now) !== 'reveillon') return false;
  return trailStars(eventState(s, now), REVEILLON_ID)[k] && !reveillonClaimed(s, k, now);
}
/** Resgata a peça de Ano Novo do objetivo k (se já tiver a peça, vira 200 moedas). */
export function claimReveillon(s: SaveData, k: number, now = new Date()): { save: SaveData; item?: string; coins: number; dup: boolean } {
  if (!reveillonReady(s, k, now)) return { save: s, coins: 0, dup: false };
  const st = eventState(s, now);
  const item = REVEILLON_PRIZES[k];
  const dup = s.owned.includes(item);
  const coins = dup ? 200 : 0;
  const next = record({ ...s, owned: dup ? s.owned : [...s.owned, item], coins: s.coins + coins, event: { ...st, claimed: [...st.claimed, rvKey(k)] } }, rid.event(st.year, rvKey(k)), coins);
  return { save: next, item, coins, dup };
}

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
  // pedido 227: conta de teste só joga a primeira fase dos eventos
  if (isTestAccount()) return i === 0;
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
  { stars: 3, coins: 150, label: '150 moedas' },
  { stars: 6, chest: 'incomum', label: 'Baú Incomum' },
  { stars: 9, item: 'title:ajudante-noel', label: 'Título Ajudante do Noel' },
  { stars: 12, chest: 'raro', label: 'Baú Raro' },
  { stars: 15, item: 'shout:natal', label: 'Grito Sino de Natal' },
  { stars: 18, item: 'back:natal-treno', label: 'Verso Trenó na Lua' },
  { stars: 21, item: 'table:natal', label: 'Mesa de Natal' },
  { stars: 24, item: 'back:natal', chest: 'lendario', label: 'Noite Feliz + Baú Lendário' },
];
const prizeKey = (n: number) => `e${n}`;
export const trailPrizeClaimed = (st: EventSave, n: number) => st.claimed.includes(prizeKey(n));

/**
 * Resultado de uma fase da trilha: só anota os biscoitos novos. O prêmio da fase (moedas e peça)
 * fica esperando o resgate na trilha (pedido 48), para o jogador ver o que ganhou.
 */
export function applyTrail(s: SaveData, l: JourneyLevel, summary: MatchSummary, now = new Date()): { save: SaveData; newStars: [boolean, boolean, boolean]; prizeReady: boolean } {
  const st = eventState(s, now);
  const got = evaluateStars(l, summary);
  const before = trailStars(st, l.id);
  const newStars = got.map((g, k) => g && !before[k] && !isClaimed(s, rid.event(st.year, starKey(l.id, k)))) as [boolean, boolean, boolean];
  let next: SaveData = { ...s, event: { ...st, claimed: [...st.claimed, ...newStars.flatMap((n, k) => (n ? [starKey(l.id, k)] : []))] } };
  newStars.forEach((n, k) => {
    if (n) next = record(next, rid.event(st.year, starKey(l.id, k)), 0);
  });
  return { save: next, newStars, prizeReady: newStars[0] && trailLevelPrizeReady(next, l.id, now) };
}

const levelPrizeKey = (id: number) => `r${id}`;
/** Prêmio da fase já entregue (inclui os saves de antes do pedido 48, que pagavam na hora da vitória). */
export function trailLevelPrizeClaimed(s: SaveData, id: number, now = new Date()): boolean {
  const st = eventState(s, now);
  if (st.claimed.includes(levelPrizeKey(id)) || isClaimed(s, rid.event(st.year, levelPrizeKey(id)))) return true;
  return (s.rewards?.[rid.event(st.year, starKey(id, 0))] ?? 0) > 0;
}
/** Fase vencida com o prêmio ainda por resgatar. */
export function trailLevelPrizeReady(s: SaveData, id: number, now = new Date()): boolean {
  if (eventPhase(now) === 'fora') return false;
  return trailStars(eventState(s, now), id)[0] && !trailLevelPrizeClaimed(s, id, now);
}
/** Resgata o prêmio da fase: moedas + a peça do evento (se já tiver a peça, vira 100 moedas). */
export function claimTrailLevel(s: SaveData, id: number, now = new Date()): { save: SaveData; coins: number; item?: string; dup: boolean } {
  const l = TRAIL_LEVELS.find((x) => x.id === id);
  if (!l || !trailLevelPrizeReady(s, id, now)) return { save: s, coins: 0, dup: false };
  const st = eventState(s, now);
  const item = l.reward.item;
  const dup = !!item && s.owned.includes(item);
  const coins = l.reward.coins + (dup ? 100 : 0);
  const owned = item && !dup ? [...s.owned, item] : s.owned;
  const next = record({ ...s, owned, coins: s.coins + coins, event: { ...st, claimed: [...st.claimed, levelPrizeKey(id)] } }, rid.event(st.year, levelPrizeKey(id)), coins);
  return { save: next, coins, item, dup };
}

/** Resgata o prêmio de estrelas (item repetido vira moedas). */
export function claimTrailPrize(s: SaveData, n: number, now = new Date()): { save: SaveData; prize?: TrailPrize; coins: number } {
  const st = eventState(s, now);
  const p = TRAIL_PRIZES.find((x) => x.stars === n);
  if (!p || eventPhase(now) === 'fora' || trailTotal(st) < n || trailPrizeClaimed(st, n) || isClaimed(s, rid.event(st.year, prizeKey(n)))) return { save: s, coins: 0 };
  let coins = p.coins ?? 0;
  let next: SaveData = { ...s, event: { ...st, claimed: [...st.claimed, prizeKey(n)] } };
  if (p.item) {
    if (next.owned.includes(p.item)) coins += 200;
    else next = noteAcq({ ...next, owned: [...next.owned, p.item] }, [p.item], 'evento');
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
