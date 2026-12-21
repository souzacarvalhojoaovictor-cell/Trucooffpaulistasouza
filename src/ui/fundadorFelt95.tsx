/**
 * Pedido 95 — Mesa do Fundador, PASSO 1: só o centro/feltro (borda atual mantida). Conceitos para a folha de
 * aprovação; ligados só por localStorage 'truco-offline:fund95' = 'A' | 'B' | 'A2' | 'B2' (2 = quadro da animação).
 * 1A "Constelação do clube": céu de meia-noite com nebulosa; o selo (coroa sobre cartas cruzadas) em constelação.
 * 1B "Cofre do clube": porta de cofre redonda em ouro envelhecido, brilho vazando pelas frestas.
 */
import { useEffect, useId, useRef, useState } from 'react';

export function felt95(): string | null {
  try {
    return localStorage.getItem('truco-offline:fund95');
  } catch {
    return null;
  }
}

const W = 400;
const H = 500;
const CX = 200;
const CY = 250;

/** gerador fixo (as estrelas não mudam a cada render) */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Felt95({ v }: { v: string }) {
  const anim = v.endsWith('2');
  return v.startsWith('A') ? <Constelacao anim={anim} /> : <Cofre anim={anim} />;
}

/* ------------------------------------------------------------------ 1A */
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

