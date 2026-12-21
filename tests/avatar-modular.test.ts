/** Pedido 80: avatares modulares (preparação). */
import { describe, expect, it } from 'vitest';
import { composeSvg, generatePersonas, SKINS } from '../src/avatar/modular/compose';
import { PARTS } from '../src/avatar/modular/parts';
import { makeRng } from '../src/engine/rng';

describe('avatares modulares', () => {
  it('N personagens sem repetir combinação e com as peças existentes', () => {
    const all = generatePersonas(300, makeRng(7));
    expect(all.length).toBe(300);
    expect(new Set(all.map((p) => JSON.stringify(p))).size).toBe(300);
    const ids = new Set(PARTS.map((p) => p.id));
    for (const p of all) for (const id of Object.values(p.parts)) expect(ids.has(id!)).toBe(true);
  });
  it('distribuição aproximada: metade de cada sexo, olho claro raro, pele média e clara maioria', () => {
    const all = generatePersonas(2000, makeRng(11));
    const pct = (f: (x: (typeof all)[number]) => boolean) => all.filter(f).length / all.length;
    expect(pct((p) => p.sex === 'f')).toBeGreaterThan(0.44);
    expect(pct((p) => p.sex === 'f')).toBeLessThan(0.56);
    expect(pct((p) => p.eyeColor === 'azul' || p.eyeColor === 'verde')).toBeLessThan(0.15);
    expect(pct((p) => p.skin.startsWith('escuro'))).toBeGreaterThan(0.06);
    expect(pct((p) => p.skin.startsWith('medio'))).toBeGreaterThan(0.38);
    expect(SKINS.reduce((a, s) => a + s.w, 0)).toBe(100);
  });
  it('peça de mulher nunca vai para homem e vice-versa', () => {
    for (const p of generatePersonas(400, makeRng(3)))
      for (const id of Object.values(p.parts)) {
        const part = PARTS.find((x) => x.id === id)!;
        if (part.sex !== 'u' && part.id !== 'camiseta-branca') expect(part.sex).toBe(p.sex);
      }
  });
  it('monta um SVG com as cores pintadas (sem marcadores sobrando)', () => {
    const svg = composeSvg(generatePersonas(1, makeRng(1))[0]);
    expect(svg).toMatch(/^<svg/);
    expect(svg).not.toMatch(/\{(skin|shade|eye|hair)\}/);
  });
});
