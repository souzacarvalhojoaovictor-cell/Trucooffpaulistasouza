import { useEffect, useState } from 'react';
import { inkFont, preloadInkFont, textWidth } from './inkWrite';

/**
 * Pedido 115 — floreio do nome do Fundador nascido da inicial (estilo assinatura de marca): cada maiúscula tem o
 * seu traço; o meio estica até o fim do nome (espaços inclusive). Coordenadas em centésimos de em, linha de base y=0
 * (para baixo é positivo). `b` = caixa da inicial; `W` = largura do nome inteiro.
 */
type Box = { x0: number; x1: number; top: number; bot: number };
type Maker = (b: Box, W: number) => string;
const f = (n: number) => n.toFixed(1);
const P = (...xs: number[]) => xs.map(f).join(' ');

/** Floreio "por baixo" padrão: nasce no pé da letra, desce, corre por baixo do nome e termina num gancho. */
const under = (sx: number, sy: number, W: number, dip = 20, end = 12): string =>
  `M${P(sx, sy)} C${P(sx - 10, sy + dip * 0.9, sx + (W - sx) * 0.15, dip + 4, sx + (W - sx) * 0.45, dip)} ` +
  `S${P(W - (W - sx) * 0.1, end + 1, W + 6, end - 4)} C${P(W + 10, end - 8, W + 2, end - 9, W - 6, end - 3)}`;

/** Floreio "por cima": a barra da letra se estende sobre o nome, ondulando, e fecha num cachinho. */
const over = (sx: number, sy: number, W: number): string =>
  `M${P(sx, sy)} C${P(sx + (W - sx) * 0.25, sy - 9, sx + (W - sx) * 0.55, sy + 5, W - 4, sy - 4)} ` +
  `C${P(W + 4, sy - 7, W + 9, sy - 1, W + 3, sy + 2)} C${P(W - 1, sy + 4, W - 3, sy, W, sy - 2)}`;

export const FLOURISH: Record<string, Maker> = {
  // S: o rabo de baixo do S solta para a esquerda e volta correndo por baixo de tudo
  S: (b, W) => {
    const sx = b.x0 + (b.x1 - b.x0) * 0.25;
    return `M${P(sx, b.bot - 4)} C${P(b.x0 - 14, b.bot + 2, b.x0 - 8, 24, b.x0 + 14, 22)} ` +
      `C${P(b.x0 + (W - b.x0) * 0.4, 20, W * 0.75, 12, W + 6, 9)} C${P(W + 11, 8, W + 9, 14, W + 1, 13)}`;
  },
  // C: a ponta de baixo do C mergulha e vira a "cauda" longa sob o nome (estilo marca de refrigerante)
  C: (b, W) => {
    const sx = b.x0 + (b.x1 - b.x0) * 0.55;
    return `M${P(sx, b.bot - 6)} C${P(b.x0 + 2, b.bot + 6, b.x0 - 6, 26, b.x0 + 20, 25)} ` +
      `C${P(b.x0 + (W - b.x0) * 0.35, 23, W * 0.7, 6, W + 8, 9)} C${P(W + 14, 10, W + 10, 16, W + 2, 14)}`;
  },
  // N: o pé esquerdo do N desliza num traço único por baixo
  N: (b, W) => under(b.x0 + (b.x1 - b.x0) * 0.08, b.bot - 3, W, 18, 10),
  // F e T: a barra de cima vira o teto do nome inteiro
  F: (b, W) => over(b.x0 + (b.x1 - b.x0) * 0.25, b.top + 6, W),
  T: (b, W) => over(b.x0 + (b.x1 - b.x0) * 0.2, b.top + 5, W),
  // J: o gancho de baixo dá uma volta (looping) e segue por baixo do nome
  J: (b, W) => {
    const lx = b.x0 + (b.x1 - b.x0) * 0.3;
    const ly = b.bot - 3;
    return `M${P(lx, ly)} C${P(lx - 34, ly + 6, lx - 34, ly - 30, lx - 6, ly - 26)} C${P(lx + 16, ly - 22, lx + 10, ly - 2, lx - 6, ly - 6)} ` +
      `C${P(lx + 14, ly - 2, lx + (W - lx) * 0.45, ly - 12, W * 0.8, ly - 13)} C${P(W + 2, ly - 14, W + 12, ly - 18, W + 6, ly - 24)}`;
  },
};

export interface Flourish { d: string; w: number }
const cache = new Map<string, Flourish | null>();
/** Floreio do nome (null = letra ainda sem desenho próprio: fica o sublinhado antigo). */
export function flourishFor(text: string): Flourish | null {
  const font = inkFont();
  if (!font || !text) return null;
  if (cache.has(text)) return cache.get(text)!;
  const mk = FLOURISH[text[0].toUpperCase()];
  let out: Flourish | null = null;
  if (mk) {
    const s = 100 / font.unitsPerEm;
    const bb = font.charToGlyph(text[0]).getBoundingBox();
    const W = textWidth(font, text);
    out = { d: mk({ x0: bb.x1 * s, x1: bb.x2 * s, top: -bb.y2 * s, bot: -bb.y1 * s }, W), w: W };
  }
  cache.set(text, out);
  return out;
}

/** Re-renderiza quando a fonte (contornos) termina de carregar. */
export function useInkFontReady(): boolean {
  const [ok, setOk] = useState(!!inkFont());
  useEffect(() => {
    if (ok) return;
    let alive = true;
    void preloadInkFont().then(() => alive && setOk(!!inkFont()));
    return () => {
      alive = false;
    };
  }, [ok]);
  return ok;
}

/** O floreio, ancorado na linha de base do começo do nome (mesma escala das letras). */
export function InkFlourish({ fl, drawing, delay }: { fl: Flourish; drawing: boolean; delay: number }) {
  const PAD = 40;
  return (
    <span className="nf-anchor" aria-hidden>
      <svg
        className={`nf-flour ${drawing ? 'drawing' : ''}`}
        viewBox={`${-PAD} ${-100} ${fl.w + PAD * 2} ${160}`}
        style={{ left: `${-PAD / 100}em`, bottom: `${-60 / 100}em`, width: `${(fl.w + PAD * 2) / 100}em`, height: '1.6em', ['--sw-delay' as string]: `${delay}s` }}
      >
        <defs>
          <linearGradient id="nf-fl-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c9973a" />
            <stop offset="0.45" stopColor="#fff2c0" />
            <stop offset="1" stopColor="#d1aa55" />
          </linearGradient>
        </defs>
        <path pathLength={1} d={fl.d} fill="none" stroke="url(#nf-fl-gold)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