function Constelacao({ anim }: { anim: boolean }) {
  const u = useId().replace(/:/g, '');
  const r = rng(95);
  // estrelas de fundo (mais densas numa faixa diagonal, como uma via láctea discreta)
  const field = Array.from({ length: 260 }, () => {
    const t = r();
    const band = r() < 0.55;
    const x = band ? 40 + t * 320 + (r() - 0.5) * 120 : r() * W;
    const y = band ? 470 - t * 440 + (r() - 0.5) * 120 : r() * H;
    const big = r();
    return { x, y, rr: big > 0.97 ? 1.6 : big > 0.85 ? 1.05 : 0.5 + r() * 0.35, o: 0.25 + r() * 0.65, d: r() * 5 };
  });
  // selo: coroa sobre duas cartas cruzadas (deslocado para cima e à esquerda — onde as cartas caem fica mais calmo)
  const sx = 194;
  const sy = 222;
  const crown: P[] = [[sx - 62, sy], [sx - 72, sy - 58], [sx - 34, sy - 28], [sx, sy - 76], [sx + 34, sy - 28], [sx + 72, sy - 58], [sx + 62, sy]];
  const c1 = cardPts(sx - 26, sy + 74, 64, 92, -20);
  const c2 = cardPts(sx + 26, sy + 74, 64, 92, 20);
  const nodes: P[] = [...crown, ...c1, ...c2];
  const segs: [P, P][] = [];
  for (let i = 0; i < crown.length - 1; i++) segs.push([crown[i], crown[i + 1]]);
  segs.push([crown[6], crown[0]]);
  for (const c of [c1, c2]) for (let i = 0; i < 4; i++) segs.push([c[i], c[(i + 1) % 4]]);
  // quadro da animação: ~55% aceso, a linha sendo traçada com uma faísca na ponta
  const lit = anim ? Math.round(segs.length * 0.55) : segs.length;
  const tip = anim ? segs[lit] : null;
  const L = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const big = [crown[3], crown[1], crown[5], c1[3], c2[2]];
  return (
    <svg className="f95 f95-a" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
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
        <linearGradient id={`line${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d98c" />
          <stop offset="1" stopColor="#b08a34" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky${u})`} />
      {/* nebulosa: azul profundo, um véu violeta e um toque de lacre (assimétrico, no alto à direita) */}
      <g filter={`url(#neb${u})`} opacity="0.9">
        <ellipse cx="310" cy="90" rx="120" ry="70" fill="#7a1838" opacity="0.6" />
        <ellipse cx="250" cy="140" rx="120" ry="60" fill="#34399a" opacity="0.65" />
        <ellipse cx="100" cy="380" rx="130" ry="80" fill="#1a4a80" opacity="0.6" />
        <ellipse cx="200" cy="300" rx="170" ry="120" fill="#1b2660" opacity="0.4" />
        <ellipse cx="320" cy="420" rx="90" ry="55" fill="#4a1e60" opacity="0.55" />
      </g>
      <path d="M-20 600 C120 470 160 330 420 40" stroke="#c9d2ff" strokeWidth="70" opacity="0.045" fill="none" filter={`url(#neb${u})`} />
      <rect width={W} height={H} filter={`url(#grain${u})`} />
      {field.map((s, i) => (
        <circle key={i} className="f95-tw" cx={s.x} cy={s.y} r={s.rr} fill={s.rr > 1 ? '#fff3cf' : '#dfe6ff'} opacity={s.o} style={{ animationDelay: `-${s.d}s` }} />
      ))}
      {/* linhas do selo: finas e douradas */}
      <g stroke={`url(#line${u})`} strokeWidth="1.3" strokeLinecap="round" opacity="0.8">
        {segs.slice(0, lit).map(([a, b], i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}
        {tip && (
          <line x1={tip[0][0]} y1={tip[0][1]} x2={tip[0][0] + (tip[1][0] - tip[0][0]) * 0.6} y2={tip[0][1] + (tip[1][1] - tip[0][1]) * 0.6} strokeDasharray={`${L(tip[0], tip[1]) * 0.6} 999`} />
        )}
      </g>
      {!anim && (
        <g stroke="#f0d98c" strokeWidth="6" opacity="0.16" filter={`url(#glow${u})`}>
          {segs.map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
          ))}
        </g>
      )}
      {/* estrelas do selo */}
      {nodes.map((n, i) => {
        const on = !anim || segs.slice(0, lit + 1).some(([a, b]) => a === n || b === n);
        const hero = big.includes(n);
        return (
          <g key={i} transform={`translate(${n[0]} ${n[1]})`} opacity={on ? 1 : 0.28}>
            <circle r={hero ? 11 : 7} fill={`url(#star${u})`} />
            <circle r={hero ? 2.3 : 1.6} fill="#fffbea" />
            {hero && on && <path d="M0 -14 L0.8 -0.8 L14 0 L0.8 0.8 L0 14 L-0.8 0.8 L-14 0 L-0.8 -0.8 Z" fill="#fff6d6" opacity="0.85" />}
          </g>
        );
      })}
      {tip && (
        <g transform={`translate(${tip[0][0] + (tip[1][0] - tip[0][0]) * 0.6} ${tip[0][1] + (tip[1][1] - tip[0][1]) * 0.6})`}>
          <circle r="16" fill={`url(#star${u})`} />
          <circle r="3" fill="#fff" />
          <path d="M0 -20 L1 -1 L20 0 L1 1 L0 20 L-1 1 L-20 0 L-1 -1 Z" fill="#fff" opacity="0.9" />
        </g>
      )}
      {anim && (
        <g fill="#f0d98c">
          {[[150, 140], [262, 210], [118, 330], [300, 350], [210, 430]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.2 + (i % 2)} opacity="0.85" filter={`url(#glow${u})`} />
          ))}
        </g>
      )}
      {/* estrela cadente discreta e um selo de lacre "astral" pequenino no canto (assinatura do clube) */}
      <path d="M318 74 L366 52" stroke="#fff3cf" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      <circle cx="318" cy="74" r="1.8" fill="#fff" />
      <g transform="translate(70 440)" opacity="0.75">
        <circle r="9" fill="#a3122c" />
        <circle r="6.5" fill="none" stroke="#e0314d" strokeWidth="1" />
        <path d="M-4 1 L-3 -3 L-1 -1 L0 -4 L1 -1 L3 -3 L4 1 Z" fill="#f0d98c" />
      </g>
      {/* vinheta: a mesa escurece nas bordas e a luz fica no centro */}
      <rect width={W} height={H} fill={`url(#vig${u})`} />
      <radialGradient id={`vig${u}`} cx="50%" cy="48%" r="70%">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.55" />
      </radialGradient>
    </svg>
  );
}

