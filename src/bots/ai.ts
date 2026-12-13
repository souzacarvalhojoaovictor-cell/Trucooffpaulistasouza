/**
 * IA dos bots. REGRA DE HONESTIDADE: este módulo só recebe um PlayerView
 * (o que um humano naquela cadeira saberia). Não importa o motor do jogo.
 */
import {
  fullDeck,
  isManilha,
  manilhaRank,
  strength,
  SUITS,
  type Card,
  type Rank,
} from '../engine/cards';
import { makeRng, type Rng } from '../engine/rng';
import type { Action, OpponentProfile, PlayerView, RoundResult, Seat, SignalType, TeamId } from '../engine/types';

export type Level = 'facil' | 'medio' | 'dificil' | 'mestre';

export interface BotParams {
  level: Level;
  /** Mestre agressivo (apostas altas): blefa melhor e pressiona mais. */
  aggressive?: boolean;
}

export interface BotInput {
  view: PlayerView;
  params: BotParams;
  seed: number;
  /** Estatísticas públicas de blefe do humano (só o Mestre usa). */
  profile?: OpponentProfile;
  /** Cadeira do humano (para saber de quem é o perfil). */
  humanSeat?: Seat;
}

export interface BotDecision {
  action: Action;
  reason: string;
  /** Frases que o bot quer mandar no chat junto com a ação. */
  chat?: string[];
  /** Probabilidade estimada de ganhar a mão. */
  p?: number;
  /** Quão difícil foi a decisão (define quanto o bot "pensa" antes de agir). */
  think?: 'quick' | 'normal' | 'hard';
}

interface LevelCfg {
  sims: number;
  forget: number;
  err: number;
  bluff: number;
  /** Crédito dado ao chat dos adversários (0 desconfia, 1 acredita). */
  credibility: number;
  /** Quanto infere força de quem pede/aceita truco. */
  infer: number;
  useSignals: number;
  trucoThr: number;
  acceptMargin: number;
  raiseThr: number;
}

export const LEVEL_CFG: Record<Level, LevelCfg> = {
  facil: { sims: 0, forget: 0.35, err: 0.25, bluff: 0.02, credibility: 1, infer: 0, useSignals: 0.5, trucoThr: 0.8, acceptMargin: 0.15, raiseThr: 0.9 },
  medio: { sims: 50, forget: 0, err: 0.1, bluff: 0.05, credibility: 0.6, infer: 0.4, useSignals: 1, trucoThr: 0.7, acceptMargin: 0.08, raiseThr: 0.82 },
  dificil: { sims: 300, forget: 0, err: 0.03, bluff: 0.1, credibility: 0.3, infer: 0.7, useSignals: 1, trucoThr: 0.66, acceptMargin: 0.04, raiseThr: 0.78 },
  mestre: { sims: 1000, forget: 0, err: 0.005, bluff: 0.13, credibility: 0.3, infer: 0.85, useSignals: 1, trucoThr: 0.63, acceptMargin: 0.02, raiseThr: 0.75 },
};

const teamOf = (s: Seat) => (s % 2) as TeamId;

// ------------------------------------------------------------------ conhecimento

type Constraint =
  | { seat: Seat; kind: 'card'; card: Card }
  | { seat: Seat; kind: 'rank'; rank: Rank; count?: number }
  | { seat: Seat; kind: 'weak' }
  /** 👎 junto com outros sinais: cada 👎 = uma carta fraca no resto da mão. */
  | { seat: Seat; kind: 'weakCount'; count: number }
  | { seat: Seat; kind: 'noStrong' }
  | { seat: Seat; kind: 'strong' }
  | { seat: Seat; kind: 'decent' };

interface Knowledge {
  me: Seat;
  n: number;
  vira: Card;
  /** Cartas não vistas (podem estar com os outros ou no monte). */
  pool: Card[];
  /** Mãos conhecidas (a minha e, na mão de 11, as dos parceiros). */
  known: Map<Seat, Card[]>;
  /** Restrições com probabilidade de valer em cada amostra. */
  constraints: { c: Constraint; prob: number }[];
  /** Cartas já jogadas (visíveis) por cadeira, na mão atual. */
  playedBy: Map<Seat, Card[]>;
  coveredBy: Map<Seat, number>;
}

function key(c: Card) {
  return c.rank + c.suit;
}

/** Frases e sinais da mão atual. */
function handChat(view: PlayerView) {
  return view.chat.filter((c) => c.handNo === view.handNo);
}

function partnersOf(view: PlayerView): Seat[] {
  const r: Seat[] = [];
  for (let s = 0; s < view.numPlayers; s++) if (s !== view.seat && teamOf(s) === view.team) r.push(s);
  return r;
}

