/**
 * Duelo da mesma mão (pedido 32.7): eu jogo uma partida com uma semente; o amigo joga
 * exatamente as mesmas cartas (mesmos bots, modo e regras). Compara pela pontuação do
 * desafio diário (sem as regras especiais). Arquivo compartilhado na nuvem:
 * duels/<de>+<para>+<id>.json (nomes de usuário não têm "+").
 */
import type { Level } from '../bots/ai';
import type { MatchSummary } from './controller';
import { claimed, record } from './rewards';
import type { ModeKey, SaveData } from './store';

export interface DuelResult {
  score: number;
  won: boolean;
  pts: [number, number];
  at: string;
}
export interface Duel {
  id: string;
  from: string;
  to: string;
  seed: number;
  mode: ModeKey;
  level: Level;
  created: string;
  results: Record<string, DuelResult>;
}
export interface DuelStats {
  w: number;
  l: number;
  d: number;
}

export const DUEL_COINS = 80;
export const DUEL_LEVEL: Level = 'dificil';
export const duelFile = (d: Pick<Duel, 'from' | 'to' | 'id'>) => `duels/${d.from}+${d.to}+${d.id}.json`;
export const duelInvolves = (name: string, me: string) => {
  const [from, to] = name.replace(/\.json$/, '').split('+');
  return from === me || to === me;
};

/** Mesma conta do desafio diário: vitória 500 + 25 por ponto de margem + 40 por mão trucada ganha. */
export function duelScore(s: MatchSummary): number {
  if (s.aborted) return 0;
  return (s.won ? 500 : 0) + Math.max(0, s.scores[0] - s.scores[1]) * 25 + s.events.trucadaWon * 40;
}
export const duelResult = (s: MatchSummary): DuelResult => ({ score: duelScore(s), won: s.won && !s.aborted, pts: [s.scores[0], s.scores[1]], at: new Date().toISOString() });

export const opponentOf = (d: Duel, me: string) => (d.from === me ? d.to : d.from);

export type DuelState = 'play' | 'waiting' | 'won' | 'lost' | 'draw';
export function duelState(d: Duel, me: string): DuelState {
  const mine = d.results[me];
  const theirs = d.results[opponentOf(d, me)];
  if (!mine) return 'play';
  if (!theirs) return 'waiting';
  return mine.score > theirs.score ? 'won' : mine.score < theirs.score ? 'lost' : 'draw';
}

/** Placar geral contra um amigo. */
export function headToHead(duels: Duel[], me: string, friend: string): DuelStats {
  const out = { w: 0, l: 0, d: 0 };
  for (const d of duels) {
    if (opponentOf(d, me) !== friend || (d.from !== me && d.to !== me)) continue;
    const st = duelState(d, me);
    if (st === 'won') out.w++;
    else if (st === 'lost') out.l++;
    else if (st === 'draw') out.d++;
  }
  return out;
}

/** Fecha os duelos terminados (uma vez cada): moedas para o vencedor e contagem para conquistas. */
export function settleDuels(s: SaveData, duels: Duel[], me: string): { save: SaveData; coins: number } {
  let coins = 0;
  for (const d of duels) {
    const st = duelState(d, me);
    if (st !== 'won' && st !== 'lost' && st !== 'draw') continue;
    const id = `duelo:${d.id}`;
    if (claimed(s, id)) continue;
    const gain = st === 'won' ? DUEL_COINS : 0;
    const ds = s.duelStats ?? { w: 0, l: 0, d: 0 };
    s = record({ ...s, coins: s.coins + gain, duelStats: { w: ds.w + (st === 'won' ? 1 : 0), l: ds.l + (st === 'lost' ? 1 : 0), d: ds.d + (st === 'draw' ? 1 : 0) } }, id, gain);
    coins += gain;
  }
  return { save: s, coins };
}

export function newDuel(from: string, to: string, mode: ModeKey, rng: () => number = Math.random): Duel {
  return { id: Math.floor(rng() * 2 ** 40).toString(36), from, to, seed: Math.floor(rng() * 2 ** 31), mode, level: DUEL_LEVEL, created: new Date().toISOString(), results: {} };
}