/* ------------------------------------------------------------------ 1B */
function Cofre({ anim }: { anim: boolean }) {
  const u = useId().replace(/:/g, '');
  const R = 116; // aro externo
  const wheel = anim ? 38 : 0;
  const rivets = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);
  const bolts = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 + Math.PI / 8);
  const leak = anim ? 1 : 0.55;
  return (
    <svg className="f95 f95-b" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`felt${u}`} cx="50%" cy="46%" r="72%">
          <stop offset="0" stopColor="#1f2c5e" />
          <stop offset="0.5" stopColor="#141e44" />
          <stop offset="1" stopColor="#060a1a" />
        </radialGradient>
        <filter id={`nap${u}`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="3" />
          <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.65  0 0 0 0 1  0 0 0 0.09 0" />
        </filter>
        <filter id={`blur${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`soft${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id={`gold${u}`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.22" stopColor="#d9b45e" />
          <stop offset="0.5" stopColor="#9a7428" />
          <stop offset="0.72" stopColor="#d1aa55" />
          <stop offset="1" stopColor="#4e360e" />
        </linearGradient>
        <linearGradient id={`goldD${u}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#c9a24e" />
          <stop offset="0.55" stopColor="#7a5a1e" />
          <stop offset="1" stopColor="#3a2a0c" />
        </linearGradient>
        <radialGradient id={`plate${u}`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#3a3a52" />
          <stop offset="0.5" stopColor="#1c2347" />
          <stop offset="1" stopColor="#0b1026" />
        </radialGradient>
        <radialGradient id={`riv${u}`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff6d0" />
          <stop offset="0.4" stopColor="#d1aa55" />
          <stop offset="1" stopColor="#3a2a0c" />
        </radialGradient>
        <radialGradient id={`wax${u}`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#e0314d" />
          <stop offset="0.6" stopColor="#a3122c" />
          <stop offset="1" stopColor="#5a0614" />
        </radialGradient>
        <pattern id={`guil${u}`} width="400" height="600" patternUnits="userSpaceOnUse">
          {Array.from({ length: 36 }, (_, i) => (
            <ellipse key={i} cx={CX} cy={CY} rx="70" ry="26" fill="none" stroke="#d1aa55" strokeWidth="0.45" opacity="0.32" transform={`rotate(${i * 5} ${CX} ${CY})`} />
          ))}
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#felt${u})`} />
      <rect width={W} height={H} filter={`url(#nap${u})`} />
      {/* brilho vazando pela fresta (atrás da porta) */}
      <circle cx={CX} cy={CY} r={R + 6} fill="none" stroke="#ffd98a" strokeWidth={anim ? 22 : 12} opacity={0.5 * leak} filter={`url(#soft${u})`} />
      {anim && (
        <g opacity="0.55" filter={`url(#blur${u})`}>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2 + 0.2;
            const l = 60 + ((i * 37) % 50);
            return (
              <path
                key={i}
                d={`M${CX + Math.cos(a - 0.05) * (R + 4)} ${CY + Math.sin(a - 0.05) * (R + 4)} L${CX + Math.cos(a) * (R + l)} ${CY + Math.sin(a) * (R + l)} L${CX + Math.cos(a + 0.05) * (R + 4)} ${CY + Math.sin(a + 0.05) * (R + 4)} Z`}
                fill="#ffe3a0"
              />
            );
          })}
        </g>
      )}
      {/* rebaixo do feltro onde a porta está embutida */}
      <circle cx={CX} cy={CY + 4} r={R + 10} fill="#000" opacity="0.55" filter={`url(#blur${u})`} />
      {/* aro externo grosso */}
      <circle cx={CX} cy={CY} r={R} fill={`url(#gold${u})`} />
      <circle cx={CX} cy={CY} r={R - 1} fill="none" stroke="#fff2c0" strokeWidth="1" opacity="0.6" />
      <circle cx={CX} cy={CY} r={R - 22} fill="#140c02" opacity="0.8" />
      {rivets.map((a, i) => (
        <circle key={i} cx={CX + Math.cos(a) * (R - 11)} cy={CY + Math.sin(a) * (R - 11)} r="3.4" fill={`url(#riv${u})`} stroke="#3a2a0c" strokeWidth="0.6" />
      ))}
      {/* fresta entre aro e porta: o ouro vaza */}
      <circle cx={CX} cy={CY} r={R - 23} fill="none" stroke="#ffe6a8" strokeWidth={anim ? 2.4 : 1.4} opacity={0.85 * leak + 0.1} />
      <circle cx={CX} cy={CY} r={R - 23} fill="none" stroke="#ffcf6a" strokeWidth="7" opacity={0.45 * leak} filter={`url(#blur${u})`} />
      {/* porta */}
      <circle cx={CX} cy={CY} r={R - 26} fill={`url(#goldD${u})`} />
      <circle cx={CX} cy={CY} r={R - 32} fill={`url(#plate${u})`} />
      <circle cx={CX} cy={CY} r={R - 32} fill={`url(#guil${u})`} opacity="0.7" />
      {[R - 40, R - 52, R - 78].map((rr, i) => (
        <g key={i}>
          <circle cx={CX} cy={CY} r={rr} fill="none" stroke="#000" strokeWidth="1.6" opacity="0.5" transform="translate(0.8 1.2)" />
          <circle cx={CX} cy={CY} r={rr} fill="none" stroke="#d1aa55" strokeWidth="1.1" opacity="0.65" />
        </g>
      ))}
      {/* trincos (ferrolhos) saindo da porta */}
      {bolts.map((a, i) => (
        <g key={i} transform={`rotate(${(a * 180) / Math.PI} ${CX} ${CY})`}>
          <rect x={CX + R - 44} y={CY - 5} width="16" height="10" rx="2.5" fill={`url(#gold${u})`} stroke="#3a2a0c" strokeWidth="0.7" />
        </g>
      ))}
      {/* roda da tranca */}
      <g transform={`rotate(${wheel} ${CX} ${CY})`}>
                {[0, 120, 240].map((d) => (
          <g key={d} transform={`rotate(${d} ${CX} ${CY})`}>
            <rect x={CX - 4} y={CY - 62} width="8" height="62" rx="3" fill={`url(#gold${u})`} stroke="#3a2a0c" strokeWidth="0.6" />
            <rect x={CX - 14} y={CY - 70} width="28" height="10" rx="5" fill={`url(#gold${u})`} stroke="#3a2a0c" strokeWidth="0.7" />
            <rect x={CX - 11} y={CY - 68} width="22" height="2.2" rx="1" fill="#fff2c0" opacity="0.7" />
          </g>
        ))}
        <circle cx={CX} cy={CY} r="19" fill={`url(#gold${u})`} stroke="#3a2a0c" strokeWidth="1" />
        {/* lacre no cubo: coroa sobre cartas cruzadas */}
        <circle cx={CX} cy={CY} r="13" fill={`url(#wax${u})`} />
        <g transform={`translate(${CX} ${CY}) scale(0.9)`} fill="#f0d98c">
          <rect x="-6.5" y="-1" width="6" height="9" rx="1" transform="rotate(-18)" />
          <rect x="0.5" y="-1" width="6" height="9" rx="1" transform="rotate(18)" />
          <path d="M-6 -3 L-6.5 -9 L-3 -6 L0 -10 L3 -6 L6.5 -9 L6 -3 Z" />
        </g>
      </g>
      {anim && <circle cx={CX} cy={CY} r="70" fill="none" stroke="#fff4cf" strokeWidth="2" strokeDasharray="30 410" opacity="0.8" transform={`rotate(${wheel + 200} ${CX} ${CY})`} />}
      {/* reflexo de luz no aro (canto de cima à esquerda) */}
      <path d={`M${CX - R + 8} ${CY - 30} A${R - 8} ${R - 8} 0 0 1 ${CX - 30} ${CY - R + 8}`} fill="none" stroke="#fffbe8" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      {/* onde as cartas caem o metal fica mais calmo */}
      <circle cx={CX} cy={CY} r={R - 30} fill="#0a1024" opacity="0.28" />
      {/* plaquinha gravada embaixo, assimétrica */}
      <g transform={`translate(${CX + 84} ${CY + R + 30}) rotate(-4)`} opacity="0.8">
        <rect x="-40" y="-9" width="80" height="18" rx="3" fill={`url(#goldD${u})`} stroke="#2a1d06" strokeWidth="0.8" />
        <text x="0" y="4" textAnchor="middle" fontFamily="Georgia, serif" fontSize="8.5" letterSpacing="1.6" fill="#1a1204" fontWeight="700">
          MMXXVI
        </text>
      </g>
      <rect width={W} height={H} fill={`url(#vigB${u})`} />
      <radialGradient id={`vigB${u}`} cx="50%" cy="48%" r="70%">
        <stop offset="0.5" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.6" />
      </radialGradient>
    </svg>
  );
}

