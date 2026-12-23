import { fullDeck, strength, type Card, type ViraRule } from './cards';
import { makeRng, randomSeed, shuffle, type Rng } from './rng';
import { handOutcome, resolveRound } from './rules';
import {
  DEFAULT_LADDER,
  DEFAULT_RULES,
  nextValue as ladderNext,
  teamOf,
  type Action,
  type ChatEvent,
  type GameConfig,
  type GameEvent,
  type HandResult,
  type LoggedEvent,
  type Phase,
  type PlayerView,
  type RoundResult,
  type Seat,
  type SignalEvent,
  type SignalType,
  type TeamId,
  type TrucoState,
  type TrucoVote,
  type Variant,
  type VoteEvent,
  type RevealEvent,
} from './types';

interface Play {
  seat: Seat;
  card: Card;
  covered: boolean;
}

interface Round {
  starter: Seat;
  plays: Play[];
  result: RoundResult | null;
  winnerSeat: Seat | null;
}

/** Estado completo (secreto). Nunca sai do motor: use getViewFor(). */
interface FullState {
  scores: [number, number];
  /** Pedido 84: placar real, sem o teto de 12 (10 + mão de 12 = 22). Só para mostrar. */
  realScores?: [number, number];
  handNo: number;
  dealer: Seat;
  vira: Card;
  hands: Card[][];
  rounds: Round[];
  currentSeat: Seat;
  phase: Phase;
  truco: TrucoState;
  mao11Team: TeamId | null;
  mao11Decider: Seat | null;
  ferro: boolean;
  signals: SignalEvent[];
  chat: ChatEvent[];
  handResult: HandResult | null;
  winnerTeam: TeamId | null;
  log: LoggedEvent[];
  votes: VoteEvent[];
  revealed: RevealEvent[];
  /** Cartas iniciais da mão (para estatísticas/conquistas do próprio jogador). */
  initialHands: Card[][];
  openCards?: (Card | null)[];
  /** VIRA_GIRATORIA: o resto do monte e as viras das rodadas anteriores. */
  stock?: Card[];
  pastViras?: Card[];
}

/** Vira de mentira enquanto a verdadeira está virada: sem manilha nenhuma (força só pela ordem das cartas). */
const HIDDEN_VIRA = (real?: Card): Card => ({
  rank: '4',
  suit: 'o',
  rule: { none: true, ...(real?.rule?.ranks ? { ranks: real.rule.ranks } : {}), ...(real?.rule?.inverted ? { inverted: true } : {}) },
});

export class IllegalActionError extends Error {}

/**
 * Motor puro de Truco Paulista (sem UI). Guarda o estado completo e só
 * expõe o que cada cadeira pode saber via getViewFor(seat).
 */
/** Máximo de sinais por mão (são 3 cartas). */
export const MAX_SIGNALS = 3;
/** Pedido 175: o limite de sinais acompanha as cartas na mão (4 na Mão de 4). */
export const signalLimit = (v?: { handSize?: number }) => v?.handSize ?? MAX_SIGNALS;

export class GameEngine {
  readonly config: Required<Pick<GameConfig, 'numPlayers' | 'rules' | 'targetScore'>> & GameConfig;
  private s: FullState;
  private rng: Rng;
  private seq = 0;
  private clock = 0;
  readonly seed: number;
  private ladder: number[];
  private viraRule: ViraRule | null;

