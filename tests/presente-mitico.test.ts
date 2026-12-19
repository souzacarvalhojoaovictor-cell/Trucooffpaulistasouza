/** Pedido 69: código com 1 item mítico aleatório de cada categoria, uso único por conta. */
import { describe, expect, it } from 'vitest';
import { applyGift, checkGiftHash, GIFT_CODES, rollMythicEachGift } from '../src/state/gifts';
import { defaultSave } from '../src/state/store';
import { makeRng } from '../src/engine/rng';

describe('presente mítico (pedido 69)', () => {
  const gift = GIFT_CODES.find((g) => g.reward === 'mythic-each')!;
  it('1 mítico por categoria, sem repetir categoria, e só uma vez por conta', async () => {
    expect(gift.global).toBeFalsy();
    const s0 = defaultSave();
    const r = await checkGiftHash(s0, gift.hash, makeRng(4));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.items.length).toBeGreaterThanOrEqual(8);
    expect(r.items.every((i) => i.rarity === 'mitico')).toBe(true);
    expect(new Set(r.items.map((i) => i.kind)).size).toBe(r.items.length);
    expect(r.items.some((i) => i.kind === 'table')).toBe(true);
    expect(r.items.some((i) => i.kind === 'avatar')).toBe(true);
    const s1 = applyGift(s0, r);
    const again = await checkGiftHash(s1, gift.hash);
    expect(again.ok).toBe(false);
    // não são todos os míticos
    expect(rollMythicEachGift([]).length).toBeLessThan(20);
  });
});