/* ================================================================== pedido 96: PASSO 2 — só a borda (centro 1A mantido)
 * Chave de teste 'truco-offline:fund96' = 'A' | 'A2' | 'B' | 'B2' (2 = quadro do brilho/animação).
 * 2A "Madeira celestial": ébano com marchetaria de estrelas e fases da lua em ouro.
 * 2B "Mapa celeste antigo": pergaminho escuro com escala de graus, coordenadas, nomes de estrelas e rosas dos ventos. */
export function border96(): string | null {
  try {
    return localStorage.getItem('truco-offline:fund96');
  } catch {
    return null;
  }
}

export const BAND96 = 20;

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

/** pontos ao longo dos 4 lados retos (sem os cantos), no meio da faixa */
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

export function Border96({ v }: { v: string }) {
  const { ref, box } = useBox();
  return (
    <svg ref={ref} className={`b96 b96-${v[0].toLowerCase()}`} width="100%" height="100%" viewBox={box ? `0 0 ${box.w} ${box.h}` : '0 0 10 10'} aria-hidden>
      {box && (v.startsWith('A') ? <Madeira {...box} anim={v.endsWith('2')} /> : <Mapa {...box} anim={v.endsWith('2')} />)}
    </svg>
  );
}

function Star4({ s = 6, fill }: { s?: number; fill: string }) {
  const k = s * 0.22;
  return <path d={`M0 ${-s} L${k} ${-k} L${s} 0 L${k} ${k} L0 ${s} L${-k} ${k} L${-s} 0 L${-k} ${-k} Z`} fill={fill} stroke="#1a0c04" strokeWidth="0.5" />;
}

