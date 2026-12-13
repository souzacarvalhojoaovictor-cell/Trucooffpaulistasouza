/**
 * Registro único de resgates (pedido 34). Cada recompensa tem um ID:
 *   missao:<dia|semana>:<período>:<missão>   conquista:<id>      bau:<id do baú>
 *   marco:<estrelas>                          diaria:<data>       codigo:<hash>
 *   evento:<ano>:<missão>                     fase:<fase>:<estrela>
 * Ao resgatar, o ID entra em save.rewards (com as moedas que deu) no MESMO save que
 * entrega a recompensa — gravado na hora. Resgatar de novo não dá nada.
 * Na sincronização o registro é a união dos dois lados; os campos antigos
 * (missões marcadas, baús guardados, conquistas resgatadas…) são refeitos a partir dele.
 */
import type { SaveData } from './store';

export type RewardLedger = Record<string, number>;

export const rid = {
  mission: (which: 'daily' | 'weekly', key: string, id: string) => `missao:${which === 'daily' ? 'dia' : 'semana'}:${key}:${id}`,
  achievement: (id: string) => `conquista:${id}`,
  chest: (id: string) => `bau:${id}`,
  milestone: (stars: number) => `marco:${stars}`,
  daily: (date: string) => `diaria:${date}`,
  code: (hash: string) => `codigo:${hash}`,
  event: (year: number, id: string) => `evento:${year}:${id}`,
  star: (level: number, k: number) => `fase:${level}:${k}`,
};

export function claimed(s: SaveData, id: string): boolean {
  return !!s.rewards && id in s.rewards;
}

/** Anota o resgate (idempotente). */
export function record(s: SaveData, id: string, coins = 0): SaveData {
  if (claimed(s, id)) return s;
  return { ...s, rewards: { ...(s.rewards ?? {}), [id]: coins } };
}

/** IDs que já estavam resgatados nos campos antigos (saves de antes do registro). */
export function ledgerFromLegacy(s: SaveData): RewardLedger {
  const out: RewardLedger = {};
  for (const which of ['daily', 'weekly'] as const) {
    const set = s.missions?.[which];
    set?.ids?.forEach((id, i) => {
      if (set.claimed?.[i]) out[rid.mission(which, set.key, id)] = 0;
    });
  }
  for (const id of Object.keys(s.achievementsClaimed ?? {})) out[rid.achievement(id)] = 0;
  for (const n of s.journeyChests ?? []) out[rid.milestone(n)] = 0;
  for (const h of s.redeemed ?? []) out[rid.code(h)] = 0;
  if (s.lastDaily) out[rid.daily(s.lastDaily)] = 0;
  if (s.event) for (const id of s.event.claimed ?? []) out[rid.event(s.event.year, id)] = 0;
  return out;
}

/** Refaz os campos antigos a partir do registro: o que foi resgatado não volta a ficar disponível. */
export function reconcile(s: SaveData): SaveData {
  const L: RewardLedger = { ...ledgerFromLegacy(s), ...(s.rewards ?? {}) };
  const has = (id: string) => id in L;
  const missions = { ...s.missions };
  for (const which of ['daily', 'weekly'] as const) {
    const set = s.missions[which];
    if (!set?.ids) continue;
    missions[which] = { ...set, claimed: set.ids.map((id, i) => !!set.claimed?.[i] || has(rid.mission(which, set.key, id))) };
  }
  const achievementsClaimed = { ...s.achievementsClaimed };
  const journeyChests = new Set(s.journeyChests);
  const redeemed = new Set(s.redeemed);
  let lastDaily = s.lastDaily;
  const evClaimed = new Set(s.event?.claimed ?? []);
  for (const id of Object.keys(L)) {
    const [kind, a, b] = id.split(':');
    if (kind === 'conquista' && !achievementsClaimed[a]) achievementsClaimed[a] = new Date(0).toISOString();
    else if (kind === 'marco') journeyChests.add(Number(a));
    else if (kind === 'codigo') redeemed.add(a);
    else if (kind === 'diaria' && (!lastDaily || a > lastDaily)) lastDaily = a;
    else if (kind === 'evento' && s.event && Number(a) === s.event.year) evClaimed.add(b);
  }
  // baús: nunca o mesmo id duas vezes e nunca um que já foi aberto
  const seen = new Set<string>();
  const chests = s.chests.filter((c) => !has(rid.chest(c.id)) && !seen.has(c.id) && !!seen.add(c.id));
  return {
    ...s,
    rewards: L,
    missions,
    achievementsClaimed,
    journeyChests: [...journeyChests].sort((x, y) => x - y),
    redeemed: [...redeemed],
    lastDaily,
    chests,
    event: s.event ? { ...s.event, claimed: [...evClaimed] } : s.event,
  };
}

/**
 * Resgates feitos nos DOIS aparelhos sem sincronizar (novos dos dois lados em relação à base):
 * as moedas foram somadas duas vezes pela junção — devolve quanto descontar.
 */
export function doubleCountedCoins(base: SaveData | null, local: SaveData, remote: SaveData): number {
  const b = base?.rewards ?? {};
  const r = remote.rewards ?? {};
  let n = 0;
  for (const [id, coins] of Object.entries(local.rewards ?? {})) if (id in r && !(id in b)) n += Math.min(coins, r[id]);
  return n;
}
