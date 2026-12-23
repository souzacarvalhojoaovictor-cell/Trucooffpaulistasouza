import { describe, expect, it } from 'vitest';
import { acqOf, noteAcq, purchaseHistory } from '../src/state/acq';
import { mergeSaves } from '../src/state/cloud';
import { migrate } from '../src/state/store';

describe('pedido 168: origem dos itens', () => {
  it('grava preço e data na compra e não sobrescreve', () => {
    let s = migrate({});
    s = noteAcq(s, ['a'], 'loja', 300, 1000);
    s = noteAcq(s, ['a', 'b'], 'bau', 0, 2000);
    expect(acqOf(s, 'a')).toEqual({ src: 'loja', price: 300, at: 1000 });
    expect(acqOf(s, 'b')?.src).toBe('bau');
    expect(acqOf(s, 'c')).toBeNull();
    expect(purchaseHistory(s).map((x) => x.id)).toEqual(['a']);
  });
  it('sobrevive à migração e junta entre aparelhos', () => {
    const base = migrate({ profile: { name: 'x', avatar: 'a', createdAt: '' } });
    const l = noteAcq(base, ['a'], 'loja', 100, 1);
    const r = noteAcq(base, ['b'], 'codigo', 0, 2);
    const m = mergeSaves(base, l, r);
    expect(acqOf(m, 'a')?.price).toBe(100);
    expect(acqOf(m, 'b')?.src).toBe('codigo');
    expect(acqOf(migrate(JSON.parse(JSON.stringify(m))), 'a')?.src).toBe('loja');
  });
});
