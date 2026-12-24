import { isTestAccount, TEST_MAX_LEVEL } from '../avatar/v2/flag';
/**
 * Modo Jornada: fases definidas em dados (src/data/journey/levels.json).
 * Para criar fases novas basta editar o arquivo de fases: os modificadores
 * viram configuração do motor (Variant) e da partida (pontos, placar, tempo).
 */
import { noteAcq } from './acq';
import type { BotStyle, Level } from '../bots/ai';
import type { Rank } from '../engine/cards';
import type { Variant } from '../engine/types';
import data from '../data/journey/levels.json';
import type { MatchSummary } from './controller';
import { journeyPrizesOf } from './catalog';
import { CHEST_LABEL, grantChest, type ChestTier } from './chests';
import type { ModeKey, SaveData } from './store';
import { EVENT_LEVELS } from './event';
import { claimed, record, rid } from './rewards';

export type ModifierId =
  | 'BARALHO_LIMPO'
  | 'SEM_MANILHA'
  | 'TODOS_SAO_ZAP'
  | 'MANILHA_FIXA'
  | 'COMECA_PERDENDO'
  | 'PARTIDA_CURTA'
  | 'PARCEIRO_MUDO'
  | 'SEM_TRUCO'
  | 'TRUCO_DOBRADO'
  | 'MAO_DE_FERRO_SEMPRE'
  | 'TEMPO_CURTO'
  | 'DUAS_VIRAS'
  | 'CARTA_ABERTA'
  | 'MAO_DE_4'
  | 'VIRA_ESCONDIDA'
  | 'PRIMEIRA_SURPRESA'
  | 'MINHA_CARTA_ABERTA'
  | 'SEM_CORRER'
  | 'MELHOR_DE_3'
  | 'VIRA_GIRATORIA'
  | 'TRUCO_UNICO'
  | 'MUNDO_INVERTIDO'
  | 'TEMPO_RELAMPAGO'
  /** Fase 100: antes de cada partida da série saem 2 modificadores do Mundo 5. */
  | 'SORTEIO_DO_REI';

export interface ModifierRef {
  id: ModifierId;
  /** MANILHA_FIXA */
  rank?: Rank;
  /** COMECA_PERDENDO */
  scores?: [number, number];
  /** PARTIDA_CURTA */
  points?: number;
  /** TEMPO_CURTO */
  seconds?: number;
}

export type StarGoal =
  | { goal: 'win' }
  | { goal: 'trucadaWon'; n: number }
  | { goal: 'oppBelow'; n: number }
  | { goal: 'noRun' }
  | { goal: 'zapRounds'; n: number }
  | { goal: 'signals'; n: number }
  | { goal: 'handsWon'; n: number }
  | { goal: 'trucoAskedWon'; n: number }
  | { goal: 'handWorth'; n: number }
  | { goal: 'mao11Won'; n: number }
  /** MELHOR_DE_3: vencer a série sem perder nenhuma partida (2 a 0). */
  | { goal: 'seriesSweep' };

export interface JourneyLevel {
  id: number;
  name: string;
  mode: ModeKey;
  level: Level;
  target: number;
  modifiers: ModifierRef[];
  stars: [StarGoal, StarGoal, StarGoal];
  reward: { coins: number; item?: string };
  boss?: string;
  /** Nível do time do chefão (um degrau acima do mundo). */
  bossLevel?: Level;
  /** Pedido 139: bots no modo agressivo (Mundo 5). */
  aggressive?: boolean;
  intro?: string;
}

export interface BossDef {
  id?: string;
  name: string;
  avatar: string;
  frame: string;
  nameFx: string;
  gender: 'm' | 'f';
  /** Apelido na apresentação (ex.: "o Dono do Boteco"). */
  title?: string;
  /** Provocação no chat ao entrar na mesa. */
  taunt?: string;
  /** Entrada épica (chefão final). */
  epic?: boolean;
  /** Pedido 139: mania do chefão (ajuste de truco/blefe/aceite) e a descrição dela. */
  style?: BotStyle;
  mania?: string;
}

