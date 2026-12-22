/**
 * Pedido 100 — revisão das mesas simples, Vulcão: 2 conceitos do centro (só com localStorage
 * 'truco-offline:vulc100' = 'A' | 'B'). Método do pedido 99: tudo que é parado e pesado vai num bitmap pintado uma vez;
 * a animação é só transform/opacity em poucas camadas.
 *  A "Basalto rachado": chão de basalto partido em placas, com lava viva brilhando nas rachaduras e um rio de lava
 *    atravessando a mesa; as rachaduras respiram em ondas e brasas sobem.
 *  B "Cratera": anel de rocha em volta de um lago de lava no centro; a crosta escura gira devagar sobre a lava,
 *    bolhas estouram e brasas sobem.
 */
import type React from 'react';
import { Bitmap, useSize } from './bitmap';
import './vulcao100.css';

const W = 400;
const H = 500;

export function vulc100(): string | null {
  try {
    return localStorage.getItem('truco-offline:vulc100');
  } catch {
    return null;
  }
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

/* ----------------------------------------------------------- rachaduras (rede de placas) */
type Pt = [number, number];
function cracks(seed: number, cols: number, rows: number, x0: number, y0: number, w: number, h: number) {
  const r = rng(seed);
  const g: Pt[][] = [];
  for (let j = 0; j <= rows; j++) {
    g.push([]);
    for (let i = 0; i <= cols; i++) {
      const edge = i === 0 || j === 0 || i === cols || j === rows;
      g[j].push([x0 + (i / cols) * w + (edge ? 0 : (r() - 0.5) * (w / cols) * 0.7), y0 + (j / rows) * h + (edge ? 0 : (r() - 0.5) * (h / rows) * 0.7)]);
    }
  }
  const seg = (a: Pt, b: Pt) => {
    // traço quebrado: 3 pedaços com desvio
    const pts: Pt[] = [a];
    for (const t of [0.33, 0.66]) {
      const nx = -(b[1] - a[1]);
      const ny = b[0] - a[0];
      const k = (r() - 0.5) * 0.22;
      pts.push([a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t + ny * k]);
    }
    pts.push(b);
    return 'M' + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L');
  };
  const out: { d: string; k: number }[] = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      if (i < cols && j > 0 && j < rows) out.push({ d: seg(g[j][i], g[j][i + 1]), k: out.length });
      if (j < rows && i > 0 && i < cols) out.push({ d: seg(g[j][i], g[j + 1][i]), k: out.length });
      if (i < cols && j < rows && (i + j) % 2 === 0 && r() < 0.5) out.push({ d: seg(g[j][i], g[j + 1][i + 1]), k: out.length });
    }
  return out;
}

const NET = cracks(100, 5, 6, -10, -10, W + 20, H + 20);
// rio de lava (pedido 105): contorna o canto de baixo, longe do centro onde caem as cartas jogadas
const RIVER = 'M-20 300 C30 310 60 350 80 390 S120 450 170 470 S240 500 250 530';

