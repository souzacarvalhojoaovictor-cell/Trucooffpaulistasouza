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
  });
});

describe('pedido 259: sinais do quadro no estilo do jogador', () => {
  it('usa a mesma bolinha dos balões da mesa, com o estilo daquele jogador (exclusivos e animações), parada', () => {
    const panel = src.slice(src.indexOf('pedido 258: quadro do jogador'));
    expect(panel).toMatch(/className=\{`sig-h-item sig-still \$\{sigStyleCls\(p\.seat\)\}`\}/);
    expect(panel).toMatch(/<SigExtras id=\{sigIdOf\(p\.seat\)\} \/>/);
    expect(src).toMatch(/const sigStyleCls = \(seat: Seat\) => \{\s*const id = players\.find\(\(pl\) => pl\.seat === seat\)\?\.look\?\.signal;/);
    const css = fs.readFileSync('src/ui/theme.css', 'utf8');
    expect(css).toMatch(/\.sig-h-item\.sig-still \{ animation: none; opacity: 1;/);
  });
  it('estilos dos exclusivos existem: Lacre da Ata e Sinal da Rosa', async () => {
    const { signalFx } = await import('../src/ui/SignalIcon');
    expect(signalFx('signal:fundador')).toBe('sgs-fundador');
    expect(signalFx('signal:dama')).toBe('sgs-dama');
    expect(signalFx(undefined)).toBe('sgs-classico');
  });
});
