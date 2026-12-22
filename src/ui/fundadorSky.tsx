/**
 * Pedidos 95–97 — Mesa do Fundador "Noite da Fundação":
 *  - centro 1A "Constelação do clube": céu de meia-noite com nebulosa; o selo (coroa sobre cartas cruzadas) se traça
 *    estrela por estrela; a estrela principal é de lacre; Presidente, Madrinha e Sócio nomeados em ouro itálico.
 *  - borda 2A "Madeira celestial": ébano com marchetaria de estrelas e fases da lua em ouro, luas de madrepérola nos
 *    cantos, "Fundado em 2026" gravado junto da lua de baixo; estrelinhas piscando e luz correndo no filete de ouro.
 * Pedido 99 (desempenho no iPhone): tudo que é parado (céu, nebulosa, granulado, campo de estrelas, madeira, brilho
 * desfocado das linhas) é pintado UMA vez num canvas (bitmap em cache); por cima ficam só camadas leves e isoladas,
 * animadas com transform/opacity, sem filtro vivo.
 * Pedido 101: o selo é estampa grande e centralizada do feltro (atrás de tudo) e se acende a cada mão.
 * Animação em CSS (fundador.css, blocos "pedido 97"/"pedido 99"): ciclo de 16 s.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { SKY_SEAL, type SkyFit } from './tableLayout';

const W = 400;
const H = 500;
export const SKY_BAND = 20;
const SEG_STEP = 0.12; // s entre um traço e o próximo (o selo inteiro se desenha em ~2 s)

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type P = [number, number];
const rot = (p: P, c: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
function cardPts(cx: number, cy: number, w: number, h: number, deg: number): P[] {
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as P[]).map(([x, y]) => rot([cx + x, cy + y], [cx, cy], deg));
}
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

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

function useSize<T extends Element>() {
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
function Bitmap({ id, svg, className, style }: { id: string; svg: (w: number, h: number, pw: number, ph: number) => string; className: string; style?: React.CSSProperties }) {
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

/* ------------------------------------------------------------------ desenho */
const rnd = rng(95);
const FIELD = Array.from({ length: 260 }, () => {
  const t = rnd();
  const band = rnd() < 0.55;
  const x = band ? 40 + t * 320 + (rnd() - 0.5) * 120 : rnd() * W;
  const y = band ? 470 - t * 440 + (rnd() - 0.5) * 120 : rnd() * H;
  const big = rnd();
  return { x, y, rr: big > 0.97 ? 1.6 : big > 0.85 ? 1.05 : 0.5 + rnd() * 0.35, o: 0.25 + rnd() * 0.65, d: rnd() * 5 };
});
/** só ~18 estrelas piscam de verdade (camada animada); as outras ficam no bitmap */
const TWINKLE = FIELD.filter((s, i) => s.rr > 0.8 && i % 3 === 0).slice(0, 18);

