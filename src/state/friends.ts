/**
 * Amigos (pedido 32.6): lista de amigos no save (sincroniza com a conta) e o resumo
 * público mostrado no ranking e no perfil. O resumo sai do save do amigo; senha, hash
 * e salt nunca entram nele.
 */
import { ACHIEVEMENTS } from './achievements';
import { ghostStyle, type GhostStyle } from './ghost';
import { collectionProgress } from './catalog';
import { isLegend, totalStars } from './journey';
import { rankedState, rankLabel, divisionOf } from './ranked';
import type { SaveData } from './store';
import { MYTHICS, mythicUnlocked } from './mythic';

/** 'on' = amigo; 'off' = removido (texto, para a junção da nuvem não ressuscitar). */
export type FriendList = Record<string, 'on' | 'off'>;

export interface PublicSummary {
  username: string;
  name: string;
  avatar: string;
  frame: string;
  nameFx: string;
  title?: string;
  /** Míticos liberados e o mais recente dos últimos 7 dias (aviso no ranking). */
  mythics?: number;
  mythicNews?: { name: string; at: string } | null;
  games: number;
  wins: number;
  pct: number;
  stars: number;
  collection: number;
  rankPoints: number;
  rankLabel: string;
  rankColor: string;
  /** Pontos do desafio de hoje (null = não jogou hoje). */
  daily: number | null;
  dailyBest: number;
  bestStreak: number;
  achievements: number;
  /** Título "Lenda do Truco" (venceu a fase 100 da Jornada). */
  legend?: boolean;
  me?: boolean;
  /** Duelo (pedido 53): o que o "fantasma" veste e o estilo (só taxas). */
  kit?: string;
  kitMap?: [number, number, number, number] | null;
  back?: string;
  team?: string;
  style?: GhostStyle;
}

export const friendNames = (s: SaveData) => Object.entries(s.friends ?? {}).filter(([, v]) => v === 'on').map(([k]) => k);

export function addFriend(s: SaveData, username: string): SaveData {
  return { ...s, friends: { ...(s.friends ?? {}), [username]: 'on' } };
}
export function removeFriend(s: SaveData, username: string): SaveData {
  return { ...s, friends: { ...(s.friends ?? {}), [username]: 'off' } };
}

export function summarize(username: string, sv: SaveData, today: string): PublicSummary {
  const all = Object.values(sv.stats ?? {});
  const games = all.reduce((a, m) => a + (m.games ?? 0), 0);
  const wins = all.reduce((a, m) => a + (m.wins ?? 0), 0);
  const c = collectionProgress(sv.owned ?? []);
  const rk = rankedState(sv);
  return {
    username,
    name: sv.profile?.name ?? username,
    avatar: sv.profile?.avatar ?? 'av01',
    frame: sv.equipped?.frame ?? 'frame:nenhuma',
    nameFx: sv.equipped?.nameFx ?? 'name:padrao',
    title: sv.equipped?.title ?? 'title:nenhum',
    mythics: MYTHICS.filter((m) => mythicUnlocked(sv, m)).length,
    mythicNews: mythicNews(sv, today),
    games,
    wins,
    pct: games ? Math.round((wins / games) * 100) : 0,
    stars: totalStars(sv),
    collection: c.total ? Math.round((c.have / c.total) * 100) : 0,
    rankPoints: rk.points,
    rankLabel: rankLabel(rk.points),
    rankColor: divisionOf(rk.points).color,
    daily: sv.daily && sv.daily.date === today ? sv.daily.score : null,
    dailyBest: sv.daily?.best ?? 0,
    bestStreak: Math.max(0, ...all.map((m) => m.bestStreak ?? 0)),
    achievements: Object.keys(sv.achievements ?? {}).filter((id) => ACHIEVEMENTS.some((a) => a.id === id)).length,
    legend: isLegend(sv),
    kit: sv.equipped?.kit ?? 'kit:classico',
    kitMap: (sv.equipped?.kit && sv.kitMaps?.[sv.equipped.kit]) || null,
    back: sv.equipped?.back ?? 'back:classico',
    team: sv.equipped?.teamUs ?? 'team:nos',
    style: ghostStyle(sv.humanProfile),
  };
}

/** Mítico conquistado nos últimos 7 dias, para avisar os amigos no ranking. */
export function mythicNews(sv: SaveData, today: string): { name: string; at: string } | null {
  const limit = new Date(`${today}T00:00:00`).getTime() - 7 * 86400000;
  let best: { name: string; at: string } | null = null;
  for (const m of MYTHICS) {
    const at = sv.achievements?.[m.id];
    if (!at || new Date(at).getTime() < limit) continue;
    if (!best || at > best.at) best = { name: m.name, at };
  }
  return best;
}

export type FriendMetric = 'wins' | 'pct' | 'stars' | 'collection' | 'rank' | 'daily' | 'streak';
export const METRICS: { id: FriendMetric; label: string; value: (p: PublicSummary) => number; show: (p: PublicSummary) => string }[] = [
  { id: 'wins', label: 'Vitórias', value: (p) => p.wins, show: (p) => String(p.wins) },
  { id: 'pct', label: '% vitória', value: (p) => (p.games >= 5 ? p.pct : -1), show: (p) => (p.games ? `${p.pct}%` : '-') },
  { id: 'stars', label: 'Estrelas', value: (p) => p.stars, show: (p) => String(p.stars) },
  { id: 'collection', label: 'Coleção', value: (p) => p.collection, show: (p) => `${p.collection}%` },
  { id: 'rank', label: 'Ranqueado', value: (p) => p.rankPoints, show: (p) => p.rankLabel },
  { id: 'daily', label: 'Desafio', value: (p) => p.daily ?? -1, show: (p) => (p.daily === null ? '-' : String(p.daily)) },
  { id: 'streak', label: 'Sequência', value: (p) => p.bestStreak, show: (p) => String(p.bestStreak) },
];

export function rankBy(list: PublicSummary[], metric: FriendMetric): PublicSummary[] {
  const m = METRICS.find((x) => x.id === metric)!;
  return [...list].sort((a, b) => m.value(b) - m.value(a) || a.name.localeCompare(b.name));
}