/** Última instrução de um parceiro na mão (opcionalmente só desta rodada). */
function partnerSaid(view: PlayerView, ids: string[], thisRoundOnly = false): string | null {
  const partners = new Set(partnersOf(view));
  const msgs = handChat(view).filter(
    (c) => partners.has(c.seat) && ids.includes(c.phrase) && (!thisRoundOnly || c.round === view.currentRound),
  );
  return msgs.length ? msgs[msgs.length - 1].phrase : null;
}

function signalConstraint(seat: Seat, sig: SignalType, vira: Card): Constraint {
  const m = manilhaRank(vira);
  switch (sig) {
    case 'zap':
      return { seat, kind: 'card', card: { rank: m, suit: 'p' } };
    case 'copas':
      return { seat, kind: 'card', card: { rank: m, suit: 'c' } };
    case 'espadas':
      return { seat, kind: 'card', card: { rank: m, suit: 'e' } };
    case 'ouros':
      return { seat, kind: 'card', card: { rank: m, suit: 'o' } };
    case 'nada':
      return { seat, kind: 'weak' };
    default:
      return { seat, kind: 'rank', rank: sig };
  }
}

/**
 * Leitura do jogador humano por nível (só com informação pública: cartas jogadas
 * abertas, mãos mostradas, frequência de truco e frases conferidas depois).
 * Retorna a chance estimada de um truco do humano ser blefe.
 */
export function humanBluffBelief(level: Level, profile: OpponentProfile | undefined, view?: PlayerView, humanSeat?: Seat): number {
  const base = 0.25;
  if (!profile || level === 'facil') return base;
  const trucoRate = profile.hands > 5 ? profile.trucoCalls / profile.hands : 0.2;
  if (level === 'medio') {
    // noção básica: "ele truca muito"
    return trucoRate > 0.35 ? 0.4 : trucoRate < 0.12 ? 0.15 : base;
  }
  // Difícil e Mestre: taxa de blefe observada (com suavização)
  let br = (profile.weakTrucoCalls + 1) / (profile.knownCalls + 4);
  if (trucoRate > 0.4) br += 0.05;
  if (level === 'mestre' && view && humanSeat !== undefined) {
    // contexto: placar, frases ditas nesta mão
    const ht = teamOf(humanSeat);
    const behind = view.scores[1 - ht] - view.scores[ht];
    if (behind >= 5) br += 0.07; // atrás no placar: blefa mais
    if (behind <= -5) br -= 0.05;
    const lieRate = (profile.chatLies + 0.5) / (profile.chatClaims + 2);
    const saidNada = view.chat.some((c) => c.seat === humanSeat && c.handNo === view.handNo && c.phrase === 'nada');
    if (saidNada) br = br * (1 - lieRate) + lieRate * 0.2; // disse "nada" e trucou: ou mente ou blefa
  }
  return Math.max(0.03, Math.min(0.85, br));
}

/** Credibilidade das frases do humano sobre a própria mão. */
function humanChatCredibility(level: Level, base: number, profile?: OpponentProfile): number {
  if (!profile || level === 'facil' || level === 'medio') return base;
  const lieRate = (profile.chatLies + 0.5) / (profile.chatClaims + 2);
  const c = 1 - lieRate * (level === 'mestre' ? 1.4 : 1.1);
  return Math.max(0.05, Math.min(0.9, c));
}