function skySvg(pw: number, ph: number) {
  const stars = FIELD.filter((s) => !TWINKLE.includes(s))
    .map((s) => `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${s.rr.toFixed(2)}" fill="${s.rr > 1 ? '#fff3cf' : '#dfe6ff'}" opacity="${s.o.toFixed(2)}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>
<radialGradient id="sky" cx="46%" cy="40%" r="75%"><stop offset="0" stop-color="#1d2a5c"/><stop offset="0.45" stop-color="#111a3d"/><stop offset="0.8" stop-color="#090f26"/><stop offset="1" stop-color="#04060f"/></radialGradient>
<filter id="neb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.8  0 0 0 0 0.75  0 0 0 0 1  0 0 0 0.07 0"/></filter>
<radialGradient id="vig" cx="50%" cy="48%" r="70%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g filter="url(#neb)" opacity="0.9">
<ellipse cx="310" cy="90" rx="120" ry="70" fill="#7a1838" opacity="0.6"/><ellipse cx="250" cy="140" rx="120" ry="60" fill="#34399a" opacity="0.65"/>
<ellipse cx="100" cy="380" rx="130" ry="80" fill="#1a4a80" opacity="0.6"/><ellipse cx="200" cy="300" rx="170" ry="120" fill="#1b2660" opacity="0.4"/>
<ellipse cx="320" cy="420" rx="90" ry="55" fill="#4a1e60" opacity="0.55"/></g>
<path d="M-20 600 C120 470 160 330 420 40" stroke="#c9d2ff" stroke-width="70" opacity="0.045" fill="none" filter="url(#neb)"/>
<rect width="${W}" height="${H}" filter="url(#grain)"/>
${stars}
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;
}

// selo com centro em (0,0)
const CROWN: P[] = [[-62, 0], [-72, -58], [-34, -28], [0, -76], [34, -28], [72, -58], [62, 0]];
const C1 = cardPts(-26, 74, 64, 92, -20);
const C2 = cardPts(26, 74, 64, 92, 20);
const ORDER = [3, 4, 5, 6, 0, 1, 2];
const SEGS: [P, P][] = [];
for (let i = 0; i < ORDER.length; i++) SEGS.push([CROWN[ORDER[i]], CROWN[ORDER[(i + 1) % ORDER.length]]]);
for (const c of [C1, C2]) for (let i = 0; i < 4; i++) SEGS.push([c[i], c[(i + 1) % 4]]);
const NODES: P[] = [...CROWN, ...C1, ...C2];
const MAIN = CROWN[3];
const NAMED: { n: P; label: string; anchor: 'start' | 'middle' | 'end'; dx: number; dy: number }[] = [
  { n: CROWN[3], label: 'Presidente', anchor: 'start', dx: 15, dy: -6 },
  { n: CROWN[1], label: 'Madrinha', anchor: 'middle', dx: 4, dy: -15 },
  { n: CROWN[5], label: 'Sócio', anchor: 'start', dx: 9, dy: 15 },
];
const HEROES = NAMED.map((x) => x.n);
const DONE = SEGS.length * SEG_STEP;
const firstAt = (n: P) => {
  const k = SEGS.findIndex(([a, b]) => a === n || b === n);
  return k < 0 ? 0 : k + (SEGS[k][0] === n ? 0 : 1);
};

function haloSvg(bb: { x0: number; x1: number; y0: number; y1: number }, pw: number, ph: number) {
  const lines = SEGS.map(([a, b]) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${bb.x0} ${bb.y0} ${bb.x1 - bb.x0} ${bb.y1 - bb.y0}">
<defs><filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<g stroke="#f0d98c" stroke-width="6" stroke-linecap="round" filter="url(#g)">${lines}</g></svg>`;
}

/** abertura: desenho (~2 s) + nomes acesos + baixa para o brilho suave (ms, depois do atraso inicial) */
export const SKY_INTRO_MS = 4600;

/** Pedido 101/102: o selo é estampa do feltro — grande, centralizado, atrás de tudo. Só na abertura da partida
 *  (lead = atraso em ms, depois do carimbo do Fundador) ele acende forte e se desenha com os nomes; depois fica no
 *  brilho suave de fundo, sem nomes, até o fim (estado parado = esse brilho suave). */
export function FundadorSky({ lead }: { lead?: number }) {
  const { ref, size } = useSize<HTMLDivElement>();
  let f: SkyFit | null = null;
  if (size) {
    const bb = SKY_SEAL.labels;
    const m = 2 * (SKY_BAND + 10);
    const sc = Math.min(1.8, (size.w - m) / (bb.x1 - bb.x0), (size.h - m) / (bb.y1 - bb.y0));
    if (sc > 0.2) f = { x: size.w / 2 - ((bb.x0 + bb.x1) / 2) * sc, y: size.h / 2 - ((bb.y0 + bb.y1) / 2) * sc, scale: sc, labels: true };
  }
  return (
    <div ref={ref} className="fsky-root">
      <Bitmap id="fsky-bg" className="fsky" svg={(_w, _h, pw, ph) => skySvg(pw, ph)} />
      <svg className="fsky fsky-live" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
        {TWINKLE.map((s, i) => (
          <circle key={i} className="fsky-tw" cx={s.x} cy={s.y} r={s.rr + 0.25} fill={s.rr > 1 ? '#fff3cf' : '#dfe6ff'} opacity={s.o} style={{ animationDelay: `-${s.d}s` }} />
        ))}
        <g className="fsky-shoot">
          <path d="M318 74 L366 52" stroke="#fff3cf" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="318" cy="74" r="1.8" fill="#fff" />
        </g>
      </svg>
      {f && <Selo fit={f} lead={lead} />}
      <Moldura />
    </div>
  );
}

/* ------------------------------------------------------------------ centro: o selo se traçando */
function Selo({ fit, lead }: { fit: SkyFit; lead?: number }) {
  const L = (lead ?? 0) / 1000;
  const bb = fit.labels ? SKY_SEAL.labels : SKY_SEAL.plain;
  const sc = fit.scale;
  const box: React.CSSProperties = {
    left: fit.x + bb.x0 * sc,
    top: fit.y + bb.y0 * sc,
    width: (bb.x1 - bb.x0) * sc,
    height: (bb.y1 - bb.y0) * sc,
  };
  return (
    <>
      {/* brilho das linhas quando o selo se completa: imagem já desfocada, só a opacidade anima */}
      <Bitmap id={`fsky-halo-${fit.labels ? 'l' : 'p'}`} className={`fsky-halo ${lead !== undefined ? 'intro' : ''}`} style={{ ...box, animationDelay: `${f1(L + DONE)}s` }} svg={(_w, _h, pw, ph) => haloSvg(bb, pw, ph)} />
      <svg className={`fsky-seal ${lead !== undefined ? 'intro' : ''}`} style={box} viewBox={`${bb.x0} ${bb.y0} ${bb.x1 - bb.x0} ${bb.y1 - bb.y0}`} aria-hidden>
        <defs>
          <radialGradient id="fsky-star">
            <stop offset="0" stopColor="#fffbe8" />
            <stop offset="0.35" stopColor="#f0d98c" stopOpacity="0.85" />
            <stop offset="1" stopColor="#d1aa55" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fsky-wax">
            <stop offset="0" stopColor="#ffd6dc" />
            <stop offset="0.25" stopColor="#ff4a62" />
            <stop offset="0.6" stopColor="#e0314d" stopOpacity="0.8" />
            <stop offset="1" stopColor="#a3122c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* linhas: traço com pathLength=1; parado = completo (a animação só o redesenha por cima) */}
        <g className="fsky-lines" style={{ animationDelay: `${f1(L)}s` }} stroke="#e6c877" strokeWidth="1.3" strokeLinecap="round" fill="none">
          {SEGS.map(([a, b], i) => (
            <path key={i} className="fsky-seg" pathLength={1} d={`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`} style={{ animationDelay: `${f1(L + i * SEG_STEP)}s` }} />
          ))}
        </g>
        <g className="fsky-stars" style={{ animationDelay: `${f1(L)}s` }}>
        {NODES.map((n, i) => {
          const hero = HEROES.includes(n);
          const isMain = n === MAIN;
          return (
            <g key={i} transform={`translate(${f1(n[0])} ${f1(n[1])})`}>
              <g className={`fsky-node ${hero ? 'hero' : ''}`} style={{ animationDelay: `${f1(L + firstAt(n) * SEG_STEP)}s` }}>
                <circle r={isMain ? 15 : hero ? 11 : 7} fill={isMain ? 'url(#fsky-wax)' : 'url(#fsky-star)'} />
                <circle r={isMain ? 2.8 : hero ? 2.3 : 1.6} fill={isMain ? '#fff0f2' : '#fffbea'} />
                {hero && <path d="M0 -14 L0.8 -0.8 L14 0 L0.8 0.8 L0 14 L-0.8 0.8 L-14 0 L-0.8 -0.8 Z" fill={isMain ? '#ffd0d8' : '#fff6d6'} opacity="0.85" />}
              </g>
            </g>
          );
        })}
        </g>
        {fit.labels &&
          NAMED.map(({ n, label, anchor, dx, dy }) => (
            <text
              key={label}
              className="fsky-name"
              x={n[0] + dx}
              y={n[1] + dy}
              textAnchor={anchor}
              fontFamily="'Playfair Display', Georgia, serif"
              fontStyle="italic"
              fontSize="10.5"
              letterSpacing="0.3"
              fill={n === MAIN ? '#ffb3bf' : '#f0d98c'}
              style={{ animationDelay: `${f1(L + firstAt(n) * SEG_STEP + 0.3)}s` }}
            >
              {label}
            </text>
          ))}
      </svg>
    </>
  );
}

/* ------------------------------------------------------------------ borda */
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

function along(w: number, h: number, r: number, b: number, step: number) {
  const out: { x: number; y: number; side: 't' | 'r' | 'b' | 'l' }[] = [];
  const m = b / 2;
  const run = (len: number, f: (t: number) => void) => {
    const n = Math.max(1, Math.floor((len - 2 * r - 24) / step));
    const s = (len - 2 * r - 24) / n;
    for (let i = 0; i <= n; i++) f(r + 12 + i * s);
  };
  run(w, (t) => out.push({ x: t, y: m, side: 't' }));
  run(w, (t) => out.push({ x: w - t, y: h - m, side: 'b' }));
  run(h, (t) => out.push({ x: w - m, y: t, side: 'r' }));
  run(h, (t) => out.push({ x: m, y: h - t, side: 'l' }));
  return out;
}

const star4 = (s: number, fill: string) => {
  const k = s * 0.22;
  return `<path d="M0 ${-s} L${k} ${-k} L${s} 0 L${k} ${k} L0 ${s} L${-k} ${k} L${-s} 0 L${-k} ${-k} Z" fill="${fill}" stroke="#1a0c04" stroke-width="0.5"/>`;
};

function frameGeo(w: number, h: number, r: number) {
  const B = SKY_BAND;
  const plate = { x: w / 2, y: h - B / 2 };
  const pts = along(w, h, r, B, 30).filter((p) => !(p.side === 'b' && Math.abs(p.x - plate.x) < 62));
  // no máx. 8 estrelas com brilho animado
  const flares = pts.filter((_, i) => i % 3 === 0 && i % 2 === 0).filter((_, k, a) => k % Math.max(1, Math.ceil(a.length / 8)) === 0);
  return { B, plate, pts, flares };
}

function madeiraSvg(w: number, h: number, r: number, pw: number, ph: number) {
  const { B, plate, pts } = frameGeo(w, h, r);
  const ring = rr(0, 0, w, h, r) + ' ' + rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B));
  const hClip = `M0 0 H${w} L${w - B} ${B} H${B} Z M0 ${h} H${w} L${w - B} ${h - B} H${B} Z`;
  const vClip = `M0 0 L${B} ${B} V${h - B} L0 ${h} Z M${w} 0 L${w - B} ${B} V${h - B} L${w} ${h} Z`;
  const phases = [0.3, 0.5, 0.72, 1, 0.72, 0.5, 0.3];
  let ph2 = 0;
  const marq = pts
    .map((p, i) => {
      const kind = i % 3;
      const t = `<g transform="translate(${f1(p.x)} ${f1(p.y)})">`;
      if (kind === 1) {
        const f = phases[ph2++ % phases.length];
        return `${t}<circle r="4.2" fill="url(#g)" stroke="#1a0c04" stroke-width="0.5"/>${f < 1 ? `<circle cx="${f1(-8.6 * f)}" r="4.4" fill="#1d0d06"/>` : ''}<circle r="4.2" fill="none" stroke="#d1aa55" stroke-width="0.5" opacity="0.55"/></g>`;
      }
      return `${t}${kind === 0 ? star4(5.6, 'url(#g)') : '<circle r="1.3" fill="#f0d98c"/>'}</g>`;
    })
    .join('');
  const corners = [[B * 0.85, B * 0.85, 0], [w - B * 0.85, B * 0.85, 90], [w - B * 0.85, h - B * 0.85, 180], [B * 0.85, h - B * 0.85, 270]]
    .map(
      ([x, y, d]) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${d})">
