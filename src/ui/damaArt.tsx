/**
 * Fase 2.5 (pedidos 88/89) — itens da Primeira Dama acima do Fundador em tudo, no nível da mesa
 * "Jantar à Luz de Velas": verso de veludo com adamascado, pérolas, rosas, medalhão com rubi e tiara;
 * moldura de ouro rosé com filigrana, colar de pérolas, tiara de diamantes e pingente de coração.
 */
import { useId, type CSSProperties } from 'react';

const n = (k: number) => Array.from({ length: k }, (_, i) => i);
const HEART = 'M0 8 C-13 -3 -9 -14 0 -7 C9 -14 13 -3 0 8 Z';

/** pedido 92: teste de ouro rosé (verso, placar e time). false = volta ao dourado. */
export const ROSE_TEST = true; // pedido 93: ouro rosé no kit inteiro (RoseGold já é rosé por padrão)
const ROSE_STOPS = ['#ffeae2', '#f4bfac', '#e29a84', '#b06a5a', '#ffdccf'];
const DAMASK = ROSE_TEST ? '#f4bfac' : '#ffd76a';

function RoseGold({ id, rose = true }: { id: string; rose?: boolean }) {
  if (rose)
    return (
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        {[0, 0.3, 0.55, 0.8, 1].map((o, i) => (
          <stop key={o} offset={o} stopColor={ROSE_STOPS[i]} />
        ))}
      </linearGradient>
    );
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff4d6" />
      <stop offset="0.3" stopColor="#f2c879" />
      <stop offset="0.55" stopColor="#e0a64a" />
      <stop offset="0.8" stopColor="#b77a2a" />
      <stop offset="1" stopColor="#fff0c8" />
    </linearGradient>
  );
}

/** rosa vista de cima: pétalas em camadas com degradê */
function Rose({ x, y, s, u, rot = 0 }: { x: number; y: number; s: number; u: string; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {n(3).map((i) => (
        <ellipse key={'l' + i} cx="0" cy="-9" rx="2.6" ry="5" fill="#3f7a4a" stroke="#1f4a2a" strokeWidth="0.3" transform={`rotate(${-50 + i * 50 + 180})`} />
      ))}
      {n(5).map((i) => (
        <ellipse key={'o' + i} cx="0" cy="-3.8" rx="3.9" ry="4.4" fill={`url(#rp${u})`} stroke="#7a0f30" strokeWidth="0.25" transform={`rotate(${i * 72})`} />
      ))}
      {n(4).map((i) => (
        <ellipse key={'i' + i} cx="0" cy="-2.2" rx="2.6" ry="2.9" fill={`url(#rq${u})`} stroke="#8a1238" strokeWidth="0.2" transform={`rotate(${36 + i * 90})`} />
      ))}
      <path d="M-1.6 0.6 C-1.8 -1.6 1.2 -2 1.4 -0.2 C1.6 1.4 -0.4 1.8 -0.8 0.6" fill="none" stroke="#6a0a28" strokeWidth="0.45" />
      <circle r="0.7" fill="#5a0820" />
    </g>
  );
}

function RoseDefs({ u }: { u: string }) {
  return (
    <>
      <radialGradient id={`rp${u}`} cx="0.5" cy="0.8" r="0.9">
        <stop offset="0" stopColor="#8a1238" />
        <stop offset="0.6" stopColor="#d23a6a" />
        <stop offset="1" stopColor="#ff9cbc" />
      </radialGradient>
      <radialGradient id={`rq${u}`} cx="0.5" cy="0.9" r="0.9">
        <stop offset="0" stopColor="#7a0c30" />
        <stop offset="1" stopColor="#ff7aa2" />
      </radialGradient>
    </>
  );
}

function PearlDefs({ u }: { u: string }) {
  return (
    <radialGradient id={`pl${u}`} cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.45" stopColor="#fbeef0" />
      <stop offset="0.85" stopColor="#d9c2cc" />
      <stop offset="1" stopColor="#a8909c" />
    </radialGradient>
  );
}