function buildKnowledge(input: BotInput, rng: Rng): Knowledge {
  const { view, params } = input;
  const cfg = LEVEL_CFG[params.level];
  const me = view.seat;
  const seen = new Set<string>();
  const known = new Map<Seat, Card[]>();
  const myHand = view.hand.filter((c): c is Card => !!c);
  if (myHand.length === view.hand.length) known.set(me, myHand);
  for (const ph of view.partnerHands) known.set(ph.seat, ph.cards);
  for (const cs of known.values()) cs.forEach((c) => seen.add(key(c)));
  seen.add(key(view.vira));
  const playedBy = new Map<Seat, Card[]>();
  const coveredBy = new Map<Seat, number>();
  for (const r of view.rounds) {
    for (const p of r.plays) {
      if (p.card) {
        if (!playedBy.has(p.seat)) playedBy.set(p.seat, []);
        playedBy.get(p.seat)!.push(p.card);
        // Fácil às vezes "esquece" o que já saiu
        if (rng() >= cfg.forget) seen.add(key(p.card));
      } else {
        coveredBy.set(p.seat, (coveredBy.get(p.seat) ?? 0) + 1);
      }
    }
  }
  const pool = fullDeck(view.vira.rule?.ranks).filter((c) => !seen.has(key(c)));

  const constraints: { c: Constraint; prob: number }[] = [];
  const partners = new Set(partnersOf(view));
  // sinais do parceiro (verdadeiros)
  if (rng() < cfg.useSignals) {
    // o mesmo sinal repetido na mão indica quantidade (máx. 3)
    const seen = new Map<string, number>();
    for (const s of view.signals) {
      if (s.seat === me || !partners.has(s.seat) || s.handNo !== view.handNo) continue;
      const key = `${s.seat}:${s.type}`;
      seen.set(key, Math.min(3, (seen.get(key) ?? 0) + 1));
    }
    for (const [key, count] of seen) {
      const [seatS, type] = key.split(':');
      // 👎 sozinho = mão sem nada forte; 👎 com outros sinais = "o resto é fraco" (cada 👎 uma carta fraca)
      if (type === 'nada' && [...seen.keys()].some((k2) => k2.startsWith(`${seatS}:`) && !k2.endsWith(':nada'))) {
        constraints.push({ c: { seat: Number(seatS), kind: 'weakCount', count }, prob: 1 });
        continue;
      }
      const c = signalConstraint(Number(seatS), type as SignalType, view.vira);
      constraints.push({ c: c.kind === 'rank' ? { ...c, count } : c, prob: 1 });
    }
  }
  // chat da mesa
  const isHuman = (s: Seat) => input.humanSeat !== undefined && s === input.humanSeat;
  for (const c of handChat(view)) {
    if (c.seat === me) continue;
    const partner = partners.has(c.seat);
    const cred = isHuman(c.seat) ? humanChatCredibility(params.level, cfg.credibility, input.profile) : cfg.credibility;
    const weight = partner ? 1 : cred;
    if (c.phrase === 'nada') constraints.push({ c: { seat: c.seat, kind: 'weak' }, prob: weight });
    if (c.phrase === 'deixa' || c.phrase === 'eufaco') constraints.push({ c: { seat: c.seat, kind: 'strong' }, prob: weight * 0.8 });
  }
  // votos do time no truco pendente: bots votam com honestidade; voto humano é pista
  for (const v of view.votes) {
    if (v.seat === me) continue;
    const w = isHuman(v.seat) ? (params.level === 'dificil' || params.level === 'mestre' ? 0.7 : 0) : 1;
    if (!w) continue;
    if (v.vote === 'run') constraints.push({ c: { seat: v.seat, kind: 'noStrong' }, prob: w });
    if (v.vote === 'raise') constraints.push({ c: { seat: v.seat, kind: 'strong' }, prob: w });
  }
  // inferência de quem pediu / aceitou truco nesta mão (adversários)
  if (cfg.infer > 0) {
    for (const le of view.log) {
      if (le.handNo !== view.handNo) continue;
      const ev = le.ev;
      if ((ev.type === 'truco' || ev.type === 'raise') && teamOf(ev.seat) !== view.team) {
        const br = isHuman(ev.seat) ? humanBluffBelief(params.level, input.profile, view, input.humanSeat) : 0.25;
        constraints.push({ c: { seat: ev.seat, kind: 'strong' }, prob: cfg.infer * (1 - br) });
      }
      if (ev.type === 'accept' && teamOf(ev.seat) !== view.team) {
        constraints.push({ c: { seat: ev.seat, kind: 'decent' }, prob: cfg.infer * 0.6 });
      }
    }
  }
  return { me, n: view.numPlayers, vira: view.vira, pool, known, constraints, playedBy, coveredBy };
}

function satisfies(c: Constraint, hand: Card[], k: Knowledge): boolean {
  const all = hand.concat(k.playedBy.get(c.seat) ?? []);
  const covered = (k.coveredBy.get(c.seat) ?? 0) > 0;
  const m = manilhaRank(k.vira);
  switch (c.kind) {
    case 'card':
      return covered || all.some((x) => x.rank === c.card.rank && x.suit === c.card.suit);
    case 'rank':
      // sinal repetido = quantidade (2× A = dois Ases)
      return all.filter((x) => x.rank === c.rank).length + (k.coveredBy.get(c.seat) ?? 0) >= (c.count ?? 1);
    case 'weak':
      return !all.some((x) => x.rank === m || x.rank === '3' || x.rank === '2' || x.rank === 'A');
    case 'weakCount':
      return all.filter((x) => !(x.rank === m || x.rank === '3' || x.rank === '2' || x.rank === 'A')).length + (k.coveredBy.get(c.seat) ?? 0) >= c.count;
    case 'strong':
      return all.some((x) => x.rank === m || x.rank === '3');
    case 'noStrong':
      return !all.some((x) => x.rank === m || x.rank === '3');
    case 'decent':
      return all.some((x) => x.rank === m || x.rank === '3' || x.rank === '2');
  }
}

