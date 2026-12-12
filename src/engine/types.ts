import type { Card } from './cards';

export type Seat = number;
export type TeamId = 0 | 1;
export type RoundResult = TeamId | 'tie';

export interface HouseRules {
  /** Mão de ferro (11 x 11 às cegas). */
  maoDeFerro: boolean;
  /** Permite carta coberta a partir da 2ª rodada. */
  cartaCoberta: boolean;
  /** Empate nas 3 rodadas: ninguém pontua ('none') ou o time do pé ganha ('pe'). */
  tripleTie: 'none' | 'pe';
}

export const DEFAULT_RULES: HouseRules = { maoDeFerro: true, cartaCoberta: true, tripleTie: 'none' };

export interface GameConfig {
  /** 2 (1x1), 4 (2x2) ou 6 (3x3). */
  numPlayers: 2 | 4 | 6;
  rules: HouseRules;
  /** Cadeira do humano (decide pelo time nas respostas de truco / mão de 11). */
  humanSeat?: Seat;
  /** Primeiro pé (quem dá as cartas). Aleatório se omitido. */
  firstDealer?: Seat;
  /** Baralho pré-definido para a primeira mão (tutorial/testes). Cartas em ordem de distribuição. */
  presetDeck?: Card[];
  /** Placar inicial (testes). */
  initialScores?: [number, number];
  targetScore?: number;
}

export type SignalType = 'A' | '2' | '3' | 'nada' | 'ouros' | 'espadas' | 'copas' | 'zap';

export interface SignalEvent {
  seat: Seat;
  type: SignalType;
  handNo: number;
  round: number;
  t: number;
}

export interface ChatEvent {
  seat: Seat;
  phrase: string;
  handNo: number;
  round: number;
  t: number;
}

export interface PlayView {
  seat: Seat;
  /** null quando a carta foi jogada coberta. */
  card: Card | null;
  covered: boolean;
}

export interface RoundView {
  starter: Seat;
  plays: PlayView[];
  result: RoundResult | null;
  winnerSeat: Seat | null;
}

export interface TrucoPending {
  value: number;
  byTeam: TeamId;
  bySeat: Seat;
  responder: Seat;
}

export interface TrucoState {
  /** Valor atual (aceito) da mão. */
  value: number;
  pending: TrucoPending | null;
  /** Time que fez o último pedido aceito (não pode aumentar de novo). */
  lastRaiseTeam: TeamId | null;
}

export type Phase = 'mao11' | 'playing' | 'truco' | 'handEnd' | 'gameOver';

export type HandEndReason = 'rounds' | 'run' | 'fold' | 'mao11run' | 'tie';

export interface HandResult {
  winnerTeam: TeamId | null;
  points: number;
  reason: HandEndReason;
  /** Quem correu / foi ao baralho, quando for o caso. */
  bySeat?: Seat;
}

export type Action =
  | { type: 'play'; index: number; covered?: boolean }
  | { type: 'truco' }
  | { type: 'accept' }
  | { type: 'run' }
  | { type: 'raise' }
  | { type: 'fold' }
  | { type: 'mao11'; play: boolean };

export type GameEvent =
  | { type: 'deal'; handNo: number; dealer: Seat; vira: Card }
  | { type: 'mao11'; team: TeamId; decider: Seat }
  | { type: 'mao11Decision'; team: TeamId; seat: Seat; play: boolean }
  | { type: 'ferro' }
  | { type: 'play'; seat: Seat; card: Card | null; covered: boolean; round: number }
  | { type: 'truco'; seat: Seat; team: TeamId; value: number }
  | { type: 'accept'; seat: Seat; team: TeamId; value: number }
  | { type: 'raise'; seat: Seat; team: TeamId; value: number }
  | { type: 'run'; seat: Seat; team: TeamId; value: number }
  | { type: 'fold'; seat: Seat; team: TeamId }
  | { type: 'roundEnd'; round: number; result: RoundResult; winnerSeat: Seat | null }
  | { type: 'handEnd'; result: HandResult; scores: [number, number] }
  | { type: 'gameOver'; winnerTeam: TeamId; scores: [number, number] };

export interface LoggedEvent {
  seq: number;
  handNo: number;
  ev: GameEvent;
}

/** Informações públicas de leitura do jogador humano (Mestre usa para "ler" a mesa). */
export interface OpponentProfile {
  trucoCalls: number;
  weakTrucoCalls: number;
  runs: number;
  trucoFaced: number;
}

/**
 * Tudo o que um jogador naquela cadeira pode saber. É a ÚNICA porta de dados
 * para bots e para a UI. Nunca contém cartas ocultas de outros jogadores
 * (exceto cartas dos parceiros na mão de 11, como manda a regra).
 */
export interface PlayerView {
  seat: Seat;
  team: TeamId;
  numPlayers: number;
  rules: HouseRules;
  targetScore: number;
  /** Placar absoluto: [time 0, time 1]. */
  scores: [number, number];
  handNo: number;
  dealer: Seat;
  vira: Card;
  /** Sua mão. Em mão de ferro, as cartas aparecem como null (às cegas). */
  hand: (Card | null)[];
  handSizes: number[];
  rounds: RoundView[];
  currentRound: number;
  currentSeat: Seat;
  phase: Phase;
  truco: TrucoState;
  mao11Team: TeamId | null;
  mao11Decider: Seat | null;
  ferro: boolean;
  /** Cartas dos parceiros (somente na mão de 11 para o time que está com 11). */
  partnerHands: { seat: Seat; cards: Card[] }[];
  /** Sinais do próprio time (inclui os seus) na mão atual. */
  signals: SignalEvent[];
  chat: ChatEvent[];
  handResult: HandResult | null;
  winnerTeam: TeamId | null;
  log: LoggedEvent[];
  /** Ações possíveis agora para esta cadeira. */
  legal: {
    canPlay: boolean;
    canCover: boolean;
    canTruco: boolean;
    trucoValue: number | null;
    canFold: boolean;
    mustRespond: boolean;
    canRaise: boolean;
    raiseValue: number | null;
    mao11Decision: boolean;
  };
}

export function teamOf(seat: Seat): TeamId {
  return (seat % 2) as TeamId;
}

export function nextValue(v: number): number | null {
  if (v === 1) return 3;
  if (v === 3) return 6;
  if (v === 6) return 9;
  if (v === 9) return 12;
  return null;
}

export function valueName(v: number): string {
  return v === 3 ? 'TRUCO' : v === 6 ? 'SEIS' : v === 9 ? 'NOVE' : v === 12 ? 'DOZE' : String(v);
}
