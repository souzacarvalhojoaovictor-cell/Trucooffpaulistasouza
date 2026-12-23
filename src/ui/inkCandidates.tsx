import { useEffect, useState, type CSSProperties } from 'react';
import { InkGlyphs, STEP, DRAW, type Glyphs } from './inkWrite';

/**
 * Pedido 117 (folha): fontes de assinatura com floreios desenhados pelo próprio autor (variantes OpenType).
 * Todas OFL (Google Fonts) — livres, não só de uso pessoal.
 */
export const CANDIDATES = [
  { id: 'estonia', name: 'Estonia', file: 'Estonia-Regular.ttf', tag: 'ss01', note: 'maiúsculas com laços (ss01)' },
  { id: 'waterfall', name: 'Waterfall', file: 'Waterfall-Regular.ttf', tag: 'ss03', note: 'maiúsculas de pincel com cauda (ss03)' },
  { id: 'moondance', name: 'Moon Dance', file: 'MoonDance-Regular.ttf', tag: 'ss01', note: 'maiúsculas com entrada longa (ss01)' },
] as const;
type Font = import('opentype.js').Font;
const fonts = new Map<string, Promise<Font | null>>();
function loadCand(file: string) {
  let p = fonts.get(file);
  if (!p) {
    p = Promise.all([import('opentype.js'), fetch(`${import.meta.env.BASE_URL}fonts/cand/${file}`).then((r) => r.arrayBuffer())])
      .then(([ot, buf]) => ot.parse(buf))
      .catch(() => null);
    fonts.set(file, p);
  }
  return p;
}
function subsOf(font: Font, tag: string): Map<number, number> {
  const m = new Map<number, number>();
  const sub = font.substitution as unknown as { getSingle(t: string, s: string, l: string): { sub: number; by: number }[]; getAlternates(t: string, s: string, l: string): { sub: number; by: number[] }[] };
  for (const sc of ['latn', 'DFLT']) {
    try { for (const s of sub.getSingle(tag, sc, 'dflt') ?? []) if (!m.has(s.sub)) m.set(s.sub, s.by); } catch { /* sem a tabela */ }
    try { for (const s of sub.getAlternates(tag, sc, 'dflt') ?? []) if (!m.has(s.sub)) m.set(s.sub, s.by[0]); } catch { /* sem a tabela */ }
  }
  return m;
}
/** Contornos do nome: inicial de cada palavra trocada pela variante com floreio da própria fonte. */
function layoutCand(font: Font, text: string, tag: string): Glyphs {
  const SIZE = 100;
  const s = SIZE / font.unitsPerEm;
  const m = subsOf(font, tag);
  const gl = font.stringToGlyphs(text).map((g, i) => {
    const first = i === 0 || text[i - 1] === ' ';
    return first && /\p{Lu}/u.test(text[i]) && m.has(g.index) ? font.glyphs.get(m.get(g.index)!) : g;
  });
  const d: string[] = [];
  let x = 0;
  gl.forEach((g, i) => {
    const pd = g.getPath(x, 0, SIZE).toPathData(1);
    if (pd) d.push(pd);
    x += (g.advanceWidth ?? 0) * s;
    if (i < gl.length - 1) x += font.getKerningValue(g, gl[i + 1]) * s;
  });
  return { d, w: x, asc: font.ascender * s, desc: font.descender * s };
}

/** Nome escrito letra por letra numa fonte candidata (fica em SVG depois de escrito). */
export function CandName({ file, tag, text, size }: { file: string; tag: string; text: string; size: number }) {
  const [g, setG] = useState<Glyphs | null>(null);
  useEffect(() => {
    let alive = true;
    void loadCand(file).then((f) => alive && f && setG(layoutCand(f, text, tag)));
    return () => {
      alive = false;
    };
  }, [file, tag, text]);
  return (
    <span className="cand-name" style={{ fontSize: size, ['--step' as string]: `${STEP}s`, ['--draw' as string]: `${DRAW}s` } as CSSProperties}>
      {g ? <InkGlyphs g={g} /> : <span style={{ opacity: 0.3 }}>…</span>}
    </span>
  );
}
