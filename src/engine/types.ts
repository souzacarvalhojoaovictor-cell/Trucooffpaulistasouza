import type { Card, Rank } from './cards';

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
  /** Regras especiais de fase (Jornada). */
  variant?: Variant;
}

/** Regras especiais vindas dos modificadores de uma fase. */
export interface Variant {
  /** BARALHO_LIMPO: posições do baralho em jogo. */
  deckRanks?: Rank[];
  /** SEM_MANILHA */
  noManilha?: boolean;
  /** TODOS_SAO_ZAP */
  allZap?: boolean;
  /** MANILHA_FIXA */
  fixedManilha?: Rank;
  /** PARCEIRO_MUDO */
  noSignals?: boolean;
  /** SEM_TRUCO */
  noTruco?: boolean;
  /** TRUCO_DOBRADO: [1, 6, 12, 18, 24]. Padrão [1, 3, 6, 9, 12]. */
  trucoLadder?: number[];
  /** MAO_DE_FERRO_SEMPRE */
  ferroAlways?: boolean;
  /** DUAS_VIRAS: duas viras, 8 manilhas. */
  twoViras?: boolean;
  /** CARTA_ABERTA: cada jogador tem 1 carta virada para cima, visível para todos. */
  openCard?: boolean;
  /** MAO_DE_4: quatro cartas para cada um (continua melhor de 3). */
  handSize?: number;
  /** VIRA_ESCONDIDA: a vira fica virada até o fim da 1ª rodada. */
  hiddenVira?: boolean;
  /** PRIMEIRA_SURPRESA: na 1ª rodada as cartas ficam viradas e são reveladas juntas no fim. */
  blindFirstRound?: boolean;
  /** MINHA_CARTA_ABERTA: só estas cadeiras têm 1 carta virada para cima. */
  openCardSeats?: number[];
  /** SEM_CORRER: ninguém corre de truco (a mão de 11 não muda). */
  noRun?: boolean;
  /** MUNDO_INVERTIDO: ordem das comuns invertida. */
  inverted?: boolean;
  /** VIRA_GIRATORIA: uma vira nova do monte a cada rodada. */
  rotatingVira?: boolean;
}

export const DEFAULT_LADDER = [1, 3, 6, 9, 12];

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
  /** PRIMEIRA_SURPRESA: carta virada que só aparece no fim da 1ª rodada (não é carta coberta). */
  hidden?: boolean;
}

export interface RoundView {
  starter: Seat;
  plays: PlayView[];
  result: RoundResult | null;
  winnerSeat: Seat | null;
}

export type TrucoVote = 'run' | 'accept' | 'raise';

export interface TrucoPending {
  value: number;
  byTeam: TeamId;
  bySeat: Seat;
  /** Quem decide pelo time: quem joga em seguida no time trucado. */
  responder: Seat;
}

export interface VoteEvent {
  seat: Seat;
  vote: TrucoVote;
  /** Valor do pedido votado. */
  value: number;
}

