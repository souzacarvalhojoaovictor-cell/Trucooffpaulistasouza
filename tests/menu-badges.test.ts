import { describe, expect, it } from 'vitest';
import { defaultSave, migrate, type SaveData } from '../src/state/store';
import { markCollectionSeen, newItems } from '../src/state/collectionNew';
import { autoOpenStreak, claimStreak, streakStatus } from '../src/state/loginStreak';

const base = (): SaveData => migrate({ ...defaultSave(), profile: { name: 'Ana', avatar: 'av01', createdAt: '' }, owned: [...defaultSave().owned, 'frame:rubi'] });

describe('pedido 75: bolinhas e janela dos dias seguidos', () => {
  it('save antigo: o que já tinha não vira "novo"', () => {
    expect(newItems(base())).toEqual([]);
  });
  it('item ganho aparece como novo até abrir a Coleção', () => {
    const s = { ...base(), owned: [...base().owned, 'back:dama-x'] };
    expect(newItems(s)).toEqual(['back:dama-x']);
    expect(newItems(markCollectionSeen(s))).toEqual([]);
  });
  it('janela abre sozinha só na 1ª abertura do dia', () => {
    const m = new Map<string, string>();
    const st = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
    expect(autoOpenStreak(st, '2026-12-20')).toBe(true);
    expect(autoOpenStreak(st, '2026-12-20')).toBe(false);
    expect(autoOpenStreak(st, '2026-12-21')).toBe(true);
  });
  it('selo 🔥 só depois de resgatar o dia', () => {
    const s = base();
    expect(streakStatus(s, '2026-12-20').available).toBe(true);
    const c = claimStreak(s, '2026-12-20').save;
    expect(streakStatus(c, '2026-12-20').available).toBe(false);
    expect(c.loginStreak?.last).toBe('2026-12-20');
  });
});
