/**
 * Desafio diário (pedido 32, item 2).
 * - Um desafio por dia (meia-noite local), sorteado pela data: modo, nível e 1–2 modificadores.
 * - A MESMA partida para todo mundo: a semente das cartas é a data.
 * - Uma tentativa OFICIAL por dia; depois dá para treinar sem valer.
 * - Pontos: vitória + margem + trucos ganhos + regras cumpridas; prêmio por faixa.
 * - Sequência de dias seguidos: a cada 7, um baú Épico.
 */
import type { Level } from '../bots/ai';
import { makeRng } from '../engine/rng';
import type { MatchSummary } from './controller';
import { grantChest, type ChestTier } from './chests';
import { evaluateStars, MODIFIERS, type JourneyLevel, type ModifierRef, type StarGoal } from './journey';
import { claimed, record } from './rewards';
import { localDate, type ModeKey, type SaveData } from './store';

export const DAILY_ID = 8000;

export interface DailySave {
  /** Dia da última tentativa oficial. */
  date: string;
  score: number;
  won: boolean;
  /** Dias seguidos com tentativa oficial (até `date`). */
  streak: number;
  best: number;
}

function seedOf(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Modificadores que combinam com qualquer modo (sorteio do dia). */
const POOL: ModifierRef[] = [
  { id: 'BARALHO_LIMPO' },
  { id: 'SEM_MANILHA' },
  { id: 'TODOS_SAO_ZAP' },
  { id: 'MANILHA_FIXA', rank: '4' },
  { id: 'MANILHA_FIXA', rank: '7' },
  { id: 'PARTIDA_CURTA', points: 6 },
  { id: 'TRUCO_DOBRADO' },
  { id: 'MAO_DE_FERRO_SEMPRE' },
  { id: 'TEMPO_CURTO', seconds: 8 },
  { id: 'COMECA_PERDENDO', scores: [0, 4] },
];
/** Não saem juntos (um anula o outro). */
const CLASH: [string, string][] = [
  ['SEM_MANILHA', 'TODOS_SAO_ZAP'],
  ['SEM_MANILHA', 'MANILHA_FIXA'],
  ['TODOS_SAO_ZAP', 'MANILHA_FIXA'],
  ['PARTIDA_CURTA', 'COMECA_PERDENDO'],
];
const GOALS: StarGoal[] = [
  { goal: 'trucadaWon', n: 2 },
  { goal: 'oppBelow', n: 6 },
  { goal: 'noRun' },
  { goal: 'handsWon', n: 6 },
  { goal: 'trucoAskedWon', n: 1 },
  { goal: 'signals', n: 3 },
];

export interface DailyChallenge {
  date: string;
  seed: number;
  level: JourneyLevel;
}

/** O desafio do dia (igual em todos os aparelhos). */
export function dailyChallenge(date = localDate()): DailyChallenge {
  const rng = makeRng(seedOf(`desafio:${date}`));
  const mode = (['1x1', '2x2', '2x2', '3x3'] as ModeKey[])[Math.floor(rng() * 4)];
  const level = (['medio', 'medio', 'dificil', 'dificil', 'mestre'] as Level[])[Math.floor(rng() * 5)];
  const n = rng() < 0.45 ? 2 : 1;
  const mods: ModifierRef[] = [];
  const pool = POOL.slice();
  while (mods.length < n && pool.length) {
    const m = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    if (mods.some((x) => x.id === m.id || CLASH.some(([a, b]) => (a === x.id && b === m.id) || (b === x.id && a === m.id)))) continue;
    if (mode !== '2x2' && mode !== '3x3' && m.id === 'TEMPO_CURTO' && level === 'mestre') continue;
    mods.push(m);
  }
  const goals = GOALS.slice();
  const g1 = goals.splice(Math.floor(rng() * goals.length), 1)[0];
  const g2 = goals.splice(Math.floor(rng() * goals.length), 1)[0];
  const [mo, d] = date.split('-').slice(1);
  return {
    date,
    seed: seedOf(`cartas:${date}`),
    level: {
      id: DAILY_ID,
      name: `Desafio de ${d}/${mo}`,
      mode,
      level,
      target: 12,
      modifiers: mods,
      stars: [{ goal: 'win' }, g1, g2],
      reward: { coins: 0 },
      intro: `Hoje: ${mode} no ${level === 'medio' ? 'Médio' : level === 'dificil' ? 'Difícil' : 'Mestre'} · ${mods.map((m) => MODIFIERS[m.id].label).join(' + ')}. As mesmas cartas para todo mundo!`,
    },
  };
}

export interface DailyScore {
  total: number;
  parts: { label: string; pts: number }[];
}

/** Pontuação: vitória 500 + margem 25/ponto + 40 por truco ganho + 150 por regra cumprida. */
export function dailyScore(l: JourneyLevel, s: MatchSummary): DailyScore {
  if (s.aborted) return { total: 0, parts: [{ label: 'Partida abandonada', pts: 0 }] };
  const margin = Math.max(0, s.scores[0] - s.scores[1]);
  const stars = evaluateStars(l, s);
  const parts = [
    { label: s.won ? 'Vitória' : 'Derrota', pts: s.won ? 500 : 0 },
    { label: `Margem de ${margin} pontos`, pts: margin * 25 },
    { label: `${s.events.trucadaWon} mão(s) trucada(s) ganha(s)`, pts: s.events.trucadaWon * 40 },
    { label: `Regras cumpridas: ${Number(stars[1]) + Number(stars[2])}/2`, pts: (Number(stars[1]) + Number(stars[2])) * 150 },
  ];
  return { total: parts.reduce((a, p) => a + p.pts, 0), parts };
}

/** Faixas de prêmio. */
export const DAILY_TIERS: { min: number; coins: number; chest?: ChestTier; label: string }[] = [
  { min: 1200, coins: 150, chest: 'raro', label: 'Ouro' },
  { min: 800, coins: 100, chest: 'incomum', label: 'Prata' },
  { min: 400, coins: 60, chest: 'comum', label: 'Bronze' },
  { min: 0, coins: 25, label: 'Participação' },
];
export const tierOf = (score: number) => DAILY_TIERS.find((t) => score >= t.min)!;
export const STREAK_CHEST_EVERY = 7;

export function dailyDone(s: SaveData, date = localDate()): boolean {
  return s.daily?.date === date || claimed(s, `desafio:${date}`);
}

function prevDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d - 1, 12));
}

