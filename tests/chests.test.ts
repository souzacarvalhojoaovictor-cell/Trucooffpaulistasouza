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

describe('conquistas e missões da Jornada (pedido 27, item 5)', async () => {
  const { ACHIEVEMENTS, achievementProgress } = await import('../src/state/achievements');
  const { worldPrizes } = await import('../src/state/achievements');
  const { claimMission, WEEKLY_MISSIONS } = await import('../src/state/missions');
  it('conquistas novas existem', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    for (const id of ['jornada-valdir', 'jornada-mundo1', 'jornada-colecao-1']) expect(ids).toContain(id);
    expect(worldPrizes(1).sort()).toEqual(['avatar:jornada-dono-boteco', 'frame:desbravador', 'phrases:boteco', 'team:boemios', 'team:estrela-boteco']);
    const col = ACHIEVEMENTS.find((a) => a.id === 'jornada-colecao-1')!;
    const s = { ...defaultSave(), owned: worldPrizes(1) };
    expect(achievementProgress(col, s)).toEqual([5, 5]);
  });
  it('missão semanal da Jornada dá baú ao resgatar', () => {
    const def = WEEKLY_MISSIONS.find((m) => m.id === 's-estrelas10')!;
    const base = defaultSave();
    const s = { ...base, missions: { ...base.missions, weekly: { ...base.missions.weekly, ids: [def.id], progress: [10], claimed: [false] } } };
    const r = claimMission(s as typeof base, 'weekly', 0);
    expect(r.save.chests.map((c) => c.tier)).toEqual(['raro']);
    expect(r.save.coins).toBe(base.coins + def.reward);
  });
});
