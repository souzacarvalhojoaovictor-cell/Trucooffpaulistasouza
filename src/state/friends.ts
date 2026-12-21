/**
 * Amigos (pedido 32.6): lista de amigos no save (sincroniza com a conta) e o resumo
 * público mostrado no ranking e no perfil. O resumo sai do save do amigo; senha, hash
 * e salt nunca entram nele.
 */
import { ACHIEVEMENTS } from './achievements';
import { ghostStyle, type GhostStyle } from './ghost';
import { collectionProgress, itemById, isSecret, ALL_ITEMS, isOwned, isMythic } from './catalog';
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
  /** Pedido 73: vitrine do perfil (itens equipados, destaques e coleção por raridade). */
  showcase?: Showcase;
}

export interface Showcase {
  table: string;
  back: string;
  shout: string;
  board: string;
  suits: string;
  team: string;
  front: string;
  trucosWon: number;
  /** até 3 conquistas escolhidas pelo jogador (ou as mais recentes) */
  featured: string[];
  have: number;
  total: number;
  byRarity: Record<string, { have: number; total: number }>;
}

/** Conquistas em destaque no perfil: as escolhidas (até 3) ou, sem escolha, as 3 primeiras liberadas. */
export function featuredAchievements(sv: SaveData): string[] {
  const unlocked = ACHIEVEMENTS.filter((a) => sv.achievements?.[a.id]).map((a) => a.id);
  const chosen = (sv.profile?.featured ?? []).filter((id) => unlocked.includes(id)).slice(0, 3);
  return chosen.length ? chosen : unlocked.slice(-3).reverse();
}

/** Coleção por raridade (sem míticos nem Primeira Dama, que não contam no total). */
export function collectionByRarity(owned: string[]): Record<string, { have: number; total: number }> {
  const out: Record<string, { have: number; total: number }> = {};
  for (const it of ALL_ITEMS) {
    if (isMythic(it) || isSecret(it)) continue;
    const r = (out[it.rarity] ??= { have: 0, total: 0 });
    r.total++;
    if (isOwned(owned, it.id)) r.have++;
  }
  return out;
}

const DAMA_FALLBACK: Record<string, string> = {
  frame: 'frame:nenhuma',
  nameFx: 'name:padrao',
  title: 'title:nenhum',
  back: 'back:classico',
  front: 'front:classica',
  suits: 'suits:classicos',
  table: 'table:verde',
  kit: 'kit:classico',
  shout: 'shout:classico',
  board: 'board:madeira',
  team: 'team:nos',
};

/**
 * Pedido 73 (regra rígida da Primeira Dama; pedido 82: vale igual para o Fundador): para quem vê de fora (Amigos, ranking, duelo),
 * nada da Primeira Dama aparece; cada peça vira o padrão gratuito. Só some quando a dona
 * não está presente (na mesa/sala online os cosméticos dela chegam pela própria partida).
 */
export function stripDama(p: PublicSummary): PublicSummary {
  const d = (id: string | undefined, slot: string) => (id && isSecret(itemById(id)) ? DAMA_FALLBACK[slot] : id);
  const out: PublicSummary = {
    ...p,
    avatar: p.avatar === 'primeira-dama' || p.avatar === 'fundador' ? 'av01' : p.avatar,
    frame: d(p.frame, 'frame')!,
    nameFx: d(p.nameFx, 'nameFx')!,
    title: d(p.title, 'title'),
    kit: d(p.kit, 'kit'),
    back: d(p.back, 'back'),
    team: d(p.team, 'team'),
  };
  if (p.showcase) {
    const sc = p.showcase;
    out.showcase = {
      ...sc,
      table: d(sc.table, 'table')!,
      back: d(sc.back, 'back')!,
      shout: d(sc.shout, 'shout')!,
      board: d(sc.board, 'board')!,
      suits: d(sc.suits, 'suits')!,
      team: d(sc.team, 'team')!,
      front: d(sc.front, 'front')!,
    };
  }
  return out;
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
    showcase: {
      table: sv.equipped?.table ?? 'table:verde',
      back: sv.equipped?.back ?? 'back:classico',
      shout: sv.equipped?.shout ?? 'shout:classico',
      board: sv.equipped?.board ?? 'board:madeira',
      suits: sv.equipped?.suits ?? 'suits:classicos',
      team: sv.equipped?.teamUs ?? 'team:nos',
      front: sv.equipped?.front ?? 'front:classica',
      trucosWon: all.reduce((a, m) => a + (m.trucosAskedWon ?? 0), 0),
      featured: featuredAchievements(sv),
      have: c.have,
      total: c.total,
      byRarity: collectionByRarity(sv.owned ?? []),
    },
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
