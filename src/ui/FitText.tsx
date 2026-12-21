import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * Pedido 73: auto-fit de texto em caixa fixa. Diminui a fonte até caber; no mínimo legível,
 * quebra em até 2 linhas, só entre palavras (pedido 75: nunca no meio de uma palavra).
 */
export function fitElement(el: HTMLElement, min = 9) {
  const base = Number(el.dataset.fitBase || 0) || parseFloat(getComputedStyle(el).fontSize) || 14;
  el.dataset.fitBase = String(base);
  el.classList.remove('fit-wrap');
  let fs = base;
  el.style.fontSize = `${fs}px`;
  const over = () => el.scrollWidth > el.clientWidth + 1;
  // reduz em passos (no máximo ~30 medidas)
  while (over() && fs > min) {
    fs = Math.max(min, fs - Math.max(0.5, (fs - min) / 6));
    el.style.fontSize = `${fs}px`;
  }
  if (!over()) return;
  // pedido 75: nunca quebrar no meio de uma palavra. Uma palavra só: continua diminuindo.
  // Várias palavras: quebra entre palavras (2 linhas) e, se uma palavra ainda não couber, diminui mais.
  const words = (el.textContent ?? '').trim().split(/\s+/).length;
  if (words > 1) el.classList.add('fit-wrap');
  const floor = Math.max(6, min * 0.6);
  while (over() && fs > floor) {
    fs = Math.max(floor, fs - 0.5);
    el.style.fontSize = `${fs}px`;
  }
}

export function FitText({ children, min = 9, className = '', style, title }: { children: ReactNode; min?: number; className?: string; style?: CSSProperties; title?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const run = () => fitElement(el, min);
    run();
    // pedido 89: mede de novo quando as fontes terminam de carregar (a largura do nome muda)
    document.fonts?.ready.then(run).catch(() => undefined);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(run);
    ro.observe(el.parentElement ?? el);
    return () => ro.disconnect();
  }, [children, min]);
  return (
    <span ref={ref} className={`fit-text ${className}`} style={style} title={title}>
      {children}
    </span>
  );
}

/** Texto em SVG: largura estimada de uma linha (fonte serifada/sans, letras maiúsculas). */
export function svgFit(text: string, maxW: number, maxFont: number, minFont: number, spacing = 0): { lines: string[]; size: number } {
  const w = (t: string, s: number) => t.length * (s * 0.64 + spacing);
  let size = maxFont;
  while (size > minFont && w(text, size) > maxW) size -= 1;
  if (w(text, size) <= maxW) return { lines: [text], size };
  // 2 linhas: quebra no espaço mais perto do meio
  const words = text.split(' ');
  if (words.length > 1) {
    let best: [string, string] = [text, ''];
    let bestLen = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' ');
      const b = words.slice(i).join(' ');
      const l = Math.max(a.length, b.length);
      if (l < bestLen) { bestLen = l; best = [a, b]; }
    }
    let s2 = maxFont;
    const longest = best[0].length > best[1].length ? best[0] : best[1];
    while (s2 > minFont - 3 && w(longest, s2) > maxW) s2 -= 1;
    return { lines: best, size: s2 };
  }
  return { lines: [text], size: minFont };
}