<circle r="11.5" fill="#000" opacity="0.5" filter="url(#fl)"/><circle r="10.5" fill="url(#g)" stroke="#1a0c04" stroke-width="0.6"/><circle r="8.2" fill="url(#pearl)"/>
<circle cx="2.2" cy="-1.6" r="1.6" fill="#b9c0d8" opacity="0.6"/><circle cx="-2.4" cy="2.2" r="1.1" fill="#b9c0d8" opacity="0.5"/><circle cx="-1" cy="-3.4" r="0.8" fill="#b9c0d8" opacity="0.5"/>
<path d="M-5.5 -5.5 A8 8 0 0 1 3 -7.6" fill="none" stroke="#fff" stroke-width="1" opacity="0.8"/>
${[30, 60].map((a) => `<g transform="rotate(${a}) translate(0 -15.5)">${star4(2.6, '#f0d98c')}</g>`).join('')}</g>`,
    )
    .join('');
  const grainM = '<feColorMatrix values="0.34 0 0 0 0.02  0.15 0 0 0 0.008  0.08 0 0 0 0.004  0 0 0 0 1"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${w} ${h}">
<defs>
<clipPath id="ring"><path d="${ring}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath>
<clipPath id="hc"><path d="${hClip}"/></clipPath><clipPath id="vc"><path d="${vClip}"/></clipPath>
<filter id="grH" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.32" numOctaves="3" seed="11"/>${grainM}</filter>
<filter id="grV" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.32 0.008" numOctaves="3" seed="5"/>${grainM}</filter>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset="0.45" stop-color="#d9b45e"/><stop offset="1" stop-color="#8a6418"/></linearGradient>
<radialGradient id="pearl" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.45" stop-color="#e4e2f2"/><stop offset="0.75" stop-color="#c9d8e6"/><stop offset="1" stop-color="#9aa6c8"/></radialGradient>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
<filter id="fl" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="in" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<path d="${rr(B - 2, B - 2, w - 2 * B + 4, h - 2 * B + 4, Math.max(4, r - B + 2))}" fill="none" stroke="#000" stroke-width="8" opacity="0.6" filter="url(#in)"/>
<g clip-path="url(#ring)">
<rect width="${w}" height="${h}" fill="#1a0b05"/>
<g clip-path="url(#hc)"><rect width="${w}" height="${h}" filter="url(#grH)"/></g>
<g clip-path="url(#vc)"><rect width="${w}" height="${h}" filter="url(#grV)"/></g>
<g stroke="#0a0402" stroke-width="0.8" opacity="0.8"><line x1="0" y1="0" x2="${B}" y2="${B}"/><line x1="${w}" y1="0" x2="${w - B}" y2="${B}"/><line x1="0" y1="${h}" x2="${B}" y2="${h - B}"/><line x1="${w}" y1="${h}" x2="${w - B}" y2="${h - B}"/></g>
<rect width="${w}" height="${h}" fill="url(#shade)"/>
</g>
<path d="${rr(3, 3, w - 6, h - 6, r - 3)}" fill="none" stroke="url(#g)" stroke-width="1"/>
<path d="${rr(B - 3, B - 3, w - 2 * B + 6, h - 2 * B + 6, Math.max(4, r - B + 3))}" fill="none" stroke="url(#g)" stroke-width="1"/>
<path d="${rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B))}" fill="none" stroke="#d1aa55" stroke-width="1.6"/>
<path d="${rr(0.5, 0.5, w - 1, h - 1, r)}" fill="none" stroke="#000" stroke-width="1"/>
${marq}
<g transform="translate(${f1(plate.x - 46)} ${f1(plate.y)})"><circle r="5.2" fill="url(#g)" stroke="#1a0c04" stroke-width="0.5"/><circle cx="1.4" cy="-1" r="1.1" fill="#b08a34" opacity="0.6"/><circle cx="-1.6" cy="1.6" r="0.8" fill="#b08a34" opacity="0.5"/></g>
<g font-family="Georgia, 'Times New Roman', serif" font-size="7.2" font-weight="700" letter-spacing="1.4" text-anchor="middle">
<text x="${f1(plate.x + 8)}" y="${f1(plate.y + 3.2)}" fill="#000" opacity="0.75">FUNDADO EM 2026</text><text x="${f1(plate.x + 8)}" y="${f1(plate.y + 2.6)}" fill="#e2c172">FUNDADO EM 2026</text></g>
${corners}
</svg>`;
}