/** Marco de estrelas no mapa: ao somar as estrelas pedidas, entrega um baú (e às vezes um item exclusivo). */
export interface MilestoneDef {
  stars: number;
  chest: ChestTier;
  item?: string;
  /** Fica no caminho logo depois desta fase. */
  after: number;
}

export interface World {
  id: number;
  name: string;
  level: Level;
  from: number;
  to: number;
  scene: string;
  /** Baús da Jornada neste mundo (pedido 28). */
  chests?: { small: ChestTier; smallEvery: number; five: ChestTier; ten: ChestTier; boss: ChestTier };
}

export const LEVELS = data.levels as unknown as JourneyLevel[];
export const WORLDS = data.worlds as unknown as World[];
const BOSS_BASE: Record<string, BossDef> = {
  ...(data.bosses as unknown as Record<string, BossDef>),
  // chefão do evento de Natal (pedido 32.1)
  duende: { name: 'Duende Pimpão', title: 'o mais esperto da feira', avatar: 'natal-duende', frame: 'frame:natal', nameFx: 'name:natal', gender: 'm', taunt: 'Na feira de Natal o baralho é curtinho, igual eu!' },
  rena: { name: 'Rena Faísca', title: 'a mais rápida do trenó', avatar: 'natal-rena', frame: 'frame:natal', nameFx: 'name:natal', gender: 'f', taunt: 'Pisca o nariz e a carta já caiu. Bora!' },
  boneco: { name: 'Boneco de Neve', title: 'o Gelado', avatar: 'natal-boneco', frame: 'frame:natal', nameFx: 'name:natal', gender: 'm', taunt: 'Aqui não tem manilha, só gelo.' },
  mamae: { name: 'Mamãe Noel', title: 'a dona dos biscoitos', avatar: 'natal-mamae', frame: 'frame:natal', nameFx: 'name:natal', gender: 'f', taunt: 'Quem perder lava a louça dos biscoitos, querido.' },
  coral: { name: 'Coral da Praça', title: 'afinado só no truco', avatar: 'natal-coral', frame: 'frame:natal', nameFx: 'name:natal', gender: 'm', taunt: 'Laaa-la-la... não ouvi seu sinal!' },
  'chefe-duende': { name: 'Chefe dos Duendes', title: 'o capataz da oficina', avatar: 'natal-chefe-duende', frame: 'frame:natal', nameFx: 'name:natal', gender: 'm', taunt: 'Brinquedo bom é truco valendo seis.' },
  champanhe: { name: 'Seu Champanhe', title: 'o rei da virada', avatar: 'jornada-banqueiro', frame: 'frame:fogos', nameFx: 'name:reveillon', gender: 'm', taunt: 'Pop! Faltam 10 pontos pra meia-noite e quem brinda sou eu!' },
  noel: { name: 'Noel do Zap', title: 'o Papai Noel do boteco', avatar: 'evento-noel', frame: 'frame:natal', nameFx: 'name:natal', gender: 'm', taunt: 'Ho ho ho! Este ano todo mundo ganhou Zap de presente!' },
};
/** Pedido 211: cada chefão leva o id (o controlador monta o kit completo dele). */
export const BOSSES: Record<string, BossDef> = Object.fromEntries(Object.entries(BOSS_BASE).map(([id, b]) => [id, { ...b, id }]));
export const MILESTONES = (data as unknown as { milestones: MilestoneDef[] }).milestones ?? [];
/** Total planejado (as fases chegam aos poucos). */
export const PLANNED_LEVELS = 100;
/** Moedas por estrela nova (2ª e 3ª), na primeira vitória ou depois. */
export const STAR_COINS = 10;

export function levelById(id: number): JourneyLevel | undefined {
  return LEVELS.find((l) => l.id === id) ?? EVENT_LEVELS.find((l) => l.id === id);
}

/** Fase do evento sazonal (não é da Jornada: sem estrelas, mapa ou desbloqueio). */
export function isEventLevel(id: number | undefined): boolean {
  return id !== undefined && EVENT_LEVELS.some((l) => l.id === id);
}

export function worldOf(id: number): World | undefined {
  return WORLDS.find((w) => id >= w.from && id <= w.to);
}

