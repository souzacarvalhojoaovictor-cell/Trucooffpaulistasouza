import fontUrl from '../assets/fonts/Estonia-Regular.woff?url';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Pedido 111.3 — "Tinta de Ata": o nome se escreve letra por letra, da esquerda para a direita, seguindo o contorno
 * de cada letra da fonte (opentype.js), com o preenchimento logo atrás; o sublinhado floreado se desenha no fim.
 * Roda uma vez quando o nome aparece e depois fica o texto normal, inteiro. Se a fonte não carregar, mostra o texto direto.
 */
type Glyphs = { d: string[]; w: number; asc: number; desc: number };
const SIZE = 100;
const LS = 0; // pedido 118: Estonia sem espaçamento extra
// pedido 118: nome do Fundador na Estonia (OFL) com as maiúsculas de floreio do próprio autor (ss01) no começo de cada palavra
const CAP_TAG = 'ss01';
let fontP: Promise<import('opentype.js').Font | null> | null = null;
let ready: import('opentype.js').Font | null = null;
/** Carrega no início do jogo (main.tsx): quando o nome aparece, a fonte já está pronta. */
export function preloadInkFont() {
  return (fontP ??= Promise.all([import('opentype.js'), fetch(fontUrl).then((r) => r.arrayBuffer())])
    .then(([ot, buf]) => (ready = ot.parse(buf)))
    .catch(() => null));
}
const cache = new Map<string, Glyphs>();
/** Variantes de um recurso OpenType (ss01 etc.): glifo normal -> glifo com floreio. */
function capAlternates(font: import('opentype.js').Font, tag: string): Map<number, number> {
  const m = new Map<number, number>();
  const sub = font.substitution as unknown as { getSingle(t: string, s: string, l: string): { sub: number; by: number }[] | undefined; getAlternates(t: string, s: string, l: string): { sub: number; by: number[] }[] | undefined };
  for (const sc of ['latn', 'DFLT']) {
    try { for (const x of sub.getSingle(tag, sc, 'dflt') ?? []) if (!m.has(x.sub)) m.set(x.sub, x.by); } catch { /* sem a tabela */ }
    try { for (const x of sub.getAlternates(tag, sc, 'dflt') ?? []) if (!m.has(x.sub)) m.set(x.sub, x.by[0]); } catch { /* sem a tabela */ }
  }
  return m;
}
function layout(font: import('opentype.js').Font, text: string): Glyphs {
  const hit = cache.get(text);
  if (hit) return hit;
  const s = SIZE / font.unitsPerEm;
  const d: string[] = [];
  let x = 0;
  const m = capAlternates(font, CAP_TAG);
  const gl = font.stringToGlyphs(text).map((g, i) => {
    const first = i === 0 || text[i - 1] === ' ';
    return first && /\p{Lu}/u.test(text[i] ?? '') && m.has(g.index) ? font.glyphs.get(m.get(g.index)!) : g;
  });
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

/** Pedido 156: a assinatura do Fundador escreve, carimba o lacre, fica parada ~8 s, some e escreve de novo.
 *  Um nome que já se escreveu há pouco (a plaquinha remonta entre mãos) volta já pronto, no meio da pausa. */
const written = new Map<string, number>();
const REPEAT_MS = 60_000;
export const STEP = 0.2; // s entre letras
export const DRAW = 0.55; // s do traço de cada letra
export const STAMP = 0.5; // s do carimbo do lacre
export const HOLD = 8; // s parado
export const FADE = 0.6; // s do sumiço
export type InkPhase = 'write' | 'stamp' | 'hold' | 'fade' | 'still';

export function useInkWrite(text: string, enabled: boolean): { glyphs: Glyphs | null; swashDelay: number; phase: InkPhase; cycle: number } {
  const reduced = () => typeof document !== 'undefined' && !!document.querySelector('.reduced-fx');
  const [font, setFont] = useState(ready);
  const [phase, setPhase] = useState<InkPhase>(() => {
    if (!enabled || reduced()) return 'still';
    if ((written.get(text) ?? 0) > Date.now() - REPEAT_MS) return 'hold';
    return 'write';
  });
  const [cycle, setCycle] = useState(0);
  // fonte ainda carregando: mostra o nome pronto e começa a escrever quando ela chegar
  useEffect(() => {
    if (!enabled || font) return;
    let alive = true;
    void preloadInkFont().then(() => alive && setFont(ready));
    return () => {
      alive = false;
    };
  }, [enabled, font]);
  const glyphs = enabled && phase !== 'still' && font ? layout(font, text) : null;
  useEffect(() => {
    if (!glyphs) return;
    if (phase === 'write') written.set(text, Date.now());
    const writeT = (glyphs.d.length - 1) * STEP + 0.85 + 0.2;
    const next: Record<Exclude<InkPhase, 'still'>, [InkPhase, number]> = { write: ['stamp', writeT], stamp: ['hold', STAMP], hold: ['fade', HOLD], fade: ['write', FADE] };
    const [to, sec] = next[phase as Exclude<InkPhase, 'still'>];
    const t = window.setTimeout(() => {
      if (reduced()) return setPhase('still');
      if (to === 'write') setCycle((c) => c + 1);
      setPhase(to);
    }, sec * 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, !!glyphs, text]);
  return { glyphs, swashDelay: Math.max(0, (glyphs?.d.length ?? 1) - 1) * STEP + DRAW, phase: glyphs ? phase : 'still', cycle };
}

/** O nome em SVG, no lugar do texto, enquanto se escreve (mesma linha de base e largura do texto). */
export function InkGlyphs({ g, done = false }: { g: Glyphs; done?: boolean }) {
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
      className={`nfw ${done ? 'nfw-done' : ''}`}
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