function Moldura() {
  const { ref, size } = useSize<HTMLDivElement>();
  const r = 34;
  const geo = size ? frameGeo(size.w, size.h, r) : null;
  const run = (len: number) => Math.max(0, len - 2 * r - 70);
  return (
    <div ref={ref} className="fsky-frame">
      {size && <Bitmap id={`fsky-wood-${r}`} className="fsky-wood" svg={(w, h, pw, ph) => madeiraSvg(w, h, r, pw, ph)} />}
      {size && geo && (
        <>
          <svg className="fsky-flares" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
            <defs>
              <radialGradient id="fsky-fl">
                <stop offset="0" stopColor="#fff4cf" stopOpacity="0.8" />
                <stop offset="1" stopColor="#fff4cf" stopOpacity="0" />
              </radialGradient>
            </defs>
            {geo.flares.map((p, i) => (
              <g key={i} transform={`translate(${f1(p.x)} ${f1(p.y)})`}>
                <g className="fsky-flare" style={{ animationDelay: `-${(i * 1.37) % 4}s` }}>
                  <circle r="7" fill="url(#fsky-fl)" />
                  <path d="M0 -9 L0.6 -0.6 L9 0 L0.6 0.6 L0 9 L-0.6 0.6 L-9 0 L-0.6 -0.6 Z" fill="#fffbe8" />
                </g>
              </g>
            ))}
          </svg>
          {/* luz correndo no filete: 4 brilhos (um por lado) só com transform/opacity */}
          <i className="fsky-glint h" style={{ left: r, top: 0.5, ['--d' as string]: `${run(size.w)}px` } as React.CSSProperties} />
          <i className="fsky-glint v" style={{ left: size.w - 5.5, top: r, animationDelay: '2.25s', ['--d' as string]: `${run(size.h)}px` } as React.CSSProperties} />
          <i className="fsky-glint h" style={{ left: size.w - r - 70, top: size.h - 5.5, animationDelay: '4.5s', ['--d' as string]: `${-run(size.w)}px` } as React.CSSProperties} />
          <i className="fsky-glint v" style={{ left: 0.5, top: size.h - r - 70, animationDelay: '6.75s', ['--d' as string]: `${-run(size.h)}px` } as React.CSSProperties} />
        </>
      )}
    </div>
  );
}
