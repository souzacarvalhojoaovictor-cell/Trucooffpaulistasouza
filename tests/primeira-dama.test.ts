/** Pedido 70: kit Primeira Dama — invisível para quem não tem, código único no jogo inteiro. */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, AVATARS, collectionProgress, DAMA_ITEMS, FREE_ITEMS, itemById, itemsOf, ownedDama, ownedAvatars, rotatingShop, themeItems, THEMES, weeklyThemeOffer, CATEGORIES } from '../src/state/catalog';
import { rollChest } from '../src/state/chests';
import { botCosmetics } from '../src/state/cosmetics';
import { applyGift, checkGiftHash, GIFT_CODES, openNote, mythicAllGift, rollCategoryGift, rollMythicEachGift, rollPidaoGift } from '../src/state/gifts';
import { defaultSave } from '../src/state/store';
import { makeRng } from '../src/engine/rng';

const ids = new Set(DAMA_ITEMS.map((i) => i.id));
const leaks = (list: { id: string }[]) => list.filter((i) => ids.has(i.id));

describe('Primeira Dama (pedido 70)', () => {
  it('kit completo, raridade própria e achável pelo id', () => {
    expect(DAMA_ITEMS.length).toBe(13);
    for (const it of DAMA_ITEMS) {
      expect(it.rarity).toBe('dama');
      expect(itemById(it.id)).toBe(it);
    }
    const kinds = new Set(DAMA_ITEMS.map((i) => i.kind));
    for (const c of CATEGORIES) if (c.kind !== 'signal') expect(kinds.has(c.kind)).toBe(true);
    expect(kinds.has('title')).toBe(true);
  });

  it('invisível: fora da coleção, loja, baús, códigos, pacotes e bots', () => {
    expect(leaks(ALL_ITEMS)).toEqual([]);
    expect(leaks(FREE_ITEMS.map((id) => ({ id })))).toEqual([]);
    for (const c of CATEGORIES) expect(leaks(itemsOf(c.kind))).toEqual([]);
    for (const k of ['dia', 'semana'] as const) {
      for (let d = 0; d < 30; d++) expect(leaks(rotatingShop(k, new Date(2026, 0, 1 + d * 3)))).toEqual([]);
    }
    for (let w = 0; w < 20; w++) expect(leaks(weeklyThemeOffer(new Date(2026, 0, 1 + w * 7))?.items ?? [])).toEqual([]);
    for (const t of THEMES) expect(leaks(themeItems(t.id))).toEqual([]);
    const rng = makeRng(9);
    for (let i = 0; i < 300; i++) {
      for (const tier of ['comum', 'raro', 'lendario'] as const) {
        const r = rollChest(tier, [], rng);
        expect(ids.has(r.item ?? '')).toBe(false);
      }
    }
    for (let i = 0; i < 40; i++) {
      expect(leaks(rollCategoryGift([], rng))).toEqual([]);
      expect(leaks(rollMythicEachGift([], rng))).toEqual([]);
      expect(leaks(rollPidaoGift([], rng))).toEqual([]);
    }
    expect(leaks(mythicAllGift([]))).toEqual([]);
    expect(AVATARS).not.toContain('primeira-dama');
    const used = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const look = botCosmetics(i % 2 ? 1000 : null, makeRng(i), used, i % 2 ? 'f' : 'm');
      expect(Object.values(look).some((v) => typeof v === 'string' && (ids.has(v) || v === 'primeira-dama'))).toBe(false);
    }
  });

  it('quem não tem não vê; quem tem vê, mas o total da coleção não muda', () => {
    const none = collectionProgress([]);
    const all = DAMA_ITEMS.map((i) => i.id);
    expect(ownedDama([])).toEqual([]);
    expect(ownedAvatars([])).not.toContain('primeira-dama');
    const mine = collectionProgress(all);
    expect(mine.total).toBe(none.total);
    expect(mine.have).toBe(none.have);
    expect(ownedDama(all, 'table').map((i) => i.id)).toEqual(['table:dama']);
    expect(ownedAvatars(all)).toContain('primeira-dama');
  });

  it('código: só o hash, uso único no jogo inteiro', async () => {
    const gift = GIFT_CODES.find((g) => g.reward === 'dama')!;
    expect(gift.global).toBe(true);
    expect(gift.hash).toMatch(/^[0-9a-f]{64}$/);
    const taken = new Set<string>();
    const claim = async (h: string) => (taken.has(h) ? 'taken' : (taken.add(h), 'ok')) as 'ok' | 'taken';
    const s0 = defaultSave();
    expect((await checkGiftHash(s0, gift.hash)).ok).toBe(false); // sem conta/internet não resgata
    const r = await checkGiftHash(s0, gift.hash, undefined, claim);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.dama).toBe(true);
    expect(r.items.map((i) => i.id).sort()).toEqual([...ids].sort());
    // pedido 80: o bilhete só abre com o código digitado (no código-fonte fica cifrado)
    expect(r.message).toBeUndefined();
    expect(gift.note).toMatch(/^[A-Za-z0-9+/=]{40,}$/);
    expect(await openNote(gift.note!, 'CODIGO-ERRADO')).toBeUndefined();
    const s1 = applyGift(s0, r);
    expect(ownedDama(s1.owned).length).toBe(13);
    // a mesma conta e qualquer outra conta: não vale mais
    expect((await checkGiftHash(s1, gift.hash, undefined, claim)).ok).toBe(false);
    const other = await checkGiftHash(defaultSave(), gift.hash, undefined, claim);
    expect(other.ok).toBe(false);
  });
});
