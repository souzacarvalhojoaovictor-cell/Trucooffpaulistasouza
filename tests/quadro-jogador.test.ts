/** Pedido 258: quadro do jogador na partida acima de tudo; sinais do parceiro primeiro. */
import { describe, expect, it } from 'vitest';
import fs from 'fs';

const src = fs.readFileSync('src/ui/Table.tsx', 'utf8');

describe('pedido 258: quadro do jogador', () => {
  it('fica fora das cadeiras, num Modal por cima de tudo (fundo escurecendo a mesa)', () => {
    const seatLoop = src.slice(src.indexOf('{players.map((p) => {'), src.indexOf('pedido 258: quadro do jogador'));
    expect(seatLoop).not.toMatch(/peek === p\.seat &&/);
    expect(src).toMatch(/<Modal onClose=\{\(\) => \{ setPeek\(null\); setPeekMore\(false\); \}\} className="peek-sheet">/);
    const css = fs.readFileSync('src/ui/fundador.css', 'utf8');
    expect(css).toMatch(/body > \.modal-backdrop\.on-top \{ position: fixed; inset: 0; z-index: 1000; \}/);
  });
  it('sinais do parceiro em destaque logo abaixo do nome; o resto em "Ver mais"; sem sinal avisa', () => {
    const panel = src.slice(src.indexOf('pedido 258: quadro do jogador'));
    const i = (t: string) => panel.indexOf(t);
    expect(i('peek-head')).toBeLessThan(i('peek-sigs'));
    expect(i('peek-sigs')).toBeLessThan(i("'Ver mais'"));
    expect(panel).toContain('Nenhum sinal nesta mão');
    expect(panel).toMatch(/SIGNAL_LABEL\[t as SignalType\]/);
    expect(panel).toMatch(/size=\{44\}/);
  });
});