/** Selo de cada modificador: nome, explicação curta e ícone. */
export const MODIFIERS: Record<ModifierId, { label: string; short: (m: ModifierRef) => string; icon: string }> = {
  BARALHO_LIMPO: { label: 'Baralho limpo', short: () => 'Só Q, J, K, A, 2 e 3 (sem 4, 5, 6 e 7). A manilha segue essa ordem.', icon: 'broom' },
  SEM_MANILHA: { label: 'Sem manilha', short: () => 'Não tem vira nem manilha: vale só a força normal das cartas.', icon: 'prohibit' },
  TODOS_SAO_ZAP: { label: 'Todos são Zap', short: () => 'As 4 manilhas têm a força do Zap e empatam entre si.', icon: 'lightning' },
  MANILHA_FIXA: { label: 'Manilha fixa', short: (m) => `A manilha é sempre o ${m.rank ?? '4'}, seja qual for a vira.`, icon: 'push-pin' },
  COMECA_PERDENDO: { label: 'Começa perdendo', short: (m) => `A partida começa ${m.scores?.[0] ?? 0} x ${m.scores?.[1] ?? 6} para eles.`, icon: 'trend-down' },
  PARTIDA_CURTA: { label: 'Partida curta', short: (m) => `Vence quem fizer ${m.points ?? 6} pontos.`, icon: 'timer' },
  PARCEIRO_MUDO: { label: 'Parceiro mudo', short: () => 'Sem sinais nesta fase: confie no seu parceiro.', icon: 'speaker-slash' },
  SEM_TRUCO: { label: 'Sem truco', short: () => 'Ninguém pode pedir truco.', icon: 'hand-palm' },
  TRUCO_DOBRADO: { label: 'Truco dobrado', short: () => 'Tudo vale o dobro: truco 6, seis 12, nove 18, doze 24.', icon: 'arrows-out' },
  MAO_DE_FERRO_SEMPRE: { label: 'Mão de ferro', short: () => 'Todas as mãos às cegas: ninguém vê as próprias cartas. Truco liberado normalmente; com 11 pontos vale a mão de 11 (sem truco, vale 3). No fim da mão você vê as cartas que tinha.', icon: 'eye-slash' },
  TEMPO_CURTO: { label: 'Tempo curto', short: (m) => `Só ${m.seconds ?? 8} s por jogada.`, icon: 'hourglass' },
  DUAS_VIRAS: { label: 'Duas viras', short: () => 'Duas viras: 8 manilhas. O grupo da carta mais forte fica acima; dentro do grupo vale o naipe.', icon: 'copy' },
  CARTA_ABERTA: { label: 'Carta aberta', short: () => 'Cada jogador tem 1 carta virada para cima, visível para todos.', icon: 'eye' },
  MAO_DE_4: { label: 'Mão de 4', short: () => 'Quatro cartas para cada um; continua melhor de 3 (sobra uma).', icon: 'cards' },
  VIRA_ESCONDIDA: { label: 'Vira escondida', short: () => 'A vira fica virada até o fim da 1ª rodada: ninguém sabe a manilha ao jogar a 1ª carta.', icon: 'question' },
  PRIMEIRA_SURPRESA: { label: 'Primeira surpresa', short: () => 'Na 1ª rodada todos jogam a carta virada; as cartas aparecem juntas no fim da rodada.', icon: 'gift' },
  MINHA_CARTA_ABERTA: { label: 'Minha carta aberta', short: () => 'Uma das suas cartas fica virada para cima, visível para todos.', icon: 'eye' },
  SEM_CORRER: { label: 'Sem correr', short: () => 'Ninguém corre de truco, seis, nove ou doze: só aceitar ou aumentar. A mão de 11 não muda.', icon: 'lock' },
  VIRA_GIRATORIA: { label: 'Vira giratória', short: () => 'A cada rodada sai uma vira nova e a manilha muda. Carta já jogada vale pela vira da rodada dela.', icon: 'arrows-clockwise' },
  TRUCO_UNICO: { label: 'Truco único', short: () => 'Só um pedido por mão: truco (vale 3). Não tem seis, nove nem doze.', icon: 'number-one' },
  MUNDO_INVERTIDO: { label: 'Mundo invertido', short: () => 'Comuns ao contrário: 3 < 2 < A < K < J < Q < 7 < 6 < 5 < 4. A manilha segue a vira na ordem normal e fica acima de tudo.', icon: 'swap' },
  TEMPO_RELAMPAGO: { label: 'Tempo relâmpago', short: (m) => `Só ${m.seconds ?? 5} s por jogada.`, icon: 'lightning-a' },
  SORTEIO_DO_REI: { label: 'Sorteio do Rei', short: () => 'Antes de cada partida o Rei sorteia 2 regras do Mundo 5 (mostradas antes de começar).', icon: 'crown' },
  MELHOR_DE_3: { label: 'Melhor de 3', short: () => 'Série de partidas de 6 pontos: vence a fase quem ganhar 2 partidas.', icon: 'trophy' },
};

