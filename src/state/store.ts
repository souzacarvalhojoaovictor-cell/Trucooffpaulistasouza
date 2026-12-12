/**
 * Persistência local (localStorage) com schema versionado.
 * Guarda perfil, moedas, resgate diário, cosméticos, estatísticas e configurações.
 */
import type { Level } from '../bots/ai';
import { DEFAULT_RULES, type HouseRules, type OpponentProfile } from '../engine/types';

export const SCHEMA_VERSION = 1;
const KEY = 'truco-offline:save';

export type ModeKey = '1x1' | '2x2' | '3x3';

export interface ModeStats {
  games: number;
  wins: number;
  streak: number;
  bestStreak: number;
  trucosAsked: number;
  trucosAskedWon: number;
  trucosAccepted: number;
  trucosRan: number;
  zapWins: number;
  mao11Played: number;
  mao11Won: number;
  coinsNet: number;
  mestreWins: number;
}

export interface Settings {
  sfx: boolean;
  sfxVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  botSpeed: 'lenta' | 'normal' | 'rapida';
  highlightManilhas: boolean;
  hints: boolean;
  confirmCard: boolean;
  turnTimer: 0 | 30 | 15;
  rules: HouseRules;
}

export interface SaveData {
  version: number;
  profile: { name: string; avatar: string; createdAt: string } | null;
  coins: number;
  lastDaily: string | null;
  tutorialDone: boolean;
  owned: string[];
  equipped: { back: string; table: string; frame: string };
  stats: Record<ModeKey, ModeStats>;
  achievements: Record<string, string>; // id → data
  settings: Settings;
  humanProfile: OpponentProfile;
  lastDifficulty: Level;
}

export function emptyStats(): ModeStats {
  return {
    games: 0, wins: 0, streak: 0, bestStreak: 0, trucosAsked: 0, trucosAskedWon: 0, trucosAccepted: 0,
    trucosRan: 0, zapWins: 0, mao11Played: 0, mao11Won: 0, coinsNet: 0, mestreWins: 0,
  };
}

export const DEFAULT_SETTINGS: Settings = {
  sfx: true,
  sfxVolume: 0.8,
  music: false,
  musicVolume: 0.4,
  vibration: true,
  botSpeed: 'normal',
  highlightManilhas: true,
  hints: false,
  confirmCard: false,
  turnTimer: 0,
  rules: { ...DEFAULT_RULES },
};

export function defaultSave(): SaveData {
  return {
    version: SCHEMA_VERSION,
    profile: null,
    coins: 0,
    lastDaily: null,
    tutorialDone: false,
    owned: ['back:classico', 'table:verde', 'frame:nenhuma'],
    equipped: { back: 'back:classico', table: 'table:verde', frame: 'frame:nenhuma' },
    stats: { '1x1': emptyStats(), '2x2': emptyStats(), '3x3': emptyStats() },
    achievements: {},
    settings: { ...DEFAULT_SETTINGS, rules: { ...DEFAULT_RULES } },
    humanProfile: { trucoCalls: 0, weakTrucoCalls: 0, runs: 0, trucoFaced: 0 },
    lastDifficulty: 'medio',
  };
}

/** Migra saves antigos para o schema atual, preenchendo campos novos. */
export function migrate(raw: unknown): SaveData {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  // (versões futuras: if (r.version === 1) { ...transformar...; r.version = 2 })
  const stats = { ...base.stats };
  for (const m of ['1x1', '2x2', '3x3'] as ModeKey[]) stats[m] = { ...emptyStats(), ...(r.stats?.[m] ?? {}) };
  return {
    ...base,
    ...r,
    version: SCHEMA_VERSION,
    coins: Math.max(0, Math.floor(Number(r.coins ?? 0)) || 0),
    owned: Array.from(new Set([...(base.owned), ...(r.owned ?? [])])),
    equipped: { ...base.equipped, ...(r.equipped ?? {}) },
    stats,
    settings: { ...base.settings, ...(r.settings ?? {}), rules: { ...DEFAULT_RULES, ...(r.settings?.rules ?? {}) } },
    humanProfile: { ...base.humanProfile, ...(r.humanProfile ?? {}) },
    achievements: { ...(r.achievements ?? {}) },
  };
}

export function load(): SaveData {
  try {
    const s = localStorage.getItem(KEY);
    return migrate(s ? JSON.parse(s) : null);
  } catch {
    return defaultSave();
  }
}

export function persist(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* armazenamento cheio/indisponível: segue sem salvar */
  }
}

export function resetAll(): SaveData {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return defaultSave();
}

/** Data local no formato AAAA-MM-DD. */
export function localDate(d = new Date()): string {
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const DAILY_COINS = 100;

export function dailyAvailable(s: SaveData, today = localDate()): boolean {
  return s.lastDaily !== today;
}

/** 100 moedas por dia, sem acumular dias perdidos. */
export function claimDaily(s: SaveData, today = localDate()): SaveData {
  if (!dailyAvailable(s, today)) return s;
  return { ...s, coins: s.coins + DAILY_COINS, lastDaily: today };
}

export interface BetOption {
  stake: number;
  level: Level;
  aggressive: boolean;
}

export const BETS: BetOption[] = [
  { stake: 5, level: 'medio', aggressive: false },
  { stake: 10, level: 'dificil', aggressive: false },
  { stake: 25, level: 'dificil', aggressive: false },
  { stake: 50, level: 'mestre', aggressive: false },
  { stake: 100, level: 'mestre', aggressive: true },
];

/** Debita a aposta no início (fica "na mesa"). Abandonar = perder a aposta. */
export function placeBet(s: SaveData, stake: number): SaveData | null {
  if (stake <= 0 || s.coins < stake) return null;
  return { ...s, coins: s.coins - stake };
}

/** Vitória devolve a aposta + o prêmio. */
export function settleBet(s: SaveData, stake: number, won: boolean): SaveData {
  return { ...s, coins: s.coins + (won ? stake * 2 : 0) };
}
