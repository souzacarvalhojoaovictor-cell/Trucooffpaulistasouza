/** Pedido 77: filtro de Raridade da Coleção com Mítico e (só para quem tem) Primeira Dama. */
import { describe, expect, it } from 'vitest';
import { activeFilters, applyFilter, DEFAULT_FILTER, filterRarities } from '../src/state/invFilter';
import { ALL_ITEMS, DAMA_ITEMS } from '../src/state/catalog';

describe('filtro de raridade', () => {
  it('Mítico depois de Lendário; Primeira Dama só para quem tem', () => {
    expect(filterRarities(false)).toEqual(['comum', 'incomum', 'raro', 'epico', 'lendario', 'mitico']);
    expect(filterRarities(true)).toEqual(['comum', 'incomum', 'raro', 'epico', 'lendario', 'mitico', 'dama']);
  });
  it('padrão (Todas/Limpar) mostra todas, inclusive mítico e dama', () => {
    const items = [...ALL_ITEMS, ...DAMA_ITEMS];
    expect(applyFilter(items, DEFAULT_FILTER, () => true).length).toBe(items.length);
    expect(activeFilters(DEFAULT_FILTER)).toBe(0);
    const only = applyFilter(items, { ...DEFAULT_FILTER, rarities: ['mitico'] }, () => true);
    expect(only.length).toBeGreaterThan(0);
    expect(only.every((i) => i.rarity === 'mitico')).toBe(true);
  });
});
