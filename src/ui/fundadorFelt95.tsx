/**
 * Pedido 95 — Mesa do Fundador, PASSO 1: só o centro/feltro (borda atual mantida). Conceitos para a folha de
 * aprovação; ligados só por localStorage 'truco-offline:fund95' = 'A' | 'B' | 'A2' | 'B2' (2 = quadro da animação).
 * 1A "Constelação do clube": céu de meia-noite com nebulosa; o selo (coroa sobre cartas cruzadas) em constelação.
 * 1B "Cofre do clube": porta de cofre redonda em ouro envelhecido, brilho vazando pelas frestas.
 */
import { useId } from 'react';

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
