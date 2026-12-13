import { describe, expect, it } from 'vitest';
import { itemById, RARITY_ORDER } from '../src/state/catalog';
import { CHEST_ODDS, grantChest, openChest, rollChest, rollRarity } from '../src/state/chests';
import { makeRng } from '../src/engine/rng';
import { defaultSave } from '../src/state/store';

describe('baús sorteados (pedido 28)', () => {
  it('chances somam 100% em todo baú', () => {
    for (const t of RARITY_ORDER) expect(RARITY_ORDER.reduce((a, r) => a + CHEST_ODDS[t][r], 0)).toBe(100);
  });
  it('distribuição segue a tabela (baú raro, 20 mil sorteios)', () => {
    const rng = makeRng(7);
    const c: Record<string, number> = {};
    for (let i = 0; i < 20000; i++) { const r = rollRarity('raro', rng); c[r] = (c[r] ?? 0) + 1; }
    for (const r of RARITY_ORDER) expect(Math.abs((c[r] ?? 0) / 200 - CHEST_ODDS.raro[r])).toBeLessThan(1.5);
  });
  it('nunca dá exclusivo da Jornada', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 3000; i++) {
      const r = rollChest('lendario', [], rng);
      expect(itemById(r.item!)!.journey).toBeUndefined();
      expect(itemById(r.item!)!.price).toBeGreaterThan(0);
    }
  });
  it('repetido duas vezes vira 50% do preço em moedas', () => {
    const r1 = rollChest('comum', [], () => 0); // primeiro item comum da lista
    const owned = [r1.item!];
    const r2 = rollChest('comum', owned, () => 0);
    expect(r2.item).toBeUndefined();
    expect(r2.repeated).toBe(r1.item);
    expect(r2.repeatedCoins).toBe(Math.round(itemById(r1.item!)!.price / 2));
    expect(r2.coins).toBe(20);
  });
  it('guardar e abrir: some da lista, dá moedas e o item', () => {
    let s = grantChest(defaultSave(), 'epico', 'Fase 10');
    expect(s.chests).toHaveLength(1);
    const coins = s.coins;
    const r = openChest(s, s.chests[0].id, makeRng(1))!;
    s = r.save;
    expect(s.chests).toHaveLength(0);
    expect(s.coins).toBe(coins + 200 + r.result.repeatedCoins);
    if (r.result.item) expect(s.owned).toContain(r.result.item);
  });
});
