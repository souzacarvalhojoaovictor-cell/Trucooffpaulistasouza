/**
 * Persistência local (localStorage) com schema versionado.
 * Guarda perfil, moedas, resgate diário, cosméticos, estatísticas e configurações.
 */
import { reconcile, record, rid, claimed, type RewardLedger } from './rewards';
import type { Level } from '../bots/ai';
import { FREE_AVATARS } from './catalog';
import type { OwnedChest } from './chests';
import { DEFAULT_RULES, EMPTY_PROFILE, type HouseRules, type OpponentProfile } from '../engine/types';

export const SCHEMA_VERSION = 5;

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
  apostadoWins: number;
}

export interface Settings {
  sfx: boolean;
  sfxVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  /** Troca animações, partículas e fundos animados por quadros estáticos. */
  reducedEffects: boolean;
  highlightManilhas: boolean;
  /** Manilhas jogadas por bots aparecem com o kit deles. */
  /** Pedido 111: sem uso (a opção saiu; kits dos bots sempre aparecem). Mantido para não mexer nos saves. */
  showBotKits: boolean;
  /** Pedido 119: legenda da ordem das manilhas no canto da mesa (padrão desligada). */
  showManilhaOrder: boolean;
  hints: boolean;
  /** Ordena a mão da mais fraca para a mais forte ao receber as cartas. */
  autoSortHand: boolean;
  turnTimer: 9 | 12 | 18;
  /** iPhone: tocar sons mesmo no modo silencioso */
  playInSilent: boolean;
  rules: HouseRules;
}

export interface SaveData {
  version: number;
  profile: { name: string; avatar: string; createdAt: string; /** pedido 73: conquistas em destaque no perfil (até 3) */ featured?: string[] } | null;
  coins: number;
  lastDaily: string | null;
  /** v1.27: sequência de dias abrindo o jogo (campo opcional, saves antigos seguem iguais). */
  loginStreak?: import('./loginStreak').LoginStreak;
  tutorialDone: boolean;
  owned: string[];
  equipped: Equipped;
  /** Montagem de cada kit de manilha: desenho usado em ♦ ♠ ♥ ♣. */
  kitMaps: Record<string, [number, number, number, number]>;
  /** Lista de desejos ("Quero esse"). */
  wishlist: string[];
  /** Hashes dos códigos de presente já resgatados (uso único por conta). */
  redeemed: string[];
  stats: Record<ModeKey, ModeStats>;
  achievements: Record<string, string>; // id → data
  settings: Settings;
  humanProfile: OpponentProfile;
  lastDifficulty: Level;
  /** Último modo jogado e última aposta (selo "Último jogado" nas telas de escolha). */
  lastMode: ModeKey | null;
  lastStake: number | null;
  /** Última partida (atalho "Repetir última partida"). */
  lastSetup: LastSetup | null;
  /** Conquistas cuja recompensa já foi resgatada (id → data). */
  achievementsClaimed: Record<string, string>;
  /** Moedas ganhas hoje no modo Normal (limite diário). */
  normalEarned: { date: string; amount: number };
  missions: { daily: MissionSet; weekly: MissionSet };
  /** Jornada: estrelas de cada fase (a 1ª = fase vencida). */
  journey: Record<number, [boolean, boolean, boolean]>;
  /** Baús de estrelas da Jornada já abertos (pelo total de estrelas do baú). */
  journeyChests: number[];
  /** Baús sorteados guardados para abrir quando quiser (pedido 28). */
  chests: OwnedChest[];
  /** Evento sazonal de Natal/Réveillon: progresso das missões do ano (pedido 32.1). */
  event?: import('./event').EventSave;
  /** Registro único de resgates (pedido 34): id → moedas que deu. Nunca diminui. */
  rewards: RewardLedger;
  /** Desafio diário: última tentativa oficial e sequência (pedido 32.2). */
  daily?: import('./daily').DailySave;
  ranked?: import('./ranked').RankedSave;
  /** Confronto contra cada rival fixo (pedido 32.5). */
  rivals?: Record<string, import('./rivals').RivalRecord>;
  /** Amigos por nome de usuário (pedido 32.6). */
  friends?: import('./friends').FriendList;
  /** Duelos fechados (pedido 32.7). */
  duelStats?: import('./duel').DuelStats;
  /** Presentes enviados hoje/nesta semana (pedido 32.9). */
  giftLog?: import('./presents').GiftLog;
  /** Pedido 168: origem de cada item ("fonte|preço|data"), gravada na compra/ganho. */
  acq?: Record<string, string>;
  /** Contadores das conquistas míticas (pedido 55; contam a partir da v1.18). */
  mythic?: import('./mythic').MythicSave;
  /** Conquistas míticas já mostradas na cena de desbloqueio. */
  mythicSeen?: string[];
  /** Pedido 84: maior lavada (vitória com maior diferença no placar real), [nós, eles]. */
  bestLavada?: [number, number];
  /** Pedido 75: itens da Coleção já vistos (bolinha de item novo). */
  collectionSeen?: string[];
  /** Marca de cada envio para a nuvem: confirma se o último envio chegou mesmo sem resposta. */
  syncRev?: string;
  /** Pedido 227: avatar v2 (personagem + itens). Só existe com o interruptor ligado para a conta. */
  av2?: import('../avatar/v2/save').Av2Save;
  /** Pedido 227: cópia dos avatares antigos antes da migração (para poder voltar). Gravada uma vez só. */
  legacyAvatars?: import('../avatar/v2/save').LegacyAvatars;
}

