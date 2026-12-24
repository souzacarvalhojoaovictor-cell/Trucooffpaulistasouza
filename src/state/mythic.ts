/**
 * Raridade MÍTICO (pedido 55): os itens do topo do jogo.
 * Só saem pela Jornada (fase 100 e 300 estrelas) e por 6 conquistas míticas; nunca na loja,
 * em baús, em pacotes ou em códigos de presente. Contam partidas offline e online juntas.
 */
import { noteAcq } from './acq';
import type { Level } from '../bots/ai';
import { collectionProgress, isOwned, itemById, TITLES, themeItems } from './catalog';
import { totalStars } from './journey';
import { LEGEND_PR, rankedState } from './ranked';
import { rivalRecord, RIVALS } from './rivals';
import type { SaveData } from './store';

/** Contadores novos (só contam a partir da v1.18; o que já estava no save conta junto). */
export interface MythicSave {
  /** Partidas apostadas de 1000 vencidas. */
  bets1000: number;
  /** Vitórias seguidas no Mestre ou acima (qualquer modo) e o recorde. */
  mestreStreak: number;
  mestreBest: number;
  /** Mãos valendo 12 vencidas (pedido 61, offline + online). */
  doze12?: number;
}
export const EMPTY_MYTHIC: MythicSave = { bets1000: 0, mestreStreak: 0, mestreBest: 0 };
export const mythicOf = (s: SaveData): MythicSave => ({ ...EMPTY_MYTHIC, ...(s.mythic ?? {}) });

export const RIVAL_WINS_EACH = 25;

export interface MythicDef {
  id: string;
  name: string;
  /** Como conseguir. */
  desc: string;
  source: 'jornada' | 'conquista';
  /** Itens entregues (o título por último). */
  items: string[];
  /** Progresso atual e alvo. */
  goal: (s: SaveData) => [number, number];
  /** Texto do progresso, ex.: "63/100 apostas de 1000 vencidas". */
  unit: string;
  /** Moedas da conquista (resgate em Missões); a Jornada já dá os prêmios dela. */
  reward: number;
}

const bestWonLevel = (s: SaveData) => Math.max(0, ...Object.entries(s.journey ?? {}).filter(([, st]) => st?.[0]).map(([id]) => Number(id)).filter((n) => n <= 100));

export const MYTHICS: MythicDef[] = [
  {
    id: 'mitico-lenda',
    name: 'Lenda do Truco',
    desc: 'Vença O Rei do Truco, a fase 100 da Jornada',
    source: 'jornada',
    items: [...themeItems('lenda').map((i) => i.id), 'board:lenda', 'title:lenda-do-truco'],
    goal: (s) => [s.journey?.[100]?.[0] ? 100 : Math.min(99, bestWonLevel(s)), 100],
    unit: 'fases da Jornada',
    reward: 0,
  },
  {
    id: 'mitico-perfeicao',
    name: 'Perfeição',
    desc: 'Junte as 300 estrelas da Jornada',
    source: 'jornada',
    items: ['frame:estrela-suprema', 'title:perfeicao'],
    goal: (s) => [Math.min(300, totalStars(s)), 300],
    unit: 'estrelas',
    reward: 0,
  },
  {
    id: 'mitico-magnata',
    name: 'O Magnata',
    desc: 'Vença 100 partidas apostadas de 1000',
    source: 'conquista',
    items: ['kit:cofre-magnata', 'title:magnata'],
    goal: (s) => [mythicOf(s).bets1000, 100],
    unit: 'apostas de 1000 vencidas',
    reward: 3000,
  },
  {
    id: 'mitico-invicto',
    name: 'Invicto',
    desc: 'Vença 25 partidas seguidas no nível Mestre ou acima (qualquer modo)',
    source: 'conquista',
    items: ['frame:invicto', 'title:invicto'],
    goal: (s) => {
      const m = mythicOf(s);
      return [Math.max(m.mestreBest, m.mestreStreak), 25];
    },
    unit: 'vitórias seguidas no Mestre (recorde)',
    reward: 3000,
  },
  {
    id: 'mitico-topo',
    name: 'Topo da Tabela',
    desc: 'Chegue à divisão Lenda do Ranqueado',
    source: 'conquista',
    items: ['name:coroa-fogo', 'title:lenda-ranqueado'],
    goal: (s) => {
      if (s.owned.includes('frame:rank-lenda')) return [LEGEND_PR, LEGEND_PR];
      return [Math.min(LEGEND_PR, Math.max(rankedState(s).best, s.ranked?.best ?? 0)), LEGEND_PR];
    },
    unit: 'pontos de ranqueado (Lenda = 1500)',
    reward: 3000,
  },
  {
    id: 'mitico-colecionador',
    name: 'Colecionador Supremo',
    desc: 'Tenha 100% dos itens não míticos',
    source: 'conquista',
    items: ['table:galeria-lendas', 'title:colecionador'],
    goal: (s) => {
      const c = collectionProgress(s.owned);
      return [c.have, c.total];
    },
    unit: 'itens da coleção',
    reward: 3000,
  },
  {
    id: 'mitico-rivais',
    name: 'Senhor dos Rivais',
    desc: `Vença cada um dos ${RIVALS.length} rivais ${RIVAL_WINS_EACH} vezes`,
    source: 'conquista',
    items: ['back:panteao-rivais', 'title:senhor-rivais'],
    goal: (s) => [RIVALS.reduce((a, r) => a + Math.min(RIVAL_WINS_EACH, rivalRecord(s, r.id).w), 0), RIVALS.length * RIVAL_WINS_EACH],
    unit: `vitórias contra rivais (${RIVAL_WINS_EACH} de cada)`,
    reward: 3000,
  },
  {
    id: 'mitico-disciplina',
    name: 'Disciplina de Ferro',
    desc: 'Jogue o Desafio do dia 60 dias seguidos',
    source: 'conquista',
    items: ['avatar:mitico-disciplinado', 'title:disciplina'],
    goal: (s) => [Math.min(60, Math.max(s.daily?.best ?? 0, s.daily?.streak ?? 0)), 60],
    unit: 'dias seguidos no Desafio do dia',
    reward: 3000,
  },
  {
    id: 'mitico-rei-doze',
    name: 'Rei do Doze',
    desc: 'Vença 50 mãos valendo 12 (offline e online)',
    source: 'conquista',
    items: ['shout:rei', 'title:rei-doze'],
    goal: (s) => [Math.min(50, mythicOf(s).doze12 ?? 0), 50],
    unit: 'mãos de 12 vencidas',
    reward: 3000,
  },
  {
    id: 'mitico-dupla',
    name: 'Dupla Afinada',
    desc: 'Vença 200 partidas em dupla (2x2)',
    source: 'conquista',
    items: ['signal:constelacao'],
    goal: (s) => [Math.min(200, s.stats?.['2x2']?.wins ?? 0), 200],
    unit: 'vitórias em dupla',
    reward: 3000,
  },
];

