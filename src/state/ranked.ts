/**
 * Modo Ranqueado (pedido 32, item 3). Sem apostas de moedas: vale pontos de ranque (PR).
 * Divisões Bronze → Prata → Ouro → Platina → Diamante (cada uma com III, II e I, 100 PR por
 * degrau) e Lenda (a partir de 1500 PR, sem degraus). Vitória soma, derrota tira; sequência de
 * vitórias dá bônus. Depois de subir de divisão, 3 partidas de proteção (não cai dela).
 * Os bots ficam mais fortes conforme a divisão. Temporada mensal: no fim do mês, prêmio pela
 * maior divisão alcançada (moldura exclusiva + baú) e reset parcial.
 */
import { noteAcq } from './acq';
import type { Level } from '../bots/ai';
import type { MatchSummary } from './controller';
import { grantChest, type ChestTier } from './chests';
import { claimed, record } from './rewards';
import type { SaveData } from './store';

export type DivisionId = 'bronze' | 'prata' | 'ouro' | 'platina' | 'diamante' | 'lenda';
export interface Division {
  id: DivisionId;
  name: string;
  color: string;
  dark: string;
  level: Level;
  chest: ChestTier;
  frame: string;
}
export const DIVISIONS: Division[] = [
  { id: 'bronze', name: 'Bronze', color: '#d08a4a', dark: '#5a3215', level: 'medio', chest: 'comum', frame: 'frame:rank-bronze' },
  { id: 'prata', name: 'Prata', color: '#d8dde6', dark: '#4a5260', level: 'medio', chest: 'incomum', frame: 'frame:rank-prata' },
  { id: 'ouro', name: 'Ouro', color: '#ffd76a', dark: '#7a5a10', level: 'dificil', chest: 'incomum', frame: 'frame:rank-ouro' },
  { id: 'platina', name: 'Platina', color: '#7ae0d0', dark: '#12524a', level: 'dificil', chest: 'raro', frame: 'frame:rank-platina' },
  { id: 'diamante', name: 'Diamante', color: '#8ab8ff', dark: '#1a2f7a', level: 'mestre', chest: 'epico', frame: 'frame:rank-diamante' },
  { id: 'lenda', name: 'Lenda', color: '#ff7a9a', dark: '#5a0a2a', level: 'mestre', chest: 'lendario', frame: 'frame:rank-lenda' },
];
export const TIER_PR = 100;
export const LEGEND_PR = 5 * 3 * TIER_PR; // 1500
export const WIN_PR = 20;
export const LOSS_PR = 15;
export const STREAK_BONUS = 5;
export const SHIELD_MATCHES = 3;

export interface RankedSave {
  /** Temporada: "AAAA-MM". */
  season: string;
  points: number;
  /** Maior pontuação desta temporada (decide o prêmio). */
  best: number;
  /** Partidas de proteção restantes (depois de subir de divisão). */
  shield: number;
  streak: number;
  games: number;
  wins: number;
}

export const seasonOf = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
export const seasonEnds = (now = new Date()) => new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
export const SEASON_LABEL = (season: string) => {
  const [y, m] = season.split('-').map(Number);
  return `${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][m - 1]} de ${y}`;
};

export function divisionIndex(points: number): number {
  return points >= LEGEND_PR ? 5 : Math.floor(Math.max(0, points) / (3 * TIER_PR));
}
export function divisionOf(points: number): Division {
  return DIVISIONS[divisionIndex(points)];
}
/** Degrau dentro da divisão: 3 (III, entrada) → 1 (I, topo). Lenda não tem degrau. */
export function tierOf(points: number): 1 | 2 | 3 | null {
  if (points >= LEGEND_PR) return null;
  return (3 - (Math.floor(Math.max(0, points) / TIER_PR) % 3)) as 1 | 2 | 3;
}
export const ROMAN = { 1: 'I', 2: 'II', 3: 'III' } as const;
export function rankLabel(points: number): string {
  const d = divisionOf(points);
  const t = tierOf(points);
  return t ? `${d.name} ${ROMAN[t]}` : d.name;
}
/** PR dentro do degrau atual (0–99) ou acima de 1500 na Lenda. */
export function tierProgress(points: number): { cur: number; max: number } {
  if (points >= LEGEND_PR) return { cur: points - LEGEND_PR, max: 0 };
  return { cur: Math.max(0, points) % TIER_PR, max: TIER_PR };
}
export const divisionFloor = (i: number) => (i >= 5 ? LEGEND_PR : i * 3 * TIER_PR);

