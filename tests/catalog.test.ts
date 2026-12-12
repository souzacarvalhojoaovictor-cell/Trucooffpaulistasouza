import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/engine/rng';
import { ALL_ITEMS, AVATARS, CATEGORIES, dailyHighlights, itemById, KITS, RARITY } from '../src/state/catalog';
import { botCosmetics, lobbyRarities } from '../src/state/cosmetics';

describe('catálogo da loja', () => {
  it('10 categorias, todas com itens à venda', () => {
    expect(CATEGORIES.length).toBe(10);
    for (const c of CATEGORIES) expect(ALL_ITEMS.some((i) => i.kind === c.kind && i.price > 0)).toBe(true);
  });
  it('preços dentro da faixa da raridade e nomes próprios únicos', () => {
    for (const it of ALL_ITEMS.filter((i) => i.price > 0)) {
      const r = RARITY[it.rarity];
      expect(it.price, it.id).toBeGreaterThanOrEqual(r.min);
      expect(it.price, it.id).toBeLessThanOrEqual(r.max);
    }
    const names = ALL_ITEMS.filter((i) => i.kind !== 'team').map((i) => i.kind + i.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it('itens animados são épicos ou lendários', () => {
    for (const it of ALL_ITEMS.filter((i) => i.animated)) expect(['epico', 'lendario']).toContain(it.rarity);
  });
  it('12+ molduras e os 10 kits pedidos', () => {
    expect(ALL_ITEMS.filter((i) => i.kind === 'frame' && i.price > 0).length).toBeGreaterThanOrEqual(12);
    expect(KITS.map((k) => k.name)).toEqual(['Clássico', 'Bichos', 'Viking', 'Fundo do Mar', 'Medieval', 'Cassino', 'Espacial', 'Pirata', 'Samurai', 'Mitologia']);
    for (const k of KITS.slice(1)) expect(k.designs!.length).toBeGreaterThanOrEqual(4);
  });
  it('só avatares Lorelei', () => {
    expect(AVATARS.length).toBeGreaterThanOrEqual(48);
    for (let n = 33; n <= 48; n++) expect(AVATARS).not.toContain(`av${n}`);
  });
  it('destaques do dia: 4 itens, estáveis no dia', () => {
    const a = dailyHighlights('2026-12-12');
    expect(a.length).toBe(4);
    expect(dailyHighlights('2026-12-12')).toEqual(a);
  });
  it('bots de lobby caro usam cosméticos mais raros', () => {
    const rng = makeRng(3);
    const order = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
    const avgRank = (stake: number | null) => {
      let sum = 0;
      for (let i = 0; i < 300; i++) sum += order.indexOf(itemById(botCosmetics(stake, rng, new Set()).frame)!.rarity);
      return sum / 300;
    };
    expect(avgRank(100)).toBeGreaterThan(avgRank(25));
    expect(avgRank(25)).toBeGreaterThan(avgRank(null));
    expect(lobbyRarities(50).map((x) => x[0])).toContain('lendario');
  });
});