/** Sorteia uma distribuição das cartas não vistas entre os outros jogadores. */
function sampleWorld(view: PlayerView, k: Knowledge, rng: Rng): Card[][] | null {
  const active = k.constraints.filter((x) => rng() < x.prob).map((x) => x.c);
  const hands: Card[][] = [];
  for (let attempt = 0; attempt < 25; attempt++) {
    const pool = k.pool.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // coloca cartas exigidas por sinais primeiro
    const forced = new Map<Seat, Card[]>();
    for (const c of active) {
      if (k.known.has(c.seat)) continue;
      const have = forced.get(c.seat) ?? [];
      if (have.length >= view.handSizes[c.seat]) continue;
      if (satisfies(c, have, k) && c.kind !== 'weak') continue;
      let idx = -1;
      if (c.kind === 'card') idx = pool.findIndex((x) => x.rank === c.card.rank && x.suit === c.card.suit);
      else if (c.kind === 'rank') idx = pool.findIndex((x) => x.rank === c.rank);
      if (idx >= 0) {
        have.push(pool.splice(idx, 1)[0]);
        forced.set(c.seat, have);
      }
      // quantidade: coloca as outras cópias pedidas pelo sinal repetido
      if (c.kind === 'rank')
        while (have.length < view.handSizes[c.seat] && !satisfies(c, have, k)) {
          const j = pool.findIndex((x) => x.rank === c.rank);
          if (j < 0) break;
          have.push(pool.splice(j, 1)[0]);
        }
    }
    let ok = true;
    let p = 0;
    for (let s = 0; s < k.n; s++) {
      if (k.known.has(s)) {
        hands[s] = k.known.get(s)!.slice();
        continue;
      }
      const h = (forced.get(s) ?? []).slice();
      while (h.length < view.handSizes[s] && p < pool.length) h.push(pool[p++]);
      hands[s] = h;
    }
    if (hands[k.me] === undefined || hands[k.me].length !== view.handSizes[k.me]) {
      // mão de ferro: nem a própria mão é conhecida — já sorteada acima
    }
    for (const c of active) {
      if (c.kind === 'weak' || c.kind === 'strong' || c.kind === 'decent' || c.kind === 'noStrong') {
        if (!k.known.has(c.seat) && !satisfies(c, hands[c.seat], k)) {
          ok = false;
          break;
        }
      }
    }
    if (ok || attempt === 24) return hands;
  }
  return null;
}

// ------------------------------------------------------------------ simulação

interface SimPlay {
  seat: Seat;
  s: number;
}

function resolveStrengths(plays: SimPlay[]): { result: RoundResult; winner: Seat | null } {
  let b0 = -Infinity, b1 = -Infinity, s0: Seat = -1, s1: Seat = -1;
  for (const p of plays) {
    if (p.seat % 2 === 0) {
      if (p.s > b0) { b0 = p.s; s0 = p.seat; }
    } else if (p.s > b1) { b1 = p.s; s1 = p.seat; }
  }
  if (b0 === b1) return { result: 'tie', winner: null };
  return b0 > b1 ? { result: 0, winner: s0 } : { result: 1, winner: s1 };
}

function outcome(results: RoundResult[]): RoundResult | null {
  if (results.length < 2) return null;
  const [a, b, c] = results;
  if (results.length === 2) {
    if (a === 'tie') return b === 'tie' ? null : b;
    if (b === 'tie' || b === a) return a;
    return null;
  }
  if (a === 'tie' && b === 'tie') return c;
  if (c === 'tie') return a;
  return c;
}

/** Política simples usada nas simulações (e pelo Fácil). Retorna o índice. */
function policy(hand: number[], plays: SimPlay[], seat: Seat, roundIdx: number): number {
  if (hand.length === 1) return 0;
  let lo = 0, hi = 0;
  for (let i = 1; i < hand.length; i++) {
    if (hand[i] < hand[lo]) lo = i;
    if (hand[i] > hand[hi]) hi = i;
  }
  if (plays.length === 0) {
    if (roundIdx === 0 && hand.length === 3 && hand[hi] >= 10) {
      // tem manilha: abre com a do meio se ela for razoável
      const mid = [0, 1, 2].find((i) => i !== lo && i !== hi)!;
      if (hand[mid] >= 6) return mid;
    }
    return hi;
  }
  const t = seat % 2;
  let my = -Infinity, opp = -Infinity;
  for (const p of plays) {
    if (p.seat % 2 === t) my = Math.max(my, p.s);
    else opp = Math.max(opp, p.s);
  }
  if (my > opp) return lo;
  let best = -1;
  for (let i = 0; i < hand.length; i++) if (hand[i] > opp && (best < 0 || hand[i] < hand[best])) best = i;
  return best >= 0 ? best : lo;
}

interface SimStart {
  n: number;
  results: RoundResult[];
  plays: SimPlay[];
  starter: Seat;
  next: Seat;
}

function simStart(view: PlayerView): SimStart {
  const results: RoundResult[] = [];
  for (const r of view.rounds) if (r.result !== null) results.push(r.result);
  const cur = view.rounds[view.rounds.length - 1];
  const plays: SimPlay[] = cur.plays.map((p) => ({ seat: p.seat, s: p.card ? strength(p.card, view.vira) : -1 }));
  return { n: view.numPlayers, results, plays, starter: cur.starter, next: view.currentSeat };
}

