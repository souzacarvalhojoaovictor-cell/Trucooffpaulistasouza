/**
 * Códigos de presente. O app guarda só o hash SHA-256 de cada código (com prefixo fixo);
 * o código em si não aparece no código-fonte nem no build.
 * Cada código vale uma vez por conta (o hash entra em save.redeemed).
 */
import { claimed, record, rid } from './rewards';
import { CATEGORIES, itemsOf, type ShopItem } from './catalog';
import type { SaveData } from './store';

export interface GiftDef {
  hash: string;
  /** 'cat-each': 1 item aleatório de cada categoria da loja, de qualquer raridade. */
  reward: 'cat-each';
}

export const GIFT_CODES: GiftDef[] = [{ hash: '479fb845c53e751abadc4ff9aae4480e5f7aeab7b22b870c53d41a660105f645', reward: 'cat-each' }];

/** Normaliza (maiúsculas, sem espaços) e calcula o hash. */
export async function hashGiftCode(code: string): Promise<string> {
  const norm = code.trim().toUpperCase().replace(/\s+/g, '');
  const data = new TextEncoder().encode(`truco-offline:${norm}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Sorteia 1 item que o jogador ainda não tem em cada categoria (pula a categoria se já tem tudo). */
export function rollCategoryGift(owned: string[], rand: () => number = Math.random): ShopItem[] {
  const out: ShopItem[] = [];
  for (const c of CATEGORIES) {
    const pool = itemsOf(c.kind).filter((i) => i.price > 0 && !owned.includes(i.id));
    if (pool.length) out.push(pool[Math.floor(rand() * pool.length)]);
  }
  return out;
}

export type RedeemResult = { ok: true; items: ShopItem[]; hash: string } | { ok: false; error: string };

export async function checkGiftCode(save: SaveData, code: string, rand?: () => number): Promise<RedeemResult> {
  if (!code.trim()) return { ok: false, error: 'Digite o código.' };
  const hash = await hashGiftCode(code);
  const gift = GIFT_CODES.find((g) => g.hash === hash);
  if (!gift) return { ok: false, error: 'Código inválido.' };
  if (save.redeemed.includes(hash) || claimed(save, rid.code(hash))) return { ok: false, error: 'Este código já foi usado nesta conta.' };
  return { ok: true, items: rollCategoryGift(save.owned, rand), hash };
}

export function applyGift(save: SaveData, r: { items: ShopItem[]; hash: string }): SaveData {
  return record({ ...save, owned: Array.from(new Set([...save.owned, ...r.items.map((i) => i.id)])), redeemed: [...save.redeemed, r.hash] }, rid.code(r.hash));
}
