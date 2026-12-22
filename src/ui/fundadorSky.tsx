/**
 * Pedidos 95–97 — Mesa do Fundador "Noite da Fundação":
 *  - centro 1A "Constelação do clube": céu de meia-noite com nebulosa; o selo (coroa sobre cartas cruzadas) se traça
 *    estrela por estrela; a estrela principal é de lacre; Presidente, Madrinha e Sócio nomeados em ouro itálico.
 *  - borda 2A "Madeira celestial": ébano com marchetaria de estrelas e fases da lua em ouro, luas de madrepérola nos
 *    cantos, "Fundado em 2026" gravado junto da lua de baixo; estrelinhas piscando e luz correndo no filete de ouro.
 * Animação em CSS (fundador.css, bloco "pedido 97"): ciclo de 16 s — traça (≈5 s), fica aceso, esmaece e recomeça.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type React from 'react';

const W = 400;
const H = 500;
export const SKY_BAND = 20;
const SEG_STEP = 0.32; // s entre um traço e o próximo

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

export function FundadorSky() {
  return (
    <>
      <Constelacao />
      <Moldura />
    </>
  );
}

/* ------------------------------------------------------------------ centro */
function Constelacao() {
  const u = useId().replace(/:/g, '');
  const r = rng(95);
  const field = Array.from({ length: 260 }, () => {
    const t = r();
    const band = r() < 0.55;
    const x = band ? 40 + t * 320 + (r() - 0.5) * 120 : r() * W;
    const y = band ? 470 - t * 440 + (r() - 0.5) * 120 : r() * H;
    const big = r();
    return { x, y, rr: big > 0.97 ? 1.6 : big > 0.85 ? 1.05 : 0.5 + r() * 0.35, o: 0.25 + r() * 0.65, d: r() * 5 };
  });
  const sx = 194;
  const sy = 258;
  const crown: P[] = [[sx - 62, sy], [sx - 72, sy - 58], [sx - 34, sy - 28], [sx, sy - 76], [sx + 34, sy - 28], [sx + 72, sy - 58], [sx + 62, sy]];
  const c1 = cardPts(sx - 26, sy + 74, 64, 92, -20);
  const c2 = cardPts(sx + 26, sy + 74, 64, 92, 20);
  // ordem do traço: começa na estrela principal (topo da coroa) e desce pelos dois lados; depois as cartas
  const order = [3, 4, 5, 6, 0, 1, 2];
  const segs: [P, P][] = [];
  for (let i = 0; i < order.length; i++) segs.push([crown[order[i]], crown[order[(i + 1) % order.length]]]);
  for (const c of [c1, c2]) for (let i = 0; i < 4; i++) segs.push([c[i], c[(i + 1) % 4]]);
  const nodes: P[] = [...crown, ...c1, ...c2];
  const first = (n: P) => {
    const k = segs.findIndex(([a, b]) => a === n || b === n);
    return k < 0 ? 0 : k + (segs[k][0] === n ? 0 : 1);
  };
  const main = crown[3];
  const named: { n: P; label: string; anchor: 'start' | 'middle' | 'end'; dx: number; dy: number }[] = [
    { n: crown[3], label: 'Presidente', anchor: 'start', dx: 15, dy: -6 },
    { n: crown[1], label: 'Madrinha', anchor: 'middle', dx: 4, dy: -15 },
    { n: crown[5], label: 'Sócio', anchor: 'start', dx: 9, dy: 15 },
  ];
  const heroes = named.map((x) => x.n);
  const done = segs.length * SEG_STEP;
  return (
    <svg className="fsky" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`sky${u}`} cx="46%" cy="40%" r="75%">
          <stop offset="0" stopColor="#1d2a5c" />
          <stop offset="0.45" stopColor="#111a3d" />
          <stop offset="0.8" stopColor="#090f26" />
          <stop offset="1" stopColor="#04060f" />
        </radialGradient>
        <filter id={`neb${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <filter id={`glow${u}`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id={`grain${u}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.8  0 0 0 0 0.75  0 0 0 0 1  0 0 0 0.07 0" />
        </filter>
        <radialGradient id={`star${u}`}>
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#f0d98c" stopOpacity="0.85" />
          <stop offset="1" stopColor="#d1aa55" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`wax${u}`}>
          <stop offset="0" stopColor="#ffd6dc" />
          <stop offset="0.25" stopColor="#ff4a62" />
          <stop offset="0.6" stopColor="#e0314d" stopOpacity="0.8" />
          <stop offset="1" stopColor="#a3122c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`line${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d98c" />
          <stop offset="1" stopColor="#b08a34" />
        </linearGradient>
        <radialGradient id={`vig${u}`} cx="50%" cy="48%" r="70%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky${u})`} />
      <g filter={`url(#neb${u})`} opacity="0.9" className="fsky-neb">
        <ellipse cx="310" cy="90" rx="120" ry="70" fill="#7a1838" opacity="0.6" />
        <ellipse cx="250" cy="140" rx="120" ry="60" fill="#34399a" opacity="0.65" />
        <ellipse cx="100" cy="380" rx="130" ry="80" fill="#1a4a80" opacity="0.6" />
        <ellipse cx="200" cy="300" rx="170" ry="120" fill="#1b2660" opacity="0.4" />
        <ellipse cx="320" cy="420" rx="90" ry="55" fill="#4a1e60" opacity="0.55" />
      </g>
      <path d="M-20 600 C120 470 160 330 420 40" stroke="#c9d2ff" strokeWidth="70" opacity="0.045" fill="none" filter={`url(#neb${u})`} />
      <rect width={W} height={H} filter={`url(#grain${u})`} />
      {field.map((s, i) => (
        <circle key={i} className="fsky-tw" cx={s.x} cy={s.y} r={s.rr} fill={s.rr > 1 ? '#fff3cf' : '#dfe6ff'} opacity={s.o} style={{ animationDelay: `-${s.d}s` }} />
      ))}
      {/* brilho das linhas quando o selo se completa */}
      <g className="fsky-halo" stroke="#f0d98c" strokeWidth="6" filter={`url(#glow${u})`} style={{ animationDelay: `${done}s` } as React.CSSProperties}>
        {segs.map(([a, b], i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}
      </g>
      {/* linhas do selo, uma depois da outra */}
      <g stroke={`url(#line${u})`} strokeWidth="1.3" strokeLinecap="round">
        {segs.map(([a, b], i) => (
          <line key={i} className="fsky-seg" pathLength={1} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} style={{ animationDelay: `${i * SEG_STEP}s` }} />
        ))}
      </g>
      {/* estrelas do selo acendendo quando a linha chega */}
      {nodes.map((n, i) => {
        const hero = heroes.includes(n);
        const isMain = n === main;
        return (
          <g key={i} transform={`translate(${n[0]} ${n[1]})`}>
            <g className={`fsky-node ${hero ? 'hero' : ''}`} style={{ animationDelay: `${first(n) * SEG_STEP}s` }}>
              <circle r={isMain ? 15 : hero ? 11 : 7} fill={isMain ? `url(#wax${u})` : `url(#star${u})`} />
              <circle r={isMain ? 2.8 : hero ? 2.3 : 1.6} fill={isMain ? '#fff0f2' : '#fffbea'} />
              {hero && <path d="M0 -14 L0.8 -0.8 L14 0 L0.8 0.8 L0 14 L-0.8 0.8 L-14 0 L-0.8 -0.8 Z" fill={isMain ? '#ffd0d8' : '#fff6d6'} opacity="0.85" />}
            </g>
          </g>
        );
      })}
      {/* nomes discretos das três estrelas principais */}
      {named.map(({ n, label, anchor, dx, dy }) => (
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
          fill={n === main ? '#ffb3bf' : '#f0d98c'}
          style={{ animationDelay: `${first(n) * SEG_STEP + 0.3}s` }}
        >
          {label}
        </text>
      ))}
      {/* estrela cadente de vez em quando */}
      <g className="fsky-shoot">
        <path d="M318 74 L366 52" stroke="#fff3cf" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="318" cy="74" r="1.8" fill="#fff" />
      </g>
      <rect width={W} height={H} fill={`url(#vig${u})`} />
    </svg>
  );
}

