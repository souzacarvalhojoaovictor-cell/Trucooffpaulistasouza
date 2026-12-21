import { describe, expect, it } from 'vitest';
import { composeSvg, generatePersonas, SKINS } from '../src/avatar/modular/compose';
import { contour, FACES, halfWidth, inside } from '../src/avatar/modular/geometry';
import { BEARD_STYLES, beardPoly, HAIR_STYLES, hairFrontPoly } from '../src/avatar/modular/hair';
import { EXPRESSIONS, PERSONALITIES, REACTIONS } from '../src/avatar/modular/features';
import { makeRng } from '../src/engine/rng';

describe('avatares modulares (pedido 81)', () => {
  it('formatos de rosto realmente diferentes (largura nas têmporas/bochechas/mandíbula e altura)', () => {
    const sig = FACES.map((f) => [f.top, f.chin, halfWidth(f, 196), halfWidth(f, 258), halfWidth(f, 318)].map(Math.round).join());
    expect(new Set(sig).size).toBe(FACES.length);
    const by = Object.fromEntries(FACES.map((f) => [f.id, f]));
    expect(by.longo.chin - by.longo.top).toBeGreaterThan(by.redondo.chin - by.redondo.top + 40);
    expect(halfWidth(by.quadrado, 330)).toBeGreaterThan(halfWidth(by.oval, 330) + 20);
    expect(halfWidth(by.coracao, 196)).toBeGreaterThan(halfWidth(by.coracao, 318) + 30);
  });

  for (const f of FACES)
    for (const h of HAIR_STYLES)
      it(`cabelo ${h.id} sem vão no rosto ${f.id}`, () => {
        const poly = hairFrontPoly(f, h);
        const miss = contour(f).filter(([, y]) => y <= h.sideDown - 8).filter((p) => !inside(p, poly));
        expect(miss).toEqual([]);
      });

  for (const f of FACES)
    for (const b of BEARD_STYLES)
      it(`barba ${b.id} cobre mandíbula e bochechas até o contorno no rosto ${f.id}`, () => {
        const poly = beardPoly(f, b);
        const miss = contour(f).filter(([, y]) => y >= b.from + 6).filter((p) => !inside(p, poly));
        expect(miss).toEqual([]);
      });

  it('expressões: 5 caras padrão + 7 reações', () => {
    for (const k of [...PERSONALITIES, ...REACTIONS]) expect(EXPRESSIONS[k]).toBeTruthy();
  });

  it('gera personagens únicos que montam SVG válido em todas as expressões', () => {
    const ps = generatePersonas(40, makeRng(7));
    expect(new Set(ps.map((p) => JSON.stringify({ ...p, name: '' }))).size).toBe(ps.length);
    for (const p of ps.slice(0, 5))
      for (const e of [...PERSONALITIES, ...REACTIONS]) {
        const s = composeSvg(p, { expr: e });
        expect(s.startsWith('<svg')).toBe(true);
        expect(s).not.toMatch(/NaN|undefined|\{shade\}/);
      }
  });

  it('sombra proporcional ao tom: diferença de luminância parecida em todos os tons', () => {
    const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); };
    for (const s of SKINS) { const r = lum(s.shade) / lum(s.base); expect(r).toBeGreaterThan(0.85); expect(r).toBeLessThan(0.95); }
  });
});
