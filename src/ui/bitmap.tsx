/**
 * Pedido 99: camadas paradas e pesadas (filtros SVG: desfoque, granulado, veio) pintadas UMA vez num canvas, em cache
 * por conteúdo+tamanho. Por cima, só camadas leves animadas com transform/opacity.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';

/* ------------------------------------------------------------------ bitmap em cache */
const cache = new Map<string, Promise<HTMLCanvasElement>>();
function raster(key: string, svg: () => string, pw: number, ph: number) {
  const k = `${key}|${pw}x${ph}`;
  let p = cache.get(k);
  if (!p) {
    p = new Promise<HTMLCanvasElement>((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = pw;
        c.height = ph;
        c.getContext('2d')?.drawImage(img, 0, 0, pw, ph);
        res(c);
      };
      img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg());
    });
    p.catch(() => cache.delete(k));
    if (cache.size >= 12) cache.delete(cache.keys().next().value as string);
    cache.set(k, p);
  }
  return p;
}

export function useSize<T extends Element>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const b = el.getBoundingClientRect();
      const w = Math.round(b.width);
      const h = Math.round(b.height);
      if (w > 0 && h > 0) setSize((o) => (o && o.w === w && o.h === h ? o : { w, h }));
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, size };
}

/** canvas pintado uma vez a partir de um SVG (com os filtros pesados), no tamanho em que aparece */
export function Bitmap({ id, svg, className, style }: { id: string; svg: (w: number, h: number, pw: number, ph: number) => string; className: string; style?: React.CSSProperties }) {
  const { ref, size } = useSize<HTMLCanvasElement>();
  useEffect(() => {
    if (!size) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(size.w * dpr);
    const ph = Math.round(size.h * dpr);
    let live = true;
    raster(`${id}|${size.w}x${size.h}`, () => svg(size.w, size.h, pw, ph), pw, ph)
      .then((c) => {
        const el = ref.current;
        if (!live || !el) return;
        el.width = pw;
        el.height = ph;
        el.getContext('2d')?.drawImage(c, 0, 0);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, id]);
  return <canvas ref={ref} className={className} style={style} aria-hidden />;
}

