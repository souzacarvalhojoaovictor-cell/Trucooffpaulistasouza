/**
 * Pedido 100/105 — revisão das mesas simples, Vulcão: conceito A "Basalto rachado" (aprovado; o B "Cratera" saiu).
 * Método do pedido 99: tudo que é parado e pesado vai num bitmap pintado uma vez; a animação é só transform/opacity.
 * Basalto partido em placas, lava baixa nas rachaduras (apagada no centro, onde caem as cartas jogadas) e um rio de
 * lava contornando o canto de baixo; as rachaduras respiram em ondas e brasas sobem.
 */
import type React from 'react';
import { Bitmap } from './bitmap';
import './vulcao100.css';

const W = 400;
const H = 500;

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


/** Pedido 105: mesa Vulcão = conceito A "Basalto rachado" (aprovado). */
export function Vulcao100() {
  return <VulcaoA />;
}