export interface LastSetup {
  kind: 'normal' | 'apostado' | 'jornada';
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  journey?: number;
  /** Pedido 257: regras da sala escolhidas para a partida normal (o "Repetir" joga com as mesmas). */
  mods?: string[];
}

/** Missões sorteadas de um período (dia ou semana). */
export interface MissionSet {
  /** Data de início do período (AAAA-MM-DD). */
  key: string;
  ids: string[];
  progress: number[];
  claimed: boolean[];
}

export interface Equipped {
  back: string;
  front: string;
  suits: string;
  table: string;
  frame: string;
  nameFx: string;
  kit: string;
  teamUs: string;
  teamThem: string;
  /** Título embaixo do nome (pedido 55). */
  title: string;
  /** Grito de truco (pedido 61). */
  shout: string;
  /** Placar de cima (pedido 63). */
  board: string;
  /** Estilo da bolinha de sinal (pedido 192); saves antigos ficam com a clássica. */
  signal?: string;
}

export const DEFAULT_EQUIPPED: Equipped = {
  back: 'back:classico',
  front: 'front:classica',
  suits: 'suits:classicos',
  table: 'table:verde',
  frame: 'frame:nenhuma',
  nameFx: 'name:padrao',
  kit: 'kit:classico',
  teamUs: 'team:nos',
  teamThem: 'team:eles',
  title: 'title:nenhum',
  shout: 'shout:classico',
  board: 'board:madeira',
  signal: 'signal:classico',
};

export function emptyStats(): ModeStats {
  return {
    games: 0, wins: 0, streak: 0, bestStreak: 0, trucosAsked: 0, trucosAskedWon: 0, trucosAccepted: 0,
    trucosRan: 0, zapWins: 0, mao11Played: 0, mao11Won: 0, coinsNet: 0, mestreWins: 0, apostadoWins: 0,
  };
}

export const DEFAULT_SETTINGS: Settings = {
  sfx: true,
  sfxVolume: 0.8,
  music: false,
  musicVolume: 0.4,
  vibration: true,
  reducedEffects: false,
  highlightManilhas: true,
  showBotKits: true,
  showManilhaOrder: false,
  hints: false,
  autoSortHand: false,
  turnTimer: 12,
  playInSilent: false,
  rules: { ...DEFAULT_RULES },
};

export function defaultSave(): SaveData {
  return {
    version: SCHEMA_VERSION,
    profile: null,
    coins: 0,
    lastDaily: null,
    tutorialDone: false,
    owned: Object.values(DEFAULT_EQUIPPED),
    equipped: { ...DEFAULT_EQUIPPED },
    kitMaps: {},
    wishlist: [],
    redeemed: [],
    stats: { '1x1': emptyStats(), '2x2': emptyStats(), '3x3': emptyStats() },
    achievements: {},
    settings: { ...DEFAULT_SETTINGS, rules: { ...DEFAULT_RULES } },
    humanProfile: { ...EMPTY_PROFILE },
    lastDifficulty: 'medio',
    lastMode: null,
    lastStake: null,
    lastSetup: null,
    journey: {},
    journeyChests: [],
    chests: [],
    rewards: {},
    achievementsClaimed: {},
    normalEarned: { date: '', amount: 0 },
    missions: { daily: { key: '', ids: [], progress: [], claimed: [] }, weekly: { key: '', ids: [], progress: [], claimed: [] } },
  };
}

