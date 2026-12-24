/**
 * Pedidos 106–109 — Mesa dos Lendários: "Aurora boreal" (a constelação é só do Fundador). Duas cortinas de luz verde e
 * roxa ondulando sobre o céu escuro, sem estrelas nem linhas; um degrau abaixo da Noite da Fundação.
 * Método do pedido 99: o desenho pesado (desfoques) é pintado uma vez num bitmap; a animação é só transform/opacity.
 */
import { Bitmap } from './bitmap';
import './lendarios106.css';

const f1 = (n: number) => Math.round(n * 10) / 10;
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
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
      {/* pedido 108: meio-termo — 2 cortinas, verde e roxo, intensidade perto da 1ª versão, verde de volta embaixo */}
      <Bitmap id="l106b-c1m" className="l106-curtain c1" svg={(_w, _h, pw, ph) => curtainB(pw, ph, 3, '#3dffb0', '#7a4cff', 400, 50)} />
      <Bitmap id="l106b-c2m" className="l106-curtain c2" svg={(_w, _h, pw, ph) => curtainB(pw, ph, 8, '#a45cff', '#5a34c8', 260, 40)} />
    </div>
  );
}

export function Lendarios106() {
  return <AuroraB />;
}