/** Sequência atual (zera se pulou um dia). */
export function currentStreak(s: SaveData, today = localDate()): number {
  const d = s.daily;
  if (!d) return 0;
  return d.date === today || d.date === prevDay(today) ? d.streak : 0;
}

export interface DailyResult {
  official: boolean;
  score: DailyScore;
  coins: number;
  chests: ChestTier[];
  streak: number;
  tier: string;
}

/** Aplica a tentativa: a primeira do dia vale (uma vez só); as outras são treino. */
export function applyDaily(s: SaveData, date: string, l: JourneyLevel, sum: MatchSummary): { save: SaveData; result: DailyResult } {
  const score = dailyScore(l, sum);
  const tier = tierOf(score.total);
  if (dailyDone(s, date)) return { save: s, result: { official: false, score, coins: 0, chests: [], streak: currentStreak(s, date), tier: tier.label } };
  const streak = s.daily && s.daily.date === prevDay(date) ? s.daily.streak + 1 : 1;
  const chests: ChestTier[] = tier.chest ? [tier.chest] : [];
  let next: SaveData = { ...s, coins: s.coins + tier.coins };
  if (tier.chest) next = grantChest(next, tier.chest, `Desafio de ${date.slice(8)}/${date.slice(5, 7)}`);
  next = record(next, `desafio:${date}`, tier.coins);
  if (streak % STREAK_CHEST_EVERY === 0 && !claimed(next, `sequencia:${date}`)) {
    next = record(grantChest(next, 'epico', `${streak} dias seguidos de desafio`), `sequencia:${date}`);
    chests.push('epico');
  }
  next.daily = { date, score: score.total, won: sum.won, streak, best: Math.max(s.daily?.best ?? 0, score.total) };
  return { save: next, result: { official: true, score, coins: tier.coins, chests, streak, tier: tier.label } };
}
