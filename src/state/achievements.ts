import { claimed, record, rid } from './rewards';
import { ALL_ITEMS, CATEGORIES, collectionProgress, isOwned, THEMES, themeItems } from './catalog';
import { BOSSES, LEVELS, MILESTONES, WORLDS, isSeries, levelById, totalStars } from './journey';
import type { ModeKey, ModeStats, SaveData } from './store';
import { bestRivalWins, RIVALS, rivalsBeaten } from './rivals';
import { MYTHICS, syncMythic } from './mythic';

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  reward: number;
  /** Conquistas com marco: progresso atual e alvo, calculados do save. Sem isso, é por evento na partida. */
  goal?: (s: SaveData) => [number, number];
  /** Conquista mítica (pedido 55). */
  mythic?: boolean;
}

const total = (s: SaveData, k: keyof ModeStats) => Object.values(s.stats).reduce((a, m) => a + (m[k] ?? 0), 0);
const wins = (n: number) => (s: SaveData): [number, number] => [total(s, 'wins'), n];
const modeWin = (m: ModeKey) => (s: SaveData): [number, number] => [s.stats[m].wins, 1];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primeira', name: 'Primeira vitória', desc: 'Vença sua primeira partida', reward: 50, goal: wins(1) },
  { id: 'vitorias10', name: 'Pegando o jeito', desc: 'Vença 10 partidas', reward: 100, goal: wins(10) },
  { id: 'vitorias50', name: 'Truqueiro de respeito', desc: 'Vença 50 partidas', reward: 300, goal: wins(50) },
  { id: 'vitorias200', name: 'Rei do boteco', desc: 'Vença 200 partidas', reward: 1000, goal: wins(200) },
  { id: 'modo-1x1', name: 'Mano a mano', desc: 'Primeira vitória no 1x1', reward: 50, goal: modeWin('1x1') },
  { id: 'modo-2x2', name: 'Dupla afinada', desc: 'Primeira vitória no 2x2', reward: 50, goal: modeWin('2x2') },
  { id: 'modo-3x3', name: 'Trio de ferro', desc: 'Primeira vitória no 3x3', reward: 50, goal: modeWin('3x3') },
  { id: 'online-1', name: 'Primeira partida online', desc: 'Jogue uma partida online com amigos', reward: 100 },
  { id: 'apostado', name: 'Valendo moeda', desc: 'Primeira vitória no Apostado', reward: 50, goal: (s) => [total(s, 'apostadoWins'), 1] },
  { id: 'jornada-5', name: 'Primeiros passos', desc: 'Conquiste 5 estrelas na Jornada', reward: 100, goal: (s) => [Math.min(5, totalStars(s)), 5] },
  { id: 'jornada-chefe', name: 'Derrubou o Zé', desc: 'Vença o primeiro chefão da Jornada', reward: 150, goal: (s) => [s.journey?.[10]?.[0] ? 1 : 0, 1] },
  { id: 'jornada-30', name: 'Mundo 1 brilhando', desc: 'Conquiste 30 estrelas na Jornada', reward: 300, goal: (s) => [Math.min(30, totalStars(s)), 30] },
  { id: 'jornada-valdir', name: 'Derrotou o Dono do Boteco', desc: 'Vença o Seu Valdir, chefão do Mundo 1', reward: 300, goal: (s) => [s.journey?.[20]?.[0] ? 1 : 0, 1] },
  { id: 'jornada-mundo1', name: 'Mundo 1 com todas as estrelas', desc: 'Pegue as 3 estrelas de todas as fases do Boteco da Esquina', reward: 500, goal: (s) => [worldStars(s, 1), 60] },
  // pedido 43: chefão de cada mundo e cada mundo com 3 estrelas em todas as fases (os mundos entram quando as fases chegam)
  ...WORLDS.filter((w) => w.id >= 2 && LEVELS.some((l) => l.id === w.to)).flatMap((w) => {
    const boss = levelById(w.to)?.boss;
    const bossName = (boss ? BOSSES[boss]?.name ?? 'o chefão' : 'o chefão').replace(/^(O|A) /, (m) => m.toLowerCase());
    return [
      { id: `jornada-chefe-mundo${w.id}`, name: `Derrotou ${bossName}`, desc: `Vença ${bossName}, chefão do ${w.name}`, reward: 300 + (w.id - 1) * 100, goal: (s: SaveData): [number, number] => [s.journey?.[w.to]?.[0] ? 1 : 0, 1] },
      { id: `jornada-mundo${w.id}`, name: `Mundo ${w.id} com todas as estrelas`, desc: `Pegue as 3 estrelas de todas as fases do ${w.name}`, reward: 500 + (w.id - 1) * 150, goal: (s: SaveData): [number, number] => [worldStars(s, w.id), (w.to - w.from + 1) * 3] },
    ];
  }),
  { id: 'jornada-concluida', name: 'Jornada concluída', desc: 'Vença O Rei do Truco, a fase 100 da Jornada', reward: 1500, goal: (s: SaveData): [number, number] => [s.journey?.[100]?.[0] ? 1 : 0, 1] },
  { id: 'estrelas-300', name: '300 estrelas', desc: 'Pegue as 3 estrelas de todas as 100 fases da Jornada', reward: 2000, goal: (s: SaveData): [number, number] => [Math.min(300, totalStars(s)), 300] },
  {
    id: 'serie-2x0',
    name: 'Varrida',
    desc: 'Vença uma série Melhor de 3 por 2 a 0',
    reward: 250,
    goal: (s: SaveData): [number, number] => [LEVELS.some((l) => isSeries(l) && l.stars.some((g, i) => g.goal === 'seriesSweep' && s.journey?.[l.id]?.[i])) ? 1 : 0, 1],
  },
  ...WORLDS.map((w) => ({
    id: `jornada-colecao-${w.id}`,
    name: w.id === 1 ? 'Colecionador da Jornada' : `Colecionador da Jornada · Mundo ${w.id}`,
    desc: `Tenha todos os prêmios exclusivos do ${w.name}`,
    reward: 400 + (w.id - 1) * 200,
    goal: (s: SaveData): [number, number] => {
      const ids = worldPrizes(w.id);
      return [ids.filter((id) => s.owned.includes(id)).length, ids.length];
    },
  })),
  ...THEMES.map((t) => ({
    id: `tema-${t.id}`,
    name: t.achv,
    desc: `Complete a coleção ${t.name} (todas as peças)`,
    reward: 300,
    goal: (s: SaveData): [number, number] => {
      const items = themeItems(t.id);
      return [items.filter((i) => isOwned(s.owned, i.id)).length, items.length];
    },
  })),
  { id: 'zapHora', name: 'Zap na hora certa', desc: 'Ganhe a 3ª rodada com o Zap', reward: 50 },
  { id: 'zap25', name: 'Amigo do Zap', desc: 'Ganhe 25 rodadas com o Zap', reward: 200, goal: (s) => [total(s, 'zapWins'), 25] },
  { id: 'blefe', name: 'Blefe de mestre', desc: 'Ganhe uma mão trucada sem manilha nem 3', reward: 100 },
  { id: 'doze', name: 'Doze!', desc: 'Ganhe uma mão valendo 12', reward: 150 },
  { id: 'sobrevivente', name: 'Sobrevivente', desc: 'Vença uma mão de ferro', reward: 100 },
  { id: 'mao11-10', name: 'Sangue frio', desc: 'Vença 10 mãos de 11', reward: 200, goal: (s) => [total(s, 'mao11Won'), 10] },
  { id: 'lenda', name: 'Lenda', desc: 'Vença 10 partidas no Mestre', reward: 500, goal: (s) => [total(s, 'mestreWins'), 10] },
  // coleção: completar cada categoria do inventário e a coleção inteira
  ...CATEGORIES.map((c) => ({
    id: `colecao-${c.kind}`,
    name: `Coleção: ${c.label}`,
    desc: `Tenha todos os itens de ${c.label}`,
    reward: 200,
    goal: (s: SaveData): [number, number] => {
      const k = collectionProgress(s.owned).byKind.find((x) => x.kind === c.kind);
      return [k?.have ?? 0, k?.total ?? 0];
    },
  })),
  {
    id: 'colecao',
    name: 'Colecionador',
    desc: 'Complete a coleção inteira',
    reward: 2000,
    goal: (s) => {
      const c = collectionProgress(s.owned);
      return [c.have, c.total];
    },
  },
  // rivais fixos (pedido 32.5)
  { id: 'rival1', name: 'Primeiro rival', desc: 'Vença um rival fixo', reward: 100, goal: (s) => [rivalsBeaten(s), 1] },
  { id: 'rival5', name: 'Freguês garantido', desc: 'Vença o mesmo rival 5 vezes', reward: 250, goal: (s) => [bestRivalWins(s), 5] },
  { id: 'duelo1', name: 'Mesma mão, melhor jogo', desc: 'Vença um duelo contra um amigo', reward: 150, goal: (s) => [s.duelStats?.w ?? 0, 1] },
  { id: 'duelo10', name: 'Duelista', desc: 'Vença 10 duelos contra amigos', reward: 500, goal: (s) => [s.duelStats?.w ?? 0, 10] },
  { id: 'rivaltodos', name: 'Ninguém escapa', desc: `Vença todos os ${RIVALS.length} rivais`, reward: 600, goal: (s) => [rivalsBeaten(s), RIVALS.length] },
  // pedido 55: conquistas míticas (dão itens míticos e título; ver state/mythic.ts)
  ...MYTHICS.filter((m) => m.source === 'conquista').map((m) => ({ id: m.id, name: m.name, desc: m.desc, reward: m.reward, goal: m.goal, mythic: true })),
];