const has = (l: JourneyLevel, id: ModifierId) => l.modifiers.find((m) => m.id === id);

/** Configuração da partida a partir dos modificadores da fase. */
export function matchRules(l: JourneyLevel): { variant: Variant; targetScore: number; initialScores?: [number, number]; turnSeconds?: number } {
  const variant: Variant = {};
  if (has(l, 'BARALHO_LIMPO')) variant.deckRanks = ['Q', 'J', 'K', 'A', '2', '3'];
  if (has(l, 'SEM_MANILHA')) variant.noManilha = true;
  if (has(l, 'TODOS_SAO_ZAP')) variant.allZap = true;
  const fixa = has(l, 'MANILHA_FIXA');
  if (fixa) variant.fixedManilha = fixa.rank ?? '4';
  if (has(l, 'PARCEIRO_MUDO')) variant.noSignals = true;
  if (has(l, 'SEM_TRUCO')) variant.noTruco = true;
  if (has(l, 'TRUCO_DOBRADO')) variant.trucoLadder = [1, 6, 12, 18, 24];
  if (has(l, 'MAO_DE_FERRO_SEMPRE')) variant.ferroAlways = true;
  if (has(l, 'DUAS_VIRAS')) variant.twoViras = true;
  if (has(l, 'CARTA_ABERTA')) variant.openCard = true;
  if (has(l, 'MAO_DE_4')) variant.handSize = 4;
  if (has(l, 'VIRA_ESCONDIDA')) variant.hiddenVira = true;
  if (has(l, 'PRIMEIRA_SURPRESA')) variant.blindFirstRound = true;
  if (has(l, 'MINHA_CARTA_ABERTA')) variant.openCardSeats = [0];
  if (has(l, 'SEM_CORRER')) variant.noRun = true;
  if (has(l, 'VIRA_GIRATORIA')) variant.rotatingVira = true;
  if (has(l, 'TRUCO_UNICO')) variant.trucoLadder = [1, 3];
  if (has(l, 'MUNDO_INVERTIDO')) variant.inverted = true;
  const curta = has(l, 'PARTIDA_CURTA');
  const perdendo = has(l, 'COMECA_PERDENDO');
  const tempo = has(l, 'TEMPO_RELAMPAGO') ? { seconds: has(l, 'TEMPO_RELAMPAGO')!.seconds ?? 5 } : has(l, 'TEMPO_CURTO');
  return {
    variant,
    targetScore: has(l, 'MELHOR_DE_3') ? SERIES_TARGET : curta ? curta.points ?? 6 : l.target,
    initialScores: perdendo ? perdendo.scores ?? [0, 6] : undefined,
    turnSeconds: tempo ? tempo.seconds ?? 8 : undefined,
  };
}

// ------------------------------------------------------------------ série MELHOR_DE_3

/** Pontos de cada partida da série e partidas para vencer. */
export const SERIES_TARGET = 6;
export const SERIES_WINS = 2;

export function isSeries(l: JourneyLevel | undefined): boolean {
  return !!l && !!has(l, 'MELHOR_DE_3');
}

/** Andamento da série: vitórias [nós, eles] e o somatório das partidas já jogadas. */
export interface SeriesState {
  wins: [number, number];
  acc?: MatchSummary;
  /** SORTEIO_DO_REI: regras sorteadas para a partida atual. */
  mods?: ModifierRef[];
}