/** Joga o resto da mão com a política simples. Retorna o time vencedor ou 'tie'. */
function simulate(start: SimStart, hands: number[][], forced: SimPlay | null): RoundResult {
  const results = start.results.slice();
  let plays = start.plays.slice();
  let starter = start.starter;
  let seat = start.next;
  let roundIdx = results.length;
  let first = true;
  for (let guard = 0; guard < 40; guard++) {
    if (plays.length < start.n) {
      const h = hands[seat];
      if (h.length === 0) return 'tie';
      let i: number;
      if (first && forced && forced.seat === seat) {
        i = h.indexOf(forced.s);
        if (i < 0) i = 0;
      } else i = policy(h, plays, seat, roundIdx);
      first = false;
      plays.push({ seat, s: h[i] });
      h.splice(i, 1);
      seat = (seat + 1) % start.n;
      continue;
    }
    const { result, winner } = resolveStrengths(plays);
    results.push(result);
    const o = outcome(results);
    if (o !== null) return o;
    starter = result === 'tie' ? starter : winner!;
    seat = starter;
    plays = [];
    roundIdx++;
  }
  return 'tie';
}

/** Monte Carlo honesto: probabilidade de o meu time ganhar a mão. */
function monteCarlo(
  view: PlayerView,
  k: Knowledge,
  sims: number,
  rng: Rng,
  forcedIdx: number | null,
): number {
  const start = simStart(view);
  let win = 0;
  let total = 0;
  const myHand = view.hand.filter((c): c is Card => !!c);
  const forcedS = forcedIdx !== null && myHand[forcedIdx] ? strength(myHand[forcedIdx], view.vira) : null;
  for (let i = 0; i < sims; i++) {
    const world = sampleWorld(view, k, rng);
    if (!world) continue;
    const hands = world.map((h) => h.map((c) => strength(c, view.vira)));
    const forced = forcedS !== null ? { seat: view.seat, s: forcedS } : null;
    const r = simulate(start, hands, forced);
    total++;
    if (r === view.team) win += 1;
    else if (r === 'tie') win += 0.5;
  }
  return total ? win / total : 0.5;
}

/** Força heurística da mão (0..1), usada pelo Fácil e como atalho. */
export function handScore(cards: Card[], vira: Card): number {
  if (!cards.length) return 0;
  const s = cards.map((c) => strength(c, vira)).sort((a, b) => b - a);
  const val = (x: number) => (x >= 10 ? 0.75 + (x - 10) * 0.08 : x >= 7 ? 0.35 + (x - 7) * 0.12 : x * 0.04);
  const best = val(s[0]);
  const second = s[1] !== undefined ? val(s[1]) : 0;
  return Math.min(1, best * 0.6 + second * 0.4 + (s.length === 3 && s[2] >= 7 ? 0.08 : 0));
}

// ------------------------------------------------------------------ decisões

function legalPlayIndices(view: PlayerView): number[] {
  return view.hand.map((_, i) => i);
}

function currentOppBest(view: PlayerView): { my: number; opp: number } {
  const cur = view.rounds[view.rounds.length - 1];
  let my = -Infinity, opp = -Infinity;
  for (const p of cur.plays) {
    const s = p.card ? strength(p.card, view.vira) : -1;
    if (teamOf(p.seat) === view.team) my = Math.max(my, s);
    else opp = Math.max(opp, s);
  }
  return { my, opp };
}

