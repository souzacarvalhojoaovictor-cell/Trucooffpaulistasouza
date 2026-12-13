import { describe, expect, it } from 'vitest';
import { applySent, claimGifts, giftAllowance, giftFile, giftIsFor, newGift, pendingGifts } from '../src/state/presents';
import { defaultSave } from '../src/state/store';

const now = new Date(2026, 11, 13, 12);

describe('Presentes (pedido 32.9)', () => {
  it('moedas: até 200 por dia e nunca mais do que o saldo', () => {
    let s = { ...defaultSave(), coins: 1000 };
    expect(giftAllowance(s, now)).toEqual({ coins: 200, chest: true });
    s = applySent(s, newGift('ana', 'bia', 'coins', 150), now)!;
    expect(s.coins).toBe(850);
    expect(giftAllowance(s, now).coins).toBe(50);
    expect(applySent(s, newGift('ana', 'bia', 'coins', 100), now)).toBeNull();
    expect(giftAllowance(s, new Date(2026, 11, 14, 12)).coins).toBe(200);
    expect(giftAllowance({ ...defaultSave(), coins: 30 }, now).coins).toBe(30);
  });
  it('baú: 1 por semana', () => {
    let s = defaultSave();
    s = applySent(s, newGift('ana', 'bia', 'chest', 1), now)!;
    expect(giftAllowance(s, now).chest).toBe(false);
    expect(applySent(s, newGift('ana', 'caio', 'chest', 1), now)).toBeNull();
    expect(giftAllowance(s, new Date(2026, 11, 22, 12)).chest).toBe(true);
  });
  it('quem recebe resgata uma vez só', () => {
    const g1 = newGift('ana', 'bia', 'coins', 100);
    const g2 = newGift('caio', 'bia', 'chest', 1);
    expect(giftIsFor(giftFile(g1).replace('gifts/', ''), 'bia')).toBe(true);
    expect(giftIsFor(giftFile(g1).replace('gifts/', ''), 'ana')).toBe(false);
    const s0 = defaultSave();
    const r = claimGifts(s0, [g1, g2], 'bia');
    expect(r.coins).toBe(100);
    expect(r.chests).toBe(1);
    expect(r.save.coins).toBe(s0.coins + 100);
    expect(r.save.chests).toHaveLength(s0.chests.length + 1);
    expect(pendingGifts(r.save, [g1, g2], 'bia')).toHaveLength(0);
    expect(claimGifts(r.save, [g1, g2], 'bia').coins).toBe(0);
  });
});
