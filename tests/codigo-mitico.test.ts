import { describe, expect, it } from 'vitest';
import { ALL_ITEMS } from '../src/state/catalog';
import { applyGift, checkGiftHash, GIFT_CODES } from '../src/state/gifts';
import { MYTHICS, pendingMythicScenes } from '../src/state/mythic';
import { defaultSave } from '../src/state/store';

const def = GIFT_CODES.find((g) => g.reward === 'mythic-all')!;
const fresh = () => ({ ...defaultSave(), profile: { name: 'T', avatar: 'av01', createdAt: '2026-01-01' } });

describe('código com todos os míticos (pedido 57)', () => {
  it('existe e vale uma vez no jogo inteiro', () => {
    expect(def).toBeTruthy();
    expect(def.global).toBe(true);
  });
  it('sem conta ou sem internet, não entrega nada', async () => {
    const r = await checkGiftHash(fresh(), def.hash, undefined, async () => 'offline');
    expect(r.ok).toBe(false);
    const r2 = await checkGiftHash(fresh(), def.hash);
    expect(r2.ok).toBe(false);
  });
  it('se outra conta já usou, recusa', async () => {
    const r = await checkGiftHash(fresh(), def.hash, undefined, async () => 'taken');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/outro jogador/);
  });
  it('a primeira conta leva todos os míticos, sem 8 cenas seguidas', async () => {
    let calls = 0;
    const r = await checkGiftHash(fresh(), def.hash, undefined, async () => (calls++, 'ok'));
    expect(calls).toBe(1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s = applyGift(fresh(), r);
    for (const it of ALL_ITEMS.filter((i) => i.rarity === 'mitico')) expect(s.owned).toContain(it.id);
    expect(pendingMythicScenes(s)).toEqual([]);
    expect(MYTHICS.every((m) => s.mythicSeen!.includes(m.id))).toBe(true);
    // a mesma conta não usa de novo
    const again = await checkGiftHash(s, def.hash, undefined, async () => 'ok');
    expect(again.ok).toBe(false);
  });
  it('a nuvem falhando conta como sem internet', async () => {
    const r = await checkGiftHash(fresh(), def.hash, undefined, async () => {
      throw new Error('rede');
    });
    expect(r.ok).toBe(false);
  });
});