export function newRanked(now = new Date()): RankedSave {
  return { season: seasonOf(now), points: 0, best: 0, shield: 0, streak: 0, games: 0, wins: 0 };
}
export function rankedState(s: SaveData, now = new Date()): RankedSave {
  return s.ranked && s.ranked.season === seasonOf(now) ? s.ranked : s.ranked ? resetFor(s.ranked, now) : newRanked(now);
}
/** Reset parcial da temporada nova: volta uma divisão e meia (metade dos pontos, no início do degrau). */
function resetFor(r: RankedSave, now: Date): RankedSave {
  const points = Math.floor((r.points * 0.5) / TIER_PR) * TIER_PR;
  return { ...newRanked(now), points, best: points };
}

/** Nível dos bots para a divisão atual. */
export function rankedLevel(points: number): Level {
  return divisionOf(points).level;
}

export interface RankedResult {
  before: number;
  after: number;
  delta: number;
  bonus: number;
  promoted: boolean;
  demoted: boolean;
  shielded: boolean;
}

/** Aplica uma partida ranqueada (abandono conta como derrota). */
export function applyRanked(s: SaveData, summary: MatchSummary, now = new Date()): { save: SaveData; result: RankedResult } {
  const r = rankedState(s, now);
  const before = r.points;
  const di = divisionIndex(before);
  const won = summary.won && !summary.aborted;
  let points = before;
  let bonus = 0;
  let shielded = false;
  if (won) {
    bonus = Math.min(r.streak, 3) * STREAK_BONUS;
    points += WIN_PR + bonus;
  } else {
    points -= LOSS_PR;
    if (r.shield > 0 && points < divisionFloor(di)) {
      points = divisionFloor(di);
      shielded = true;
    }
    points = Math.max(0, points);
  }
  const promoted = divisionIndex(points) > di;
  const demoted = divisionIndex(points) < di;
  const next: RankedSave = {
    ...r,
    points,
    best: Math.max(r.best, points),
    shield: promoted ? SHIELD_MATCHES : Math.max(0, r.shield - 1),
    streak: won ? r.streak + 1 : 0,
    games: r.games + 1,
    wins: r.wins + (won ? 1 : 0),
  };
  return { save: { ...s, ranked: next }, result: { before, after: points, delta: points - before, bonus, promoted, demoted, shielded } };
}

/** Prêmio da temporada que acabou (maior divisão alcançada): moldura exclusiva + baú. Uma vez só. */
export function settleSeason(s: SaveData, now = new Date()): { save: SaveData; prize?: { season: string; division: Division } } {
  const r = s.ranked;
  if (!r || r.season === seasonOf(now)) return { save: s };
  const id = `ranque:${r.season}`;
  let next: SaveData = { ...s, ranked: rankedState(s, now) };
  if (claimed(s, id) || r.games === 0) return { save: next };
  const division = divisionOf(r.best);
  next = grantChest(next, division.chest, `Ranqueado: temporada de ${SEASON_LABEL(r.season)} (${division.name})`);
  if (!next.owned.includes(division.frame)) next = noteAcq({ ...next, owned: [...next.owned, division.frame] }, [division.frame], 'ranque');
  return { save: record(next, id), prize: { season: r.season, division } };
}
