/** Pedido 260: o olhinho da MINHA carta aberta aparece junto com a chegada dela, não no fim da distribuição. */
import { describe, expect, it } from 'vitest';
import fs from 'fs';

const css = ['src/ui/styles.css', 'src/ui/theme.css', 'src/ui/v127.css'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const table = fs.readFileSync('src/ui/Table.tsx', 'utf8');

describe('pedido 260: olhinho da carta aberta', () => {
  it('a etiqueta tardia usa a chegada da própria carta (--arrive), e a última regra vence', () => {
    const rules = [...css.matchAll(/\.hand-slot \.open-tag\.late\s*\{([^}]*)\}/g)].map((m) => m[1]);
    expect(rules.length).toBeGreaterThan(0);
    const last = rules[rules.length - 1];
    expect(last).toMatch(/animation-delay:\s*calc\(var\(--arrive/);
    expect(last).not.toMatch(/--open-at/);
  });
  it('a carta da minha mão recebe --arrive com o tempo de chegada dela', () => {
    expect(table).toMatch(/'--arrive'/);
    expect(table).toMatch(/arrivalOf\(me, i\)/);
  });
});