/* ------------------------------------------------------------------ 2A */
function Madeira({ w, h, r, anim }: { w: number; h: number; r: number; anim: boolean }) {
  const u = useId().replace(/:/g, '');
  const B = BAND96;
  const ring = rr(0, 0, w, h, r) + ' ' + rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B));
  const pts = along(w, h, r, B, 30);
  // marchetaria: estrela, lua, estrelinha, lua… (fases em sequência ao longo da volta)
  const phases = [0.3, 0.5, 0.72, 1, 0.72, 0.5, 0.3];
  let ph = 0;
  // cantos chanfrados (meia-esquadria): faixas horizontais e verticais com veio em direções diferentes
  const hClip = `M0 0 H${w} L${w - B} ${B} H${B} Z M0 ${h} H${w} L${w - B} ${h - B} H${B} Z`;
  const vClip = `M0 0 L${B} ${B} V${h - B} L0 ${h} Z M${w} 0 L${w - B} ${B} V${h - B} L${w} ${h} Z`;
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
      {/* sombra da borda caindo para dentro do feltro */}
      <path d={rr(B - 2, B - 2, w - 2 * B + 4, h - 2 * B + 4, Math.max(4, r - B + 2))} fill="none" stroke="#000" strokeWidth="8" opacity="0.6" filter={`url(#in${u})`} />
      <g clipPath={`url(#ring${u})`}>
        <rect width={w} height={h} fill="#1a0b05" />
        <g clipPath={`url(#hc${u})`}><rect width={w} height={h} filter={`url(#grH${u})`} /></g>
        <g clipPath={`url(#vc${u})`}><rect width={w} height={h} filter={`url(#grV${u})`} /></g>
        {/* juntas da meia-esquadria */}
        <g stroke="#0a0402" strokeWidth="0.8" opacity="0.8">
          <line x1="0" y1="0" x2={B} y2={B} /><line x1={w} y1="0" x2={w - B} y2={B} />
          <line x1="0" y1={h} x2={B} y2={h - B} /><line x1={w} y1={h} x2={w - B} y2={h - B} />
        </g>
        <rect width={w} height={h} fill={`url(#shade${u})`} />
      </g>
      {/* filetes de ouro embutidos (externo e interno) */}
      <path d={rr(3, 3, w - 6, h - 6, r - 3)} fill="none" stroke={`url(#g${u})`} strokeWidth="1" />
      <path d={rr(B - 3, B - 3, w - 2 * B + 6, h - 2 * B + 6, Math.max(4, r - B + 3))} fill="none" stroke={`url(#g${u})`} strokeWidth="1" />
      <path d={rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B))} fill="none" stroke="#d1aa55" strokeWidth="1.6" />
      <path d={rr(0.5, 0.5, w - 1, h - 1, r)} fill="none" stroke="#000" strokeWidth="1" />
      {/* incrustações */}
      {pts.map((p, i) => {
        const kind = i % 3;
        if (kind === 1) {
          const f = phases[ph++ % phases.length];
          return (
            <g key={i} transform={`translate(${p.x} ${p.y})`}>
              <circle r="4.2" fill={`url(#g${u})`} stroke="#1a0c04" strokeWidth="0.5" />
              {f < 1 && <circle cx={-8.6 * f} r="4.4" fill="#1d0d06" />}
              <circle r="4.2" fill="none" stroke="#d1aa55" strokeWidth="0.5" opacity="0.55" />
              {f === 1 && <circle r="2.6" fill="none" stroke="#fff4cf" strokeWidth="0.5" opacity="0.6" />}
            </g>
          );
        }
        const tw = kind === 0 && i % 2 === 0;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={tw ? 'b96-tw' : ''} style={{ animationDelay: `-${(i * 0.73) % 4}s` }}>
            {kind === 0 ? <Star4 s={5.6} fill={`url(#g${u})`} /> : <circle r="1.3" fill="#f0d98c" />}
            {(tw || (anim && i % 6 === 0)) && (
              <g className="b96-flare" opacity={anim ? 1 : undefined}>
                <circle r="5" fill="#fff4cf" opacity="0.55" filter={`url(#fl${u})`} />
                <path d="M0 -9 L0.6 -0.6 L9 0 L0.6 0.6 L0 9 L-0.6 0.6 L-9 0 L-0.6 -0.6 Z" fill="#fffbe8" />
              </g>
            )}
          </g>
        );
      })}
      {/* cantos: lua cheia de madrepérola num aro de ouro, com estrelinhas */}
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
      {anim && <path className="b96-sweep" d={rr(1.5, 1.5, w - 3, h - 3, r - 1.5)} fill="none" stroke="#fff8dc" strokeWidth="2.2" strokeDasharray={`60 ${2 * (w + h)}`} strokeDashoffset={-w * 0.45} opacity="0.85" filter={`url(#fl${u})`} />}
    </>
  );
}

