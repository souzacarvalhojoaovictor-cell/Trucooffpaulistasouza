/** Pedido 76: código dono — todos os itens menos os da Primeira Dama, uma vez no jogo inteiro. */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, DAMA_ITEMS, ownedDama } from '../src/state/catalog';
import { applyGift, checkGiftHash, GIFT_CODES } from '../src/state/gifts';
import { defaultSave } from '../src/state/store';

describe('código dono', () => {
  it('só o hash, todos os itens menos Primeira Dama, uso único no jogo inteiro', async () => {
    const gift = GIFT_CODES.find((g) => g.reward === 'dono')!;
    expect(gift.global).toBe(true);
    expect(gift.hash).toMatch(/^[0-9a-f]{64}$/);
    const taken = new Set<string>();
    const claim = async (h: string) => (taken.has(h) ? 'taken' : (taken.add(h), 'ok')) as 'ok' | 'taken';
    const s0 = defaultSave();
    expect((await checkGiftHash(s0, gift.hash)).ok).toBe(false);
    const r = await checkGiftHash(s0, gift.hash, undefined, claim);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const dama = new Set(DAMA_ITEMS.map((i) => i.id));
    expect(r.items.some((i) => dama.has(i.id))).toBe(false);
    const s1 = applyGift(s0, r);
    for (const it of ALL_ITEMS) if (!dama.has(it.id)) expect(s1.owned).toContain(it.id);
    expect(ownedDama(s1.owned).length).toBe(0);
    expect((await checkGiftHash(s1, gift.hash, undefined, claim)).ok).toBe(false);
    expect((await checkGiftHash(defaultSave(), gift.hash, undefined, claim)).ok).toBe(false);
  });
});