export interface RevealEvent {
  seat: Seat;
  cards: Card[];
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
  | { type: 'surprise'; plays: { seat: Seat; card: Card }[] }
  | { type: 'newVira'; vira: Card; round: number }
  | { type: 'vote'; seat: Seat; team: TeamId; vote: TrucoVote; value: number }
  | { type: 'reveal'; seat: Seat; cards: Card[] }
  | { type: 'handEnd'; result: HandResult; scores: [number, number] }
  | { type: 'gameOver'; winnerTeam: TeamId; scores: [number, number] };

export interface LoggedEvent {
  seq: number;
  handNo: number;
  ev: GameEvent;
}

/** Informações públicas de leitura do jogador humano (Mestre usa para "ler" a mesa). */
export interface OpponentProfile {
  /** Mãos jogadas (para a frequência de truco). */
  hands: number;
  /** Pedidos de truco/aumento do jogador. */
  trucoCalls: number;
  /** Pedidos em que a mão ficou conhecida (jogada aberta ou mostrada). */
  knownCalls: number;
  /** Desses, quantos com mão fraca (sem manilha nem 3): blefe. */
  weakTrucoCalls: number;
  runs: number;
  trucoFaced: number;
  /** Frases sobre a própria mão ("Não tenho nada", "Deixa comigo") conferidas depois. */
  chatClaims: number;
  /** Desses, quantas eram mentira. */
  chatLies: number;
  /** Cartas "queimadas" (rodada que não mudava) com o resto da mão conhecido depois. */
  burnObs?: number;
  /** Desses, quantas vezes queimou alto e depois mostrou carta mais fraca (blefe pelo descarte). */
  burnBluffs?: number;
  /** Mãos em dupla/trio (com sinais) e quantos sinais mandou nelas: estilo do "fantasma" no duelo. */
  sigHands?: number;
  sigSent?: number;
}

export const EMPTY_PROFILE: OpponentProfile = {
  hands: 0, trucoCalls: 0, knownCalls: 0, weakTrucoCalls: 0, runs: 0, trucoFaced: 0, chatClaims: 0, chatLies: 0, burnObs: 0, burnBluffs: 0,
};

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
  /** Regras especiais da fase (vazio fora da Jornada). */
  variant: Variant;
  /** Placar absoluto: [time 0, time 1]. */
  scores: [number, number];
  /** Pedido 84: placar real sem teto (lavada: 22 x 0). Opcional para visões antigas do online. */
  realScores?: [number, number];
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
  /** Fim de uma mão às cegas: as cartas que sobraram na mão deste jogador, na ordem de `hand` (pedido 182). */
  ferroMine?: Card[];
  /** Cartas dos parceiros (somente na mão de 11 para o time que está com 11). */
  partnerHands: { seat: Seat; cards: Card[] }[];
  /** Sinais do próprio time (inclui os seus) na mão atual. */
  signals: SignalEvent[];
  /** Votos do próprio time no pedido de truco pendente. */
  votes: VoteEvent[];
  /** Mãos mostradas por alguém no fim desta mão (informação pública). */
  revealed: RevealEvent[];
  /** CARTA_ABERTA: a carta aberta de cada cadeira enquanto ainda está na mão (null se já saiu). */
  openCards: (Card | null)[];
  /** VIRA_ESCONDIDA: a vira ainda está virada (a `vira` da visão não tem manilha). */
  viraHidden?: boolean;
  /** VIRA_GIRATORIA: viras das rodadas anteriores desta mão (cartas já vistas). */
  pastViras?: Card[];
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
    /** Pode correr do truco pendente (SEM_CORRER tira essa opção). */
    canRun: boolean;
    raiseValue: number | null;
    mao11Decision: boolean;
    /** Pode votar no truco pendente (time trucado, sem ser quem decide). */
    canVote: boolean;
    /** Pode mostrar a mão (fim de mão, fora da mão de ferro). */
    canReveal: boolean;
  };
}

export function teamOf(seat: Seat): TeamId {
  return (seat % 2) as TeamId;
}

/** Próximo valor do truco (na escada da fase; padrão 1 → 3 → 6 → 9 → 12). */
export function nextValue(v: number, ladder: number[] = DEFAULT_LADDER): number | null {
  const i = ladder.indexOf(v);
  return i >= 0 && i < ladder.length - 1 ? ladder[i + 1] : null;
}

/** Degrau do pedido na escada padrão (3/6/9/12), para escolher animação/som: no dobrado, o TRUCO (6) é degrau 3. */
export function stepValue(v: number, ladder: number[] = DEFAULT_LADDER): number {
  const i = ladder.indexOf(v);
  return i >= 1 ? DEFAULT_LADDER[Math.min(i, DEFAULT_LADDER.length - 1)] : v;
}

/** Nome do pedido. No truco dobrado: TRUCO vale 6 e SEIS vale 12. */
export function valueName(v: number, ladder: number[] = DEFAULT_LADDER): string {
  const i = ladder.indexOf(v);
  if (i >= 1 && ladder !== DEFAULT_LADDER && ladder.join() !== DEFAULT_LADDER.join()) return ['TRUCO', 'SEIS', 'NOVE', 'DOZE'][i - 1] ?? String(v);
  return v === 3 ? 'TRUCO' : v === 6 ? 'SEIS' : v === 9 ? 'NOVE' : v === 12 ? 'DOZE' : String(v);
}