/** Regras do Mundo 5 que o Rei pode sortear (2 por partida, sem combinações que se anulam). */
export const KING_POOL: ModifierRef[] = [
  { id: 'VIRA_GIRATORIA' },
  { id: 'SEM_CORRER' },
  { id: 'MUNDO_INVERTIDO' },
  { id: 'DUAS_VIRAS' },
  { id: 'MAO_DE_4' },
  { id: 'VIRA_ESCONDIDA' },
  { id: 'PRIMEIRA_SURPRESA' },
  { id: 'TRUCO_DOBRADO' },
  { id: 'TRUCO_UNICO' },
  { id: 'CARTA_ABERTA' },
  { id: 'PARCEIRO_MUDO' },
  { id: 'TEMPO_CURTO', seconds: 8 },
  { id: 'TEMPO_RELAMPAGO', seconds: 5 },
  { id: 'SEM_MANILHA' },
  { id: 'MINHA_CARTA_ABERTA' },
  { id: 'TODOS_SAO_ZAP' },
  { id: 'MAO_DE_FERRO_SEMPRE' },
];
const KING_CLASH: [ModifierId, ModifierId][] = [
  ['TRUCO_DOBRADO', 'TRUCO_UNICO'],
  ['TEMPO_CURTO', 'TEMPO_RELAMPAGO'],
  ['CARTA_ABERTA', 'MINHA_CARTA_ABERTA'],
  ['SEM_MANILHA', 'TODOS_SAO_ZAP'],
  ['SEM_MANILHA', 'DUAS_VIRAS'],
  ['SEM_MANILHA', 'VIRA_ESCONDIDA'],
  ['SEM_MANILHA', 'VIRA_GIRATORIA'],
  ['MAO_DE_FERRO_SEMPRE', 'PRIMEIRA_SURPRESA'],
  ['MAO_DE_FERRO_SEMPRE', 'CARTA_ABERTA'],
  ['MAO_DE_FERRO_SEMPRE', 'MINHA_CARTA_ABERTA'],
];

