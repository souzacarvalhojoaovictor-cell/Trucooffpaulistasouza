import { describe, expect, it } from 'vitest';
import { applyCardFilter, DEFAULT_CARD_FILTER, type CardRow } from '../src/state/invFilter';
import type { ShopItem } from '../src/state/catalog';

const it_ = (id: string, rarity: ShopItem['rarity']) => ({ id, name: id, rarity, kind: 'front', price: 0 }) as ShopItem;
const rows: CardRow[] = [
  { name: 'C', front: it_('c1', 'comum') },
  { name: 'A', front: it_('a1', 'lendario'), suits: it_('a2', 'epico') },
  { name: 'B', front: it_('b1', 'lendario'), suits: it_('b2', 'lendario') },
  { name: 'D', suits: it_('d1', 'lendario') },
  { name: 'E', front: it_('e1', 'fundador'), suits: it_('e2', 'comum') },
];
describe('aba Cartas: filtro e ordem por raridade (pedido 191)', () => {
  it('ordena pela peça mais rara, depois pela quantidade, depois pela próxima', () => {
    const r = applyCardFilter(rows, { ...DEFAULT_CARD_FILTER, sort: 'raridade-desc' }, () => false).map((x) => x.name);
    expect(r).toEqual(['E', 'B', 'A', 'D', 'C']);
  });
  it('filtra linhas com ao menos uma peça da raridade marcada', () => {
    const r = applyCardFilter(rows, { ...DEFAULT_CARD_FILTER, rarities: ['epico'] }, () => false).map((x) => x.name);
    expect(r).toEqual(['A']);
  });
  it('tenho primeiro e nome', () => {
    expect(applyCardFilter(rows, { ...DEFAULT_CARD_FILTER, sort: 'padrao' }, (i) => i.id === 'd1').map((x) => x.name)[0]).toBe('D');
    expect(applyCardFilter(rows, { ...DEFAULT_CARD_FILTER, sort: 'nome' }, () => false).map((x) => x.name)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });
});