export const mythicById = (id: string) => MYTHICS.find((m) => m.id === id);

export function mythicDone(s: SaveData, m: MythicDef): boolean {
  const [have, t] = m.goal(s);
  return t > 0 && have >= t;
}

/** Progresso para mostrar: sempre o progresso real (pedido 192: quem ganhou os itens por presente/teste
 *  via "100/100 fases" sem ter jogado; agora a barra mostra o que foi feito de verdade). */
export function mythicProgress(s: SaveData, m: MythicDef): [number, number] {
  const [have, t] = m.goal(s);
  return [Math.min(have, t), t];
}

export const mythicUnlocked = (s: SaveData, m: MythicDef) => m.items.every((id) => isOwned(s.owned, id));

/** Que conquista mítica dá este item (para o requisito na aba Míticos). */
export function mythicOfItem(id: string): MythicDef | undefined {
  return MYTHICS.find((m) => m.items.includes(id));
}

/**
 * Entrega o que já foi conquistado: itens míticos e títulos (também os comuns, de conquistas simples).
 * Idempotente; quem já tinha vencido a fase 100 ou feito 300 estrelas recebe as versões míticas aqui.
 */
export function syncMythic(s: SaveData, now = new Date()): { save: SaveData; unlocked: string[] } {
  const add = new Set<string>();
  const unlocked: string[] = [];
  const achievements = { ...s.achievements };
  let changed = false;
  for (const m of MYTHICS) {
    if (!mythicDone(s, m) && !(m.source === 'conquista' && s.achievements[m.id])) continue;
    const missing = m.items.filter((id) => !s.owned.includes(id));
    if (missing.length) {
      missing.forEach((id) => add.add(id));
      unlocked.push(m.id);
    }
    if (m.source === 'conquista' && !achievements[m.id]) {
      achievements[m.id] = now.toISOString();
      changed = true;
    }
  }
  // títulos comuns de conquistas simples
  for (const t of TITLES) {
    if (t.rarity !== 'mitico' && t.from && s.achievements[t.from] && !s.owned.includes(t.id)) add.add(t.id);
  }
  if (!add.size && !changed) return { save: s, unlocked };
  return { save: { ...noteAcq(s, [...add], 'conquista'), owned: [...s.owned, ...add], achievements }, unlocked };
}

/** Conquistas míticas ainda não mostradas na cena de desbloqueio. */
export function pendingMythicScenes(s: SaveData): string[] {
  const seen = new Set(s.mythicSeen ?? []);
  return MYTHICS.filter((m) => mythicUnlocked(s, m) && !seen.has(m.id)).map((m) => m.id);
}

/** Contagem de cada partida (offline e online): apostas de 1000 e sequência no Mestre. */
export function countMythic(s: SaveData, ctx: { level: Level; stake: number | null; won: boolean; aborted: boolean; doze12?: number }): SaveData {
  const m = mythicOf(s);
  const win = ctx.won && !ctx.aborted;
  const next: MythicSave = { ...m };
  if (win && ctx.stake === 1000) next.bets1000 += 1;
  if (ctx.doze12 && !ctx.aborted) next.doze12 = (m.doze12 ?? 0) + ctx.doze12;
  if (ctx.level === 'mestre') {
    next.mestreStreak = win ? m.mestreStreak + 1 : 0;
    next.mestreBest = Math.max(m.mestreBest, next.mestreStreak);
  }
  return { ...s, mythic: next };
}

/** Título equipado (para a mesa, o perfil e os amigos). */
export function titleOf(id: string | undefined): { name: string; fx?: string; mythic: boolean } | null {
  if (!id || id === 'title:nenhum') return null;
  const it = itemById(id);
  if (!it || it.kind !== 'title') return null;
  return { name: it.name, fx: it.fx, mythic: it.rarity === 'mitico' };
}
