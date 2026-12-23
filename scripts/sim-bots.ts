/**
 * Pedido 129: calibragem da dificuldade dos bots (bot contra bot). Fora dos testes normais.
 * Uso: npx tsx scripts/sim-bots.ts [partidas por par/modo = 500] [pares, ex. "facil-medio,medio-dificil"]
 * Regras normais (DEFAULT_RULES), sem modificadores de fase. Alterna quem começa (primeiro pé) e o lado de cada nível.
 * Roda em paralelo (um processo por núcleo) e imprime a % de vitória do nível mais forte em cada par.
 */
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { AGG, DUO, canMakeRound, decide, type BotStyle, handScore, LEVEL_CFG, openingSignals, type Level } from '../src/bots/ai';
import { strength, type Card } from '../src/engine/cards';
import { EMPTY_PROFILE, type Action, type OpponentProfile, type PlayerView } from '../src/engine/types';
import { isManilha } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { makeRng } from '../src/engine/rng';
import { DEFAULT_RULES, teamOf } from '../src/engine/types';

/** Jogadores de referência (só da simulação): "iniciante" e "jogador" (médio, estratégia básica). */
type Ref = 'iniciante' | 'jogador';
/** Pedido 139: Mundo 5 = Mestre agressivo; chefões = Mestre agressivo + mania (estilo) do chefão. */
type Special = 'mundo5' | 'semnome' | 'rei';
type Who = Level | Ref | Special;
const BOSS_STYLE: Record<'semnome' | 'rei', BotStyle> = {
  semnome: { truco: 0, bluff: 1, accept: -0.03, duo: { truco: 0, bluff: 0.55, accept: 0 } },
  rei: { truco: -0.03, bluff: 1.3, accept: -0.02, duo: { truco: 0, bluff: 0.8, accept: 0 } },
};
if (process.env.SIM_STYLE) Object.assign(BOSS_STYLE, JSON.parse(process.env.SIM_STYLE));
const paramsOf = (w: Level | Special) =>
  w === 'mundo5' ? { level: 'mestre' as Level, aggressive: true } : w === 'semnome' || w === 'rei' ? { level: 'mestre' as Level, aggressive: true, style: BOSS_STYLE[w] } : { level: w };
const levelOf = (w: Level | Special): Level => (w === 'mundo5' || w === 'semnome' || w === 'rei' ? 'mestre' : w);
/** [mais fraco/referência, bot]: a tabela mostra a % de vitória do SEGUNDO (bot x bot) ou do PRIMEIRO (referência). */
const PAIRS: [Who, Who][] = [
  ['facil', 'medio'],
  ['medio', 'dificil'],
  ['dificil', 'mestre'],
  ['iniciante', 'facil'],
  ['iniciante', 'medio'],
  ['iniciante', 'mestre'],
  ['jogador', 'dificil'],
  ['jogador', 'mestre'],
  ['jogador', 'mundo5'],
  ['jogador', 'semnome'],
  ['jogador', 'rei'],
];
// experimentos: SIM_CFG='{"lenda":{"bluff":0.2}}' sobrescreve parâmetros dos níveis (só nesta simulação)
if (process.env.SIM_CFG) for (const [lv, o] of Object.entries(JSON.parse(process.env.SIM_CFG))) Object.assign(LEVEL_CFG[lv as Level], o);
if (process.env.SIM_AGG) Object.assign(AGG, JSON.parse(process.env.SIM_AGG));
if (process.env.SIM_DUO) Object.assign(DUO, JSON.parse(process.env.SIM_DUO));
const isRef = (w: Who): w is Ref => w === 'iniciante' || w === 'jogador';

