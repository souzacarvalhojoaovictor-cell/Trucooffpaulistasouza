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

/** Pedido 139: 4 níveis. O antigo Lenda virou o jeito dos chefões (Mestre + personalidade) e o Mundo 5 (Mestre agressivo). */
export type Level = 'facil' | 'medio' | 'dificil' | 'mestre';
/** Nível vindo de save/sala antigos: 'lenda' (ou desconhecido) vira Mestre. */
export function normalizeLevel(l: string | undefined): Level {
  return l === 'facil' || l === 'medio' || l === 'dificil' || l === 'mestre' ? l : 'mestre';
}
/** Mestre ou LENDA (o LENDA é o Mestre sem erro proposital e com a leitura de jogo no máximo). */
export const isTop = (l: Level | undefined): boolean => l === 'mestre';

export interface BotParams {
  level: Level;
  /** Mestre agressivo (apostas altas): blefa melhor e pressiona mais. */
  aggressive?: boolean;
  /** Personalidade de rival fixo: só desloca limiares (o bom senso vem antes). */
  style?: BotStyle;
}
/** Pedido 172: `duo` = a mania no 2x2 (em dupla o estilo solto atrapalha o time; o chefão joga mais contido). */
export type BotStyle = { truco: number; bluff: number; accept: number; duo?: { truco: number; bluff: number; accept: number } };
const styleOf = (input: BotInput) => (input.params.style && duoOf(input) ? input.params.style.duo ?? input.params.style : input.params.style);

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
  /** Pedido 136: decide truco/aceite/mão de 11 pela chance de ganhar a PARTIDA (placar), não só a mão. 0 = desligado; 1 = total. */
  equity?: number;
  acceptMargin: number;
  raiseThr: number;
}

export const LEVEL_CFG: Record<Level, LevelCfg> = {
  facil: { sims: 0, forget: 0.35, err: 0.25, bluff: 0.02, credibility: 1, infer: 0, useSignals: 0.5, trucoThr: 0.8, acceptMargin: 0.15, raiseThr: 0.9 },
  medio: { sims: 50, forget: 0, err: 0.1, bluff: 0.05, credibility: 0.6, infer: 0.4, useSignals: 1, trucoThr: 0.7, acceptMargin: 0.08, raiseThr: 0.82 },
  dificil: { sims: 300, forget: 0, err: 0.03, bluff: 0.1, credibility: 0.3, infer: 0.7, useSignals: 1, trucoThr: 0.66, acceptMargin: 0.04, raiseThr: 0.78 },
  // pedido 139: blefe calculado mais alto (com o filtro de quem corre muito do perfil), sem mudar os outros níveis
  mestre: { sims: 1000, forget: 0, err: 0.005, bluff: 0.2, credibility: 0.3, infer: 0.85, useSignals: 1, trucoThr: 0.63, acceptMargin: 0.02, raiseThr: 0.75 },
};

const teamOf = (s: Seat) => (s % 2) as TeamId;
/** Modo agressivo (mesas de 500/1000 e Mundo 5): quanto cada decisão se solta. Exportado para a simulação calibrar. */
// pedido 139: agressivo = pressão com blefe (testado na simulação); aceitar/pedir mais solto só perdia pontos
export const AGG = { truco: 0, bluff: 1.8, accept: 0, raise: 0.03, press: 0.06 };
/** Pedido 161: jogo em dupla — ajustes do Mestre no 2x2 (dois adversários: blefe rende menos). */
// pedido 172: no 2x2 a conta de truco do Mestre/Lenda superestima a mão do time → pede e aumenta com mais folga e não força o 'press'
export const DUO = { bluff: 1, truco: 0.2, accept: 0.05, raise: 0.08, press: 0 };
/** Mestre no 2x2/3x3: decisões de truco calibradas para dupla (a chance da mão sozinho superestima o time). */
const duoOf = (input: BotInput) => isTop(input.params.level) && input.view.numPlayers > 2;

// ------------------------------------------------------------------ conhecimento