/** Progresso exibido: marcos pelo save; por evento, 0/1 ou 1/1. */
export function achievementProgress(a: Achievement, s: SaveData): [number, number] {
  if (s.achievements[a.id]) {
    const [, t] = a.goal ? a.goal(s) : [1, 1];
    return [t, t];
  }
  if (!a.goal) return [0, 1];
  const [have, t] = a.goal(s);
  return [Math.min(have, t), t];
}

/** Desbloqueia as conquistas de marco já atingidas. A recompensa fica para resgatar. */
export function syncAchievements(s: SaveData, now = new Date()): { save: SaveData; unlocked: string[] } {
  const unlocked: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!a.goal || s.achievements[a.id]) continue;
    const [have, t] = a.goal(s);
    if (t > 0 && have >= t) unlocked.push(a.id);
  }
  let save = s;
  if (unlocked.length) {
    const achievements = { ...s.achievements };
    for (const id of unlocked) achievements[id] = now.toISOString();
    save = { ...s, achievements };
  }
  // míticos: entrega os itens e títulos (inclusive retroativos) — idempotente
  const m = syncMythic(save, now);
  for (const id of m.unlocked) if (!unlocked.includes(id)) unlocked.push(id);
  return { save: m.save, unlocked };
}

export function claimableAchievements(s: SaveData): string[] {
  return ACHIEVEMENTS.filter((a) => s.achievements[a.id] && !s.achievementsClaimed[a.id]).map((a) => a.id);
}