function refDecide(who: Ref, v: PlayerView, _rng: () => number): Action {
  const L = v.legal;
  const hand = v.hand.filter((c): c is Card => !!c);
  const won = v.rounds.filter((r) => r.result !== null && r.winnerSeat !== null && (r.winnerSeat % 2) === v.team).length;
  const lost = v.rounds.filter((r) => r.result !== null && r.winnerSeat !== null && (r.winnerSeat % 2) !== v.team).length;
  const sc = handScore(hand, v.vira) + 0.2 * won - 0.2 * lost;
  const strong = hand.some((c) => isManilha(c, v.vira) || c.rank === '3');
  if (L.mao11Decision) return { type: 'mao11', play: who === 'iniciante' ? sc >= 0.3 : sc >= 0.45 };
  if (L.mustRespond) {
    // iniciante realista: corre com mão muito ruim, aceita com mão razoável
    if (who === 'iniciante') return { type: sc >= 0.3 || !L.canRun ? 'accept' : 'run' };
    if (L.canRaise && sc >= 0.85) return { type: 'raise' };
    return { type: sc >= 0.45 || !L.canRun ? 'accept' : 'run' };
  }
  if (L.canTruco) {
    // iniciante: só pede com manilha ou 3, nunca blefa
    if (who === 'iniciante' ? v.truco.value === 1 && strong && sc >= 0.55 : v.truco.value === 1 && sc >= 0.75) return { type: 'truco' };
  }
  const idx = hand.map((_, i) => i);
  const st = (c: Card) => strength(c, v.vira);
  const cur = v.rounds[v.rounds.length - 1];
  const plays = cur ? cur.plays : [];
  const opp = Math.max(-1, ...plays.filter((x) => x.seat % 2 !== v.team).map((x) => (x.card ? st(x.card) : -1)));
  const mate = Math.max(-1, ...plays.filter((x) => x.seat % 2 === v.team).map((x) => (x.card ? st(x.card) : -1)));
  const byStr = idx.slice().sort((a, b) => st(hand[a]) - st(hand[b]));
  if (who === 'iniciante') {
    // iniciante: a mais alta quando precisa ganhar a rodada; a mais baixa quando não precisa
    if (mate > opp && plays.length) return { type: 'play', index: byStr[0] };
    const need = !plays.length || byStr.some((i) => st(hand[i]) > opp);
    return { type: 'play', index: need ? byStr[byStr.length - 1] : byStr[0] };
  }
  if (!plays.length) return { type: 'play', index: byStr[byStr.length - 1] }; // abre com a mais forte
  if (mate > opp) return { type: 'play', index: byStr[0] };
  const win = byStr.find((i) => st(hand[i]) > opp);
  return { type: 'play', index: win ?? byStr[0] };
}

/** Uma partida; devolve o time vencedor (0 ou 1). */
export function playMatch(n: 2 | 4, levels: [Who, Who], seed: number, firstDealer: number): 0 | 1 {
  const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES, firstDealer }, seed);
  const rng = makeRng(seed * 7 + 1);
  let lastHand = -1;
  let guard = 0;
  // o jogador de referência é tratado como o humano do jogo: os bots só leem o que foi revelado (perfil público)
  const refTeam = isRef(levels[0]) ? 0 : isRef(levels[1]) ? 1 : -1;
  const humanSeat = refTeam < 0 ? undefined : refTeam;
  const profile: OpponentProfile = { ...EMPTY_PROFILE };
  const finishHand = () => {
    if (humanSeat === undefined) return;
    const v = e.getViewFor(humanSeat);
    const evs = v.log.filter((x) => x.handNo === v.handNo).map((x) => x.ev);
    const asked = evs.some((ev) => (ev.type === 'truco' || ev.type === 'raise') && ev.seat === humanSeat);
    profile.hands++;
    for (const ev of evs) {
      if ((ev.type === 'truco' || ev.type === 'raise') && ev.seat === humanSeat) profile.trucoCalls++;
      if ((ev.type === 'truco' || ev.type === 'raise') && teamOf(ev.seat) !== refTeam) profile.trucoFaced++;
      if (ev.type === 'run' && teamOf(ev.seat) === refTeam) profile.runs++;
    }
    const known: Card[] = [];
    for (const r of v.rounds) for (const p of r.plays) if (p.seat === humanSeat && p.card) known.push(p.card);
    if (asked && known.length === 3) {
      profile.knownCalls++;
      if (!known.some((c) => isManilha(c, v.vira) || c.rank === '3')) profile.weakTrucoCalls++;
    }
  };
  while (e.phase !== 'gameOver' && guard++ < 4000) {
    if (e.phase === 'handEnd') {
      finishHand();
      e.startNextHand();
      continue;
    }
    if (e.handNo !== lastHand) {
      lastHand = e.handNo;
      if (n > 2) for (let s = 0; s < n; s++) { const w = levels[teamOf(s)]; if (!isRef(w)) for (const sig of openingSignals(e.getViewFor(s), levelOf(w), rng)) e.signal(s, sig); }
    }
    const a = e.actor()!;
    const w = levels[teamOf(a)];
    const v = e.getViewFor(a);
    if (isRef(w)) { e.act(a, refDecide(w, v, rng)); continue; }
    const d = decide({ view: v, params: paramsOf(w), seed: Math.floor(rng() * 1e9), profile: humanSeat === undefined ? undefined : { ...profile }, humanSeat });
    // como no jogo (controller): a fala do bot vai para a mesa antes da jogada; "Faz essa" recebe a resposta do parceiro bot
    if (n > 2 && process.env.SIM_CHAT !== '0') for (const c of d.chat ?? []) {
      e.chat(a, c);
      if (c === 'faz') {
        const played = new Set(v.rounds[v.rounds.length - 1]?.plays.map((p) => p.seat) ?? []);
        const p2 = Array.from({ length: n }, (_, s) => s).find((s) => s !== a && teamOf(s) === teamOf(a) && !played.has(s));
        if (p2 !== undefined) e.chat(p2, canMakeRound(e.getViewFor(p2)) ? 'eufaco' : 'naoDa');
      }
    }
    e.act(a, d.action);
  }
  return e.scores[0] >= e.scores[1] ? 0 : 1;
}