/** Migra saves antigos para o schema atual, preenchendo campos novos. */
export function migrate(raw: unknown): SaveData {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = { ...(raw as object) } as Omit<Partial<SaveData>, 'settings'> & { settings?: Partial<Settings> };
  // v1 → v2: tempo de jogada obrigatório; saem velocidade dos bots e "confirmar carta"
  if ((r.version ?? 1) < 2 && r.settings) {
    const st = { ...r.settings } as Record<string, unknown>;
    delete st.botSpeed;
    delete st.confirmCard;
    {
      // 3/5 do tempo antigo: 15→9, 20→12, 30→18
      const old: Record<number, 9 | 12 | 18> = { 15: 9, 20: 12, 30: 18 };
      const t = Number(st.turnTimer);
      st.turnTimer = old[t] ?? ([9, 12, 18].includes(t) ? (t as 9 | 12 | 18) : 12);
    }
    r.settings = st as Partial<Settings>;
  }
  // v2 → v3: avatares Pixel Art (av33–av48) saem; vira o Lorelei equivalente (av49–av64)
  if ((r.version ?? 1) < 3) {
    const map = (id: string) => {
      const n = Number(id.replace('av', ''));
      return n >= 33 && n <= 48 ? `av${n + 16}` : id;
    };
    if (r.profile?.avatar) r.profile = { ...r.profile, avatar: map(r.profile.avatar) };
    if (r.owned) r.owned = r.owned.map((o) => (o.startsWith('avatar:') ? `avatar:${map(o.slice(7))}` : o));
  }
  // kits avulsos antigos viraram kits de coleção (Samurai → Ninja, Cassino → Cassino Real)
  const KIT_MOVED: Record<string, string> = { 'kit:samurai': 'kit:ninja', 'kit:cassino': 'kit:realeza' };
  if (r.owned) r.owned = r.owned.map((o) => KIT_MOVED[o] ?? o);
  if (r.equipped?.kit && KIT_MOVED[r.equipped.kit]) r.equipped = { ...r.equipped, kit: KIT_MOVED[r.equipped.kit] };
  if (r.kitMaps) r.kitMaps = Object.fromEntries(Object.entries(r.kitMaps).filter(([k]) => !KIT_MOVED[k] && k !== 'kit:pirata'));
  // v5: avatares padrão viraram desbloqueáveis; quem já jogava mantém todos que tinha
  if ((r.version ?? 1) < 5 && r.profile) {
    r.owned = Array.from(new Set([...(r.owned ?? []), ...FREE_AVATARS.map((a) => `avatar:${a}`)]));
  }
  // o avatar em uso sempre conta como seu
  if (r.profile?.avatar && !(r.owned ?? []).includes(`avatar:${r.profile.avatar}`)) r.owned = [...(r.owned ?? []), `avatar:${r.profile.avatar}`];
  const stats = { ...base.stats };
  for (const m of ['1x1', '2x2', '3x3'] as ModeKey[]) stats[m] = { ...emptyStats(), ...(r.stats?.[m] ?? {}) };
  // pedido 75: save sem o campo → o que já tinha conta como visto
  // pedido 197: quem já tem o kit Fundador / Primeira Dama ganha o sinal exclusivo do kit (só acrescenta)
  // (qualquer peça do kit conta: kits antigos foram desmontados em peças)
  const FUND_IDS = ['kit:fundador', 'title:fundador', 'avatar:fundador', 'frame:fundador', 'back:fundador', 'front:fundador', 'table:fundador', 'team:fundadores'];
  const DAMA_IDS = ['kit:dama', 'avatar:primeira-dama', 'title:primeira-dama', 'frame:dama', 'back:dama', 'front:dama', 'table:dama', 'team:casal-20'];
  if (r.owned?.some((o) => FUND_IDS.includes(o)) && !r.owned.includes('signal:fundador')) r.owned = [...r.owned, 'signal:fundador'];
  if (r.owned?.some((o) => DAMA_IDS.includes(o)) && !r.owned.includes('signal:dama')) r.owned = [...r.owned, 'signal:dama'];
  if (!Array.isArray(r.collectionSeen)) r.collectionSeen = [...(r.owned ?? [])];
  return reconcile({
    ...base,
    ...r,
    version: SCHEMA_VERSION,
    rewards: r.rewards && typeof r.rewards === 'object' ? Object.fromEntries(Object.entries(r.rewards).filter(([, v]) => typeof v === 'number')) : {},
    coins: Math.max(0, Math.floor(Number(r.coins ?? 0)) || 0),
    owned: Array.from(new Set([...(base.owned), ...(r.owned ?? [])])),
    equipped: { ...base.equipped, ...(r.equipped ?? {}) },
    kitMaps: { ...(r.kitMaps ?? {}) },
    redeemed: Array.isArray(r.redeemed) ? r.redeemed.filter((x) => typeof x === 'string') : [],
    wishlist: Array.isArray(r.wishlist) ? r.wishlist.filter((x) => typeof x === 'string') : [],
    stats,
    settings: {
      ...base.settings,
      ...(r.settings ?? {}),
      turnTimer: ({ 15: 9, 20: 12, 30: 18, 9: 9, 12: 12, 18: 18 } as Record<number, 9 | 12 | 18>)[Number(r.settings?.turnTimer)] ?? 12,
      rules: { ...DEFAULT_RULES, ...(r.settings?.rules ?? {}) },
    },
    humanProfile: { ...base.humanProfile, ...(r.humanProfile ?? {}) },
    achievements: { ...(r.achievements ?? {}) },
    // até o v3 a recompensa das conquistas entrava direto: as já ganhas contam como resgatadas
    achievementsClaimed: { ...((r.version ?? 1) < 4 ? (r.achievements ?? {}) : (r.achievementsClaimed ?? {})) },
    normalEarned: { ...base.normalEarned, ...(r.normalEarned ?? {}) },
    journey: { ...(r.journey ?? {}) },
    chests: Array.isArray(r.chests) ? r.chests.filter((c) => c && typeof c.id === 'string' && typeof c.tier === 'string') : [],
    journeyChests: Array.isArray(r.journeyChests) ? r.journeyChests.filter((x) => typeof x === 'number') : [],
    missions: {
      daily: { ...base.missions.daily, ...(r.missions?.daily ?? {}) },
      weekly: { ...base.missions.weekly, ...(r.missions?.weekly ?? {}) },
    },
  });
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
  if (!dailyAvailable(s, today) || claimed(s, rid.daily(today))) return s;
  return record({ ...s, coins: s.coins + DAILY_COINS, lastDaily: today }, rid.daily(today), DAILY_COINS);
}

