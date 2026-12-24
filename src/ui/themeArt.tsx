/**
 * Arte das peças animadas das coleções temáticas (SVG + classes em theme.css).
 * Viking: verso "Drakkar na Tempestade" e anel de runas da mesa "Salão de Valhalla".
 */
import { AuroraBack, CassinoFx, ClareiraFx, CofreBack, GalaxiaBack, LavaBack, NatalFx, PoraoFx, RealezaFx } from './art201';
import { useId } from 'react';
import { FundadorBack, FundadorTableFx } from './fundadorArt';
import { Vulcao100 } from './vulcao100';
import { DamaBloom } from './damaBloom';
import { Lendarios106 } from './lendarios106';
import { DamaBackRich } from './damaArt';
import { GaleriaFx, PantheonBack, NaipesLendaBack } from './mythicArt';
import type React from 'react';
import iconData from '../generated/icons.json';

const ICONS = (iconData as { icons: Record<string, string> }).icons;

/** Runas (traços retos, sem depender de fonte): ᚠ ᚱ ᛟ ᚦ ᛉ ᚹ ᛏ ᚲ */
export const RUNES = [
  'M0 -10 V10 M0 -10 L7 -5 M0 -3 L7 2',
  'M0 -10 V10 M0 -10 L6 -6 L0 -1 L6 10',
  'M0 -10 L7 -2 L-7 10 M0 -10 L-7 -2 L7 10',
  'M0 -10 V10 M0 -5 L6 0 L0 5',
  'M0 -10 V10 M0 -2 L-7 -10 M0 -2 L7 -10',
  'M0 -10 V10 M0 -10 L6 -5 L0 0',
  'M0 -10 V10 M0 -10 L-7 -3 M0 -10 L7 -3',
  'M5 -10 L-4 0 L5 10',
];

export function Rune({ i, x, y, s = 1 }: { i: number; x: number; y: number; s?: number }) {
  return <path d={RUNES[i % RUNES.length]} transform={`translate(${x} ${y}) scale(${s})`} />;
}

/** Verso lendário Viking: céu de tempestade, drakkar balançando nas ondas, relâmpago e moldura de nós. */
export function VikingBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`vkb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1626" />
          <stop offset="0.55" stopColor="#1f3b57" />
          <stop offset="1" stopColor="#0e2133" />
        </linearGradient>
        <linearGradient id={`vkb-sea${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a5a7a" />
          <stop offset="1" stopColor="#0b1b2a" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#vkb-sky${uid})`} />
      <circle cx="72" cy="30" r="11" fill="#e9eef2" opacity="0.85" />
      <circle cx="76" cy="27" r="10" fill="#1f3b57" opacity="0.55" />
      <g className="vkb-clouds" fill="#0a1320" opacity="0.8">
        <ellipse cx="20" cy="26" rx="26" ry="7" />
        <ellipse cx="58" cy="44" rx="30" ry="6" />
      </g>
      <path className="vkb-bolt" d="M36 12 L28 40 L36 40 L26 66 L46 34 L37 34 L45 12 Z" fill="#fff6c8" />
      <g className="vkb-ship">
        <svg x="18" y="50" width="64" height="64" viewBox="0 0 512 512" style={{ color: '#d9b25a' }} dangerouslySetInnerHTML={{ __html: ICONS['drakkar'] ?? '' }} />
      </g>
      <g className="vkb-wave w1" fill={`url(#vkb-sea${uid})`}>
        <path d="M-40 104 Q-30 96 -20 104 T0 104 T20 104 T40 104 T60 104 T80 104 T100 104 T120 104 T140 104 V140 H-40 Z" />
      </g>
      <g className="vkb-wave w2" fill="#0c1d2c" opacity="0.92">
        <path d="M-40 116 Q-28 108 -16 116 T8 116 T32 116 T56 116 T80 116 T104 116 T128 116 T152 116 V140 H-40 Z" />
      </g>
      <g className="vkb-foam" stroke="#cfe3ef" strokeWidth="0.8" fill="none" opacity="0.6">
        <path d="M-40 104 Q-30 96 -20 104 T0 104 T20 104 T40 104 T60 104 T80 104 T100 104 T120 104 T140 104" />
      </g>
      {/* moldura de nós dourados */}
      <g fill="none" stroke="#d9b25a" strokeWidth="1.4">
        <rect x="4" y="4" width="92" height="132" rx="5" />
        <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity="0.5" strokeDasharray="3 2" />
        {[
          [8, 8, 0],
          [92, 8, 90],
          [92, 132, 180],
          [8, 132, 270],
        ].map(([x, y, r]) => (
          <path key={r} d="M0 0 C5 -3 9 1 6 5 C3 9 -2 6 1 2 C3 -1 8 1 9 6" transform={`translate(${x} ${y}) rotate(${r})`} strokeWidth="1.2" />
        ))}
      </g>
    </svg>
  );
}

