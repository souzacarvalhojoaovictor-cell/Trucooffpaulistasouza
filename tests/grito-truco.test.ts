/** Pedido 61: categoria Grito de Truco. */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, CATEGORIES, FREE_ITEMS, itemById, itemsOf, rotatingShop, RARITY_ORDER } from '../src/state/catalog';
import { botCosmetics } from '../src/state/cosmetics';
import { makeRng } from '../src/engine/rng';
import { countMythic, MYTHICS, mythicOf } from '../src/state/mythic';
import { DEFAULT_EQUIPPED, defaultSave } from '../src/state/store';

describe('Grito de Truco (pedido 61)', () => {
  const shouts = itemsOf('shout');
  it('categoria com o Clássico grátis e equipado por padrão', () => {
    expect(CATEGORIES.some((c) => c.kind === 'shout')).toBe(true);
    expect(DEFAULT_EQUIPPED.shout).toBe('shout:classico');
    expect(FREE_ITEMS).toContain('shout:classico');
    expect(shouts.filter((s) => s.price === 0 && !s.exclusive).map((s) => s.id)).toEqual(['shout:classico']);
  });
  it('catálogo: ~15 itens de todas as raridades, temáticos e o mítico', () => {
    expect(shouts.length).toBeGreaterThanOrEqual(15);
    for (const r of RARITY_ORDER) expect(shouts.some((s) => s.rarity === r), r).toBe(true);
    for (const t of ['viking', 'ninja', 'lobisomem', 'pirata', 'realeza', 'natal']) expect(shouts.some((s) => s.collection === t), t).toBe(true);
    const rei = itemById('shout:rei')!;
    expect(rei.rarity).toBe('mitico');
    expect(rei.price).toBe(0);
    // raro ou acima tem som próprio
    for (const s of shouts.filter((x) => ['raro', 'epico', 'lendario', 'mitico'].includes(x.rarity))) expect(s.sfx, s.id).toBeTruthy();
    // não entra nas 10 peças dos conjuntos
    expect(shouts.every((s) => !s.set)).toBe(true);
  });
  it('mítico fora da loja e dos baús; os outros podem sair', () => {
    const shopPool = ALL_ITEMS.filter((i) => i.price > 0);
    expect(shopPool.some((i) => i.id === 'shout:rei')).toBe(false);
    expect(shopPool.filter((i) => i.kind === 'shout').length).toBeGreaterThanOrEqual(14);
    let seen = false;
    for (let d = 0; d < 120 && !seen; d++) seen = rotatingShop('semana', new Date(2026, 0, 1 + d * 7)).some((i) => i.kind === 'shout');
    expect(seen).toBe(true);
  });
  it('bots ganham grito pela raridade do lobby', () => {
    const rng = makeRng(5);
    const hi = Array.from({ length: 30 }, () => botCosmetics(1000, rng, new Set()).shout!);
    expect(hi.every((s) => itemById(s)?.kind === 'shout')).toBe(true);
    expect(hi.some((s) => itemById(s)!.rarity === 'lendario')).toBe(true);
    const lo = Array.from({ length: 30 }, () => botCosmetics(null, rng, new Set()).shout!);
    expect(lo.every((s) => ['comum', 'incomum'].includes(itemById(s)!.rarity))).toBe(true);
  });
  it('Rei do Doze: 50 mãos de 12 vencidas dão o Grito do Rei', () => {
    const def = MYTHICS.find((m) => m.id === 'mitico-rei-doze')!;
    expect(def.items).toContain('shout:rei');
    let s = defaultSave();
    s = countMythic(s, { level: 'medio', stake: null, won: false, aborted: false, doze12: 3 });
    expect(mythicOf(s).doze12).toBe(3);
    s = countMythic(s, { level: 'medio', stake: null, won: true, aborted: true, doze12: 9 });
    expect(mythicOf(s).doze12).toBe(3);
    expect(def.goal(s)).toEqual([3, 50]);
  });
});
