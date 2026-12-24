import { describe, expect, it } from 'vitest';
import { botCosmetics } from '../src/state/cosmetics';
import { makeRng } from '../src/engine/rng';
import { itemsOf } from '../src/state/catalog';

describe('estilos de sinal (pedido 192)', () => {
  it('catálogo com a escada de raridade e a clássica grátis', () => {
    const it = itemsOf('signal');
    expect(it.find((i) => i.id === 'signal:classico')?.price).toBe(0);
    expect(new Set(it.map((i) => i.rarity))).toEqual(new Set(['comum', 'incomum', 'raro', 'epico', 'lendario', 'mitico']));
  });
  it('bots vestem um estilo de sinal (o parceiro vê)', () => {
    const look = botCosmetics(null, makeRng(3), new Set(), 'u', 'mestre');
    expect(look.signal?.startsWith('signal:')).toBe(true);
  });
});