/** Anel de runas girando sobre a mesa Salão de Valhalla (fica atrás das cartas). */
export function ValhallaRing() {
  return (
    <svg className="vk-ring" viewBox="-60 -60 120 120" aria-hidden>
      <circle r="52" fill="none" stroke="#f3c77a" strokeOpacity="0.25" strokeWidth="0.8" />
      <circle r="44" fill="none" stroke="#f3c77a" strokeOpacity="0.18" strokeWidth="0.6" strokeDasharray="2 3" />
      <g className="vk-ring-spin" fill="none" stroke="#ffcf80" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.55">
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <g key={i} transform={`rotate(${(i / 16) * 360 + 90} ${Math.cos(a) * 48} ${Math.sin(a) * 48})`}>
              <Rune i={i} x={Math.cos(a) * 48} y={Math.sin(a) * 48} s={0.32} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Chuva de runas douradas e azuladas (vitória com o conjunto Viking completo). */
export function RuneRain({ count = 22 }: { count?: number }) {
  return (
    <div className="rune-rain" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="-12 -12 24 24"
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.29) % 3}s`, animationDuration: `${2.6 + ((i * 7) % 10) / 6}s`, width: 18 + ((i * 5) % 14) }}
        >
          <g fill="none" stroke={i % 3 ? '#f3d98b' : '#8cd2ff'} strokeWidth="2.4" strokeLinecap="round">
            <Rune i={i} x={0} y={0} />
          </g>
        </svg>
      ))}
    </div>
  );
}

const Ico = ({ name, x, y, size, color, className }: { name: string; x: number; y: number; size: number; color: string; className?: string }) => (
  <svg className={className} x={x} y={y} width={size} height={size} viewBox="0 0 512 512" style={{ color }} dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
);

const frame = (color: string) => (
  <g fill="none" stroke={color} strokeWidth="1.4">
    <rect x="4" y="4" width="92" height="132" rx="5" />
    <rect x="7" y="7" width="86" height="126" rx="3" strokeOpacity="0.5" strokeDasharray="3 2" />
  </g>
);

/** Verso lendário Ninja: sol carmesim, bambus ao vento, pétalas e shuriken cruzando. */
export function NinjaBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`njb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14060a" />
          <stop offset="0.6" stopColor="#5a0e16" />
          <stop offset="1" stopColor="#d0704a" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#njb-sky${uid})`} />
      <circle cx="50" cy="62" r="26" fill="#e2242f" />
      <circle cx="50" cy="62" r="31" fill="none" stroke="#ff8a7a" strokeOpacity="0.35" strokeWidth="2" />
      <g fill="#070304" className="thb-sway">
        {[10, 18, 84, 91].map((x, i) => (
          <g key={x}>
            <rect x={x - 2} y={i % 2 ? 14 : 0} width="4" height="140" />
            {[30, 58, 86, 114].map((y) => (
              <rect key={y} x={x - 3} y={y + (i % 2) * 10} width="6" height="1.6" />
            ))}
          </g>
        ))}
      </g>
      <path d="M0 122 Q25 112 50 120 T100 116 V140 H0 Z" fill="#070304" />
      <g className="thb-star">
        <Ico name="ninja-star" x={-6} y={-6} size={12} color="#e9e9ee" />
      </g>
      {[12, 30, 46, 64, 78].map((x, i) => (
        <ellipse key={x} className="thb-petal" cx={x} cy="-4" rx="1.8" ry="1.1" fill="#ffb3c1" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${5 + (i % 3)}s` }} />
      ))}
      {frame('#e2242f')}
    </svg>
  );
}

/** Verso lendário Lobisomem: lua cheia com nuvens passando, lobo uivando e olhos na mata. */
export function WolfBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`wfb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03050f" />
          <stop offset="1" stopColor="#24305e" />
        </linearGradient>
        <radialGradient id={`wfb-halo${uid}`}>
          <stop offset="0.5" stopColor="#c9d2ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#c9d2ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#wfb-sky${uid})`} />
      <circle className="thb-pulse" cx="56" cy="44" r="34" fill={`url(#wfb-halo${uid})`} />
      <circle cx="56" cy="44" r="19" fill="#eef0fa" />
      <circle cx="50" cy="38" r="4" fill="#c8cce0" />
      <circle cx="62" cy="50" r="3" fill="#c8cce0" />
      <g className="vkb-clouds" fill="#0c1230" opacity="0.9">
        <ellipse cx="34" cy="40" rx="24" ry="4.5" />
        <ellipse cx="76" cy="56" rx="22" ry="4" />
      </g>
      <path d="M0 140 V104 L6 104 L10 86 L14 104 L20 100 L26 80 L32 104 L40 100 L60 100 L66 84 L72 104 L80 100 L86 88 L92 104 L100 102 V140 Z" fill="#05070f" />
      <path d="M30 112 L70 112 L74 120 L26 120 Z" fill="#05070f" />
      <Ico name="wolf-howl" x={32} y={70} size={40} color="#05070f" />
      <g className="thb-eyes" fill="#ffd84a">
        <circle cx="14" cy="116" r="1.1" />
        <circle cx="18" cy="116" r="1.1" />
        <circle cx="84" cy="122" r="1.1" />
        <circle cx="88" cy="122" r="1.1" />
      </g>
      {frame('#c9d2ff')}
    </svg>
  );
}

/** Verso lendário Pirata: galeão balançando no mar dourado do pôr do sol. */
export function PirateBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`prb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24183f" />
          <stop offset="0.55" stopColor="#c0603a" />
          <stop offset="0.75" stopColor="#ffd27a" />
        </linearGradient>
        <linearGradient id={`prb-sea${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a5a66" />
          <stop offset="1" stopColor="#06222c" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#prb-sky${uid})`} />
      <circle cx="50" cy="98" r="16" fill="#ffe7a0" />
      <g className="vkb-clouds" fill="#3a2050" opacity="0.55">
        <ellipse cx="22" cy="30" rx="22" ry="4" />
        <ellipse cx="74" cy="46" rx="24" ry="4" />
      </g>
      <g className="vkb-ship">
        <Ico name="galleon" x={22} y={50} size={56} color="#1a0f08" />
      </g>
      <g className="vkb-wave w1" fill={`url(#prb-sea${uid})`}>
        <path d="M-40 104 Q-30 98 -20 104 T0 104 T20 104 T40 104 T60 104 T80 104 T100 104 T120 104 T140 104 V140 H-40 Z" />
      </g>
      <g className="vkb-foam" stroke="#ffd27a" strokeWidth="0.8" fill="none" opacity="0.7">
        <path d="M-40 104 Q-30 98 -20 104 T0 104 T20 104 T40 104 T60 104 T80 104 T100 104 T120 104 T140 104" />
      </g>
      <g className="vkb-wave w2" fill="#06222c" opacity="0.9">
        <path d="M-40 118 Q-28 112 -16 118 T8 118 T32 118 T56 118 T80 118 T104 118 T128 118 T152 118 V140 H-40 Z" />
      </g>
      {frame('#d9b25a')}
    </svg>
  );
}

/** Verso lendário Cassino Real: veludo, losangos de ouro, coroa e diamantes faiscando. */
export function RoyalBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`ryb-vel${uid}`} cx="0.5" cy="0.45" r="0.8">
          <stop offset="0" stopColor="#c0203e" />
          <stop offset="0.65" stopColor="#6a0a1e" />
          <stop offset="1" stopColor="#2a030a" />
        </radialGradient>
        <pattern id={`ryb-lat${uid}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 H12 M0 0 V12" stroke="#f3c969" strokeOpacity="0.3" strokeWidth="0.5" />
          <circle r="0.9" fill="#f3c969" fillOpacity="0.6" />
        </pattern>
        <linearGradient id={`ryb-sheen${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#ryb-vel${uid})`} />
      <rect width="100" height="140" fill={`url(#ryb-lat${uid})`} />
      <ellipse cx="50" cy="70" rx="30" ry="40" fill="none" stroke="#f3c969" strokeWidth="1.4" />
      <ellipse cx="50" cy="70" rx="26" ry="36" fill="#4a0614" stroke="#f3c969" strokeOpacity="0.5" strokeWidth="0.6" />
      <Ico name="imperial-crown" x={30} y={44} size={40} color="#f3c969" />
      <g fill="#e8f8ff">
        {[
          [50, 98],
          [18, 20],
          [82, 20],
          [18, 120],
          [82, 120],
        ].map(([x, y], i) => (
          <path key={i} className="thb-gem" d={`M${x} ${y - 4} l3 4 l-3 4 l-3 -4 Z`} style={{ animationDelay: `${-i * 0.5}s` }} />
        ))}
      </g>
      <rect className="thb-sheen" x="-100" width="100" height="140" fill={`url(#ryb-sheen${uid})`} />
      {frame('#f3c969')}
    </svg>
  );
}

/** Verso do evento de Natal: pinheiro iluminado, presentes e neve caindo. */
export function NatalBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`ntb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1a3a" />
          <stop offset="1" stopColor="#1e4a7a" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#ntb-sky${uid})`} />
      <path d="M0 118 Q25 108 50 116 T100 112 V140 H0 Z" fill="#eef4ff" />
      <path d="M50 24 L74 62 H62 L80 90 H66 L86 116 H14 L34 90 H20 L38 62 H26 Z" fill="#1f6a3a" stroke="#0c2a16" strokeWidth="1" />
      <rect x="45" y="116" width="10" height="10" fill="#5a3a1a" />
      <path className="ntb-star" d="M50 14 L53 21 L60 21 L54.5 25.5 L56.5 33 L50 28.5 L43.5 33 L45.5 25.5 L40 21 L47 21 Z" fill="#ffd76a" />
      {[
        [44, 52, '#ff4a5a'], [58, 58, '#ffd76a'], [40, 76, '#7ad8ff'], [56, 80, '#ff4a5a'], [66, 86, '#a6ff7a'], [32, 98, '#ffd76a'], [48, 102, '#7ad8ff'], [64, 106, '#ff4a5a'], [74, 110, '#ffd76a'], [26, 110, '#a6ff7a'],
      ].map(([x, y, c], i) => (
        <circle key={i} className="ntb-bulb" cx={x as number} cy={y as number} r="2.2" fill={c as string} style={{ animationDelay: `${(i % 4) * 0.4}s` }} />
      ))}
      <rect x="16" y="112" width="14" height="12" fill="#c8141e" stroke="#ffd76a" strokeWidth="0.8" />
      <path d="M23 112 V124 M16 118 H30" stroke="#ffd76a" strokeWidth="1.2" />
      <rect x="70" y="114" width="12" height="10" fill="#2a7ad8" stroke="#fff" strokeWidth="0.8" />
      <path d="M76 114 V124 M70 119 H82" stroke="#fff" strokeWidth="1.2" />
      <g className="ntb-snow" fill="#fff">
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} cx={(i * 23) % 100} cy={(i * 41) % 140} r={0.6 + (i % 3) * 0.4} opacity={0.6 + (i % 2) * 0.3} />
        ))}
      </g>
      {frame('#e0424a')}
    </svg>
  );
}