/* ------------------------------------------------------------------ 2B */
const STARS = ['Polaris', 'Vega', 'Sirius', 'Capella', 'Rigel', 'Altair', 'Antares', 'Regulus', 'Deneb', 'Spica', 'Arcturus', 'Aldebaran'];

function Rosa({ u, spin }: { u: string; spin: number }) {
  const pt = (a: number, L: number, wd: number, light: string, dark: string, key: string) => (
    <g key={key} transform={`rotate(${a})`}>
      <path d={`M0 0 L0 ${-L} L${wd} ${-wd} Z`} fill={light} stroke="#1a1206" strokeWidth="0.4" />
      <path d={`M0 0 L0 ${-L} L${-wd} ${-wd} Z`} fill={dark} stroke="#1a1206" strokeWidth="0.4" />
    </g>
  );
  return (
    <g>
      <circle r="17" fill="#2a1e0c" opacity="0.85" />
      <circle r="16" fill="none" stroke="#c9a04a" strokeWidth="0.8" />
      <circle r="13.5" fill="none" stroke="#c9a04a" strokeWidth="0.5" strokeDasharray="0.6 1.4" />
      <g transform={`rotate(${spin})`}>
        {[45, 135, 225, 315].map((a) => pt(a, 9, 2.4, '#e9d6a0', '#8a6a2a', `s${a}`))}
        {[90, 180, 270].map((a) => pt(a, 15, 3.2, '#f6e6b4', '#a07a30', `l${a}`))}
        {pt(0, 15.5, 3.4, '#e0314d', '#7a0a1c', 'n')}
        <circle r="2.2" fill={`url(#gB${u})`} stroke="#1a1206" strokeWidth="0.4" />
      </g>
    </g>
  );
}