function chooseCard(input: BotInput, k: Knowledge, rng: Rng): { index: number; covered: boolean; reason: string; p: number; chat?: string[] } {
  const { view, params } = input;
  const cfg = LEVEL_CFG[params.level];
  const hand = view.hand as Card[];
  const idxs = legalPlayIndices(view);
  const ss = hand.map((c) => strength(c, view.vira));
  const lowest = idxs.reduce((a, b) => (ss[b] < ss[a] ? b : a));
  const highest = idxs.reduce((a, b) => (ss[b] > ss[a] ? b : a));
  const { my, opp } = currentOppBest(view);
  const winners = idxs.filter((i) => ss[i] > opp).sort((a, b) => ss[a] - ss[b]);
  const partnerWinning = my > opp && my > -Infinity;

  // instruções do parceiro (alta prioridade)
  const instr = partnerSaid(view, ['faz', 'deixa', 'eufaco', 'maior', 'baixo'], true);
  if (instr === 'faz') {
    if (partnerWinning) return { index: lowest, covered: false, reason: 'Parceiro pediu, mas o time já está ganhando', p: 0.5 };
    if (winners.length) return { index: winners[0], covered: false, reason: 'Parceiro pediu: menor carta que vence', p: 0.5 };
    return { index: lowest, covered: false, reason: 'Não dá para fazer a rodada', p: 0.3, chat: ['naoDa'] };
  }
  if (instr === 'deixa' || instr === 'eufaco' || instr === 'baixo') {
    return { index: lowest, covered: false, reason: 'Parceiro vai fazer: queimar a menor', p: 0.5 };
  }
  if (instr === 'maior') return { index: highest, covered: false, reason: 'Parceiro pediu a maior', p: 0.5 };

  let index: number;
  let p: number;
  if (cfg.sims === 0) {
    const plays = simStart(view).plays;
    index = policy(ss.slice(), plays, view.seat, view.currentRound);
    p = handScore(hand, view.vira);
  } else {
    // avalia cada carta distinta
    const seenS = new Set<number>();
    let bestP = -1;
    index = lowest;
    const per = Math.max(20, Math.round(cfg.sims / Math.max(1, idxs.length)));
    for (const i of idxs.slice().sort((a, b) => ss[a] - ss[b])) {
      if (seenS.has(ss[i]) && ss[i] < 10) continue;
      seenS.add(ss[i]);
      const pi = monteCarlo(view, k, per, rng, i);
      // pequena preferência por guardar cartas altas (ordem crescente + margem)
      if (pi > bestP + 0.015) {
        bestP = pi;
        index = i;
      }
    }
    p = bestP;
  }
  if (rng() < cfg.err) index = idxs[Math.floor(rng() * idxs.length)];

  let reason: string;
  if (partnerWinning && index === lowest) reason = 'Seu parceiro já está ganhando: jogue a mais baixa';
  else if (winners.length && index === winners[0] && view.rounds[view.rounds.length - 1].plays.length > 0)
    reason = 'Dá para ganhar: use a menor carta que vence';
  else if (!winners.length && index === lowest && opp > -Infinity) reason = 'Não dá para ganhar esta: queime a menor';
  else if (view.rounds[view.rounds.length - 1].plays.length === 0) reason = 'Você abre a rodada: esta é a melhor saída';
  else reason = 'Melhor jogada pelas simulações';
  if (isManilha(hand[index], view.vira) && hand[index].suit === 'p' && index !== lowest) reason += ' (Zap na hora certa!)';

  // cobrir a carta que vai ser queimada (esconde informação)
  let covered = false;
  if (
    view.legal.canCover &&
    (params.level === 'dificil' || params.level === 'mestre') &&
    ss[index] < opp &&
    rng() < 0.5
  ) {
    covered = true;
    reason += ' (coberta)';
  }
  return { index, covered, reason, p };
}

function winProb(input: BotInput, k: Knowledge, rng: Rng): number {
  const cfg = LEVEL_CFG[input.params.level];
  const known = input.view.hand.filter((c): c is Card => !!c);
  if (cfg.sims === 0) return handScore(known, input.view.vira);
  return monteCarlo(input.view, k, cfg.sims, rng, null);
}

/**
 * Conta do placar para pedir/aumentar (truco, seis, nove, doze).
 * `atStake` é o valor que fica em jogo se NÃO aumentarmos.
 * - 'hold': se vencermos a mão com esse valor, já fechamos a partida → não aumenta;
 * - 'all-in': o adversário fecha a partida se vencer com esse valor → aumenta ("risca tudo");
 * - null: decide pela força da mão.
 */
export function scoreRule(view: Pick<PlayerView, 'scores' | 'team' | 'targetScore'>, atStake: number): 'hold' | 'all-in' | null {
  const my = view.scores[view.team];
  const opp = view.scores[1 - view.team];
  if (my + atStake >= view.targetScore) return 'hold';
  if (opp + atStake >= view.targetScore) return 'all-in';
  return null;
}

/** Fácil e Médio às vezes esquecem a conta; Difícil e Mestre seguem sempre. */
function followsRule(level: Level, rng: Rng): boolean {
  return level === 'dificil' || level === 'mestre' ? true : rng() < (level === 'medio' ? 0.9 : 0.65);
}

function wantsTruco(input: BotInput, p: number, rng: Rng): { yes: boolean; bluff: boolean; reason: string } {
  const { view, params } = input;
  const cfg = LEVEL_CFG[params.level];
  if (!view.legal.canTruco) return { yes: false, bluff: false, reason: '' };
  if (partnerSaid(view, ['naoPede', 'pedeTruco']) === 'naoPede') return { yes: false, bluff: false, reason: 'Parceiro pediu para não trucar' };
  const nv = view.legal.trucoValue!;
  const rule = scoreRule(view, view.truco.value);
  if (rule && followsRule(params.level, rng)) {
    if (rule === 'hold') return { yes: false, bluff: false, reason: 'Vencendo esta mão já fecha a partida: não aumenta' };
    return { yes: true, bluff: false, reason: 'Adversário fecha se ganhar: risca tudo' };
  }
  let thr = cfg.trucoThr + (nv > 3 ? 0.04 * (nv / 3) : 0);
  if (params.aggressive) thr -= 0.05;
  if (partnerSaid(view, ['nada'])) thr += 0.08;
  const my = view.scores[view.team];
  const opp = view.scores[1 - view.team];
  if (my + nv >= view.targetScore) thr -= 0.04;
  if (opp + view.truco.value >= view.targetScore - 1) thr += 0.03;
  if (partnerSaid(view, ['naoPede', 'pedeTruco']) === 'pedeTruco' && p > 0.3)
    return { yes: true, bluff: false, reason: 'Parceiro pediu truco' };
  if (p >= thr) return { yes: true, bluff: false, reason: `Chance de ganhar ~${Math.round(p * 100)}%: peça ${nv === 3 ? 'truco' : 'aumento'}` };
  let bluff = cfg.bluff * (params.aggressive ? 1.6 : 1);
  if (params.level === 'mestre' && input.profile && input.profile.trucoFaced > 3) {
    const runRate = input.profile.runs / input.profile.trucoFaced;
    bluff *= 0.5 + runRate * 1.5;
  }
  // blefe faz mais sentido depois de ver cartas (2ª rodada em diante) e não com o placar apertado contra
  if (p < 0.45 && view.currentRound >= 1 && opp + nv < view.targetScore && rng() < bluff)
    return { yes: true, bluff: true, reason: 'Blefe' };
  return { yes: false, bluff: false, reason: '' };
}