/** Verso de Natal "Trenó na Lua" (pedido 64): o trenó do Noel cruzando a lua cheia, neve caindo. */
export function TrenoBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`trb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060d2a" />
          <stop offset="1" stopColor="#24326a" />
        </linearGradient>
        <radialGradient id={`trb-moon${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.8" stopColor="#ffe9a8" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#trb-sky${uid})`} />
      <circle cx="58" cy="52" r="30" fill={`url(#trb-moon${uid})`} />
      <g fill="#0a1022">
        {/* renas e trenó em silhueta */}
        <path d="M22 60 q3 -6 8 -4 l2 -5 l1 5 l2 -4 l0 5 q4 1 4 5 l-3 1 l-1 5 h-2 l0 -4 h-6 l-1 4 h-2 l0 -5 q-3 -1 -2 -3 z" />
        <path d="M40 56 q3 -6 8 -4 l2 -5 l1 5 l2 -4 l0 5 q4 1 4 5 l-3 1 l-1 5 h-2 l0 -4 h-6 l-1 4 h-2 l0 -5 q-3 -1 -2 -3 z" />
        <path d="M62 52 h14 q4 0 6 -6 l2 1 q-1 9 -8 11 h-16 q-3 0 -4 -3 z" />
        <circle cx="70" cy="45" r="4" />
        <path d="M32 60 L62 55" stroke="#0a1022" strokeWidth="0.8" />
      </g>
      <path d="M0 116 Q30 104 56 114 T100 108 V140 H0 Z" fill="#eef4ff" />
      <path d="M0 126 Q40 118 100 124 V140 H0 Z" fill="#d8e6ff" />
      <g fill="#ffd76a">
        {[[10, 16], [86, 22], [24, 34], [90, 80], [8, 92], [44, 18]].map(([x, y], i) => (
          <circle key={i} className="ntb-bulb" cx={x} cy={y} r="1.1" style={{ animationDelay: `${(i % 3) * 0.5}s` }} />
        ))}
      </g>
      <g className="ntb-snow" fill="#fff">
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={(i * 29) % 100} cy={(i * 37) % 140} r={0.6 + (i % 3) * 0.4} opacity={0.7} />
        ))}
      </g>
      {frame('#e0424a')}
    </svg>
  );
}

