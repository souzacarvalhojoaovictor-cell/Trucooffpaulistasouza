import { describe, it, expect } from 'vitest';
import { migrate, defaultSave } from '../src/state/store';
import { checkGiftHash, applyGift } from '../src/state/gifts';
import { ALL_ITEMS, itemById } from '../src/state/catalog';
import { applyEquip, ownsItem } from '../src/state/equip';

describe('pedido 200: sinais exclusivos e código de todos os sinais', () => {
  it('conta Fundador e Primeira Dama ganham o sinal do kit ao abrir, e podem equipar', () => {
    const f = migrate({ ...defaultSave(), profile: { name: 'S', avatar: 'av01', createdAt: '' }, owned: [...defaultSave().owned, 'title:fundador', 'kit:fundador'] });
    expect(f.owned).toContain('signal:fundador');
    expect(f.owned).not.toContain('signal:dama');
    const d = migrate({ ...defaultSave(), profile: { name: 'N', avatar: 'av01', createdAt: '' }, owned: [...defaultSave().owned, 'frame:dama'] });
    expect(d.owned).toContain('signal:dama');
    expect(d.owned).not.toContain('signal:fundador');
    const it = itemById('signal:dama')!;
    expect(ownsItem(d, it)).toBe(true);
    expect(applyEquip(d, it).equipped.signal).toBe('signal:dama');
    const n = migrate({ ...defaultSave(), profile: { name: 'X', avatar: 'av01', createdAt: '' } });
    expect(n.owned.some((o) => o === 'signal:dama' || o === 'signal:fundador')).toBe(false);
  });
  it('código dá todos os sinais menos os exclusivos, uma vez por conta', async () => {
    const s = defaultSave();
    const r = await checkGiftHash(s, '064243232f910c15e18b75025cbb0c9419fd1bee4e6cc6f1a1567e3bbf6a921e');
    if (!r.ok) throw new Error(r.error);
    const ids = r.items.map((i) => i.id);
    const all = ALL_ITEMS.filter((i) => i.kind === 'signal' && !['fundador', 'dama'].includes(i.rarity) && i.id !== 'signal:classico').map((i) => i.id);
    expect(ids.sort()).toEqual(all.sort());
    expect(ids).not.toContain('signal:fundador');
    const s2 = applyGift(s, r);
    expect((await checkGiftHash(s2, '064243232f910c15e18b75025cbb0c9419fd1bee4e6cc6f1a1567e3bbf6a921e')).ok).toBe(false);
  });
});