export function claimAchievement(s: SaveData, id: string, now = new Date()): { save: SaveData; reward: number } {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a || !s.achievements[id] || s.achievementsClaimed[id] || claimed(s, rid.achievement(id))) return { save: s, reward: 0 };
  return {
    save: record({ ...s, coins: s.coins + a.reward, achievementsClaimed: { ...s.achievementsClaimed, [id]: now.toISOString() } }, rid.achievement(id), a.reward),
    reward: a.reward,
  };
}

function worldStars(s: SaveData, world: number): number {
  const w = WORLDS.find((x) => x.id === world)!;
  let n = 0;
  for (let id = w.from; id <= w.to; id++) n += (s.journey?.[id] ?? []).filter(Boolean).length;
  return n;
}

/** Prêmios exclusivos de um mundo: das fases dele e dos marcos de estrelas no caminho dele. */
export function worldPrizes(world: number): string[] {
  const w = WORLDS.find((x) => x.id === world)!;
  const fromLevels = ALL_ITEMS.filter((i) => i.journey?.level && i.journey.level >= w.from && i.journey.level <= w.to).map((i) => i.id);
  const fromMarks = MILESTONES.filter((m) => m.item && m.after >= w.from && m.after <= w.to).map((m) => m.item!);
  return Array.from(new Set([...fromLevels, ...fromMarks]));
}

/** "Resgatar tudo" das conquistas prontas. */
export function claimAllAchievements(s: SaveData): { save: SaveData; reward: number; count: number } {
  let save = s;
  let reward = 0;
  const ids = claimableAchievements(s);
  for (const id of ids) {
    const r = claimAchievement(save, id);
    save = r.save;
    reward += r.reward;
  }
  return { save, reward, count: ids.length };
}