/* ------------------------------------------------------------------ borda */
function useBox() {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; r: number } | null>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const read = () => {
      const b = el.getBoundingClientRect();
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 30;
      setBox({ w: Math.round(b.width), h: Math.round(b.height), r: Math.min(r, 40) });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, box };
}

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

function Star4({ s = 6, fill }: { s?: number; fill: string }) {
  const k = s * 0.22;
  return <path d={`M0 ${-s} L${k} ${-k} L${s} 0 L${k} ${k} L0 ${s} L${-k} ${k} L${-s} 0 L${-k} ${-k} Z`} fill={fill} stroke="#1a0c04" strokeWidth="0.5" />;
}

function Moldura() {
  const { ref, box } = useBox();
  return (
    <svg ref={ref} className="fsky-frame" width="100%" height="100%" viewBox={box ? `0 0 ${box.w} ${box.h}` : '0 0 10 10'} aria-hidden>
      {box && <Madeira {...box} />}
    </svg>
  );
}

function Madeira({ w, h, r }: { w: number; h: number; r: number }) {
  const u = useId().replace(/:/g, '');
  const B = SKY_BAND;
  const ring = rr(0, 0, w, h, r) + ' ' + rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B));
  // "Fundado em 2026" gravado no meio da faixa de baixo, ao lado de uma lua cheia: lá não vai marchetaria
  const plate = { x: w / 2, y: h - B / 2 };
  const pts = along(w, h, r, B, 30).filter((p) => !(p.side === 'b' && Math.abs(p.x - plate.x) < 62));
  const phases = [0.3, 0.5, 0.72, 1, 0.72, 0.5, 0.3];
  let ph = 0;
  const hClip = `M0 0 H${w} L${w - B} ${B} H${B} Z M0 ${h} H${w} L${w - B} ${h - B} H${B} Z`;
  const vClip = `M0 0 L${B} ${B} V${h - B} L0 ${h} Z M${w} 0 L${w - B} ${B} V${h - B} L${w} ${h} Z`;
  const per = 2 * (w + h);
  return (
    <>
      <defs>
        <clipPath id={`ring${u}`}>
          <path d={ring} clipRule="evenodd" fillRule="evenodd" />
        </clipPath>
        <clipPath id={`hc${u}`}><path d={hClip} /></clipPath>
        <clipPath id={`vc${u}`}><path d={vClip} /></clipPath>
        <filter id={`grH${u}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.32" numOctaves="3" seed="11" />
          <feColorMatrix values="0.34 0 0 0 0.02  0.15 0 0 0 0.008  0.08 0 0 0 0.004  0 0 0 0 1" />
        </filter>
        <filter id={`grV${u}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.32 0.008" numOctaves="3" seed="5" />
          <feColorMatrix values="0.34 0 0 0 0.02  0.15 0 0 0 0.008  0.08 0 0 0 0.004  0 0 0 0 1" />
        </filter>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.45" stopColor="#d9b45e" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
        <radialGradient id={`pearl${u}`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.45" stopColor="#e4e2f2" />
          <stop offset="0.75" stopColor="#c9d8e6" />
          <stop offset="1" stopColor="#9aa6c8" />
        </radialGradient>
        <linearGradient id={`shade${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <filter id={`fl${u}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={`in${u}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <path d={rr(B - 2, B - 2, w - 2 * B + 4, h - 2 * B + 4, Math.max(4, r - B + 2))} fill="none" stroke="#000" strokeWidth="8" opacity="0.6" filter={`url(#in${u})`} />
      <g clipPath={`url(#ring${u})`}>
        <rect width={w} height={h} fill="#1a0b05" />
        <g clipPath={`url(#hc${u})`}><rect width={w} height={h} filter={`url(#grH${u})`} /></g>
        <g clipPath={`url(#vc${u})`}><rect width={w} height={h} filter={`url(#grV${u})`} /></g>
        <g stroke="#0a0402" strokeWidth="0.8" opacity="0.8">
          <line x1="0" y1="0" x2={B} y2={B} /><line x1={w} y1="0" x2={w - B} y2={B} />
          <line x1="0" y1={h} x2={B} y2={h - B} /><line x1={w} y1={h} x2={w - B} y2={h - B} />
        </g>
        <rect width={w} height={h} fill={`url(#shade${u})`} />
      </g>
      {/* filetes de ouro embutidos */}
      <path d={rr(3, 3, w - 6, h - 6, r - 3)} fill="none" stroke={`url(#g${u})`} strokeWidth="1" />
      <path d={rr(B - 3, B - 3, w - 2 * B + 6, h - 2 * B + 6, Math.max(4, r - B + 3))} fill="none" stroke={`url(#g${u})`} strokeWidth="1" />
      <path d={rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B))} fill="none" stroke="#d1aa55" strokeWidth="1.6" />
      <path d={rr(0.5, 0.5, w - 1, h - 1, r)} fill="none" stroke="#000" strokeWidth="1" />
      {/* luz correndo no ouro */}
      <path
        className="fsky-sweep"
        d={rr(3, 3, w - 6, h - 6, r - 3)}
        fill="none"
        stroke="#fff8dc"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={`70 ${per}`}
        filter={`url(#fl${u})`}
        style={{ ['--per' as string]: `${per + 70}` } as React.CSSProperties}
      />
      {/* marchetaria */}
      {pts.map((p, i) => {
        const kind = i % 3;
        if (kind === 1) {
          const f = phases[ph++ % phases.length];
          return (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <circle r="4.2" fill={`url(#g${u})`} stroke="#1a0c04" strokeWidth="0.5" />
              {f < 1 && <circle cx={-8.6 * f} r="4.4" fill="#1d0d06" />}
              <circle r="4.2" fill="none" stroke="#d1aa55" strokeWidth="0.5" opacity="0.55" />
            </g>
          );
        }
        const tw = kind === 0 && i % 2 === 0;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={tw ? 'fsky-btw' : ''} style={{ animationDelay: `-${(i * 0.73) % 4}s` }}>
            {kind === 0 ? <Star4 s={5.6} fill={`url(#g${u})`} /> : <circle r="1.3" fill="#f0d98c" />}
            {tw && (
              <g className="fsky-flare" style={{ animationDelay: `-${(i * 0.73) % 4}s` }}>
                <circle r="5" fill="#fff4cf" opacity="0.55" filter={`url(#fl${u})`} />
                <path d="M0 -9 L0.6 -0.6 L9 0 L0.6 0.6 L0 9 L-0.6 0.6 L-9 0 L-0.6 -0.6 Z" fill="#fffbe8" />
              </g>
            )}
          </g>
        );
      })}
      {/* lua cheia + "Fundado em 2026" gravado na madeira */}
      <g transform={`translate(${plate.x - 46} ${plate.y})`}>
        <circle r="5.2" fill={`url(#g${u})`} stroke="#1a0c04" strokeWidth="0.5" />
        <circle cx="1.4" cy="-1" r="1.1" fill="#b08a34" opacity="0.6" />
        <circle cx="-1.6" cy="1.6" r="0.8" fill="#b08a34" opacity="0.5" />
      </g>
      <g fontFamily="Georgia, 'Times New Roman', serif" fontSize="7.2" fontWeight="700" letterSpacing="1.4" textAnchor="middle">
        <text x={plate.x + 8} y={plate.y + 3.2} fill="#000" opacity="0.75">FUNDADO EM 2026</text>
        <text x={plate.x + 8} y={plate.y + 2.6} fill="#e2c172">FUNDADO EM 2026</text>
      </g>
      {/* cantos: lua cheia de madrepérola num aro de ouro */}
      {[[B * 0.85, B * 0.85, 0], [w - B * 0.85, B * 0.85, 90], [w - B * 0.85, h - B * 0.85, 180], [B * 0.85, h - B * 0.85, 270]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${d})`}>
          <circle r="11.5" fill="#000" opacity="0.5" filter={`url(#fl${u})`} />
          <circle r="10.5" fill={`url(#g${u})`} stroke="#1a0c04" strokeWidth="0.6" />
          <circle r="8.2" fill={`url(#pearl${u})`} />
          <circle cx="2.2" cy="-1.6" r="1.6" fill="#b9c0d8" opacity="0.6" />
          <circle cx="-2.4" cy="2.2" r="1.1" fill="#b9c0d8" opacity="0.5" />
          <circle cx="-1" cy="-3.4" r="0.8" fill="#b9c0d8" opacity="0.5" />
          <path d="M-5.5 -5.5 A8 8 0 0 1 3 -7.6" fill="none" stroke="#fff" strokeWidth="1" opacity="0.8" />
          {[30, 60].map((a) => (
            <g key={a} transform={`rotate(${a}) translate(0 -15.5)`}>
              <Star4 s={2.6} fill="#f0d98c" />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
