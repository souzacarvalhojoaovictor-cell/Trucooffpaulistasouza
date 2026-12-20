/**
 * v1.27 (3.2): recompensa por dias seguidos abrindo o jogo.
 * Dia 1 20 · Dia 2 30 · Dia 3 40 · Dia 4 50 · Dia 5 60 · Dia 6 80 · Dia 7 Baú Épico → recomeça.
 * Perdeu um dia: volta ao Dia 1. Separado das 100 moedas diárias e das missões.
 * Proteção: cada resgate fica no registro (sequencia:<data>) e guardamos a MAIOR data já vista —
 * voltar o relógio não libera de novo.
 */
import { grantChest } from './chests';
import { claimed, record } from './rewards';
import { localDate, type SaveData } from './store';

export interface LoginStreak {
  /** Último dia resgatado (1–7). */
  day: number;
  /** Data (AAAA-MM-DD) do último resgate. */
  last: string;
  /** Maior data já vista no aparelho/conta (anti-volta do relógio). */
  maxSeen: string;
}

export const STREAK_REWARDS: { coins: number; chest?: 'epico' }[] = [{ coins: 20 }, { coins: 30 }, { coins: 40 }, { coins: 50 }, { coins: 60 }, { coins: 80 }, { coins: 0, chest: 'epico' }];

export const streakId = (date: string) => `sequencia:${date}`;

/** Dia anterior de uma data AAAA-MM-DD (fuso do aparelho). */
export function prevDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d - 1, 12));
}

export interface StreakStatus {
  /** Pode resgatar hoje. */
  available: boolean;
  /** Dia que será (ou foi) resgatado hoje, 1–7. */
  day: number;
  /** Dias já resgatados no ciclo atual (para marcar na tela). */
  claimedDays: number;
  /** Relógio voltou para antes da maior data já vista. */
  rewound: boolean;
}

export function streakStatus(s: SaveData, today = localDate()): StreakStatus {
  const st = s.loginStreak;
  const rewound = !!st && today < st.maxSeen;
  if (!st) return { available: !claimed(s, streakId(today)), day: 1, claimedDays: 0, rewound: false };
  if (st.last === today || claimed(s, streakId(today))) return { available: false, day: st.day, claimedDays: st.day, rewound };
  if (rewound || today < st.last) return { available: false, day: st.day, claimedDays: st.day, rewound: true };
  const cont = st.last === prevDate(today);
  const next = cont ? (st.day % 7) + 1 : 1;
  return { available: true, day: next, claimedDays: cont && st.day < 7 ? st.day : 0, rewound: false };
}

/** Resgata o dia de hoje (idempotente). */
export function claimStreak(s: SaveData, today = localDate()): { save: SaveData; day: number; coins: number; chest: boolean } {
  const stt = streakStatus(s, today);
  if (!stt.available) return { save: s, day: stt.day, coins: 0, chest: false };
  const r = STREAK_REWARDS[stt.day - 1];
  let out: SaveData = { ...s, coins: s.coins + r.coins, loginStreak: { day: stt.day, last: today, maxSeen: today > (s.loginStreak?.maxSeen ?? '') ? today : s.loginStreak!.maxSeen } };
  if (r.chest) out = grantChest(out, r.chest, 'Sequência de 7 dias');
  out = record(out, streakId(today), r.coins);
  return { save: out, day: stt.day, coins: r.coins, chest: !!r.chest };
}

/** Anota a maior data vista (chamar ao abrir o jogo). */
export function touchStreak(s: SaveData, today = localDate()): SaveData {
  const st = s.loginStreak;
  if (!st || today <= st.maxSeen) return s;
  return { ...s, loginStreak: { ...st, maxSeen: today } };
}

/** Junção de dois aparelhos: fica o resgate mais recente; maior data vista é o máximo dos dois. */
export function mergeStreak(a?: LoginStreak, b?: LoginStreak): LoginStreak | undefined {
  if (!a || !b) return a ?? b;
  const w = a.last >= b.last ? a : b;
  return { ...w, maxSeen: a.maxSeen > b.maxSeen ? a.maxSeen : b.maxSeen };
}

/** Pedido 75: a janela abre sozinha só na 1ª abertura do dia (true = abrir agora). */
export function autoOpenStreak(store: { get: (k: string) => string | null; set: (k: string, v: string) => void }, today = localDate()): boolean {
  const k = 'truco-offline:sequencia-vista';
  if (store.get(k) === today) return false;
  store.set(k, today);
  return true;
}