function rockDefs(seed: number) {
  return `<filter id="rock" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="${seed}" result="n"/>
<feDiffuseLighting in="n" surfaceScale="2.2" lighting-color="#5a463c" result="l"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting>
<feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0"/>
</filter>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="glow2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.65"/></radialGradient>`;
}
const svgOpen = (pw: number, ph: number, vb = `0 0 ${W} ${H}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">`;

/* ----------------------------------------------------------- A: basalto rachado */
function baseA(pw: number, ph: number) {
  const net = NET.map((c) => `<path d="${c.d}"/>`).join('');
  return `${svgOpen(pw, ph)}<defs>${rockDefs(17)}
<radialGradient id="bg" cx="50%" cy="55%" r="75%"><stop offset="0" stop-color="#2a1610"/><stop offset="1" stop-color="#0c0605"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="#fff" filter="url(#rock)" opacity="0.85"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="#ff4a00" stroke-width="8" opacity="0.16" filter="url(#glow)">${net}</g>
<g stroke="#120806" stroke-width="5">${net}</g>
<g stroke="#8a2200" stroke-width="2.2">${net}</g>
<g stroke="#ffb347" stroke-width="0.7" opacity="0.4">${net}</g>
<path d="${RIVER}" stroke="#ff5a00" stroke-width="26" opacity="0.2" filter="url(#glow)"/>
<path d="${RIVER}" stroke="#140806" stroke-width="18"/>
<path d="${RIVER}" stroke="#a02800" stroke-width="12"/>
<path d="${RIVER}" stroke="#e0661a" stroke-width="5" opacity="0.75" filter="url(#glow2)"/>
<path d="${RIVER}" stroke="#ffd27a" stroke-width="1.6" opacity="0.6"/>
</g>
<radialGradient id="ctr" cx="50%" cy="48%" r="38%"><stop offset="0" stop-color="#000" stop-opacity="0.5"/><stop offset="0.7" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<rect width="${W}" height="${H}" fill="url(#ctr)"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
}
/** brilho quente pré-desfocado de metade das rachaduras (2 camadas que pulsam em ondas alternadas) */
function hotA(pw: number, ph: number, part: number) {
  const net = NET.filter((c) => c.k % 2 === part).map((c) => `<path d="${c.d}"/>`).join('');
  // pedido 105: brilho mais baixo e apagado no centro (onde caem as cartas jogadas)
  return `${svgOpen(pw, ph)}<defs><filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
<radialGradient id="mk" cx="50%" cy="48%" r="45%"><stop offset="0.35" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
<mask id="m"><rect width="${W}" height="${H}" fill="url(#mk)"/></mask></defs>
<g mask="url(#m)"><g fill="none" stroke-linecap="round" filter="url(#g)" opacity="0.6"><g stroke="#e8600a" stroke-width="5">${net}</g><g stroke="#ffc46a" stroke-width="1.4">${net}</g>
${part === 0 ? `<path d="${RIVER}" stroke="#ffb04a" stroke-width="7"/>` : `<path d="${RIVER}" stroke="#ff8a2a" stroke-width="12" opacity="0.6"/>`}</g></g></svg>`;
}

function Embers({ n, from }: { n: number; from: 'all' | 'center' }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          className="v100-ember"
          style={
            {
              left: from === 'center' ? `${38 + ((i * 37) % 24)}%` : `${(i * 41 + 7) % 96}%`,
              top: from === 'center' ? `${46 + ((i * 13) % 12)}%` : `${40 + ((i * 29) % 58)}%`,
              animationDelay: `-${(i * 0.83) % 6}s`,
              animationDuration: `${4.5 + (i % 4) * 0.8}s`,
              ['--dx' as string]: `${((i * 17) % 30) - 15}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}

function VulcaoA() {
  return (
    <div className="tbfx v100 v100-a" aria-hidden>
      <Bitmap id="v100a-base" className="v100-layer" svg={(_w, _h, pw, ph) => baseA(pw, ph)} />
      <Bitmap id="v100a-hot0" className="v100-layer v100-hot h0" svg={(_w, _h, pw, ph) => hotA(pw, ph, 0)} />
      <Bitmap id="v100a-hot1" className="v100-layer v100-hot h1" svg={(_w, _h, pw, ph) => hotA(pw, ph, 1)} />
      <i className="v100-heat" />
      <Embers n={14} from="all" />
    </div>
  );
}

/* ----------------------------------------------------------- B: cratera */
const POOL = 118; // raio do lago (unidades do desenho)
function baseB(pw: number, ph: number) {
  const net = cracks(7, 4, 5, -10, -10, W + 20, H + 20)
    .map((c) => `<path d="${c.d}"/>`)
    .join('');
  return `${svgOpen(pw, ph)}<defs>${rockDefs(29)}
<radialGradient id="bg" cx="50%" cy="50%" r="70%"><stop offset="0.3" stop-color="#3a1a10"/><stop offset="1" stop-color="#0c0605"/></radialGradient>
<radialGradient id="lava" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.35" stop-color="#ffa21e"/><stop offset="0.75" stop-color="#e63a00"/><stop offset="1" stop-color="#7a1200"/></radialGradient>
<radialGradient id="rimIn" cx="50%" cy="50%" r="50%"><stop offset="0.82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>
<linearGradient id="rimL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a40"/><stop offset="0.5" stop-color="#3a2216"/><stop offset="1" stop-color="#140906"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="#fff" filter="url(#rock)" opacity="0.8"/>
<g fill="none" stroke-linecap="round"><g stroke="#ff4a00" stroke-width="6" opacity="0.25" filter="url(#glow)">${net}</g><g stroke="#0e0604" stroke-width="2.4">${net}</g><g stroke="#a82200" stroke-width="0.9" opacity="0.8">${net}</g></g>
<circle cx="200" cy="250" r="${POOL + 46}" fill="#ff5a00" opacity="0.28" filter="url(#glow)"/>
<circle cx="200" cy="250" r="${POOL + 18}" fill="url(#rimL)"/>
<circle cx="200" cy="250" r="${POOL + 18}" fill="#fff" filter="url(#rock)" opacity="0.55"/>
<circle cx="200" cy="250" r="${POOL + 4}" fill="#1a0a06"/>
<circle cx="200" cy="250" r="${POOL}" fill="url(#lava)"/>
<circle cx="200" cy="250" r="${POOL}" fill="url(#rimIn)"/>
<circle cx="200" cy="250" r="${POOL + 18}" fill="none" stroke="#b07a52" stroke-width="1" opacity="0.5"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
}
/** crosta escura em placas sobre a lava (gira devagar: só transform) */
function crustB(pw: number, ph: number) {
  const r = rng(55);
  const R = POOL - 6;
  const plates: string[] = [];
  for (let ring = 0; ring < 3; ring++) {
    const rr0 = ring === 0 ? 0 : ring === 1 ? 34 : 72;
    const rr1 = ring === 0 ? 26 : ring === 1 ? 66 : R;
    const n = ring === 0 ? 1 : ring === 1 ? 6 : 10;
    for (let k = 0; k < n; k++) {
      if (ring === 0) continue; // centro aberto: lava mais quente
      const a0 = (k / n) * Math.PI * 2 + r() * 0.2;
      const a1 = ((k + 1) / n) * Math.PI * 2 - 0.12 - r() * 0.12;
      const gap = 4 + r() * 4;
      const pts: Pt[] = [];
      const steps = 4;
      for (let s = 0; s <= steps; s++) {
        const a = a0 + ((a1 - a0) * s) / steps;
        pts.push([Math.cos(a) * (rr1 - r() * 6), Math.sin(a) * (rr1 - r() * 6)]);
      }
      for (let s = steps; s >= 0; s--) {
        const a = a0 + ((a1 - a0) * s) / steps;
        pts.push([Math.cos(a) * (rr0 + gap + r() * 5), Math.sin(a) * (rr0 + gap + r() * 5)]);
      }
      plates.push(`<path d="M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L')} Z"/>`);
    }
  }
  return `${svgOpen(pw, ph, `${-POOL} ${-POOL} ${2 * POOL} ${2 * POOL}`)}<defs>
<filter id="crust" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="3" seed="4"/>
<feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0.9 0.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="edge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
<g fill="none" stroke="#ff9a2a" stroke-width="3" filter="url(#edge)" opacity="0.9">${plates.join('')}</g>
<g fill="#1c0c07" stroke="#3a1a0e" stroke-width="0.8">${plates.join('')}</g>
<g filter="url(#crust)">${plates.join('')}</g></svg>`;
}
function glowB(pw: number, ph: number) {
  return `${svgOpen(pw, ph, `${-POOL} ${-POOL} ${2 * POOL} ${2 * POOL}`)}<defs><radialGradient id="g"><stop offset="0" stop-color="#fff2b0" stop-opacity="0.9"/><stop offset="0.5" stop-color="#ffb030" stop-opacity="0.45"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs>
<circle r="${POOL}" fill="url(#g)"/></svg>`;
}

function VulcaoB() {
  const { ref, size } = useSize<HTMLDivElement>();
  // o desenho (400×500, "slice") vira px assim; o lago fica no centro da mesa
  const k = size ? Math.max(size.w / W, size.h / H) : 1;
  const d = 2 * POOL * k;
  const pool: React.CSSProperties = { width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2 };
  return (
    <div ref={ref} className="tbfx v100 v100-b" aria-hidden>
      <Bitmap id="v100b-base" className="v100-layer" svg={(_w, _h, pw, ph) => baseB(pw, ph)} />
      {size && (
        <>
          <Bitmap id="v100b-glow" className="v100-pool v100-poolglow" style={pool} svg={(_w, _h, pw, ph) => glowB(pw, ph)} />
          <Bitmap id="v100b-crust" className="v100-pool v100-crust" style={pool} svg={(_w, _h, pw, ph) => crustB(pw, ph)} />
          <div className="v100-pool v100-bubbles" style={pool}>
            {[[30, 38], [62, 30], [70, 64], [36, 68], [50, 50]].map(([x, y], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${i * 1.1}s` }} />
            ))}
          </div>
        </>
      )}
      <Embers n={12} from="center" />
    </div>
  );
}

export function Vulcao100({ v }: { v: string }) {
  return v === 'B' ? <VulcaoB /> : <VulcaoA />;
}
