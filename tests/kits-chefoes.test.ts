import { describe, expect, it } from 'vitest';
import { BOSS_KITS, RIVAL_KITS } from '../src/state/botKits';
import { ALL_ITEMS, isSecret } from '../src/state/catalog';
import { BOSSES } from '../src/state/journey';
import { RIVALS } from '../src/state/rivals';
import { botCosmetics } from '../src/state/cosmetics';
import { makeRng } from '../src/engine/rng';
import { eventPhase } from '../src/state/event';

const byId = new Map(ALL_ITEMS.map((i) => [i.id, i]));
const SLOTS = ['kit', 'back', 'front', 'suits', 'table', 'board', 'shout', 'signal'] as const;

describe('pedido 211: kits completos de chefões e rivais', () => {
  it('todo chefão e todo rival tem kit completo com itens do catálogo, sem mítico de conquista nem exclusivos', () => {
    const all = [...Object.keys(BOSSES).map((id) => BOSS_KITS[id]), ...RIVALS.map((r) => RIVAL_KITS[r.id])];
    for (const k of all) {
      expect(k).toBeTruthy();
      for (const s of SLOTS) {
        const it = byId.get(k[s] as string);
        expect(it, `${s} ${k[s]}`).toBeTruthy();
        expect(isSecret(it!)).toBe(false);
        expect(it!.rarity === 'mitico' && !!it!.from && !it!.journey, `${it!.id} é mítico de conquista`).toBe(false);
      }
      for (const p of k.phrases ?? []) expect(byId.get(p)).toBeTruthy();
    }
  });
  it('itens de evento só aparecem nos bots durante o evento', () => {
    let natal = 0;
    for (let i = 0; i < 200; i++) {
      const fora = botCosmetics(50, makeRng(i), new Set(), 'm', 'mestre');
      for (const v of [fora.kit, fora.back, fora.frame, fora.nameFx, fora.shout]) expect(byId.get(v ?? '')?.event).toBeUndefined();
      const ev = botCosmetics(50, makeRng(i), new Set(), 'm', 'mestre', 'natal');
      if ([ev.kit, ev.back, ev.frame, ev.nameFx, ev.shout, ev.table].some((v) => byId.get(v ?? '')?.event === 'natal')) natal++;
      for (const v of [ev.kit, ev.back, ev.frame, ev.nameFx]) expect(byId.get(v ?? '')?.event ?? 'natal').toBe('natal');
    }
    expect(natal).toBeGreaterThan(100);
  });
  it('o evento segue a data: Natal até 30/12, Ano Novo 31/12–06/01, nada fora; no Ano Novo só itens do Ano Novo', () => {
    expect(eventPhase(new Date(2026, 11, 1))).toBe('natal');
    expect(eventPhase(new Date(2026, 11, 30))).toBe('natal');
    expect(eventPhase(new Date(2026, 11, 31))).toBe('reveillon');
    expect(eventPhase(new Date(2027, 0, 6))).toBe('reveillon');
    expect(eventPhase(new Date(2027, 0, 7))).toBe('fora');
    expect(eventPhase(new Date(2026, 10, 30))).toBe('fora');
    let rev = 0;
    for (let i = 0; i < 200; i++) {
      const ev = botCosmetics(50, makeRng(i), new Set(), 'f', 'mestre', 'reveillon');
      const evs = [ev.kit, ev.back, ev.frame, ev.nameFx, ev.shout, ev.table, ...(ev.phrases ?? [])].map((v) => byId.get(v ?? '')?.event).filter(Boolean);
      for (const e of evs) expect(e).toBe('reveillon');
      if (evs.length) rev++;
    }
    expect(rev).toBeGreaterThan(50);
  });
});
