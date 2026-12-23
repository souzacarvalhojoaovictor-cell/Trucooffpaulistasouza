import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import fontUrl from '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff?url';

/**
 * Pedido 111.3 — "Tinta de Ata": o nome se escreve letra por letra, da esquerda para a direita, seguindo o contorno
 * de cada letra da fonte (opentype.js), com o preenchimento logo atrás; o sublinhado floreado se desenha no fim.
 * Roda uma vez quando o nome aparece e depois fica o texto normal, inteiro. Se a fonte não carregar, mostra o texto direto.
 */
type Glyphs = { d: string[]; w: number; asc: number; desc: number };
const SIZE = 100;
const LS = 0.01; // mesmo letter-spacing (em) do CSS
let fontP: Promise<import('opentype.js').Font | null> | null = null;
let ready: import('opentype.js').Font | null = null;
/** Fonte já carregada (ou null). */
export const inkFont = () => ready;
/** Largura do nome em centésimos de em. */
export const textWidth = (font: import('opentype.js').Font, text: string) => layout(font, text).w;
/** Carrega no início do jogo (main.tsx): quando o nome aparece, a fonte já está pronta. */
export function preloadInkFont() {
  return (fontP ??= Promise.all([import('opentype.js'), fetch(fontUrl).then((r) => r.arrayBuffer())])
    .then(([ot, buf]) => (ready = ot.parse(buf)))
    .catch(() => null));
}
const cache = new Map<string, Glyphs>();
function layout(font: import('opentype.js').Font, text: string): Glyphs {
  const hit = cache.get(text);
  if (hit) return hit;
  const s = SIZE / font.unitsPerEm;
  const d: string[] = [];
  let x = 0;
  const gl = font.stringToGlyphs(text);
  gl.forEach((g, i) => {
    const pd = g.getPath(x, 0, SIZE).toPathData(1);
    if (pd) d.push(pd);
    x += (g.advanceWidth ?? 0) * s + LS * SIZE;
    if (i < gl.length - 1) x += font.getKerningValue(g, gl[i + 1]) * s;
  });
  const out = { d, w: x - LS * SIZE, asc: font.ascender * s, desc: font.descender * s };
  cache.set(text, out);
  return out;
}

/** Um nome escrito há pouco não se escreve de novo (a plaquinha remonta entre mãos). */
const written = new Map<string, number>();
const REPEAT_MS = 60_000;
export const STEP = 0.2; // s entre letras
export const DRAW = 0.55; // s do traço de cada letra

export function useInkWrite(text: string, enabled: boolean): { glyphs: Glyphs | null; swashDelay: number } {
  // decide UMA vez, ao montar: só escreve se a fonte já estiver pronta (senão o nome aparece inteiro, nunca vazio)
  const [glyphs, setGlyphs] = useState<Glyphs | null>(() => {
    const recent = (written.get(text) ?? 0) > Date.now() - REPEAT_MS;
    const reduced = typeof document !== 'undefined' && !!document.querySelector('.reduced-fx');
    if (!enabled || recent || reduced || !ready) {
      if (!ready) void preloadInkFont();
      return null;
    }
    written.set(text, Date.now());
    return layout(ready, text);
  });
  useEffect(() => {
    if (!glyphs) return;
    const total = (glyphs.d.length - 1) * STEP + DRAW + 0.45 + 0.6;
    const t = window.setTimeout(() => setGlyphs(null), total * 1000);
    return () => window.clearTimeout(t);
  }, [glyphs]);
  return { glyphs, swashDelay: Math.max(0, (glyphs?.d.length ?? 1) - 1) * STEP + DRAW };
}

/** O nome em SVG, no lugar do texto, enquanto se escreve (mesma linha de base e largura do texto). */
export function InkGlyphs({ g }: { g: Glyphs }) {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    ref.current?.querySelectorAll<SVGPathElement>('path.nfw-g').forEach((p) => {
      const len = Math.ceil(p.getTotalLength?.() ?? 400);
      p.style.setProperty('--len', String(len));
      // letras compridas levam um pouco mais (mas sempre uma depois da outra)
      p.style.setProperty('--dur', `${Math.min(0.85, 0.35 + len / 1400)}s`);
    });
  }, [g]);
  const h = g.asc - g.desc;
  // caixa de altura zero na linha de base: a linha fica com a mesma altura do texto (não pula ao trocar)
  return (
    <span className="nfw-box" style={{ width: `${g.w / SIZE}em` }}>
    <svg
      ref={ref}
      className="nfw"
      viewBox={`0 ${-g.asc} ${g.w} ${h}`}
      style={{ width: `${g.w / SIZE}em`, height: `${h / SIZE}em`, bottom: `${g.desc / SIZE}em` }}
      aria-hidden
    >
      <defs>
        <linearGradient id="nfw-fill" x1="0" y1={-g.asc * 0.75} x2="0" y2={-g.desc * 0.5} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#fbe7a4" />
          <stop offset="0.62" stopColor="#e7bf5c" />
          <stop offset="0.8" stopColor="#c9973a" />
          <stop offset="1" stopColor="#f6dc94" />
        </linearGradient>
      </defs>
      {g.d.map((d, i) => (
        <path key={i} className="nfw-g" d={d} style={{ ['--i' as string]: i, ['--step' as string]: `${STEP}s` }} />
      ))}
    </svg>
    </span>
  );
}
