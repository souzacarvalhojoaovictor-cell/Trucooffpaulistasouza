/**
 * Pedido 106 — Mesa dos Lendários sem constelação (a constelação é só do Fundador). 2 conceitos, só com
 * localStorage 'truco-offline:lend106' = 'A' | 'B':
 *  A "Galáxia espiral": galáxia grande, roxa e dourada, girando devagar no centro.
 *  B "Aurora boreal": cortinas de luz verde e roxa ondulando sobre fundo escuro, sem estrelas nem linhas.
 * Método do pedido 99: o desenho pesado (desfoques) é pintado uma vez num bitmap; a animação é só transform/opacity.
 */
import type React from 'react';
import { Bitmap, useSize } from './bitmap';
import './lendarios106.css';

export function lend106(): string | null {
  try {
    return localStorage.getItem('truco-offline:lend106');
  } catch {
    return null;
  }
}

const f1 = (n: number) => Math.round(n * 10) / 10;
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ----------------------------------------------------------- A: galáxia espiral */
function spaceA(w: number, h: number, pw: number, ph: number) {
  const r = rng(7);
  const specks = Array.from({ length: 60 }, () => `<circle cx="${f1(r() * w)}" cy="${f1(r() * h)}" r="${f1(0.3 + r() * 0.6)}" fill="#e8dcff" opacity="${f1(0.15 + r() * 0.3)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${w} ${h}">
<defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="#241044"/><stop offset="0.55" stop-color="#120724"/><stop offset="1" stop-color="#06030e"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>${specks}</svg>`;
}
/** galáxia de frente (quadrada, -200..200): 2 braços em espiral logarítmica, poeira escura e núcleo dourado */
function galaxyA(pw: number, ph: number) {
  const r = rng(42);
  const arm = (k: number, off: number) => {
    const pts: string[] = [];
    for (let t = 0.4; t <= 10.2; t += 0.12) {
      const a = t + k * Math.PI + off;
      const rad = 11 * Math.exp(0.285 * t);
      pts.push(`${f1(Math.cos(a) * rad)} ${f1(Math.sin(a) * rad)}`);
    }
    return `M${pts.join(' L')}`;
  };
  const dots: string[] = [];
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 380; i++) {
      const t = 0.3 + r() * 9.9;
      const a = t + k * Math.PI + (r() - 0.5) * 0.55;
      const rad = 11 * Math.exp(0.285 * t) * (0.9 + r() * 0.2);
      const u = t / 10.2;
      const col = u < 0.35 ? '#ffe2a0' : u < 0.6 ? (r() < 0.5 ? '#f3c8ff' : '#ffd98a') : r() < 0.7 ? '#b48cff' : '#ff9ad0';
      dots.push(`<circle cx="${f1(Math.cos(a) * rad)}" cy="${f1(Math.sin(a) * rad)}" r="${f1(0.4 + r() * (u < 0.5 ? 1.4 : 1.1))}" fill="${col}" opacity="${f1(0.45 + r() * 0.55)}"/>`);
    }
  for (let i = 0; i < 160; i++) {
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * 60;
    dots.push(`<circle cx="${f1(Math.cos(a) * rad)}" cy="${f1(Math.sin(a) * rad)}" r="${f1(0.4 + r() * 0.9)}" fill="#fff0c8" opacity="${f1(0.4 + r() * 0.5)}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="-200 -200 400 400">
<defs>
<filter id="b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<radialGradient id="core"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.25" stop-color="#ffe2a0" stop-opacity="0.95"/><stop offset="0.6" stop-color="#d89a40" stop-opacity="0.35"/><stop offset="1" stop-color="#7a3aa0" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#8a4ad0" stop-opacity="0.45"/><stop offset="0.6" stop-color="#4a1a80" stop-opacity="0.18"/><stop offset="1" stop-color="#2a0a50" stop-opacity="0"/></radialGradient>
<radialGradient id="fade"><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
<mask id="m"><rect x="-200" y="-200" width="400" height="400" fill="url(#fade)"/></mask>
</defs>
<g mask="url(#m)">
<circle r="200" fill="url(#halo)"/>
<g fill="none" stroke-linecap="round">
<g filter="url(#b1)" opacity="0.75"><path d="${arm(0, 0)}" stroke="#9a5cff" stroke-width="34"/><path d="${arm(1, 0)}" stroke="#b06aff" stroke-width="34"/></g>
<g filter="url(#b2)" opacity="0.7"><path d="${arm(0, 0)}" stroke="#ffcf80" stroke-width="10"/><path d="${arm(1, 0)}" stroke="#ffcf80" stroke-width="10"/></g>
<g filter="url(#b3)" opacity="0.55"><path d="${arm(0, -0.32)}" stroke="#12051f" stroke-width="5"/><path d="${arm(1, -0.32)}" stroke="#12051f" stroke-width="5"/></g>
</g>
${dots.join('')}
<circle r="70" fill="url(#core)"/>
</g></svg>`;
}

function GalaxiaA() {
  const { ref, size } = useSize<HTMLDivElement>();
  const g = size ? Math.round(Math.min(size.w, size.h) * 1.18) : 0;
  const box: React.CSSProperties = { width: g, height: g, marginLeft: -g / 2, marginTop: -g / 2 };
  return (
    <div ref={ref} className="tbfx l106 l106-a" aria-hidden>
      <Bitmap id="l106a-space" className="l106-layer" svg={spaceA} />
      {size && (
        <>
          <Bitmap id="l106a-gal" className="l106-gal" style={box} svg={(_w, _h, pw, ph) => galaxyA(pw, ph)} />
          <i className="l106-core" />
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- B: aurora boreal */
function skyB(w: number, h: number, pw: number, ph: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040f"/><stop offset="0.55" stop-color="#0b0b22"/><stop offset="1" stop-color="#0a1a22"/></linearGradient>
<radialGradient id="hz" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#1a5a5a" stop-opacity="0.45"/><stop offset="1" stop-color="#1a5a5a" stop-opacity="0"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#hz)"/></svg>`;
}
/** uma cortina: raios verticais ao longo de uma linha ondulada; cor de baixo para cima (verde → roxo → nada) */
function curtainB(pw: number, ph: number, seed: number, low: string, mid: string, base: number, amp: number) {
  const r = rng(seed);
  const W = 520;
  const H = 500;
  const rays: string[] = [];
  for (let x = 0; x <= W; x += 2.2) {
    const y = base + amp * Math.sin(x / 70 + seed) + 18 * Math.sin(x / 23 + seed * 2);
    const len = 120 + 110 * (0.5 + 0.5 * Math.sin(x / 41 + seed * 3)) + r() * 40;
    rays.push(`<path d="M${f1(x)} ${f1(y)} L${f1(x + 6)} ${f1(y - len)}" stroke-opacity="${f1(0.25 + r() * 0.55)}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
<defs><linearGradient id="c" gradientUnits="userSpaceOnUse" x1="0" y1="${base + amp + 20}" x2="0" y2="${base - 260}">
<stop offset="0" stop-color="${low}" stop-opacity="0"/><stop offset="0.08" stop-color="${low}" stop-opacity="0.95"/><stop offset="0.45" stop-color="${mid}" stop-opacity="0.55"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></linearGradient>
<filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.6"/></filter>
<filter id="b2" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="16"/></filter></defs>
<g filter="url(#b2)" opacity="0.5"><path d="M0 ${base} ${Array.from({ length: 27 }, (_, i) => `L${i * 20} ${f1(base - 60 + amp * Math.sin((i * 20) / 70 + seed))}`).join(' ')}" stroke="url(#c)" stroke-width="90" fill="none"/></g>
<g stroke="url(#c)" stroke-width="2.4" stroke-linecap="round" filter="url(#b)">${rays.join('')}</g></svg>`;
}

function AuroraB() {
  return (
    <div className="tbfx l106 l106-b" aria-hidden>
      <Bitmap id="l106b-sky" className="l106-layer" svg={skyB} />
      <Bitmap id="l106b-c1" className="l106-curtain c1" svg={(_w, _h, pw, ph) => curtainB(pw, ph, 3, '#3dffb0', '#7a4cff', 330, 50)} />
      <Bitmap id="l106b-c2" className="l106-curtain c2" svg={(_w, _h, pw, ph) => curtainB(pw, ph, 8, '#b45cff', '#ff6ad0', 250, 40)} />
      <Bitmap id="l106b-c3" className="l106-curtain c3" svg={(_w, _h, pw, ph) => curtainB(pw, ph, 13, '#5cffd0', '#4a8cff', 420, 36)} />
    </div>
  );
}

export function Lendarios106({ v }: { v: string }) {
  return v === 'B' ? <AuroraB /> : <GalaxiaA />;
}
