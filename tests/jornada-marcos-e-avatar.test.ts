/** Pedido 265: marcos de estrelas fora dos nós do mapa; avatares de bot sempre com os itens da versão atual. */
import { describe, expect, it } from 'vitest';
import fs from 'fs';
import { placeMilestones, type Box } from '../src/ui/journeyLayout';

const hit = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

describe('pedido 265: marcos de estrelas', () => {
  it('o marco não fica em cima do chefão nem de outra fase (caso do print: marco 90 sobre a Dona Rosa)', () => {
    const W = 390;
    const boss: Box = { x: 190, y: 500, w: 130, h: 160 }; // nó do chefão com nome e estrelas
    const n29: Box = { x: 285, y: 620, w: 96, h: 92 };
    const n31: Box = { x: 100, y: 395, w: 96, h: 92 };
    const out = placeMilestones(W, [boss, n29, n31], [{ key: 90, w: 112, h: 70, a: { x: 285, y: 620 }, b: { x: 190, y: 500 } }]);
    const m = { ...out[90], w: 112, h: 70 };
    for (const n of [boss, n29, n31]) expect(hit(m, n)).toBe(false);
    expect(m.x - 56).toBeGreaterThanOrEqual(0);
    expect(m.x + 56).toBeLessThanOrEqual(W);
  });
  it('dois marcos próximos não se encavalam', () => {
    const out = placeMilestones(390, [{ x: 195, y: 300, w: 100, h: 90 }], [
      { key: 1, w: 112, h: 70, a: { x: 195, y: 300 }, b: { x: 195, y: 420 } },
      { key: 2, w: 112, h: 70, a: { x: 195, y: 300 }, b: { x: 195, y: 420 } },
    ]);
    expect(hit({ ...out[1], w: 112, h: 70 }, { ...out[2], w: 112, h: 70 })).toBe(false);
  });
  it('o mapa mede nós e marcos de verdade e usa o lugar livre', () => {
    const src = fs.readFileSync('src/ui/screens/Journey.tsx', 'utf8');
    expect(src).toMatch(/placeMilestones\(/);
    expect(src).toMatch(/querySelectorAll\('\.jnode/);
  });
});

describe('pedido 265: avatar de bot com os itens (cache do aplicativo)', () => {
  it('itens e modelos do avatar novo levam a versão no endereço (o cache guardado não segura arquivo velho)', () => {
    const src = fs.readFileSync('src/avatar/v2/render.ts', 'utf8');
    expect(src).toMatch(/items\.json\$\{V\}/);
    expect(src).toMatch(/\.svg\$\{V\}/);
    expect(src).toMatch(/APP_VERSION/);
  });
});
