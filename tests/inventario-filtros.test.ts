import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, itemsOf, RARITY_ORDER } from '../src/state/catalog';
import { activeFilters, applyFilter, DEFAULT_FILTER, GROUPS } from '../src/state/invFilter';

const none = () => false;

describe('filtros do inventário (pedido 36)', () => {
  it('raridade: só as escolhidas aparecem; vazio = todas', () => {
    const all = itemsOf('frame');
    expect(applyFilter(all, DEFAULT_FILTER, none)).toHaveLength(all.length);
    const ep = applyFilter(all, { ...DEFAULT_FILTER, rarities: ['epico', 'lendario'] }, none);
    expect(ep.length).toBeGreaterThan(0);
    expect(ep.every((i) => i.rarity === 'epico' || i.rarity === 'lendario')).toBe(true);
  });

  it('ordenar por raridade maior/menor, preço e nome', () => {
    const all = itemsOf('back');
    const idx = (r: string) => RARITY_ORDER.indexOf(r as never);
    const desc = applyFilter(all, { ...DEFAULT_FILTER, sort: 'raridade-desc' }, none);
    for (let i = 1; i < desc.length; i++) expect(idx(desc[i - 1].rarity)).toBeGreaterThanOrEqual(idx(desc[i].rarity));
    const asc = applyFilter(all, { ...DEFAULT_FILTER, sort: 'raridade-asc' }, none);
    for (let i = 1; i < asc.length; i++) expect(idx(asc[i - 1].rarity)).toBeLessThanOrEqual(idx(asc[i].rarity));
    const p = applyFilter(all, { ...DEFAULT_FILTER, sort: 'preco-desc' }, none);
    for (let i = 1; i < p.length; i++) expect(p[i - 1].price).toBeGreaterThanOrEqual(p[i].price);
    const n = applyFilter(all, { ...DEFAULT_FILTER, sort: 'nome' }, none).map((i) => i.name);
    expect(n).toEqual([...n].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    const mine = new Set([all[all.length - 1].id]);
    expect(applyFilter(all, DEFAULT_FILTER, (i) => mine.has(i.id))[0].id).toBe(all[all.length - 1].id);
  });

  it('grupo: Cassino Real, Natal, Réveillon, Jornada e avulsos', () => {
    const g = (id: string) => applyFilter(ALL_ITEMS, { ...DEFAULT_FILTER, group: id }, none);
    expect(g('realeza').every((i) => i.set === 'realeza')).toBe(true);
    expect(g('realeza')).toHaveLength(10);
    expect(g('natal')).toHaveLength(10);
    expect(g('reveillon').map((i) => i.id).sort()).toEqual(['back:virada', 'frame:fogos', 'name:reveillon']);
    expect(g('jornada').length).toBeGreaterThan(0);
    expect(g('avulsos').every((i) => !i.set && !i.event && !i.exclusive)).toBe(true);
    expect(GROUPS.map((x) => x.label)).toEqual(expect.arrayContaining(['Cassino Real', 'Natal no Boteco', 'Réveillon']));
    // filtros combinados
    const combo = applyFilter(ALL_ITEMS, { rarities: ['lendario'], sort: 'nome', group: 'realeza' }, none);
    expect(combo.every((i) => i.set === 'realeza' && i.rarity === 'lendario')).toBe(true);
    expect(activeFilters({ rarities: ['lendario'], sort: 'nome', group: 'realeza' })).toBe(3);
    expect(activeFilters(DEFAULT_FILTER)).toBe(0);
  });
});