/** Verso do Réveillon "Virada": relógio no 12, taças brindando e fogos no céu. */
export function ViradaBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className="vk-back th-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`vrb-sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05051a" />
          <stop offset="1" stopColor="#1a1446" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#vrb-sky${uid})`} />
      {[
        [28, 30, '#ffd76a'], [72, 26, '#ff6b8a'], [52, 46, '#7ad8ff'],
      ].map(([x, y, c], i) => (
        <g key={i} className="vrb-burst" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.7}s` }} stroke={c as string} strokeWidth="1.2" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            return <path key={k} d={`M${(x as number) + Math.cos(a) * 4} ${(y as number) + Math.sin(a) * 4} L${(x as number) + Math.cos(a) * 12} ${(y as number) + Math.sin(a) * 12}`} />;
          })}
        </g>
      ))}
      <circle cx="50" cy="86" r="17" fill="#fff8e0" stroke="#d4a640" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} d="M50 71 V74" stroke="#5a3a1a" strokeWidth="1" transform={`rotate(${k * 30} 50 86)`} />
      ))}
      <path d="M50 86 V73 M50 86 V75" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
      <text x="50" y="116" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="900" fontSize="13" fill="#ffd76a">
        2027
      </text>
      <g stroke="#ffd76a" strokeWidth="1" fill="rgba(255,215,106,.35)">
        <path d="M22 100 L30 100 L27 112 L25 112 Z M26 112 V122 M22 122 H30" />
        <path d="M70 100 L78 100 L75 112 L73 112 Z M74 112 V122 M70 122 H78" />
      </g>
      {frame('#ffd76a')}
    </svg>
  );
}


/** Pedido 70: verso Primeira Dama — corações dourados entrelaçados sobre vinho, brilho passando. */
export function DamaBack() {
  const uid = useId().replace(/:/g, '');
  const heart = 'M0 9 C-16 -4 -11 -16 0 -8 C11 -16 16 -4 0 9 Z';
  return (
    <svg className="vk-back th-back dama-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={`dmb-bg${uid}`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#8a1a40" />
          <stop offset="0.6" stopColor="#5a0d28" />
          <stop offset="1" stopColor="#2a0512" />
        </radialGradient>
        <linearGradient id={`dmb-gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5d3ca" />
          <stop offset="0.5" stopColor="#c87862" />
          <stop offset="1" stopColor="#86432e" />
        </linearGradient>
        <pattern id={`dmb-pat${uid}`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M7 10 C2 6 3 2 7 4.5 C11 2 12 6 7 10 Z" fill="#ff8fbf" fillOpacity="0.12" />
        </pattern>
        <linearGradient id={`dmb-shine${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#dmb-bg${uid})`} />
      <rect width="100" height="140" fill={`url(#dmb-pat${uid})`} />
      <g transform="translate(50 70)" fill="none" stroke={`url(#dmb-gold${uid})`} strokeWidth="2.6" strokeLinejoin="round">
        <path d={heart} transform="translate(-8 -2) scale(1.6) rotate(-12)" />
        <path d={heart} transform="translate(8 2) scale(1.6) rotate(12)" />
      </g>
      <g fill={`url(#dmb-gold${uid})`}>
        {[[50, 22], [50, 118], [18, 70], [82, 70]].map(([x, y], i) => (
          <path key={i} d={heart} transform={`translate(${x} ${y}) scale(.32)`} />
        ))}
      </g>
      <rect className="dmb-shine" x="-60" y="-10" width="40" height="160" fill={`url(#dmb-shine${uid})`} transform="rotate(18 50 70)" />
      {frame('#c87862')}
    </svg>
  );
}

export const THEME_BACKS: Record<string, () => React.ReactElement> = {
  'bk-dama': DamaBackRich,
  'bk-fundador': FundadorBack,
  'bk-viking': VikingBack,
  'bk-ninja': NinjaBack,
  'bk-lobisomem': WolfBack,
  'bk-pirata': PirateBack,
  'bk-realeza': RoyalBack,
  'bk-natal': NatalBack,
  'bk-treno': TrenoBack,
  'bk-virada': ViradaBack,
  'bk-panteao': PantheonBack,
  'bk-naipes': NaipesLendaBack,
  // pedido 201
  'bk-lava': LavaBack,
  'bk-aurora': AuroraBack,
  'bk-ouro': CofreBack,
  'bk-galaxia': GalaxiaBack,
};


/** Pedido 70/71: mesa "Jantar à Luz de Velas" — estampa adamascada de corações, moldura dourada,
 *  rosas e candelabros nos cantos, medalhão bem suave no centro, luzes e pétalas passando. */
const DAMA_HEART = 'M0 8 C-13 -3 -9 -14 0 -7 C9 -14 13 -3 0 8 Z';
function DamaCorner({ cls }: { cls: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className={`dama-corner ${cls}`} viewBox="0 0 120 120" aria-hidden>
      <defs>
        <radialGradient id={`dmc-rose${uid}`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ff9ab8" />
          <stop offset="0.6" stopColor="#d81b55" />
          <stop offset="1" stopColor="#7a0a2a" />
        </radialGradient>
        <linearGradient id={`dmc-gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5d3ca" />
          <stop offset="0.5" stopColor="#c87862" />
          <stop offset="1" stopColor="#86432e" />
        </linearGradient>
      </defs>
      {/* filigrana dourada */}
      <g fill="none" stroke={`url(#dmc-gold${uid})`} strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
        <path d="M6 70 C6 30 30 6 70 6" />
        <path d="M14 96 C16 60 30 40 50 34 C40 46 40 58 52 62" />
        <path d="M96 14 C60 16 40 30 34 50 C46 40 58 40 62 52" />
        <path d="M6 110 C10 100 4 90 10 84 M110 6 C100 10 90 4 84 10" />
      </g>
      {/* folhas */}
      <g fill="#2f5a3a" stroke="#1a3a24" strokeWidth="0.8">
        <path d="M30 58 C20 52 16 44 18 38 C26 40 32 48 30 58 Z" />
        <path d="M58 30 C52 20 44 16 38 18 C40 26 48 32 58 30 Z" />
        <path d="M44 62 C42 72 46 78 52 80 C54 72 50 66 44 62 Z" />
      </g>
      {/* rosa */}
      <g transform="translate(40 40)">
        <circle r="15" fill={`url(#dmc-rose${uid})`} />
        <path d="M-9 -2 C-8 -10 2 -12 7 -6 C11 -1 7 7 0 7 C-5 7 -7 2 -3 -1 C0 -3 3 -1 2 2" fill="none" stroke="#5a0620" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-13 4 C-10 12 4 15 11 8" fill="none" stroke="#ffb3c9" strokeWidth="1.2" opacity="0.7" />
      </g>
      {/* botões de rosa menores */}
      <circle cx="66" cy="24" r="6" fill={`url(#dmc-rose${uid})`} />
      <circle cx="24" cy="66" r="6" fill={`url(#dmc-rose${uid})`} />
    </svg>
  );
}
function DamaTableFx({ lead }: { lead?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="tbfx dama-table" aria-hidden>
      <svg className="dama-damask" width="100%" height="100%" aria-hidden>
        <defs>
          <pattern id={`dm-damask${uid}`} width="44" height="44" patternUnits="userSpaceOnUse">
            <path d={DAMA_HEART} transform="translate(22 22) scale(.55)" fill="#ffb3c9" />
            <path d="M0 0 C6 6 6 16 0 22 M44 0 C38 6 38 16 44 22 M0 44 C6 38 6 28 0 22 M44 44 C38 38 38 28 44 22" fill="none" stroke="#e79882" strokeWidth="0.7" />
            <circle cx="22" cy="2" r="1" fill="#e79882" />
            <circle cx="22" cy="42" r="1" fill="#e79882" />
          </pattern>
          <radialGradient id={`dm-fade${uid}`} cx="0.5" cy="0.5" r="0.6">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.45" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id={`dm-edge${uid}`}>
            <rect width="100%" height="100%" fill={`url(#dm-fade${uid})`} />
          </mask>
        </defs>
        {/* estampa só perto das bordas: o centro fica limpo para as cartas */}
        <rect width="100%" height="100%" fill={`url(#dm-damask${uid})`} mask={`url(#dm-edge${uid})`} opacity="0.22" />
      </svg>
      <i className="dama-frame" />
      <svg className="dama-medallion" viewBox="-60 -60 120 120" aria-hidden>
        <g fill="none" stroke="#e79882" strokeLinecap="round">
          <circle r="54" strokeWidth="0.8" strokeDasharray="2 4" />
          <circle r="47" strokeWidth="0.5" />
          <path d={DAMA_HEART} transform="translate(-7 2) scale(2.6) rotate(-12)" strokeWidth="0.5" />
          <path d={DAMA_HEART} transform="translate(7 -2) scale(2.6) rotate(12)" strokeWidth="0.5" />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -50 C4 -46 4 -42 0 -40 C-4 -42 -4 -46 0 -50 Z" transform={`rotate(${i * 30})`} strokeWidth="0.6" />
          ))}
        </g>
      </svg>
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <DamaCorner key={c} cls={c} />
      ))}
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <i key={'g' + c} className={`dama-candle ${c}`}>
          <svg viewBox="-14 -30 28 56" aria-hidden>
            <defs>
              <linearGradient id={`dmk-gold${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f5d3ca" />
                <stop offset="0.5" stopColor="#c87862" />
                <stop offset="1" stopColor="#86432e" />
              </linearGradient>
            </defs>
            <ellipse cx="0" cy="22" rx="11" ry="3" fill={`url(#dmk-gold${uid})`} />
            <path d="M-2 22 L-3 8 C-8 7 -8 4 -6 4 L6 4 C8 4 8 7 3 8 L2 22 Z" fill={`url(#dmk-gold${uid})`} />
            <rect x="-4" y="-14" width="8" height="18" rx="1.5" fill="#fff6ea" stroke="#e8d0b0" strokeWidth="0.6" />
            <path d="M-4 -12 C-2 -10 -3 -6 -4 -5" stroke="#f0dcc0" strokeWidth="1" fill="none" />
            <path d="M0 -14 L0 -17" stroke="#3a2010" strokeWidth="0.8" />
            <g className="dama-flame-svg">
              <ellipse cx="0" cy="-22" rx="3.2" ry="6" fill="#ffb84a" />
              <ellipse cx="0" cy="-21" rx="1.6" ry="3.4" fill="#fff6d0" />
            </g>
          </svg>
        </i>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <i key={'b' + i} className="dama-bokeh" style={{ left: `${(i * 41 + 9) % 100}%`, top: `${(i * 23 + 5) % 100}%`, animationDelay: `${-(i * 0.9) % 6}s`, ['--s' as string]: `${0.6 + (i % 4) * 0.3}` } as React.CSSProperties} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <i key={'p' + i} className={`dama-edge-petal ${i % 2 ? 'r' : 'l'}`} style={{ top: `${(i * 37) % 100}%`, animationDelay: `${-(i * 1.1) % 7}s`, animationDuration: `${6 + (i % 4)}s` }} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <i key={'d' + i} className="dama-drift" style={{ top: `${12 + i * 14}%`, animationDelay: `${-i * 2.7}s`, animationDuration: `${14 + (i % 3) * 3}s` }} />
      ))}
      <DamaBloom lead={lead} />
    </div>
  );
}

