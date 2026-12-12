/**
 * Arte das peças animadas das coleções temáticas (SVG + classes em theme.css).
 * Viking: verso "Drakkar na Tempestade" e anel de runas da mesa "Salão de Valhalla".
 */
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
  return (
    <svg className="vk-back" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="vkb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1626" />
          <stop offset="0.55" stopColor="#1f3b57" />
          <stop offset="1" stopColor="#0e2133" />
        </linearGradient>
        <linearGradient id="vkb-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a5a7a" />
          <stop offset="1" stopColor="#0b1b2a" />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill="url(#vkb-sky)" />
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
      <g className="vkb-wave w1" fill="url(#vkb-sea)">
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