function respondTruco(input: BotInput, p: number, rng: Rng): { action: Action; reason: string } {
  const { view, params } = input;
  const cfg = LEVEL_CFG[params.level];
  const pend = view.truco.pending!;
  const cur = view.truco.value;
  const nv = pend.value;
  const opp = view.scores[1 - view.team];
  let pp = p;
  const said = partnerSaid(view, ['aceita', 'corre']);
  if (said === 'aceita') pp += 0.25;
  if (said === 'corre') pp -= 0.25;
  // voto do humano parceiro: Fácil segue quase sempre; Médio segue se não for absurdo.
  // Difícil e Mestre já usaram o voto como pista da mão dele (na simulação) e decidem pela conta.
  const hv = view.votes.find((v) => input.humanSeat !== undefined && v.seat === input.humanSeat && teamOf(v.seat) === view.team);
  // conta do placar antes de tudo (vale também contra o voto do parceiro humano)
  const rule = scoreRule(view, nv);
  const strict = followsRule(params.level, rng);
  const canRaise = view.legal.canRaise && !(rule === 'hold' && strict);
  if (rule === 'all-in' && strict && view.legal.canRaise) return { action: { type: 'raise' }, reason: 'Adversário fecha se ganhar: risca tudo' };
  if (hv) pp += hv.vote === 'run' ? -0.15 : hv.vote === 'raise' ? 0.12 : 0.05;
  if (hv && (params.level === 'facil' || params.level === 'medio')) {
    const follow =
      params.level === 'facil'
        ? rng() < 0.9
        : !((hv.vote === 'run' && pp > 0.75) || (hv.vote === 'raise' && pp < 0.35) || (hv.vote === 'accept' && pp < 0.18));
    if (follow) {
      const t = hv.vote === 'raise' && !canRaise ? 'accept' : hv.vote;
      return { action: { type: t }, reason: 'Seguiu o voto do parceiro' };
    }
  }
  if (params.level === 'facil') {
    if (canRaise && pp > 0.88) return { action: { type: 'raise' }, reason: 'Mão muito forte' };
    const ok = pp > 0.5 || rng() < 0.2;
    return { action: { type: ok ? 'accept' : 'run' }, reason: ok ? 'Aceitou' : 'Ficou com medo' };
  }
  let thr = (nv - cur) / (2 * nv) + cfg.acceptMargin;
  if (params.aggressive) thr -= 0.04;
  // correr daria a partida ao adversário → aceita
  const runLosesGame = opp + cur >= view.targetScore;
  let raiseThr = cfg.raiseThr - (params.aggressive ? 0.05 : 0);
  if (canRaise && pp >= raiseThr) return { action: { type: 'raise' }, reason: `Chance ~${Math.round(p * 100)}%: aumenta!` };
  if (
    canRaise &&
    rule === null &&
    params.level === 'mestre' &&
    pp > 0.45 &&
    rng() < (params.aggressive ? 0.12 : 0.06)
  )
    return { action: { type: 'raise' }, reason: 'Pressão (blefe calculado)' };
  if (pp >= thr || runLosesGame) return { action: { type: 'accept' }, reason: `Chance ~${Math.round(p * 100)}%: vale aceitar` };
  return { action: { type: 'run' }, reason: `Chance ~${Math.round(p * 100)}%: melhor correr` };
}

/** Voto honesto de um bot no truco pendente, pela própria mão. */
export function botVote(view: PlayerView): 'run' | 'accept' | 'raise' {
  const sc = handScore(view.hand.filter((c): c is Card => !!c), view.vira);
  const pend = view.truco.pending;
  const rule = pend ? scoreRule(view, pend.value) : null;
  const canRaise = pend ? pend.value < 12 && rule !== 'hold' : false;
  if (rule === 'all-in' && canRaise) return 'raise';
  if (sc >= 0.8 && canRaise) return 'raise';
  if (sc < 0.4) return 'run';
  return 'accept';
}