type Job = { pair: number; n: 2 | 4; i: number };

function runJob(j: Job): boolean {
  const [weak, strong] = PAIRS[j.pair];
  const strongTeam = j.i % 2 as 0 | 1; // alterna o lado do mais forte
  const levels: [Who, Who] = strongTeam === 0 ? [strong, weak] : [weak, strong];
  const firstDealer = Math.floor(j.i / 2) % j.n; // alterna quem dá (e portanto quem começa)
  return playMatch(j.n, levels, 1000 + j.i * 31 + j.pair * 100003 + j.n, firstDealer) === strongTeam;
}

if (process.env.SIM_CHILD) {
  process.on('message', (jobs: Job[]) => {
    const out = jobs.map((j) => ({ ...j, won: runJob(j) }));
    process.send!(out, () => process.exit(0));
  });
} else {
  const games = Number(process.argv[2] ?? 500);
  const only = process.argv[3]?.split(',');
  const pairIdx = PAIRS.map((_, i) => i).filter((i) => !only || only.includes(PAIRS[i].join('-')));
  const jobs: Job[] = [];
  for (const pair of pairIdx) for (const n of (process.env.SIM_N ? [Number(process.env.SIM_N)] : [2, 4]) as (2 | 4)[]) for (let i = 0; i < games; i++) jobs.push({ pair, n, i });
  const k = Math.max(1, cpus().length);
  const chunks: Job[][] = Array.from({ length: k }, () => []);
  jobs.forEach((j, i) => chunks[i % k].push(j));
  const t0 = Date.now();
  const results = await Promise.all(
    chunks.map(
      (c) =>
        new Promise<(Job & { won: boolean })[]>((res, rej) => {
          const p = fork(process.argv[1], [], { env: { ...process.env, SIM_CHILD: '1' }, execArgv: process.execArgv });
          p.on('message', (m) => res(m as (Job & { won: boolean })[]));
          p.on('error', rej);
          p.send(c);
        }),
    ),
  );
  const all = results.flat();
  console.log(`| Par | quem conta | 1x1 | 2x2 | média |\n|---|---|---|---|---|`);
  for (const pair of pairIdx) {
    const ref = isRef(PAIRS[pair][0]);
    const rate = (n: number | null) => {
      const r = all.filter((x) => x.pair === pair && (n === null || x.n === n));
      const w = r.filter((x) => x.won).length / r.length;
      return `${(100 * (ref ? 1 - w : w)).toFixed(1)}%`;
    };
    console.log(`| ${PAIRS[pair][0]} x ${PAIRS[pair][1]} | ${ref ? PAIRS[pair][0] : PAIRS[pair][1]} | ${rate(2)} | ${rate(4)} | ${rate(null)} |`);
  }
  console.log(`(${games} partidas por par e modo; ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
