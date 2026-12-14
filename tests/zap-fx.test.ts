import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS } from '../src/state/catalog';
import { KIT_FX, ManilhaFx, manilhaFxFor, ZapScene } from '../src/ui/manilhaFx';

const kits = ALL_ITEMS.filter((i) => i.kind === 'kit').map((i) => i.id);

describe('animações das manilhas e do Zap', () => {
  it('todos os kits têm tema de efeito', () => {
    for (const k of kits) expect(KIT_FX[k], k).toBeDefined();
  });

  for (const k of [undefined, ...kits]) {
    const name = k ?? 'baralho padrão';
    it(`${name}: Zap com cena própria, maior e mais longa que as manilhas comuns`, () => {
      const zap = manilhaFxFor(k, true);
      expect(zap.scene).toBeDefined();
      const zapHtml = renderToStaticMarkup(createElement(ZapScene, { fx: zap, x: 100, y: 100, reduced: false }));
      for (const suit of ['o', 'e', 'c'] as const) {
        const m = manilhaFxFor(k, false, suit);
        expect(m.scene).toBeUndefined();
        expect(m.variant).toBe('manilha');
        expect(zap.dur).toBeGreaterThan(m.dur + 0.8);
        const html = renderToStaticMarkup(createElement(ManilhaFx, { fx: m, reduced: false }));
        expect(html).not.toBe(zapHtml);
        expect(html).toContain('mfx-common');
        expect(zapHtml).not.toContain('class="mfx ');
      }
      // as três manilhas comuns têm a mesma animação (só o Zap é diferente)
      const variants = (['o', 'e', 'c'] as const).map((s) => renderToStaticMarkup(createElement(ManilhaFx, { fx: manilhaFxFor(k, false, s), reduced: false })));
      expect(new Set(variants).size).toBe(1);
      expect(zapHtml).toContain(`zs-${zap.scene}`);
    });
  }

  it('cada kit tem uma cena de Zap diferente (e diferente do baralho padrão)', () => {
    const scenes = [undefined, ...kits].map((k) => manilhaFxFor(k, true).scene);
    expect(new Set(scenes).size).toBe(scenes.length);
    const markups = [undefined, ...kits].map((k) => renderToStaticMarkup(createElement(ZapScene, { fx: manilhaFxFor(k, true), x: 50, y: 50, reduced: false })).replace(/zs-[a-z]+(?=["\s])/, ''));
    expect(new Set(markups).size).toBe(markups.length);
  });

  it('efeitos reduzidos: Zap curto', () => {
    const z = manilhaFxFor('kit:ninja', true);
    const html = renderToStaticMarkup(createElement(ZapScene, { fx: z, x: 0, y: 0, reduced: true }));
    expect(html).toContain('short');
    expect(html).not.toContain('zs-shuriken');
  });
});
