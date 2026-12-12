import { describe, expect, it } from 'vitest';
import { overlaps, tableLayout, type Box } from '../src/ui/tableLayout';

// tamanhos do feltro de iPhone SE (375x667) até Pro Max (430x932), com folga
const SIZES: [number, number][] = [];
for (const W of [340, 359, 374, 398, 414]) for (const H of [285, 300, 330, 400, 480, 560, 620]) SIZES.push([W, H]);

describe('layout da mesa sem sobreposição', () => {
  for (const n of [2, 4, 6])
    it(`${n} jogadores`, () => {
      for (const [W, H] of SIZES) {
        const L = tableLayout(W, H, n);
        const felt: Box = { x: 0, y: 0, w: W, h: H };
        const inside = (b: Box) => b.x >= 0 && b.y >= 0 && b.x + b.w <= felt.w + 0.01 && b.y + b.h <= felt.h + 0.01;
        const cards: Box[] = L.played.map((p) => ({ x: p.x - L.cardW / 2, y: p.y - L.cardH / 2, w: L.cardW, h: L.cardH }));
        const seats = L.seats.filter((_, s) => s !== 0);
        const tag = `${W}x${H}`;
        expect(L.cardW, tag).toBeGreaterThanOrEqual(n === 6 ? 32 : 36);
        expect(inside(L.deck), tag).toBe(true);
        for (const c of cards) {
          expect(inside(c), tag).toBe(true);
          expect(overlaps(c, L.deck), `${tag} carta × monte`).toBe(false);
          for (const s of seats) expect(overlaps(c, s), `${tag} carta × lugar`).toBe(false);
        }
        for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) expect(overlaps(cards[i], cards[j]), `${tag} cartas ${i}×${j}`).toBe(false);
        for (const s of seats) {
          expect(inside(s), tag).toBe(true);
          expect(overlaps(s, L.deck), `${tag} lugar × monte`).toBe(false);
        }
        for (let i = 0; i < seats.length; i++) for (let j = i + 1; j < seats.length; j++) expect(overlaps(seats[i], seats[j]), `${tag} lugares`).toBe(false);
      }
    });
});
