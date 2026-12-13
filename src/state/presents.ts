/**
 * Presentes (pedido 32.9): mandar moedas (até 200 por dia) e 1 Baú Comum por semana para
 * um amigo. Arquivo na nuvem: gifts/<para>+<de>+<id>.json. Quem recebe vê o aviso no menu e
 * resgata (uma vez só, pelo registro de prêmios).
 */
import { rotationStart } from './catalog';
import { grantChest } from './chests';
import { claimed, record } from './rewards';
import { localDate, type SaveData } from './store';

export interface Gift {
  id: string;
  from: string;
  to: string;
  kind: 'coins' | 'chest';
  amount: number;
  created: string;
}
export interface GiftLog {
  day: string;
  coins: number;
  week: string;
  chest: boolean;
}

export const GIFT_COINS_DAY = 200;
export const GIFT_OPTIONS = [50, 100, 200];
export const giftFile = (g: Pick<Gift, 'from' | 'to' | 'id'>) => `gifts/${g.to}+${g.from}+${g.id}.json`;
export const giftIsFor = (name: string, me: string) => name.split('+')[0] === me;

const weekKey = (now: Date) => localDate(rotationStart('semana', now));

/** Quanto ainda dá para mandar hoje / nesta semana. */
export function giftAllowance(s: SaveData, now = new Date()): { coins: number; chest: boolean } {
  const log = s.giftLog;
  const day = localDate(now);
  const sentToday = log && log.day === day ? log.coins : 0;
  const chestUsed = !!log && log.week === weekKey(now) && log.chest;
  return { coins: Math.max(0, Math.min(GIFT_COINS_DAY - sentToday, s.coins)), chest: !chestUsed };
}

export function newGift(from: string, to: string, kind: Gift['kind'], amount: number, rng: () => number = Math.random): Gift {
  return { id: Math.floor(rng() * 2 ** 40).toString(36), from, to, kind, amount: kind === 'chest' ? 1 : amount, created: new Date().toISOString() };
}

/** Debita o envio no save de quem manda (depois que o arquivo foi gravado). null = acima do limite. */
export function applySent(s: SaveData, g: Gift, now = new Date()): SaveData | null {
  const allow = giftAllowance(s, now);
  if (g.kind === 'coins' && (g.amount <= 0 || g.amount > allow.coins)) return null;
  if (g.kind === 'chest' && !allow.chest) return null;
  const day = localDate(now);
  const week = weekKey(now);
  const prev = s.giftLog;
  const log: GiftLog = {
    day,
    coins: (prev && prev.day === day ? prev.coins : 0) + (g.kind === 'coins' ? g.amount : 0),
    week,
    chest: (!!prev && prev.week === week && prev.chest) || g.kind === 'chest',
  };
  return { ...s, coins: s.coins - (g.kind === 'coins' ? g.amount : 0), giftLog: log };
}

export const pendingGifts = (s: SaveData, gifts: Gift[], me: string) => gifts.filter((g) => g.to === me && !claimed(s, `presente:${g.id}`));

/** Resgata os presentes recebidos que ainda não foram resgatados. */
export function claimGifts(s: SaveData, gifts: Gift[], me: string): { save: SaveData; coins: number; chests: number } {
  let coins = 0;
  let chests = 0;
  for (const g of pendingGifts(s, gifts, me)) {
    if (g.kind === 'coins') {
      const amt = Math.max(0, Math.min(GIFT_COINS_DAY, Math.floor(g.amount)));
      s = record({ ...s, coins: s.coins + amt }, `presente:${g.id}`, amt);
      coins += amt;
    } else {
      s = record(grantChest(s, 'comum', `Presente de @${g.from}`), `presente:${g.id}`, 0);
      chests++;
    }
  }
  return { save: s, coins, chests };
}
