import { describe, expect, it } from 'vitest';
import { SKY_SEAL, overlaps, skyFit, tableLayout } from '../src/ui/tableLayout';

describe('pedido 99: selo da Mesa do Fundador na área livre', () => {
  for (const [W, H] of [[354, 470], [370, 520], [340, 330], [900, 420]] as const)
    for (const n of [2, 4, 6]) {
      it(`${n} jogadores, feltro ${W}×${H}`, () => {
        const lay = tableLayout(W, H, n);
        const f = skyFit(lay, W, H);
        if (!f) return; // sem espaço: o selo não aparece (nunca fica escondido)
        const bb = f.labels ? SKY_SEAL.labels : SKY_SEAL.plain;
        const r = { x: f.x + bb.x0 * f.scale, y: f.y + bb.y0 * f.scale, w: (bb.x1 - bb.x0) * f.scale, h: (bb.y1 - bb.y0) * f.scale };
        expect(r.x).toBeGreaterThanOrEqual(20);
        expect(r.y).toBeGreaterThanOrEqual(20);
        expect(r.x + r.w).toBeLessThanOrEqual(W - 20);
        expect(r.y + r.h).toBeLessThanOrEqual(H - 20);
        for (const b of lay.seats) if (b.w > 0) expect(overlaps(r, b)).toBe(false);
        for (const p of lay.played) expect(overlaps(r, { x: p.x - lay.cardW / 2, y: p.y - lay.cardH / 2, w: lay.cardW, h: lay.cardH })).toBe(false);
        expect(overlaps(r, lay.deck)).toBe(false);
      });
    }
});