  constructor(config: GameConfig, seed: number = randomSeed()) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.config = {
      ...config,
      rules: { ...DEFAULT_RULES, ...config.rules },
      targetScore: config.targetScore ?? 12,
      variant: { ...(config.variant ?? {}) },
    };
    const v = this.config.variant!;
    this.ladder = v.trucoLadder ?? DEFAULT_LADDER;
    const rule: ViraRule = {};
    if (v.deckRanks) rule.ranks = [...v.deckRanks];
    if (v.noManilha) rule.none = true;
    if (v.allZap) rule.allZap = true;
    if (v.fixedManilha) rule.fixed = v.fixedManilha;
    if (v.inverted) rule.inverted = true;
    this.viraRule = Object.keys(rule).length ? rule : null;
    const n = config.numPlayers;
    const dealer = config.firstDealer ?? Math.floor(this.rng() * n);
    this.s = {
      scores: config.initialScores ? [...config.initialScores] : [0, 0],
      handNo: 0,
      // começa com o pé "anterior" para que startHand avance para o pé correto
      dealer: (dealer - 1 + n) % n,
      vira: { rank: '4', suit: 'o' },
      hands: [],
      rounds: [],
      currentSeat: 0,
      phase: 'handEnd',
      truco: { value: 1, pending: null, lastRaiseTeam: null },
      mao11Team: null,
      mao11Decider: null,
      ferro: false,
      signals: [],
      chat: [],
      handResult: null,
      winnerTeam: null,
      log: [],
      votes: [],
      revealed: [],
      initialHands: [],
    };
    this.startNextHand();
  }

  get numPlayers(): number {
    return this.config.numPlayers;
  }

  /** Cópia do estado (para o "Destravar partida" voltar ao último estado válido). */
  exportState(): { s: FullState; seq: number; clock: number; viraRule: ViraRule | null } {
    return structuredClone({ s: this.s, seq: this.seq, clock: this.clock, viraRule: this.viraRule });
  }

  importState(st: { s: FullState; seq: number; clock: number; viraRule: ViraRule | null }) {
    const c = structuredClone(st);
    this.s = c.s;
    this.seq = c.seq;
    this.clock = c.clock;
    this.viraRule = c.viraRule;
  }

  get phase(): Phase {
    return this.s.phase;
  }

  get handNo(): number {
    return this.s.handNo;
  }

  get scores(): [number, number] {
    return [...this.s.scores];
  }

  /** Cartas iniciais de uma cadeira na mão atual (só para quem já as viu: a própria cadeira). */
  initialHandOf(seat: Seat): Card[] {
    return [...(this.s.initialHands[seat] ?? [])];
  }

  private emit(ev: GameEvent) {
    this.s.log.push({ seq: ++this.seq, handNo: this.s.handNo, ev });
  }

  /** Quem precisa agir agora (jogar, responder truco ou decidir mão de 11). */
  actor(): Seat | null {
    const s = this.s;
    if (s.phase === 'playing') return s.currentSeat;
    if (s.phase === 'truco') return s.truco.pending!.responder;
    if (s.phase === 'mao11') return s.mao11Decider;
    return null;
  }

  // ---------------------------------------------------------------- mão

  startNextHand(): void {
    const s = this.s;
    if (s.phase === 'gameOver') return;
    const n = this.numPlayers;
    s.handNo += 1;
    s.dealer = (s.dealer + 1) % n;
    let deck: Card[];
    if (this.config.presetDeck && s.handNo === 1) {
      deck = this.config.presetDeck.slice();
    } else {
      deck = shuffle(fullDeck(this.config.variant?.deckRanks), this.rng);
    }
    s.hands = Array.from({ length: n }, () => [] as Card[]);
    // distribui a partir do "mão" (à direita do pé), no sentido anti-horário
    let k = 0;
    const per = this.config.variant?.handSize ?? 3;
    for (let c = 0; c < per; c++) {
      for (let i = 1; i <= n; i++) {
        s.hands[(s.dealer + i) % n].push(deck[k++]);
      }
    }
    s.vira = { ...deck[k++] };
    if (this.viraRule) s.vira.rule = { ...this.viraRule };
    if (this.config.variant?.twoViras) {
      const v2 = deck[k++];
      s.vira.rule = { ...(s.vira.rule ?? {}), second: { rank: v2.rank, suit: v2.suit } };
    }
    s.stock = deck.slice(k);
    s.pastViras = [];
    // carta aberta: a primeira carta recebida por cada um fica virada para cima
    const openSeats = this.config.variant?.openCardSeats;
    s.openCards = this.config.variant?.openCard
      ? s.hands.map((h) => ({ ...h[0] }))
      : openSeats
        ? s.hands.map((h, i) => (openSeats.includes(i) ? { ...h[0] } : null))
        : [];
    s.initialHands = s.hands.map((h) => h.slice());
    const starter = (s.dealer + 1) % n;
    s.rounds = [{ starter, plays: [], result: null, winnerSeat: null }];
    s.currentSeat = starter;
    s.truco = { value: 1, pending: null, lastRaiseTeam: null };
    s.mao11Team = null;
    s.mao11Decider = null;
    s.ferro = false;
    s.handResult = null;
    s.signals = [];
    s.votes = [];
    s.revealed = [];
    this.emit({ type: 'deal', handNo: s.handNo, dealer: s.dealer, vira: s.vira });
    // MAO_DE_FERRO_SEMPRE: todas as mãos às cegas
    // pedido 180: às cegas, mas com truco nas mãos normais; com 11 vale a regra normal da mão de 11 (sem truco, vale 3)
    const always = !!this.config.variant?.ferroAlways;
    if (always) {
      s.ferro = true;
      this.emit({ type: 'ferro' });
    }

    const t = this.config.targetScore - 1;
    const at11 = [s.scores[0] === t, s.scores[1] === t];
    if (at11[0] && at11[1]) {
      if (always) s.truco.value = 3;
      else if (this.config.rules.maoDeFerro) {
        s.ferro = true;
        this.emit({ type: 'ferro' });
      }
      s.phase = 'playing';
    } else if (at11[0] || at11[1]) {
      const team: TeamId = at11[0] ? 0 : 1;
      s.mao11Team = team;
      s.mao11Decider = this.chooseDecider(team);
      s.truco.value = 3;
      s.phase = 'mao11';
      this.emit({ type: 'mao11', team, decider: s.mao11Decider });
    } else {
      s.phase = 'playing';
    }
  }

  /** Quem decide pelo time: o humano, se estiver no time; senão o bot com a mão mais forte. */
  private chooseDecider(team: TeamId): Seat {
    const h = this.config.humanSeat;
    if (h !== undefined && teamOf(h) === team) return h;
    let best: Seat = team;
    let bestScore = -Infinity;
    for (let seat = team; seat < this.numPlayers; seat += 2) {
      const sc = this.s.hands[seat].reduce((a, c) => a + strength(c, this.s.vira) ** 2, 0);
      if (sc > bestScore) {
        bestScore = sc;
        best = seat;
      }
    }
    return best;
  }

  // ---------------------------------------------------------------- ações

  act(seat: Seat, action: Action): void {
    const s = this.s;
    switch (action.type) {
      case 'mao11': {
        if (s.phase !== 'mao11' || seat !== s.mao11Decider) throw new IllegalActionError('Não é decisão de mão de 11');
        const team = s.mao11Team!;
        this.emit({ type: 'mao11Decision', team, seat, play: action.play });
        if (action.play) {
          s.phase = 'playing';
        } else {
          this.endHand({ winnerTeam: (1 - team) as TeamId, points: 1, reason: 'mao11run', bySeat: seat });
        }
        return;
      }
      case 'play':
        return this.play(seat, action.index, !!action.covered);
      case 'truco':
        return this.requestTruco(seat);
      case 'accept':
      case 'run':
      case 'raise':
        return this.respond(seat, action.type);
      case 'fold': {
        if (s.phase !== 'playing' || seat !== s.currentSeat) throw new IllegalActionError('Não é sua vez');
        if (this.noFold()) throw new IllegalActionError('Sem correr nesta fase');
        const team = teamOf(seat);
        this.emit({ type: 'fold', seat, team });
        this.endHand({ winnerTeam: (1 - team) as TeamId, points: s.truco.value, reason: 'fold', bySeat: seat });
        return;
      }
    }
  }

  /** Quem joga em seguida no time (a partir de quem está na vez, inclusive). */
  private nextToPlay(team: TeamId): Seat {
    const n = this.numPlayers;
    for (let k = 0; k < n; k++) {
      const seat = (this.s.currentSeat + k) % n;
      if (teamOf(seat) === team) return seat;
    }
    return team;
  }

  /** Próximo valor na escada de truco da partida. */
  private next(v: number): number | null {
    return ladderNext(v, this.ladder);
  }

  private canVote(seat: Seat): boolean {
    const p = this.s.truco.pending;
    return (
      this.s.phase === 'truco' && !!p && this.numPlayers > 2 && teamOf(seat) !== p.byTeam && seat !== p.responder
    );
  }

  /** Voto no truco pendente (só o próprio time vê). Não decide nada: quem decide é o responder. */
  vote(seat: Seat, vote: TrucoVote): void {
    if (!this.canVote(seat)) throw new IllegalActionError('Não pode votar agora');
    const p = this.s.truco.pending!;
    if (vote === 'raise' && this.next(p.value) === null) throw new IllegalActionError('Não dá para aumentar');
    this.s.votes = this.s.votes.filter((v) => v.seat !== seat);
    this.s.votes.push({ seat, vote, value: p.value });
    this.emit({ type: 'vote', seat, team: teamOf(seat), vote, value: p.value });
  }

  private canReveal(seat: Seat): boolean {
    const s = this.s;
    return (
      (s.phase === 'handEnd' || s.phase === 'gameOver') &&
      (!s.ferro || !!this.config.variant?.ferroAlways) &&
      s.hands[seat]?.length > 0 &&
      !s.revealed.some((r) => r.seat === seat)
    );
  }

  /** "Mostrar a mão": as cartas que sobraram ficam públicas. Proibido na mão de ferro (menos na regra Mão de Ferro Sempre, pedido 179). */
  revealHand(seat: Seat): Card[] {
    if (!this.canReveal(seat)) throw new IllegalActionError('Não pode mostrar a mão agora');
    const cards = this.s.hands[seat].map((c) => ({ ...c }));
    this.s.revealed.push({ seat, cards });
    this.emit({ type: 'reveal', seat, cards });
    return cards;
  }

  private canTruco(seat: Seat): boolean {
    const s = this.s;
    return (
      s.phase === 'playing' &&
      !this.config.variant?.noTruco &&
      seat === s.currentSeat &&
      s.mao11Team === null &&
      (!s.ferro || !!this.config.variant?.ferroAlways) &&
      !this.anyAt11() &&
      this.next(s.truco.value) !== null &&
      s.truco.lastRaiseTeam !== teamOf(seat)
    );
  }

  private anyAt11(): boolean {
    const t = this.config.targetScore - 1;
    return this.s.scores[0] === t || this.s.scores[1] === t;
  }

  private canCover(seat: Seat): boolean {
    const s = this.s;
    return (
      this.config.rules.cartaCoberta &&
      !s.ferro &&
      s.phase === 'playing' &&
      seat === s.currentSeat &&
      s.rounds.length >= 2
    );
  }

  private requestTruco(seat: Seat) {
    const s = this.s;
    if (!this.canTruco(seat)) throw new IllegalActionError('Não pode pedir truco agora');
    const team = teamOf(seat);
    const value = this.next(s.truco.value)!;
    const other = (1 - team) as TeamId;
    s.truco.pending = { value, byTeam: team, bySeat: seat, responder: this.nextToPlay(other) };
    s.votes = [];
    s.phase = 'truco';
    this.emit({ type: 'truco', seat, team, value });
  }

  private respond(seat: Seat, kind: 'accept' | 'run' | 'raise') {
    const s = this.s;
    const p = s.truco.pending;
    if (s.phase !== 'truco' || !p || seat !== p.responder) throw new IllegalActionError('Não há truco para responder');
    if (kind === 'run' && this.config.variant?.noRun) throw new IllegalActionError('Sem correr nesta fase: aceite ou aumente');
    const team = teamOf(seat);
    s.votes = [];
    if (kind === 'accept') {
      s.truco.value = p.value;
      s.truco.lastRaiseTeam = p.byTeam;
      s.truco.pending = null;
      s.phase = 'playing';
      this.emit({ type: 'accept', seat, team, value: p.value });
    } else if (kind === 'run') {
      this.emit({ type: 'run', seat, team, value: p.value });
      s.truco.pending = null;
      this.endHand({ winnerTeam: p.byTeam, points: s.truco.value, reason: 'run', bySeat: seat });
    } else {
      const nv = this.next(p.value);
      if (nv === null) throw new IllegalActionError('Não dá para aumentar além de doze');
      // aumentar = aceitar o pedido anterior + pedir o próximo
      s.truco.value = p.value;
      s.truco.lastRaiseTeam = p.byTeam;
      s.truco.pending = { value: nv, byTeam: team, bySeat: seat, responder: this.nextToPlay(p.byTeam) };
      s.votes = [];
      this.emit({ type: 'raise', seat, team, value: nv });
    }
  }

  private play(seat: Seat, index: number, covered: boolean) {
    const s = this.s;
    if (s.phase !== 'playing' || seat !== s.currentSeat) throw new IllegalActionError('Não é sua vez');
    const hand = s.hands[seat];
    if (index < 0 || index >= hand.length) throw new IllegalActionError('Carta inválida');
    if (covered && !this.canCover(seat)) throw new IllegalActionError('Não pode cobrir agora');
    const [card] = hand.splice(index, 1);
    const round = s.rounds[s.rounds.length - 1];
    round.plays.push({ seat, card, covered });
    const blind = this.blindRound();
    this.emit({ type: 'play', seat, card: covered || blind ? null : card, covered, round: s.rounds.length - 1 });

    if (round.plays.length < this.numPlayers) {
      s.currentSeat = (seat + 1) % this.numPlayers;
      return;
    }
    const { result, winnerSeat } = resolveRound(round.plays, s.vira);
    round.result = result;
    round.winnerSeat = winnerSeat;
    // PRIMEIRA_SURPRESA: as cartas viradas aparecem todas juntas agora
    if (blind) this.emit({ type: 'surprise', plays: round.plays.map((x) => ({ seat: x.seat, card: { ...x.card } })) });
    this.emit({ type: 'roundEnd', round: s.rounds.length - 1, result, winnerSeat });

    const outcome = handOutcome(s.rounds.map((r) => r.result!));
    if (outcome === null) {
      const starter = result === 'tie' ? round.starter : winnerSeat!;
      s.rounds.push({ starter, plays: [], result: null, winnerSeat: null });
      s.currentSeat = starter;
      // VIRA_GIRATORIA: sai uma vira nova do monte; as cartas já jogadas valeram pela vira da rodada delas
      if (this.config.variant?.rotatingVira && s.stock?.length) {
        s.pastViras = [...(s.pastViras ?? []), { rank: s.vira.rank, suit: s.vira.suit }];
        const nv: Card = { ...s.stock.shift()! };
        if (s.vira.rule) nv.rule = { ...s.vira.rule };
        s.vira = nv;
        this.emit({ type: 'newVira', vira: { ...nv }, round: s.rounds.length - 1 });
      }
      return;
    }
    if (outcome === 'tie') {
      if (this.config.rules.tripleTie === 'pe') {
        this.endHand({ winnerTeam: teamOf(s.dealer), points: s.truco.value, reason: 'rounds' });
      } else {
        this.endHand({ winnerTeam: null, points: 0, reason: 'tie' });
      }
      return;
    }
    this.endHand({ winnerTeam: outcome, points: s.truco.value, reason: 'rounds' });
  }

  /** SEM_CORRER: depois de aceito o truco, também não dá para largar a mão. */
  private noFold(): boolean {
    return !!this.config.variant?.noRun && this.s.truco.value > 1 && this.s.mao11Team === null;
  }

  /** PRIMEIRA_SURPRESA: 1ª rodada em andamento (cartas viradas). */
  private blindRound(): boolean {
    const s = this.s;
    return !!this.config.variant?.blindFirstRound && !s.ferro && s.rounds.length === 1 && s.rounds[0].result === null;
  }

  /** VIRA_ESCONDIDA: a vira só aparece quando a 1ª rodada termina. */
  private viraHidden(): boolean {
    const s = this.s;
    return !!this.config.variant?.hiddenVira && s.phase !== 'handEnd' && s.phase !== 'gameOver' && s.rounds.length === 1 && s.rounds[0].result === null;
  }

  private endHand(result: HandResult) {
    const s = this.s;
    s.handResult = result;
    if (result.winnerTeam !== null) {
      const real = s.realScores ?? ([...s.scores] as [number, number]);
      real[result.winnerTeam] += result.points;
      s.realScores = real;
      s.scores[result.winnerTeam] = Math.min(this.config.targetScore, s.scores[result.winnerTeam] + result.points);
    }
    s.phase = 'handEnd';
    this.emit({ type: 'handEnd', result, scores: [...s.scores] });
    const w = s.scores[0] >= this.config.targetScore ? 0 : s.scores[1] >= this.config.targetScore ? 1 : null;
    if (w !== null) {
      s.winnerTeam = w;
      s.phase = 'gameOver';
      this.emit({ type: 'gameOver', winnerTeam: w, scores: [...s.scores] });
    }
  }

  // ---------------------------------------------------------------- mesa

  /** Sinal privado para o time. Não existe no 1x1. */
  signal(seat: Seat, type: SignalType): void {
    if (this.numPlayers === 2) throw new IllegalActionError('Sem sinais no 1x1');
    if (this.config.variant?.noSignals) throw new IllegalActionError('Parceiro mudo: sem sinais nesta fase');
    // repetir o sinal indica quantidade; são 3 cartas, então no máximo 3 sinais por mão
    if (this.signalsLeft(seat) <= 0) throw new IllegalActionError(`Já mandou ${signalLimit(this.config.variant)} sinais nesta mão`);
    this.s.signals.push({ seat, type, handNo: this.s.handNo, round: this.s.rounds.length - 1, t: ++this.clock });
  }

  /** Quantos sinais a cadeira ainda pode mandar nesta mão (máx. 3). */
  signalsLeft(seat: Seat): number {
    if (this.config.variant?.noSignals) return 0;
    return signalLimit(this.config.variant) - this.s.signals.filter((x) => x.seat === seat && x.handNo === this.s.handNo).length;
  }

  chat(seat: Seat, phrase: string): void {
    this.s.chat.push({ seat, phrase, handNo: this.s.handNo, round: this.s.rounds.length - 1, t: ++this.clock });
    if (this.s.chat.length > 80) this.s.chat.splice(0, this.s.chat.length - 80);
  }

  // ---------------------------------------------------------------- visão

  /** Única porta de dados para bots e UI: só o que a cadeira pode saber. */
  getViewFor(seat: Seat): PlayerView {
    const s = this.s;
    const team = teamOf(seat);
    const n = this.numPlayers;
    const myTurn = s.phase === 'playing' && s.currentSeat === seat;
    const pending = s.truco.pending;
    const mustRespond = s.phase === 'truco' && !!pending && pending.responder === seat;
    const canTruco = this.canTruco(seat);
    const viraHidden = this.viraHidden();
    const blind = this.blindRound();
    const partnerHands =
      s.mao11Team === team && n > 2
        ? Array.from({ length: n }, (_, i) => i)
            .filter((i) => i !== seat && teamOf(i) === team)
            .map((i) => ({ seat: i, cards: s.hands[i].map((c) => ({ ...c })) }))
        : [];
    return {
      seat,
      team,
      numPlayers: n,
      rules: { ...this.config.rules },
      targetScore: this.config.targetScore,
      variant: structuredClone(this.config.variant ?? {}) as Variant,
      scores: [...s.scores],
      realScores: [...(s.realScores ?? s.scores)] as [number, number],
      handNo: s.handNo,
      dealer: s.dealer,
      vira: viraHidden ? HIDDEN_VIRA(s.vira) : structuredClone(s.vira),
      viraHidden,
      pastViras: (s.pastViras ?? []).map((c) => ({ ...c })),
      hand: s.hands[seat].map((c) => (s.ferro ? null : { ...c })),
      handSizes: s.hands.map((h) => h.length),
      rounds: s.rounds.map((r) => ({
        starter: r.starter,
        result: r.result,
        winnerSeat: r.winnerSeat,
        plays: r.plays.map((p) =>
          blind && p.seat !== seat
            ? { seat: p.seat, covered: false, hidden: true, card: null }
            : { seat: p.seat, covered: p.covered, card: p.covered ? null : { ...p.card } },
        ),
      })),
      currentRound: s.rounds.length - 1,
      currentSeat: s.currentSeat,
      phase: s.phase,
      truco: { value: s.truco.value, lastRaiseTeam: s.truco.lastRaiseTeam, pending: pending ? { ...pending } : null },
      mao11Team: s.mao11Team,
      mao11Decider: s.mao11Decider,
      ferro: s.ferro,
      // pedido 179: fim da mão às cegas → o jogador vê as próprias cartas que tinha (inclusive a que sobrou)
      ...(s.ferro && (s.phase === 'handEnd' || s.phase === 'gameOver') ? { ferroMine: (s.initialHands[seat] ?? []).map((c) => ({ ...c })) } : {}),
      partnerHands,
      signals: n > 2 ? s.signals.filter((x) => teamOf(x.seat) === team).map((x) => ({ ...x })) : [],
      votes: s.votes.filter((v) => teamOf(v.seat) === team).map((v) => ({ ...v })),
      revealed: s.revealed.map((r) => ({ seat: r.seat, cards: r.cards.map((c) => ({ ...c })) })),
      openCards: (s.openCards ?? []).map((c, i) => (c && s.hands[i].some((h) => h.rank === c.rank && h.suit === c.suit) ? { ...c } : null)),
      chat: s.chat.map((c) => ({ ...c })),
      handResult: s.handResult ? { ...s.handResult } : null,
      winnerTeam: s.winnerTeam,
      log: s.log
        .filter((e) => e.ev.type !== 'vote' || teamOf(e.ev.seat) === team)
        .slice(-60)
        .map((e) => (viraHidden && e.ev.type === 'deal' ? { ...e, ev: { ...e.ev, vira: HIDDEN_VIRA(s.vira) } } : structuredClone(e))),
      legal: {
        canPlay: myTurn,
        canCover: this.canCover(seat),
        canTruco,
        trucoValue: canTruco ? this.next(s.truco.value) : null,
        canFold: myTurn && !this.noFold(),
        mustRespond,
        canRaise: mustRespond && this.next(pending!.value) !== null,
        canRun: mustRespond && !this.config.variant?.noRun,
        raiseValue: mustRespond ? this.next(pending!.value) : null,
        mao11Decision: s.phase === 'mao11' && s.mao11Decider === seat,
        canVote: this.canVote(seat),
        canReveal: this.canReveal(seat),
      },
    };
  }
}