/** Camada animada sobre o feltro das mesas lendárias das coleções. */
export function TableFx({ fx, skyLead }: { fx?: string; skyLead?: number }) {
  // pedido 55: mesas míticas
  if (fx === 'tb-galeria') return <GaleriaFx />;
  if (fx === 'tb-estrelas') return <Lendarios106 />;
  if (fx === 'tb-viking') return <ValhallaRing />;
  if (fx === 'tb-ninja')
    return (
      <div className="tbfx petals" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 31) % 100}%`, animationDelay: `${-(i * 1.7) % 9}s`, animationDuration: `${8 + (i % 4)}s` }} />
        ))}
      </div>
    );
  // pedido 70: luz de velas e pétalas só na borda (centro limpo)
  if (fx === 'tb-vulcao') return <Vulcao100 />;
  if (fx === 'tb-dama') return <DamaTableFx lead={skyLead} />;
  // pedido 82: Salão do Clube (Fundador)
  if (fx === 'tb-fundador') return <FundadorTableFx skyLead={skyLead} />;
  // pedido 201: mesas refeitas
  if (fx === 'tb-cassino') return <CassinoFx />;
  if (fx === 'tb-porao') return <PoraoFx />;
  if (fx === 'tb-natal') return <NatalFx />;
  if (fx === 'tb-lobisomem') return <ClareiraFx />;
  if (fx === 'tb-natal-old')
    return (
      <div className="tbfx snowfx" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 31) % 100}%`, animationDelay: `${-(i * 1.3) % 9}s`, animationDuration: `${7 + (i % 4)}s` }} />
        ))}
      </div>
    );
  if (fx === 'tb-lobisomem-old')
    return (
      <div className="tbfx fog" aria-hidden>
        <i />
        <i />
      </div>
    );
  if (fx === 'tb-pirata')
    return (
      <svg className="vk-ring" viewBox="-60 -60 120 120" aria-hidden>
        <g className="vk-ring-spin" fill="none" stroke="#ffd27a" strokeOpacity="0.4">
          <circle r="50" strokeWidth="0.8" />
          <circle r="44" strokeWidth="0.5" strokeDasharray="1 3" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={i % 2 ? 'M0 -40 L3 -30 L-3 -30 Z' : 'M0 -54 L5 -36 L-5 -36 Z'} fill="#ffd27a" fillOpacity={i % 2 ? 0.25 : 0.4} stroke="none" transform={`rotate(${i * 45})`} />
          ))}
        </g>
      </svg>
    );
  if (fx === 'tb-realeza')
    return (
      <>
      <RealezaFx />
      <svg className="vk-ring" viewBox="-60 -60 120 120" aria-hidden>
        <g className="vk-ring-spin">
          <circle r="50" fill="none" stroke="#f3c969" strokeOpacity="0.35" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <path key={i} className="thb-gem" d="M0 -3 L2.4 0 L0 3 L-2.4 0 Z" fill={i % 3 ? '#f3c969' : '#ff5a7a'} transform={`translate(${Math.cos(a) * 50} ${Math.sin(a) * 50})`} style={{ animationDelay: `${-i * 0.3}s` }} />;
          })}
        </g>
      </svg>
      </>
    );
  return null;
}

/** Chuva de ícones do tema na vitória com o conjunto completo. */
export function ThemeRain({ icons, glow, count = 22 }: { icons: string[]; glow: string; count?: number }) {
  return (
    <div className="rune-rain" aria-hidden style={{ ['--glow' as string]: glow }}>
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 512 512"
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.29) % 3}s`, animationDuration: `${2.6 + ((i * 7) % 10) / 6}s`, width: 18 + ((i * 5) % 14), color: i % 3 ? '#f3d98b' : glow }}
          dangerouslySetInnerHTML={{ __html: ICONS[icons[i % icons.length]] ?? '' }}
        />
      ))}
    </div>
  );
}
