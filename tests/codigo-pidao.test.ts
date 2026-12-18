import { describe, expect, it } from 'vitest';
import { applyGift, GIFT_CODES, PIDAO_COINS, PIDAO_MESSAGES, rollPidaoGift } from '../src/state/gifts';
import { itemById } from '../src/state/catalog';
import { defaultSave } from '../src/state/store';
import { claimed, rid } from '../src/state/rewards';

const seq = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('código de presente Pidão (pedido 54)', () => {
  it('só o hash fica no app', () => {
    const g = GIFT_CODES.find((x) => x.reward === 'pidao');
    expect(g?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(PIDAO_MESSAGES.length).toBeGreaterThanOrEqual(4);
  });

  it('1 Épico + 1 Raro de categorias diferentes, que o jogador não tem', () => {
    for (let s = 1; s < 200; s++) {
      const owned = defaultSave().owned;
      const items = rollPidaoGift(owned, seq(s));
      expect(items).toHaveLength(2);
      expect(items[0].kind).not.toBe(items[1].kind);
      expect(items[0].rarity).toBe('epico');
      expect(items[1].rarity).toBe('raro');
      for (const it of items) {
        expect(owned).not.toContain(it.id);
        expect(it.price).toBeGreaterThan(0);
      }
    }
  });

  it('se já tem o sorteado, sorteia outro', () => {
    const first = rollPidaoGift([], seq(7));
    const again = rollPidaoGift(first.map((i) => i.id), seq(7));
    for (const it of again) expect(first.map((i) => i.id)).not.toContain(it.id);
  });

  it('resgate: itens + 100 moedas, uma vez por conta', () => {
    const g = GIFT_CODES.find((x) => x.reward === 'pidao')!;
    const s0 = { ...defaultSave(), coins: 50 };
    const items = rollPidaoGift(s0.owned, seq(3));
    const s1 = applyGift(s0, { items, hash: g.hash, coins: PIDAO_COINS });
    expect(s1.coins).toBe(150);
    for (const it of items) expect(s1.owned).toContain(it.id);
    expect(s1.redeemed).toContain(g.hash);
    expect(claimed(s1, rid.code(g.hash))).toBe(true);
    expect(itemById(items[0].id)).toBeTruthy();
  });
});