export interface BetOption {
  stake: number;
  level: Level;
  aggressive: boolean;
}

/** Apostas: 5–10 Médio; 25–50 Difícil; 100–250 Mestre; 500–1000 Mestre agressivo. */
export const BETS: BetOption[] = [
  { stake: 5, level: 'medio', aggressive: false },
  { stake: 10, level: 'medio', aggressive: false },
  { stake: 25, level: 'dificil', aggressive: false },
  { stake: 50, level: 'dificil', aggressive: false },
  { stake: 100, level: 'mestre', aggressive: false },
  { stake: 250, level: 'mestre', aggressive: false },
  { stake: 500, level: 'mestre', aggressive: true },
  { stake: 1000, level: 'mestre', aggressive: true },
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

/** Vitória no modo Normal: moedas por dificuldade, com limite diário. */
export const NORMAL_REWARD = { facil: 5, medio: 10, dificil: 15, mestre: 25, lenda: 25 } as Record<Level, number>;
export const NORMAL_DAILY_CAP = 100;

export function normalEarnedToday(s: SaveData, today = localDate()): number {
  return s.normalEarned.date === today ? s.normalEarned.amount : 0;
}

export function normalRemaining(s: SaveData, today = localDate()): number {
  return Math.max(0, NORMAL_DAILY_CAP - normalEarnedToday(s, today));
}

/** Credita a vitória no Normal respeitando o limite; devolve quanto entrou. */
export function awardNormalWin(s: SaveData, level: Level, today = localDate()): { save: SaveData; gained: number } {
  const gained = Math.min(NORMAL_REWARD[level], normalRemaining(s, today));
  if (gained <= 0) return { save: s, gained: 0 };
  return {
    save: { ...s, coins: s.coins + gained, normalEarned: { date: today, amount: normalEarnedToday(s, today) + gained } },
    gained,
  };
}