function Mapa({ w, h, r, anim }: { w: number; h: number; r: number; anim: boolean }) {
  const u = useId().replace(/:/g, '');
  const B = BAND96;
  const ring = rr(0, 0, w, h, r) + ' ' + rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B));
  const inner = rr(B, B, w - 2 * B, h - 2 * B, Math.max(4, r - B));
  // escala de graus na beirada de dentro (faixas alternadas tinta/pergaminho)
  const scale = rr(B - 4, B - 4, w - 2 * B + 8, h - 2 * B + 8, Math.max(4, r - B + 4));
  const lab = along(w, h, r, B, 52);
  return (
    <>
      <defs>
        <clipPath id={`ring${u}`}>
          <path d={ring} clipRule="evenodd" fillRule="evenodd" />
        </clipPath>
        <filter id={`mot${u}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="21" />
          <feColorMatrix values="0 0 0 0.5 0.13  0 0 0 0.38 0.09  0 0 0 0.2 0.04  0 0 0 0 1" />
        </filter>
        <linearGradient id={`gB${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.5" stopColor="#d1aa55" />
          <stop offset="1" stopColor="#7a5a1e" />
        </linearGradient>
        <radialGradient id={`burn${u}`} cx="50%" cy="50%" r="72%">
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <filter id={`in${u}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={`gl${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <linearGradient id={`sw${u}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0.35" stopColor="#fff4cf" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff4cf" stopOpacity="0.45" />
          <stop offset="0.65" stopColor="#fff4cf" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={rr(B - 2, B - 2, w - 2 * B + 4, h - 2 * B + 4, Math.max(4, r - B + 2))} fill="none" stroke="#000" strokeWidth="8" opacity="0.55" filter={`url(#in${u})`} />
      <g clipPath={`url(#ring${u})`}>
        <rect width={w} height={h} filter={`url(#mot${u})`} />
        <rect width={w} height={h} fill={`url(#burn${u})`} />
        {/* faixa de graus */}
        <path d={scale} fill="none" stroke="#e8d6a8" strokeWidth="4" />
        <path d={scale} fill="none" stroke="#1a1206" strokeWidth="4" strokeDasharray="6 6" />
        <path d={rr(B - 6, B - 6, w - 2 * B + 12, h - 2 * B + 12, Math.max(4, r - B + 6))} fill="none" stroke="#1a1206" strokeWidth="0.6" />
        {/* meridianos riscados na faixa (tracejado fino) */}
        <path d={rr(6, 6, w - 12, h - 12, r - 6)} fill="none" stroke="#c9a04a" strokeWidth="0.5" strokeDasharray="1 2.5" opacity="0.8" />
        {anim && <rect width={w} height={h} fill={`url(#sw${u})`} />}
      </g>
      <path d={rr(0.6, 0.6, w - 1.2, h - 1.2, r)} fill="none" stroke="#c9a04a" strokeWidth="1.2" />
      <path d={rr(2.6, 2.6, w - 5.2, h - 5.2, r - 2)} fill="none" stroke="#1a1206" strokeWidth="0.8" />
      <path d={inner} fill="none" stroke="#c9a04a" strokeWidth="1.2" />
      {/* coordenadas e nomes de estrelas em letra antiga */}
      {lab.map((p, i) => {
        const rot = p.side === 't' ? 0 : p.side === 'b' ? 180 : p.side === 'r' ? 90 : -90;
        const deg = `${(i * 15) % 360}°`;
        const name = STARS[i % STARS.length];
        return (
          <g key={i} transform={`translate(${p.x} ${p.y - (p.side === 't' ? 1 : p.side === 'b' ? -1 : 0)}) rotate(${rot})`}>
            {i % 2 === 0 ? (
              <text y="2.4" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="7" letterSpacing="0.4" fill="#e9d6a0">
                {deg}
              </text>
            ) : (
              <g>
                <path d="M-1 -5 L-0.3 -3.3 L1.5 -3 L0.1 -1.9 L0.5 0 L-1 -1 L-2.5 0 L-2.1 -1.9 L-3.5 -3 L-1.7 -3.3 Z" transform="translate(-18 4) scale(0.9)" fill="#f0d98c" />
                <text y="2.6" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontStyle="italic" fontSize="7.6" fill="#f3e2b0">
                  {name}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {/* cartela de baixo: o nome do mapa */}
      <g transform={`translate(${w / 2} ${h - B / 2})`}>
        <path d="M-58 -7 H58 L64 0 L58 7 H-58 L-64 0 Z" fill="#e9d6a0" stroke="#1a1206" strokeWidth="0.8" />
        <path d="M-55 -5 H55 L60 0 L55 5 H-55 L-60 0 Z" fill="none" stroke="#7a5a1e" strokeWidth="0.5" />
        <text y="2.6" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontSize="7.4" letterSpacing="1.2" fill="#1a1206" fontWeight="700">
          MAPPA CLUBIS · MMXXVI
        </text>
      </g>
      {/* rosas dos ventos nos cantos */}
      {[[B, B], [w - B, B], [w - B, h - B], [B, h - B]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} className="b96-rose">
          {anim && <circle r="17" fill="#ffe3a0" opacity="0.35" filter={`url(#gl${u})`} />}
          <Rosa u={u} spin={anim ? 22 : 0} />
        </g>
      ))}
    </>
  );
}