function thinkFor(p: number | undefined, close: boolean, nCards: number): 'quick' | 'normal' | 'hard' {
  if (nCards <= 1) return 'quick';
  if (p !== undefined && (p >= 0.93 || p <= 0.05)) return 'quick';
  return close ? 'hard' : 'normal';
}

/** Ponto de entrada: decide a ação de um bot a partir da sua visão da mesa. */
export function decide(input: BotInput): BotDecision {
  const { view } = input;
  const rng = makeRng(input.seed);
  const L = view.legal;

  // mão de ferro: todos às cegas
  if (view.ferro && L.canPlay) {
    const i = Math.floor(rng() * view.hand.length);
    return { action: { type: 'play', index: i }, reason: 'Mão de ferro: às cegas', think: 'normal' };
  }

  const k = buildKnowledge(input, rng);

  if (L.mao11Decision) {
    const p = winProb(input, k, rng);
    const thr = input.params.level === 'facil' ? 0.45 : 0.36;
    const play = p >= thr;
    return { action: { type: 'mao11', play }, reason: play ? `Mão de 11: joga (~${Math.round(p * 100)}%)` : 'Mão de 11: corre', p, think: Math.abs(p - thr) < 0.12 ? 'hard' : 'normal' };
  }

  if (L.mustRespond) {
    const p = winProb(input, k, rng);
    const r = respondTruco(input, p, rng);
    return { ...r, p, think: p > 0.3 && p < 0.7 ? 'hard' : p >= 0.9 || p <= 0.1 ? 'quick' : 'normal' };
  }

  if (L.canPlay) {
    const choice = chooseCard(input, k, rng);
    const t = wantsTruco(input, Math.max(choice.p, 0), rng);
    if (t.yes) {
      const chat: string[] = [];
      if (t.bluff && rng() < 0.3) chat.push('vemPau');
      return { action: { type: 'truco' }, reason: t.reason, p: choice.p, chat, think: t.bluff ? 'hard' : 'normal' };
    }
    const cur = view.rounds[view.rounds.length - 1];
    const close = view.currentRound >= 1 && cur.plays.length > 0 && choice.p > 0.2 && choice.p < 0.8;
    return {
      action: { type: 'play', index: choice.index, covered: choice.covered },
      reason: choice.reason,
      p: choice.p,
      chat: choice.chat,
      think: thinkFor(choice.p, close, view.hand.length),
    };
  }
  throw new Error('Bot chamado sem ação possível');
}

// ------------------------------------------------------------------ sinais (social)

/** Sinais que um bot manda ao parceiro sobre a própria mão (honestos). */
export function bestSignals(view: PlayerView): SignalType[] {
  if (view.numPlayers === 2 || view.ferro) return [];
  const hand = view.hand.filter((c): c is Card => !!c);
  const out: SignalType[] = [];
  const names: Record<string, SignalType> = { o: 'ouros', e: 'espadas', c: 'copas', p: 'zap' };
  for (const suit of SUITS) {
    if (hand.some((c) => isManilha(c, view.vira) && c.suit === suit)) out.push(names[suit]);
  }
  // depois a carta alta que mais tem, repetida pela quantidade (2× "3" = dois 3), até 3 sinais
  const m = manilhaRank(view.vira);
  const ranks = (['3', '2', 'A'] as const).filter((r) => r !== m);
  const best = ranks.map((r) => ({ r, n: hand.filter((c) => c.rank === r).length })).filter((x) => x.n > 0);
  if (best.length) {
    const pickR = out.length ? best.find((x) => x.n > 1) ?? null : best.find((x) => x.n > 1) ?? best[0];
    if (pickR) for (let i = 0; i < pickR.n && out.length < 3; i++) out.push(pickR.r);
  }
  if (!out.length) return ['nada'];
  // o resto da mão fraco: um 👎 por carta fraca (máx. 3 sinais no total)
  const weak = hand.filter((c) => !isManilha(c, view.vira) && !['3', '2', 'A'].includes(c.rank)).length;
  for (let i = 0; i < weak && out.length < 3; i++) out.push('nada');
  return out.slice(0, 3);
}

/** Sinais do início da mão conforme o nível. */
export function openingSignals(view: PlayerView, level: Level, rng: Rng): SignalType[] {
  if (view.mao11Team === view.team) return [];
  if (level === 'facil' && rng() < 0.5) return [];
  return bestSignals(view);
}

/** Sugestão de um bot parceiro quando o humano precisa responder a um truco. */
export function suggestResponse(view: PlayerView): 'aceita' | 'corre' {
  const hand = view.hand.filter((c): c is Card => !!c);
  return handScore(hand, view.vira) >= 0.45 ? 'aceita' : 'corre';
}

export function quickStrength(view: PlayerView): number {
  return handScore(view.hand.filter((c): c is Card => !!c), view.vira);
}
