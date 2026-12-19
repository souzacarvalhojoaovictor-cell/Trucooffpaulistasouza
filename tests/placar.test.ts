/** Pedido 63: categoria Placar. */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, FREE_ITEMS, itemById, itemsOf, RARITY_ORDER } from '../src/state/catalog';
import { MYTHICS, syncMythic } from '../src/state/mythic';
import { DEFAULT_EQUIPPED, defaultSave } from '../src/state/store';
import { boardLevel } from '../src/ui/Scoreboard';

describe('Placar (pedido 63)', () => {
  const boards = itemsOf('board');
  it('Letreiro de Madeira grátis e equipado; ~12 placares de todas as raridades', () => {
    expect(DEFAULT_EQUIPPED.board).toBe('board:madeira');
    expect(FREE_ITEMS).toContain('board:madeira');
    expect(boards.length).toBeGreaterThanOrEqual(12);
    for (const r of RARITY_ORDER) expect(boards.some((b) => b.rarity === r), r).toBe(true);
    for (const t of ['viking', 'ninja', 'lobisomem', 'pirata', 'realeza']) expect(boards.some((b) => b.collection === t), t).toBe(true);
    for (const b of boards) expect(b.fx, b.id).toMatch(/^bd-/);
  });
  it('Placar da Lenda é mítico, sai pela Jornada (fase 100) e nunca na loja', () => {
    const l = itemById('board:lenda')!;
    expect(l.rarity).toBe('mitico');
    expect(l.journey?.level).toBe(100);
    expect(ALL_ITEMS.filter((i) => i.price > 0).some((i) => i.id === 'board:lenda')).toBe(false);
    expect(MYTHICS.find((m) => m.id === 'mitico-lenda')!.items).toContain('board:lenda');
    // quem já é Lenda recebe o placar na sincronização
    const s = { ...defaultSave(), journey: { 100: [true, false, false] } } as unknown as ReturnType<typeof defaultSave>;
    expect(syncMythic(s).save.owned).toContain('board:lenda');
  });
  it('níveis de efeito pela raridade', () => {
    expect(boardLevel('board:madeira')).toBe(0);
    expect(boardLevel('board:neon')).toBe(2);
    expect(boardLevel('board:led')).toBe(3);
    expect(boardLevel('board:vegas')).toBe(4);
    expect(boardLevel('board:lenda')).toBe(5);
    expect(boardLevel('kit:viking')).toBe(0);
  });
});