type Constraint =
  | { seat: Seat; kind: 'card'; card: Card }
  | { seat: Seat; kind: 'rank'; rank: Rank; count?: number }
  | { seat: Seat; kind: 'weak' }
  /** 👎 junto com outros sinais: cada 👎 = uma carta fraca no resto da mão. */
  | { seat: Seat; kind: 'weakCount'; count: number }
  | { seat: Seat; kind: 'noStrong' }
  | { seat: Seat; kind: 'strong' }
  | { seat: Seat; kind: 'decent' }
  /** Dedução pelo descarte: as cartas que ainda tem são de força >= s. */
  | { seat: Seat; kind: 'above'; s: number }
  /** Venceu com carta alta sem precisar: não tem nada de força entre lo e hi. */
  | { seat: Seat; kind: 'noBetween'; lo: number; hi: number };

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
  if (isTop(level) && view && humanSeat !== undefined) {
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
  const c = 1 - lieRate * (isTop(level) ? 1.4 : 1.1);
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
  if (!view.viraHidden) seen.add(key(view.vira));
  for (const pv of view.pastViras ?? []) seen.add(key(pv));
  const v2 = view.vira.rule?.second;
  if (v2) seen.add(key({ rank: v2.rank, suit: v2.suit }));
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
  // CARTA_ABERTA: a carta virada de cada um está, com certeza, na mão dele
  (view.openCards ?? []).forEach((c, seat) => {
    if (c && seat !== me && !known.has(seat)) constraints.push({ c: { seat, kind: 'card', card: c }, prob: 1 });
  });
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
      // pedido 176: vira giratória — naipe de manilha só vale se foi sinalizado com a vira desta rodada
      if (view.variant?.rotatingVira && SUIT_SIGNALS.has(type) && !view.signals.some((s) => `${s.seat}:${s.type}` === key && s.handNo === view.handNo && s.round === view.currentRound)) continue;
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
    const w = isHuman(v.seat) ? (params.level === 'dificil' || isTop(params.level) ? 0.7 : 0) : 1;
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
  // dedução pelo descarte (cartas jogadas abertas na mesa; vale para humano e bots)
  const dw = DEDUCE_WEIGHT[params.level];
  if (dw > 0) {
    const burnTrust = isTop(params.level) ? 1 - burnBluffRate(input.profile) : 1;
    for (const d of readPlays(view)) {
      if (d.seat === me || known.has(d.seat) || d.contradicted) continue;
      if (d.kind === 'above') {
        const w = dw * (isHuman(d.seat) ? burnTrust : 1);
        constraints.push({ c: { seat: d.seat, kind: 'above', s: d.s }, prob: w });
      } else if (params.level === 'dificil' || isTop(params.level)) {
        constraints.push({ c: { seat: d.seat, kind: 'noBetween', lo: d.lo, hi: d.hi }, prob: dw * 0.6 });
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
    case 'above':
      return hand.every((x) => strength(x, k.vira) >= c.s);
    case 'noBetween':
      return !hand.some((x) => {
        const v = strength(x, k.vira);
        return v > c.lo && v < c.hi;
      });
  }
}

/** Sorteia uma distribuição das cartas não vistas entre os outros jogadores. */
function sampleWorld(view: PlayerView, k: Knowledge, rng: Rng): Card[][] | null {
  // restrições de "mão forte pelo descarte" vão por último (completam a mão com cartas fortes)
  const active = k.constraints
    .filter((x) => rng() < x.prob)
    .map((x) => x.c)
    .sort((a, b) => Number(a.kind === 'above') - Number(b.kind === 'above'));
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
      if (c.kind === 'above') {
        while (have.length < view.handSizes[c.seat]) {
          const j = pool.findIndex((x) => strength(x, k.vira) >= c.s);
          if (j < 0) break;
          have.push(pool.splice(j, 1)[0]);
        }
        forced.set(c.seat, have);
        continue;
      }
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
      if (c.kind === 'weak' || c.kind === 'strong' || c.kind === 'decent' || c.kind === 'noStrong' || c.kind === 'above' || c.kind === 'noBetween') {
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

// ------------------------------------------------------------------ leitura pelo descarte

/** Peso da dedução pelo descarte por nível (Fácil não deduz). */
const DEDUCE_WEIGHT: Record<Level, number> = { facil: 0, medio: 0.6, dificil: 0.85, mestre: 0.9 };

/** Com que frequência o humano "queima alto para blefar" (histórico público). */
export function burnBluffRate(profile?: OpponentProfile): number {
  const obs = profile?.burnObs ?? 0;
  const bl = profile?.burnBluffs ?? 0;
  return Math.max(0, Math.min(0.95, (bl + 0.3) / (obs + 3)));
}

export type PlayReading =
  | { seat: Seat; kind: 'above'; s: number; card: Card; contradicted: boolean }
  | { seat: Seat; kind: 'noBetween'; lo: number; hi: number; card: Card; contradicted: boolean };

/**
 * Lê as jogadas abertas da mão atual como um jogador experiente:
 * - "queimou" (carta que não mudava quem ganhava a rodada) → o que sobrou deve ser mais forte;
 * - venceu com carta alta sem adversário depois → não tinha carta intermediária que vencesse.
 * `contradicted`: uma carta jogada depois desmente a leitura (ele queimou alto de propósito).
 * Só usa o que aconteceu na mesa.
 */
export function readPlays(view: Pick<PlayerView, 'rounds' | 'vira' | 'numPlayers'>, extraKnown?: Map<Seat, Card[]>): PlayReading[] {
  const out: PlayReading[] = [];
  const n = view.numPlayers;
  const st = (c: Card | null) => (c ? strength(c, view.vira) : -1);
  view.rounds.forEach((r, ri) => {
    const left = 2 - ri; // cartas que sobram na mão depois desta rodada
    if (left <= 0) return;
    r.plays.forEach((p, j) => {
      if (!p.card) return;
      let T = -Infinity, O = -Infinity;
      for (const q of r.plays.slice(0, j)) {
        if (teamOf(q.seat) === teamOf(p.seat)) T = Math.max(T, st(q.card));
        else O = Math.max(O, st(q.card));
      }
      if (j === 0) return; // abriu a rodada: nada a deduzir
      const sc = st(p.card);
      const M = Math.max(T, O);
      const later: Card[] = [];
      for (const r2 of view.rounds.slice(ri + 1)) for (const q of r2.plays) if (q.seat === p.seat && q.card) later.push(q.card);
      later.push(...(extraKnown?.get(p.seat) ?? []));
      const burn = sc < M || (sc === M && T === M);
      if (burn) {
        out.push({ seat: p.seat, kind: 'above', s: sc, card: p.card, contradicted: later.some((c) => st(c) < sc) });
        return;
      }
      // venceu sem adversário depois dele na rodada: deveria ter usado a menor que vence
      const oppAfter = Array.from({ length: n - j - 1 }, (_, k) => (p.seat + k + 1) % n).some((s) => teamOf(s) !== teamOf(p.seat));
      if (!oppAfter && sc > M && M > -Infinity && sc - M > 1) {
        out.push({
          seat: p.seat, kind: 'noBetween', lo: M, hi: sc, card: p.card,
          contradicted: later.some((c) => st(c) > M && st(c) < sc),
        });
      }
    });
  });
  return out;
}

// ------------------------------------------------------------------ bom senso (camada obrigatória)

/** Maior força que ainda pode aparecer (cartas que eu não vi). */
function unseenMax(view: PlayerView): number {
  const seen = new Set<string>([...(view.viraHidden ? [] : [key(view.vira)]), ...(view.pastViras ?? []).map(key)]);
  for (const c of view.hand) if (c) seen.add(key(c));
  for (const ph of view.partnerHands) for (const c of ph.cards) seen.add(key(c));
  for (const r of view.rounds) for (const p of r.plays) if (p.card) seen.add(key(p.card));
  let m = -Infinity;
  for (const c of fullDeck(view.vira.rule?.ranks)) if (!seen.has(key(c))) m = Math.max(m, strength(c, view.vira));
  return m;
}

function tableBest(view: PlayerView): { T: number; O: number } {
  const cur = view.rounds[view.rounds.length - 1];
  let T = -Infinity, O = -Infinity;
  for (const p of cur.plays) {
    const s = p.card ? strength(p.card, view.vira) : -1;
    if (teamOf(p.seat) === view.team) T = Math.max(T, s);
    else O = Math.max(O, s);
  }
  return { T, O };
}

/** Cadeiras que ainda jogam nesta rodada depois de `from` (exclusive). */
function seatsAfter(view: PlayerView, from: Seat, includeFrom = false): Seat[] {
  const cur = view.rounds[view.rounds.length - 1];
  const left = view.numPlayers - cur.plays.length;
  const r: Seat[] = [];
  for (let k = includeFrom ? 0 : 1; k < left; k++) r.push((from + k) % view.numPlayers);
  return r;
}

/**
 * Jogadas de bom senso permitidas agora (vale para TODOS os níveis; nem os erros
 * propositais escapam disso):
 * - carta que não muda quem ganha a rodada (rodada perdida, ou parceiro já ganhando) → só a MAIS FRACA;
 * - rodada já garantida pelo parceiro → a mais fraca (nunca gastar manilha ou 3);
 * - para vencer sendo o último adversário a jogar → a MENOR carta que vence;
 * - nunca gastar carta maior que a menor carta imbatível;
 * - último a jogar: nunca escolher uma carta que perde a mão se outra não perde.
 */
export function sensiblePlays(view: PlayerView): number[] {
  const idxs = view.hand.map((_, i) => i);
  if (view.ferro || view.hand.some((c) => !c) || idxs.length <= 1) return idxs;
  const cur = view.rounds[view.rounds.length - 1];
  const ss = (view.hand as Card[]).map((c) => strength(c, view.vira));
  const asc = idxs.slice().sort((a, b) => ss[a] - ss[b]);
  // pedido 177 (regra fixa, todos os níveis): na rodada que DECIDE a mão (ganhar esta = ganhar a mão; vale com
  // 3 ou 4 cartas, a mão é sempre melhor de 3), se tenho carta que vence garantido — maior que tudo na mesa e que
  // qualquer carta ainda não vista —, jogo a menor delas. Exceção: o parceiro já ganha garantido.
  const prevR: RoundResult[] = [];
  for (const r of view.rounds) if (r.result !== null) prevR.push(r.result);
  const decisive = outcome(prevR.concat([view.team])) === view.team;
  if (decisive && !view.viraHidden) {
    const { T: T0, O: O0 } = tableBest(view);
    const unseen0 = unseenMax(view);
    const oppAfter0 = seatsAfter(view, view.seat).filter((x) => teamOf(x) !== view.team).length;
    const partnerSure = T0 > O0 && (oppAfter0 === 0 || T0 > unseen0);
    if (!partnerSure) {
      const sure = asc.find((i) => ss[i] > O0 && (oppAfter0 === 0 || ss[i] > unseen0));
      if (sure !== undefined) return [sure];
    }
  }
  if (cur.plays.length === 0) return idxs; // abre a rodada: decisão de leitura
  const lowest = asc[0];
  const { T, O } = tableBest(view);
  const M = Math.max(T, O);
  const after = seatsAfter(view, view.seat);
  const oppAfter = after.filter((s) => teamOf(s) !== view.team).length;
  const unseen = unseenMax(view);
  const allowed = new Set<number>([lowest]);
  const decided = T > O && (oppAfter === 0 || T > unseen);
  if (!decided) {
    const tie = asc.find((i) => ss[i] === O && O === M && T < M);
    if (tie !== undefined) allowed.add(tie);
    const above = asc.filter((i) => ss[i] > M);
    if (above.length) {
      if (oppAfter === 0) allowed.add(above[0]);
      else {
        const firstSafe = above.find((i) => ss[i] > unseen);
        for (const i of above) if (firstSafe === undefined || ss[i] <= ss[firstSafe]) allowed.add(i);
      }
    }
  }
  if (after.length === 0) {
    // último da rodada: resultado exato de cada opção
    const prev: RoundResult[] = [];
    for (const r of view.rounds) if (r.result !== null) prev.push(r.result);
    const rank = (i: number): number => {
      const mine = Math.max(T, ss[i]);
      const r: RoundResult = mine > O ? view.team : mine === O ? 'tie' : ((1 - view.team) as TeamId);
      const o = outcome(prev.concat([r]));
      return o === view.team ? 2 : o === null || o === 'tie' ? 1 : 0;
    };
    const best = Math.max(...[...allowed].map(rank), ...idxs.map(rank));
    // se alguma carta ganha a mão (ou evita perder), fica só com a menor que faz isso
    const okIdx = asc.filter((i) => rank(i) === best);
    const keep = [...allowed].filter((i) => rank(i) === best);
    if (!keep.length) return [okIdx[0]];
    return keep.sort((a, b) => ss[a] - ss[b]);
  }
  return [...allowed].sort((a, b) => ss[a] - ss[b]);
}

/** Ajusta uma escolha para a jogada de bom senso mais próxima. */
function clampPlay(view: PlayerView, index: number, ok: number[]): number {
  if (ok.includes(index)) return index;
  const hand = view.hand as Card[];
  const ss = hand.map((c) => strength(c, view.vira));
  const { T, O } = tableBest(view);
  const M = Math.max(T, O);
  if (ss[index] > M) {
    const up = ok.filter((i) => ss[i] > M);
    if (up.length) return up[0];
  }
  return ok[0];
}

/**
 * Mão já decidida com certeza (só com o que está na mesa e a própria mão):
 * 'win' = nada que falta jogar muda o resultado a nosso favor perdido; 'loss' = idem contra.
 */
export function certainHand(view: PlayerView): 'win' | 'loss' | null {
  if (view.ferro || view.hand.some((c) => !c)) return null;
  const cur = view.rounds[view.rounds.length - 1];
  const prev: RoundResult[] = [];
  for (const r of view.rounds) if (r.result !== null) prev.push(r.result);
  if (cur.result !== null) return null;
  const { T, O } = tableBest(view);
  const remaining = seatsAfter(view, view.currentSeat, true);
  const myMax = Math.max(-Infinity, ...(view.hand as Card[]).map((c) => strength(c, view.vira)));
  const unseen = unseenMax(view);
  let myBestPossible = T;
  let myGuaranteed = T;
  let oppBestPossible = O;
  for (const s of remaining) {
    if (teamOf(s) === view.team) {
      if (s === view.seat) {
        myBestPossible = Math.max(myBestPossible, myMax);
        myGuaranteed = Math.max(myGuaranteed, myMax);
      } else {
        const ph = view.partnerHands.find((h) => h.seat === s);
        const pm = ph ? Math.max(-Infinity, ...ph.cards.map((c) => strength(c, view.vira))) : Infinity;
        myBestPossible = Math.max(myBestPossible, pm);
      }
    } else oppBestPossible = Math.max(oppBestPossible, unseen);
  }
  const oppTeam = (1 - view.team) as TeamId;
  if (myBestPossible < O && outcome(prev.concat([oppTeam])) === oppTeam) return 'loss';
  if (myGuaranteed > oppBestPossible && outcome(prev.concat([view.team])) === view.team) return 'win';
  return null;
}


/**
 * Força que o parceiro SINALIZOU nesta mão (sinais entre parceiros são verdadeiros), sem contar
 * as cartas sinalizadas que ele já jogou. Com "todas são Zap", qualquer manilha vale Zap.
 */
export function partnerSignaledStrength(view: PlayerView): { zap: boolean; manilhas: number } {
  if (view.numPlayers === 2) return { zap: false, manilhas: 0 };
  const partners = new Set(partnersOf(view));
  const m = manilhaRank(view.vira);
  const none = !!view.vira.rule?.none;
  const allZap = !!view.vira.rule?.allZap;
  let zap = false;
  let manilhas = 0;
  const suitOf: Record<string, Card['suit']> = { zap: 'p', copas: 'c', espadas: 'e', ouros: 'o' };
  const seen = new Set<string>();
  for (const sg of view.signals) {
    if (!partners.has(sg.seat) || sg.handNo !== view.handNo || !(sg.type in suitOf) || none) continue;
    const k = `${sg.seat}:${sg.type}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const played = view.rounds.some((r) => r.plays.some((p) => p.seat === sg.seat && p.card && p.card.rank === m && p.card.suit === suitOf[sg.type]));
    if (played) continue;
    manilhas++;
    if (sg.type === 'zap' || allZap) zap = true;
  }
  return { zap, manilhas };
}

/** Regra de bom senso do time: parceiro com Zap ou duas manilhas na mão → nunca correr. */
function teamTooStrongToRun(view: PlayerView): boolean {
  const ps = partnerSignaledStrength(view);
  return ps.zap || ps.manilhas >= 2;
}

/** Jogada básica (tempo esgotado do humano): parceiro vencendo → a mais fraca; senão a menor que vence; senão a mais fraca. */
export function basicPlay(view: PlayerView): number {
  const ok = sensiblePlays(view);
  if (view.ferro || view.hand.some((c) => !c)) return 0;
  const ss = (view.hand as Card[]).map((c) => strength(c, view.vira));
  const { T, O } = tableBest(view);
  const lowest = ok.reduce((a, b) => (ss[b] < ss[a] ? b : a), ok[0]);
  if (T > O) return lowest;
  const win = ok.filter((i) => ss[i] > O).sort((a, b) => ss[a] - ss[b]);
  return win.length ? win[0] : lowest;
}

// ------------------------------------------------------------------ decisões

/**
 * "Faz essa rodada!": o bot consegue fazer? Sim se alguma carta da mão vence a melhor carta
 * do outro time na mesa (ou se o outro time ainda não jogou nesta rodada).
 */
export function canMakeRound(view: PlayerView): boolean {
  const hand = (view.hand ?? []).filter(Boolean) as Card[];
  if (!hand.length) return false;
  const { opp } = currentOppBest(view);
  if (opp === -Infinity) return true;
  return hand.some((c) => strength(c, view.vira) > opp);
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
  // camada de bom senso: só jogadas razoáveis entram na decisão do nível
  const idxs = sensiblePlays(view);
  const fix = (i: number) => clampPlay(view, i, idxs);
  const ss = hand.map((c) => strength(c, view.vira));
  const all = hand.map((_, i) => i);
  const lowest = all.reduce((a, b) => (ss[b] < ss[a] ? b : a));
  const highest = all.reduce((a, b) => (ss[b] > ss[a] ? b : a));
  const { my, opp } = currentOppBest(view);
  const winners = all.filter((i) => ss[i] > opp).sort((a, b) => ss[a] - ss[b]);
  const partnerWinning = my > opp && my > -Infinity;

  // instruções do parceiro (alta prioridade)
  const instr = partnerSaid(view, ['faz', 'deixa', 'eufaco', 'maior', 'baixo'], true);
  if (instr === 'faz') {
    if (partnerWinning) return { index: fix(lowest), covered: false, reason: 'Parceiro pediu, mas o time já está ganhando', p: 0.5 };
    // ninguém do outro time jogou ainda: vai com a mais forte
    if (opp === -Infinity) return { index: highest, covered: false, reason: 'Parceiro pediu: vai com a mais forte', p: 0.5 };
    if (winners.length) return { index: winners[0], covered: false, reason: 'Parceiro pediu: menor carta que vence', p: 0.5 };
    return { index: fix(lowest), covered: false, reason: 'Não dá para fazer a rodada', p: 0.3, chat: ['naoDa'] };
  }
  if (instr === 'deixa' || instr === 'eufaco' || instr === 'baixo') {
    return { index: fix(lowest), covered: false, reason: 'Parceiro vai fazer: queimar a menor', p: 0.5 };
  }
  if (instr === 'maior') return { index: fix(highest), covered: false, reason: 'Parceiro pediu a maior', p: 0.5 };

  let index: number;
  let p: number;
  if (cfg.sims === 0) {
    const plays = simStart(view).plays;
    index = fix(policy(ss.slice(), plays, view.seat, view.currentRound));
    p = handScore(hand, view.vira);
  } else {
    // avalia cada carta distinta
    const seenS = new Set<number>();
    let bestP = -1;
    index = idxs[0];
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
  // erro proposital: só entre as jogadas de bom senso (o Fácil erra em "segurar ou não", nunca absurdo)
  if (rng() < cfg.err) index = idxs[Math.floor(rng() * idxs.length)];
  index = fix(index);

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
    (params.level === 'dificil' || isTop(params.level)) &&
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
  return level === 'dificil' || isTop(level) ? true : rng() < (level === 'medio' ? 0.9 : 0.65);
}

/**
 * Pedido 136 (placar com juízo): chance de ganhar a partida a partir do placar (a, b), com a próxima mão 50/50.
 * Distribuição típica do valor de uma mão (1, 3, 6, 12). Tabela calculada uma vez.
 */
const MATCH_EQ: number[][] = (() => {
  const T = 12;
  const vals: [number, number][] = [[1, 0.62], [3, 0.27], [6, 0.08], [12, 0.03]];
  const W: number[][] = Array.from({ length: T + 13 }, () => Array(T + 13).fill(0));
  for (let a = T + 12; a >= 0; a--)
    for (let b = T + 12; b >= 0; b--) {
      if (a >= T) { W[a][b] = 1; continue; }
      if (b >= T) { W[a][b] = 0; continue; }
      let w = 0;
      for (const [v, pr] of vals) {
        const va = a === T - 1 ? 3 : v; // mão de 11 vale 3
        const vb = b === T - 1 ? 3 : v;
        w += pr * 0.5 * (W[Math.min(T + 12, a + va)]?.[b] ?? 1) + pr * 0.5 * (W[a]?.[Math.min(T + 12, b + vb)] ?? 0);
      }
      W[a][b] = w;
    }
  return W;
})();
export function matchEq(my: number, opp: number, target = 12): number {
  const k = 12 - target; // alvo diferente: desloca
  const a = Math.max(0, my + k), b = Math.max(0, opp + k);
  if (a >= 12) return 1;
  if (b >= 12) return 0;
  return MATCH_EQ[a][b];
}
/** Ponto de equilíbrio de p para "valer cur ou nv": jogar por nv vale mais que entregar/garantir cur. */
function eqAccept(p: number, my: number, opp: number, cur: number, nv: number, target: number): boolean {
  const accept = p * matchEq(my + nv, opp, target) + (1 - p) * matchEq(my, opp + nv, target);
  return accept >= matchEq(my, opp + cur, target);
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
  // pedido 84: mão garantida na mesa → aumenta (Médio para cima sempre; o Fácil às vezes se distrai)
  if (certainHand(view) === 'win' && rule !== 'hold' && (params.level !== 'facil' || rng() < 0.65)) return { yes: true, bluff: false, reason: 'Mão garantida: aumenta' };
  let thr = cfg.trucoThr + (nv > 3 ? 0.04 * (nv / 3) : 0);
  if (params.aggressive) thr -= AGG.truco;
  const st = styleOf(input);
  if (st) thr += st.truco;
  if (duoOf(input)) thr += DUO.truco;
  if (partnerSaid(view, ['nada'])) thr += 0.08;
  const my = view.scores[view.team];
  const opp = view.scores[1 - view.team];
  if (my + nv >= view.targetScore) thr -= 0.04;
  if (opp + view.truco.value >= view.targetScore - 1) thr += 0.03;
  if (partnerSaid(view, ['naoPede', 'pedeTruco']) === 'pedeTruco' && p > 0.3)
    return { yes: true, bluff: false, reason: 'Parceiro pediu truco' };
  if (cfg.equity) {
    // ganho em partida se aceitarem (ganha nv em vez de cur, ou perde nv em vez de cur); quanto menos a mão "vale" no placar, mais cautela
    const cur = view.truco.value;
    const gain = matchEq(my + nv, opp, view.targetScore) - matchEq(my + cur, opp, view.targetScore);
    const loss = matchEq(my, opp + cur, view.targetScore) - matchEq(my, opp + nv, view.targetScore);
    const be = gain + loss > 0 ? loss / (gain + loss) : 1; // p mínimo para o aumento valer a pena
    thr = thr * (1 - cfg.equity) + Math.max(0.5, be + 0.06) * cfg.equity;
  }
  if (p >= thr) return { yes: true, bluff: false, reason: `Chance de ganhar ~${Math.round(p * 100)}%: peça ${nv === 3 ? 'truco' : 'aumento'}` };
  let bluff = cfg.bluff * (params.aggressive ? AGG.bluff : 1) * (styleOf(input)?.bluff ?? 1) * (duoOf(input) ? DUO.bluff : 1);
  if (isTop(params.level) && input.profile && input.profile.trucoFaced > 3) {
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
  // bom senso: mão já decidida na mesa
  const sure = certainHand(view);
  if (sure === 'win') {
    if (view.legal.canRaise && scoreRule(view, nv) !== 'hold') return { action: { type: 'raise' }, reason: 'Mão garantida: aumenta' };
    return { action: { type: 'accept' }, reason: 'Mão garantida: aceita' };
  }
  if (sure === 'loss' && opp + cur < view.targetScore) return { action: { type: 'run' }, reason: 'Não tem como ganhar esta mão: corre' };
  if (teamTooStrongToRun(view)) {
    const ruleT = scoreRule(view, nv);
    if (view.legal.canRaise && ruleT !== 'hold') return { action: { type: 'raise' }, reason: 'Parceiro sinalizou manilhas fortes: aumenta!' };
    return { action: { type: 'accept' }, reason: 'Parceiro sinalizou manilhas fortes: aceita' };
  }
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
  if (params.aggressive) thr -= AGG.accept;
  const sa = styleOf(input);
  if (sa) thr += sa.accept;
  if (duoOf(input)) thr += DUO.accept;
  // correr daria a partida ao adversário → aceita
  const runLosesGame = opp + cur >= view.targetScore;
  let raiseThr = cfg.raiseThr - (params.aggressive ? AGG.raise : 0) + (duoOf(input) ? DUO.raise : 0);
  if (canRaise && pp >= raiseThr) return { action: { type: 'raise' }, reason: `Chance ~${Math.round(p * 100)}%: aumenta!` };
  if (
    canRaise &&
    rule === null &&
    isTop(params.level) &&
    pp > 0.45 &&
    rng() < (params.aggressive ? AGG.press : 0.06) * (duoOf(input) ? DUO.press : 1)
  )
    return { action: { type: 'raise' }, reason: 'Pressão (blefe calculado)' };
  if (cfg.equity && !runLosesGame) {
    const my = view.scores[view.team];
    const okEq = eqAccept(pp - cfg.acceptMargin, my, opp, cur, nv, view.targetScore);
    if (okEq) return { action: { type: 'accept' }, reason: `Chance ~${Math.round(p * 100)}% no placar ${my}x${opp}: vale aceitar` };
    return { action: { type: 'run' }, reason: `Chance ~${Math.round(p * 100)}% no placar ${my}x${opp}: melhor correr` };
  }
  if (pp >= thr || runLosesGame) return { action: { type: 'accept' }, reason: `Chance ~${Math.round(p * 100)}%: vale aceitar` };
  return { action: { type: 'run' }, reason: `Chance ~${Math.round(p * 100)}%: melhor correr` };
}

/** Voto honesto de um bot no truco pendente, pela própria mão. */
export function botVote(view: PlayerView): 'run' | 'accept' | 'raise' {
  const v = botVoteRaw(blindView(view));
  // SEM_CORRER: correr não é opção, então o voto vira "aceitar"
  return v === 'run' && view.variant?.noRun ? 'accept' : v;
}

/** Mão às cegas: chance de ganhar só pelo que já aconteceu na mesa (rodadas e cartas jogadas). */
export function ferroOdds(view: PlayerView): number {
  const me = view.team;
  const done = view.rounds.filter((r) => r.result !== null).map((r) => r.result);
  const won = done.filter((r) => r === me).length;
  const lost = done.filter((r) => r !== me && r !== 'tie').length;
  let p = 0.5;
  if (done[0] === 'tie') p = 0.5;
  else if (won > lost) p = 0.75;
  else if (lost > won) p = 0.25;
  const cur = view.rounds[view.rounds.length - 1];
  if (cur && cur.result === null && cur.plays.length > 0) {
    const { T, O } = tableBest(view);
    p += T > O ? 0.1 : O > T ? -0.1 : 0;
  }
  return Math.max(0.05, Math.min(0.95, p));
}
function ferroVote(view: PlayerView, p: number): 'run' | 'accept' | 'raise' {
  const pend = view.truco.pending;
  const canRaise = pend ? pend.value < 12 && scoreRule(view, pend.value) !== 'hold' : false;
  const v = p >= 0.8 && canRaise ? 'raise' : p < 0.35 ? 'run' : 'accept';
  return v === 'run' && view.variant?.noRun ? 'accept' : v;
}

function botVoteRaw(view: PlayerView): 'run' | 'accept' | 'raise' {
  if (view.ferro) return ferroVote(view, ferroOdds(view));
  const sc = handScore(view.hand.filter((c): c is Card => !!c), view.vira);
  const pend = view.truco.pending;
  const rule = pend ? scoreRule(view, pend.value) : null;
  const canRaise = pend ? pend.value < 12 && rule !== 'hold' : false;
  const sure = certainHand(view);
  if (sure === 'win') return canRaise ? 'raise' : 'accept';
  if (sure === 'loss' && pend && view.scores[1 - view.team] + view.truco.value < view.targetScore) return 'run';
  if (teamTooStrongToRun(view)) return canRaise ? 'raise' : 'accept';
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
/**
 * PRIMEIRA_SURPRESA: na 1ª rodada as cartas dos outros estão viradas. Para o bot é como
 * abrir a rodada: tira as jogadas viradas da mesa e devolve essa carta (desconhecida) à mão de quem jogou.
 */
export function blindView(view: PlayerView): PlayerView {
  const cur = view.rounds[view.rounds.length - 1];
  if (!cur || !cur.plays.some((p) => p.hidden)) return view;
  const hidden = new Set(cur.plays.filter((p) => p.hidden).map((p) => p.seat));
  const kept = cur.plays.filter((p) => !p.hidden);
  const mine = kept.some((p) => p.seat === view.seat);
  return {
    ...view,
    handSizes: view.handSizes.map((n, i) => (hidden.has(i) ? n + 1 : n)),
    rounds: [...view.rounds.slice(0, -1), { ...cur, starter: view.seat, plays: kept }],
    currentSeat: mine ? (view.seat + 1) % view.numPlayers : view.currentSeat,
  };
}

/** SEM_CORRER: quando não dá para correr, o bot aceita. */
function noRunFix(d: BotDecision, view: PlayerView): BotDecision {
  if (d.action.type === 'run' && view.legal.mustRespond && !view.legal.canRun) return { ...d, action: { type: 'accept' }, reason: 'Sem correr nesta fase: aceita' };
  return d;
}

export function decide(input: BotInput): BotDecision {
  const real = input.view;
  const view = blindView(real);
  return noRunFix(decideInner(view === real ? input : { ...input, view }), real);
}

function decideInner(input: BotInput): BotDecision {
  const { view } = input;
  const rng = makeRng(input.seed);
  const L = view.legal;

  // mão de ferro: todos às cegas (pedido 180: na Mão de Ferro Sempre também tem truco; o bot só usa o que está na mesa)
  if (view.ferro) {
    const p = ferroOdds(view);
    if (L.mao11Decision) return { action: { type: 'mao11', play: rng() < 0.65 }, reason: 'Mão de 11 às cegas', think: 'normal' };
    if (L.mustRespond) {
      const v = ferroVote(view, p);
      return { action: { type: v === 'raise' && !L.canRaise ? 'accept' : v }, reason: `Às cegas: ${v} (~${Math.round(p * 100)}%)`, p, think: 'normal' };
    }
    if (L.canTruco && p >= 0.7 && rng() < 0.6) return { action: { type: 'truco' }, reason: 'Às cegas, mas a mesa está a favor', p, think: 'normal' };
    if (L.canPlay) {
      const i = Math.floor(rng() * view.hand.length);
      return { action: { type: 'play', index: i }, reason: 'Mão de ferro: às cegas', think: 'normal' };
    }
  }

  const k = buildKnowledge(input, rng);

  if (L.mao11Decision) {
    const p = winProb(input, k, rng);
    const thr = input.params.level === 'facil' ? 0.45 : 0.36;
    const cfgE = LEVEL_CFG[input.params.level];
    let play = p >= thr;
    if (cfgE.equity) {
      // mão de 11: jogar vale 3 (ganhando fecha a partida); correr dá 1 ao adversário
      const v = input.view;
      const my = v.scores[v.team], opp = v.scores[1 - v.team];
      const playEq = p * 1 + (1 - p) * matchEq(my, opp + 3, v.targetScore);
      play = playEq >= matchEq(my, opp + 1, v.targetScore);
    }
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
    // pede ao parceiro que joga depois: "Faz essa rodada!" quando vai queimar com a rodada em aberto
    let chatOut = choice.chat;
    if (view.numPlayers > 2 && !chatOut?.length && !view.variant?.noSignals) {
      const partnerAfter = seatsAfter(view, view.seat).some((x) => teamOf(x) === view.team);
      const { T, O } = tableBest(view);
      const mine = strength((view.hand as Card[])[choice.index], view.vira);
      if (partnerAfter && O > Math.max(T, mine) && rng() < 0.45) chatOut = ['faz'];
      // "Deixa comigo": vai fazer a rodada com carta muito forte e o parceiro ainda joga depois
      else if (partnerAfter && mine > O && mine > T && isManilha((view.hand as Card[])[choice.index], view.vira) && !choice.covered && rng() < 0.5) chatOut = ['deixa'];
    }
    const close = view.currentRound >= 1 && cur.plays.length > 0 && choice.p > 0.2 && choice.p < 0.8;
    return {
      action: { type: 'play', index: choice.index, covered: choice.covered },
      reason: choice.reason,
      p: choice.p,
      chat: chatOut,
      think: thinkFor(choice.p, close, view.hand.length),
    };
  }
  throw new Error('Bot chamado sem ação possível');
}

// ------------------------------------------------------------------ sinais (social)

const SUIT_SIGNALS = new Set<string>(['zap', 'copas', 'espadas', 'ouros']);

/** Sinais que um bot manda ao parceiro sobre a própria mão (honestos). */
export function bestSignals(view: PlayerView): SignalType[] {
  if (view.numPlayers === 2 || view.ferro) return [];
  const hand = view.hand.filter((c): c is Card => !!c);
  const out: SignalType[] = [];
  const max = view.variant?.handSize ?? 3; // pedido 175: Mão de 4 → até 4 sinais
  // pedido 176: vira ainda escondida → manilha desconhecida: só o que é certo (3, 2 e A são fortes com qualquer vira);
  // nada de naipe de manilha nem 👎 (uma carta "fraca" pode virar manilha). Sem nada certo: espera a vira.
  if (view.viraHidden) {
    const sure: SignalType[] = [];
    for (const r of ['3', '2', 'A'] as const) {
      const n = hand.filter((c) => c.rank === r).length;
      if (n > 1 || (n === 1 && !sure.length)) for (let i = 0; i < n && sure.length < max; i++) sure.push(r);
      if (sure.length) break;
    }
    return sure;
  }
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
    if (pickR) for (let i = 0; i < pickR.n && out.length < max; i++) out.push(pickR.r);
  }
  if (!out.length) return ['nada'];
  // o resto da mão fraco: um 👎 por carta fraca (máx. 3 sinais no total)
  const weak = hand.filter((c) => !isManilha(c, view.vira) && !['3', '2', 'A'].includes(c.rank)).length;
  for (let i = 0; i < weak && out.length < max; i++) out.push('nada');
  return out.slice(0, max);
}

/**
 * Pedido 176: sinais de novo quando a vira aparece (Vira Escondida) ou muda (Vira Giratória): só o que for novo
 * (o que ainda não foi dito nesta mão), dentro do limite. Sempre verdadeiros.
 */
export function resignals(view: PlayerView): SignalType[] {
  const said = view.signals.filter((s) => s.seat === view.seat && s.handNo === view.handNo).map((s) => s.type as string);
  const fresh: SignalType[] = [];
  for (const sg of bestSignals(view)) {
    const k = said.indexOf(sg);
    if (k >= 0) said.splice(k, 1);
    else fresh.push(sg);
  }
  return fresh;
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

/**
 * "Decide você": o jogador entrega a decisão (truco, voto ou mão de 11) para a cabeça do bot.
 * Usa as mesmas regras de bom senso dos bots (placar, mão garantida, força da mão).
 */
export function autoDecision(view: PlayerView): Action | { type: 'vote'; vote: 'run' | 'accept' | 'raise' } {
  if (view.legal.mao11Decision) {
    const sc = (cs: (Card | null)[]) => handScore(cs.filter((c): c is Card => !!c), view.vira);
    const best = view.partnerHands.reduce((m, p) => Math.max(m, sc(p.cards)), sc(view.hand));
    return { type: 'mao11', play: best >= 0.42 };
  }
  const v = botVote(view);
  if (view.legal.canVote && !view.legal.mustRespond) return { type: 'vote', vote: v };
  if (v === 'raise' && !view.legal.canRaise) return { type: 'accept' };
  return { type: v };
}