function RubyDefs({ u }: { u: string }) {
  return (
    <radialGradient id={`rb${u}`} cx="0.38" cy="0.3" r="0.85">
      <stop offset="0" stopColor="#ffd0dc" />
      <stop offset="0.25" stopColor="#ff4f7e" />
      <stop offset="0.65" stopColor="#c0103e" />
      <stop offset="1" stopColor="#5a0418" />
    </radialGradient>
  );
}

/** coração de rubi lapidado com engaste de ouro */
function RubyHeart({ s, u }: { s: number; u: string }) {
  return (
    <g transform={`scale(${s})`}>
      <path d={HEART} transform="scale(1.18)" fill={`url(#g${u})`} stroke="#7a4a12" strokeWidth="0.3" />
      <path d={HEART} fill={`url(#rb${u})`} />
      <path d="M0 -7 L0 8 M-9.5 -4 L0 1 L9.5 -4 M-5 -10 L0 1 L5 -10" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.35" fill="none" />
      <path d="M-7 -8.4 C-5 -10 -3 -9.6 -2 -8.4" stroke="#fff" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  );
}

function Sparkle({ x, y, r, d, cls = 'dm-tw' }: { x: number; y: number; r: number; d: number; cls?: string }) {
  return (
    <path
      className={cls}
      d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`}
      fill="#fff8e8"
      style={{ animationDelay: `${d}s` } as CSSProperties}
    />
  );
}

/* ------------------------------------------------------------------ verso */
export function DamaBackRich() {
  const u = useId().replace(/:/g, '');
  const pearlsH = n(17).map((i) => 10 + i * 5);
  const pearlsV = n(23).map((i) => 15 + i * 5);
  return (
    <svg className="vk-back th-back dama-back dm-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`bg${u}`} cx="0.5" cy="0.42" r="0.8">
          <stop offset="0" stopColor="#a01e4c" />
          <stop offset="0.45" stopColor="#6e0f32" />
          <stop offset="1" stopColor="#2a0412" />
        </radialGradient>
        <RoseGold id={`g${u}`} rose={ROSE_TEST} />
        <RoseDefs u={u} />
        <PearlDefs u={u} />
        <RubyDefs u={u} />
        <filter id={`vv${u}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.75  0 0 0 0 0.85  0 0 0 0.5 -0.12" />
        </filter>
        {/* adamascado: coração com volutas */}
        <pattern id={`dk${u}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d={HEART} transform="translate(10 10) scale(.38)" fill={DAMASK} />
          <path d="M10 2 C6 4 6 7 10 7.6 M10 2 C14 4 14 7 10 7.6 M10 18 C6 16 6 13 10 12.4 M10 18 C14 16 14 13 10 12.4" fill="none" stroke={DAMASK} strokeWidth="0.45" />
          <path d="M0 10 C2 8 3 8 4 10 C3 12 2 12 0 10 M20 10 C18 8 17 8 16 10 C17 12 18 12 20 10" fill={DAMASK} />
        </pattern>
        <radialGradient id={`md${u}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#c62a5c" />
          <stop offset="0.7" stopColor="#7a1036" />
          <stop offset="1" stopColor="#3e0619" />
        </radialGradient>
        <linearGradient id={`sh${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`bk${u}`}>
          <stop offset="0" stopColor="#ffd6e4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd6e4" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* veludo */}
      <rect width="100" height="140" fill={`url(#bg${u})`} />
      <rect width="100" height="140" filter={`url(#vv${u})`} opacity="0.55" />
      <rect width="100" height="140" fill={`url(#dk${u})`} opacity="0.14" />
      {/* luzes de vela desfocadas */}
      {[
        [22, 34, 10],
        [80, 52, 8],
        [30, 104, 9],
        [74, 118, 7],
      ].map(([x, y, r], i) => (
        <circle key={i} className="dm-bokeh" cx={x} cy={y} r={r} fill={`url(#bk${u})`} style={{ animationDelay: `${-i * 1.3}s` } as CSSProperties} />
      ))}
      {/* moldura: filete duplo de ouro rosé e colar de pérolas */}
      <rect x="1.2" y="1.2" width="97.6" height="137.6" rx="7" fill="none" stroke={`url(#g${u})`} strokeWidth="2.4" />
      <rect x="2.6" y="2.6" width="94.8" height="134.8" rx="6" fill="none" stroke="#3a0414" strokeWidth="0.5" />
      <rect x="4.5" y="4.5" width="91" height="131" rx="5" fill="none" stroke={`url(#g${u})`} strokeWidth="1.2" />
      <rect x="7.8" y="7.8" width="84.4" height="124.4" rx="3.5" fill="none" stroke={`url(#g${u})`} strokeWidth="0.6" />
      <g fill={`url(#pl${u})`} stroke="#8a6a78" strokeWidth="0.15">
        {pearlsH.map((x) => (
          <g key={'h' + x}>
            <circle cx={x} cy="10.6" r="1.05" />
            <circle cx={x} cy="129.4" r="1.05" />
          </g>
        ))}
        {pearlsV.map((y) => (
          <g key={'v' + y}>
            <circle cx="10.6" cy={y} r="1.05" />
            <circle cx="89.4" cy={y} r="1.05" />
          </g>
        ))}
      </g>
      {/* rosas nos cantos */}
      <Rose x={9} y={9} s={0.78} u={u} rot={45} />
      <Rose x={91} y={9} s={0.78} u={u} rot={135} />
      <Rose x={9} y={131} s={0.78} u={u} rot={-45} />
      <Rose x={91} y={131} s={0.78} u={u} rot={-135} />
      {/* medalhão: aro de filigrana, corações entrelaçados e rubi */}
      <g transform="translate(50 72)">
        <ellipse rx="29" ry="36" fill="#000" opacity="0.35" transform="translate(1 2)" />
        <ellipse rx="29" ry="36" fill={`url(#md${u})`} />
        <ellipse rx="29" ry="36" fill={`url(#dk${u})`} opacity="0.12" />
        <ellipse rx="29" ry="36" fill="none" stroke={`url(#g${u})`} strokeWidth="2" />
        <ellipse rx="26" ry="33" fill="none" stroke={`url(#g${u})`} strokeWidth="0.5" strokeDasharray="1.2 1.4" />
        {n(20).map((i) => {
          const a = (i / 20) * Math.PI * 2;
          const x = Math.cos(a) * 31.4;
          const y = Math.sin(a) * 38.6;
          return <path key={i} d="M0 -2.2 C1.6 -0.6 1.6 0.6 0 2.2 C-1.6 0.6 -1.6 -0.6 0 -2.2 Z" fill={`url(#g${u})`} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} />;
        })}
        {/* corações entrelaçados: o da direita passa por cima embaixo; no cruzamento de cima o da esquerda
            é redesenhado por cima (recorte), então cada um passa por cima uma vez, sem traço solto */}
        <defs>
          <clipPath id={`xc${u}`}>
            <rect x="-6" y="-20" width="12" height="12" />
          </clipPath>
        </defs>
        <g fill="none" strokeLinejoin="round">
          <path d={HEART} transform="translate(-7 -1) scale(1.75) rotate(-12)" stroke="#3a0414" strokeWidth="2.6" />
          <path d={HEART} transform="translate(-7 -1) scale(1.75) rotate(-12)" stroke={`url(#g${u})`} strokeWidth="1.5" />
          <path d={HEART} transform="translate(7 1) scale(1.75) rotate(12)" stroke="#3a0414" strokeWidth="2.6" />
          <path d={HEART} transform="translate(7 1) scale(1.75) rotate(12)" stroke={`url(#g${u})`} strokeWidth="1.5" />
          <g clipPath={`url(#xc${u})`}>
            <path d={HEART} transform="translate(-7 -1) scale(1.75) rotate(-12)" stroke="#3a0414" strokeWidth="2.6" />
            <path d={HEART} transform="translate(-7 -1) scale(1.75) rotate(-12)" stroke={`url(#g${u})`} strokeWidth="1.5" />
          </g>
        </g>
        {/* tiara de diamantes em cima do medalhão */}
        <g transform="translate(0 -39)">
          <path d="M-13 3 C-8 -1 8 -1 13 3 L11 5 C6 2 -6 2 -11 5 Z" fill={`url(#g${u})`} stroke="#7a4a12" strokeWidth="0.25" />
          {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
            <g key={x}>
              <path d={`M${x} ${i === 2 ? -9 : i % 2 ? -5 : -3} L${x + 1.6} 1.5 L${x - 1.6} 1.5 Z`} fill={`url(#g${u})`} stroke="#7a4a12" strokeWidth="0.2" />
              <circle cx={x} cy={i === 2 ? -9 : i % 2 ? -5 : -3} r={i === 2 ? 1.8 : 1.1} fill={i === 2 ? `url(#rb${u})` : `url(#pl${u})`} />
            </g>
          ))}
        </g>
        {/* guirlanda embaixo */}
        <g transform="translate(0 38)">
          {n(4).map((i) => (
            <ellipse key={'f' + i} cx={-10 + i * 6.6} cy={i % 2 ? 1 : -0.6} rx="3" ry="1.2" fill="#3f7a4a" transform={`rotate(${i % 2 ? 20 : -20} ${-10 + i * 6.6} 0)`} />
          ))}
          <Rose x={-6} y={0} s={0.42} u={u} />
          <Rose x={6} y={0} s={0.42} u={u} rot={40} />
          <Rose x={0} y={1.5} s={0.55} u={u} rot={15} />
        </g>
      </g>
      {/* corações pequenos nas laterais e no alto/baixo */}
      <g fill={`url(#g${u})`}>
        {[
          [50, 18],
          [50, 125],
        ].map(([x, y], i) => (
          <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(.3)`} />
        ))}
      </g>
      {/* brilhos */}
      <Sparkle x={24} y={24} r={2.4} d={0} />
      <Sparkle x={78} y={30} r={1.8} d={0.9} />
      <Sparkle x={70} y={96} r={2.2} d={1.7} />
      <Sparkle x={26} y={112} r={1.6} d={2.4} />
      <Sparkle x={58} y={44} r={1.4} d={3.1} />
      <rect className="dmb-shine" x="-60" y="-10" width="40" height="160" fill={`url(#sh${u})`} transform="rotate(18 50 70)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ moldura */
export function DamaFrameFx() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="dm-frame" viewBox="-60 -60 120 120" aria-hidden>
      <defs>
        <RoseGold id={`g${u}`} />
        <PearlDefs u={u} />
        <RubyDefs u={u} />
        <RoseDefs u={u} />
        <linearGradient id={`gl${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`mk${u}`} maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
          <circle r="49.6" fill="none" stroke="#fff" strokeWidth="5" />
        </mask>
      </defs>
      {/* filigrana: laços em forma de coração para fora do aro */}
      <g fill="none" stroke={`url(#g${u})`} strokeWidth="0.9">
        {n(16).map((i) => (
          <path key={i} d="M0 -51 C-3.4 -55.4 -0.8 -57.6 0 -55 C0.8 -57.6 3.4 -55.4 0 -51 Z" transform={`rotate(${11.25 + i * 22.5})`} />
        ))}
      </g>
      {/* aro de ouro rosé */}
      <circle r="49.6" fill="none" stroke="#5a2a10" strokeWidth="5.8" opacity="0.6" />
      <circle r="49.6" fill="none" stroke={`url(#g${u})`} strokeWidth="5" />
      <circle r="52" fill="none" stroke="#fff4d6" strokeWidth="0.4" opacity="0.7" />
      <circle r="47.2" fill="none" stroke="#7a4a12" strokeWidth="0.5" />
      <circle r="46" fill="none" stroke={`url(#g${u})`} strokeWidth="1.3" />
      {/* colar de pérolas sobre o aro */}
      {n(32).map((i) => {
        const a = (i / 32) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * 49.6} cy={Math.sin(a) * 49.6} r="1.75" fill={`url(#pl${u})`} stroke="#8a6a78" strokeWidth="0.2" />;
      })}
      {/* brilho passando no ouro */}
      <g mask={`url(#mk${u})`}>
        <rect className="dm-glint" x="-6" y="-60" width="12" height="120" fill={`url(#gl${u})`} />
      </g>
      {/* rosinhas nas laterais */}
      <Rose x={-49.6} y={0} s={0.55} u={u} rot={-90} />
      <Rose x={49.6} y={0} s={0.55} u={u} rot={90} />
      {/* tiara de diamantes no topo */}
      <g transform="translate(0 -48.5)">
        <path d="M-15 3.4 C-9 -1.4 9 -1.4 15 3.4 L13 5.6 C7 2 -7 2 -13 5.6 Z" fill={`url(#g${u})`} stroke="#7a4a12" strokeWidth="0.3" />
        {[-11, -5.5, 0, 5.5, 11].map((x, i) => {
          const top = i === 2 ? -8.4 : i % 2 ? -5 : -2.6;
          return (
            <g key={x}>
              <path d={`M${x} ${top} L${x + 2} 2 L${x - 2} 2 Z`} fill={`url(#g${u})`} stroke="#7a4a12" strokeWidth="0.25" />
              <circle cx={x} cy={top} r={i === 2 ? 2.4 : 1.4} fill={i === 2 ? `url(#rb${u})` : `url(#pl${u})`} stroke="#7a4a12" strokeWidth="0.2" />
            </g>
          );
        })}
        <Sparkle x={0} y={-8.4} r={3} d={0.2} />
        <Sparkle x={-11} y={-2.6} r={2} d={1.4} />
      </g>
      {/* pingente de coração de rubi */}
      <g transform="translate(0 52.6)">
        <path d="M-9 -3 C-6 0 -3 0 0 -2 C3 0 6 0 9 -3" fill="none" stroke={`url(#g${u})`} strokeWidth="1.3" />
        <RubyHeart s={0.62} u={u} />
        <Sparkle x={-3.2} y={-3} r={2.2} d={0.7} />
      </g>
      <Sparkle x={-35} y={-35} r={2.4} d={1.1} />
      <Sparkle x={36} y={34} r={2} d={2.3} />
    </svg>
  );
}

/* ------------------------------------------------------------------ placar: pérolas e brasão de coração (pedido 91: sem rosas nas laterais) */
/** Pedido 113: coração do placar da PD, dentro do bloco do "Vale" (centrado nele, não na barra inteira). */
export function DamaCrest() {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="dm-board-crest" viewBox="-16 -14 32 24" aria-hidden>
      <defs>
        <RoseGold id={`g${u}`} rose={ROSE_TEST} />
        <RubyDefs u={u} />
        <PearlDefs u={u} />
      </defs>
      <path d="M-15 2 C-10 -3 -5 -2 0 2 C5 -2 10 -3 15 2" fill="none" stroke={`url(#g${u})`} strokeWidth="1.2" />
      <circle cx="-12" cy="0.6" r="1.3" fill={`url(#pl${u})`} />
      <circle cx="12" cy="0.6" r="1.3" fill={`url(#pl${u})`} />
      <g transform="translate(0 -1)">
        <RubyHeart s={0.62} u={u} />
      </g>
      <Sparkle x={-3} y={-6} r={2.2} d={0.4} />
    </svg>
  );
}

export function DamaBoardFx() {
  const u = useId().replace(/:/g, '');
  return (
    <>
      <i className="dm-pearls" aria-hidden />
      {(['l', 'r'] as const).map((sd) => (
        <svg key={sd} className={`dm-board-rose ${sd}`} viewBox="-14 -14 28 28" aria-hidden>
          <defs>
            <RoseDefs u={u + sd} />
          </defs>
          <Rose x={0} y={0} s={1.05} u={u + sd} rot={sd === 'l' ? -30 : 30} />
        </svg>
      ))}
    </>
  );
}