export function kingClash(a: ModifierId, b: ModifierId): boolean {
  return KING_CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** Sorteio do Rei: 2 regras diferentes e compatíveis do Mundo 5. */
export function drawKingMods(rng: () => number = Math.random): ModifierRef[] {
  const a = KING_POOL[Math.floor(rng() * KING_POOL.length)];
  const rest = KING_POOL.filter((m) => m.id !== a.id && !kingClash(a.id, m.id));
  const b = rest[Math.floor(rng() * rest.length)];
  return [{ ...a }, { ...b }];
}

/** A fase com as regras sorteadas desta partida (fase 100). */
export function withDrawn(l: JourneyLevel, mods?: ModifierRef[]): JourneyLevel {
  return mods?.length ? { ...l, modifiers: [...l.modifiers, ...mods] } : l;
}

export function hasKingDraw(l: JourneyLevel | undefined): boolean {
  return !!l && !!has(l, 'SORTEIO_DO_REI');
}

function mergeSummary(a: MatchSummary | undefined, b: MatchSummary): MatchSummary {
  if (!a) return b;
  const stats: Record<string, number> = { ...(a.stats as Record<string, number>) };
  for (const [k, v] of Object.entries(b.stats)) if (typeof v === 'number') stats[k] = (stats[k] ?? 0) + v;
  return {
    ...b,
    highlights: [...a.highlights, ...b.highlights],
    stats,
    events: {
      handsWon: a.events.handsWon + b.events.handsWon,
      trucadaWon: a.events.trucadaWon + b.events.trucadaWon,
      bestHandWon: Math.max(a.events.bestHandWon, b.events.bestHandWon),
      signals: a.events.signals + b.events.signals,
    },
  };
}

/**
 * Fim de uma partida da série. `done` quando alguém chega a 2 vitórias (ou o jogador sai):
 * aí `summary` vale pela série inteira (venceu = ganhou a série; contagens somadas; `series` = placar).
 */
export function seriesStep(st: SeriesState | undefined, s: MatchSummary): { state: SeriesState; done: boolean; summary: MatchSummary } {
  const wins: [number, number] = [...(st?.wins ?? [0, 0])] as [number, number];
  if (!s.aborted) wins[s.won ? 0 : 1] += 1;
  const acc = mergeSummary(st?.acc, s);
  const done = s.aborted || wins[0] >= SERIES_WINS || wins[1] >= SERIES_WINS;
  return { state: { wins, acc }, done, summary: { ...acc, won: !s.aborted && wins[0] >= SERIES_WINS, aborted: s.aborted, series: wins } };
}

export function starText(g: StarGoal): string {
  switch (g.goal) {
    case 'win':
      return 'Vença a partida';
    case 'trucadaWon':
      return g.n === 1 ? 'Vença uma mão trucada' : `Vença ${g.n} mãos trucadas`;
    case 'oppBelow':
      return `Vença com eles abaixo de ${g.n} pontos`;
    case 'noRun':
      return 'Vença sem correr de nenhum truco';
    case 'zapRounds':
      return g.n === 1 ? 'Ganhe uma rodada com o Zap' : `Ganhe ${g.n} rodadas com o Zap`;
    case 'signals':
      return `Mande ${g.n} sinais ao parceiro`;
    case 'handsWon':
      return `Ganhe ${g.n} mãos`;
    case 'trucoAskedWon':
      return `Peça truco e ganhe a mão ${g.n} ${g.n === 1 ? 'vez' : 'vezes'}`;
    case 'handWorth':
      return `Ganhe uma mão valendo ${g.n} ou mais`;
    case 'mao11Won':
      return `Vença ${g.n} ${g.n === 1 ? 'mão de 11' : 'mãos de 11'}`;
    case 'seriesSweep':
      return 'Vença a série por 2 a 0';
  }
}

/** Estrelas conseguidas nesta partida. Sem vitória, nenhuma (a 1ª é vencer). */
export function evaluateStars(l: JourneyLevel, s: MatchSummary): [boolean, boolean, boolean] {
  if (!s.won || s.aborted) return [false, false, false];
  const ok = (g: StarGoal): boolean => {
    switch (g.goal) {
      case 'win':
        return true;
      case 'trucadaWon':
        return s.events.trucadaWon >= g.n;
      case 'oppBelow':
        return s.scores[1] < g.n;
      case 'noRun':
        return (s.stats.trucosRan ?? 0) === 0;
      case 'zapRounds':
        return (s.stats.zapWins ?? 0) >= g.n;
      case 'signals':
        return s.events.signals >= g.n;
      case 'handsWon':
        return s.events.handsWon >= g.n;
      case 'trucoAskedWon':
        return (s.stats.trucosAskedWon ?? 0) >= g.n;
      case 'handWorth':
        return s.events.bestHandWon >= g.n;
      case 'mao11Won':
        return (s.stats.mao11Won ?? 0) >= g.n;
      case 'seriesSweep':
        return !!s.series && s.series[0] >= SERIES_WINS && s.series[1] === 0;
    }
  };
  return [ok(l.stars[0]), ok(l.stars[1]), ok(l.stars[2])];
}

export function levelStars(save: SaveData, id: number): [boolean, boolean, boolean] {
  return save.journey[id] ?? [false, false, false];
}

export function isCleared(save: SaveData, id: number): boolean {
  return !!save.journey[id]?.[0];
}

/** Maior fase liberada: as fases liberam em sequência. */
export function unlockedUpTo(save: SaveData): number {
  let n = 1;
  while (isCleared(save, n) && levelById(n + 1)) n++;
  // pedido 227: conta de teste travada na fase 10
  return isTestAccount() ? Math.min(n, TEST_MAX_LEVEL) : n;
}

/** Venceu a fase 100: título "Lenda do Truco" no perfil (visível para os amigos). */
export function isLegend(save: SaveData): boolean {
  return isCleared(save, PLANNED_LEVELS);
}

/** Números da Jornada para os créditos finais. */
export function journeyStats(save: SaveData) {
  const cleared = LEVELS.filter((l) => isCleared(save, l.id)).length;
  const bosses = LEVELS.filter((l) => l.boss && isCleared(save, l.id)).map((l) => ({ id: l.boss!, level: l.id, ...BOSSES[l.boss!] }));
  return { cleared, stars: totalStars(save), maxStars: LEVELS.length * 3, bosses };
}

export function totalStars(save: SaveData): number {
  return Object.values(save.journey).reduce((a, st) => a + st.filter(Boolean).length, 0);
}

export interface JourneyResult {
  stars: [boolean, boolean, boolean];
  /** Estrelas conquistadas pela primeira vez agora. */
  newStars: [boolean, boolean, boolean];
  firstWin: boolean;
  coins: number;
  /** Prêmios exclusivos ganhos agora. */
  items: string[];
  /** Baús ganhos agora (vão para "Meus baús"). */
  chests: ChestTier[];
  /** Venceu um chefão de mundo pela primeira vez. */
  worldBoss: boolean;
  /** Próxima fase (se existir). */
  next?: number;
}

/** Aplica o resultado da fase no save: estrelas guardadas, moedas e prêmio. */
export function applyJourney(save: SaveData, l: JourneyLevel, summary: MatchSummary): { save: SaveData; result: JourneyResult } {
  const got = evaluateStars(l, summary);
  const before = levelStars(save, l.id);
  // estrela já paga (registro de resgates) não paga de novo, mesmo vinda de outro aparelho
  const newStars = got.map((g, i) => g && !before[i] && !claimed(save, rid.star(l.id, i))) as [boolean, boolean, boolean];
  const firstWin = newStars[0];
  let coins = 0;
  if (firstWin) coins += l.reward.coins;
  coins += (Number(newStars[1]) + Number(newStars[2])) * STAR_COINS;
  const prizes = firstWin ? [...(l.reward.item ? [l.reward.item] : []), ...journeyPrizesOf(l.id).map((i) => i.id)] : [];
  const items = Array.from(new Set(prizes)).filter((id) => !save.owned.includes(id));
  const worldBoss = firstWin && !!l.boss && WORLDS.some((w) => w.to === l.id);
  const tier = firstWin ? chestFor(l.id) : undefined;
  const merged = before.map((b, i) => b || got[i]) as [boolean, boolean, boolean];
  const next = levelById(l.id + 1) ? l.id + 1 : undefined;
  let base = tier ? grantChest(save, tier, `Fase ${l.id}`) : save;
  newStars.forEach((n, i) => {
    if (n) base = record(base, rid.star(l.id, i), i === 0 ? l.reward.coins : STAR_COINS);
  });
  return {
    save: {
      ...base,
      coins: save.coins + coins,
      owned: items.length ? [...save.owned, ...items] : save.owned,
      journey: { ...save.journey, [l.id]: merged },
    },
    result: { stars: got, newStars, firstWin, coins, items, chests: tier ? [tier] : [], worldBoss, next },
  };
}

/** Baú que a fase dá na primeira vitória: chefão de mundo, chefão da fase 10, fase 5 ou fase comum a cada 3. */
export function chestFor(id: number): ChestTier | undefined {
  const w = worldOf(id);
  const c = w?.chests;
  if (!w || !c) return undefined;
  if (id === w.to) return c.boss;
  if (id % 10 === 0) return c.ten;
  if (id % 10 === 5) return c.five;
  return (id - w.from + 1) % c.smallEvery === 0 ? c.small : undefined;
}

/** Marco de estrelas: já resgatado, pronto (estrelas suficientes) ou trancado. */
export function milestoneState(save: SaveData, m: MilestoneDef): 'open' | 'ready' | 'locked' {
  if (save.journeyChests.includes(m.stars) || claimed(save, rid.milestone(m.stars))) return 'open';
  return totalStars(save) >= m.stars ? 'ready' : 'locked';
}

/** Resgata o marco: o baú vai para "Meus baús" e o item exclusivo (se houver) para o inventário. */
export function claimMilestone(save: SaveData, m: MilestoneDef): SaveData {
  if (milestoneState(save, m) !== 'ready') return save;
  const item = m.item && !save.owned.includes(m.item) ? [m.item] : [];
  const s = grantChest(save, m.chest, `Marco de ${m.stars} estrelas`);
  return record({ ...noteAcq(s, item, 'jornada'), owned: [...s.owned, ...item], journeyChests: [...s.journeyChests, m.stars] }, rid.milestone(m.stars));
}

export { CHEST_LABEL };
