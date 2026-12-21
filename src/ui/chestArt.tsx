/** Baú no visual Cassino Clássico: madeira escura, ferragens douradas e pedra na cor da raridade. */
import { useId, type CSSProperties } from 'react';
import { CHEST_COLOR, type ChestTier } from '../state/chests';

export function ChestArt({ tier, size = 64, open = false, glow, className = '', style }: { tier: ChestTier; size?: number; open?: boolean; glow?: string; className?: string; style?: CSSProperties }) {
  const gem = CHEST_COLOR[tier];
  const uid = `ch-${tier}${useId().replace(/:/g, '')}`;
  return (
    <svg className={`chest-art t-${tier} ${open ? 'is-open' : ''} ${className}`} viewBox="0 0 100 90" width={size} height={size * 0.9} style={{ ...style, ['--glow' as string]: glow ?? gem }} aria-hidden>
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b3a1c" />
          <stop offset="1" stopColor="#2a140a" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0b0" />
          <stop offset=".5" stopColor="#d4a640" />
          <stop offset="1" stopColor="#7a5a1a" />
        </linearGradient>
        <radialGradient id={`${uid}-light`} cx="50%" cy="100%" r="80%">
          <stop offset="0" stopColor={glow ?? gem} stopOpacity=".95" />
          <stop offset="1" stopColor={glow ?? gem} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* corpo */}
      <rect x="10" y="44" width="80" height="40" rx="5" fill={`url(#${uid}-wood)`} stroke="#1a0c05" strokeWidth="2" />
      <path d="M10 58 H90 M10 72 H90" stroke="#1a0c05" strokeOpacity=".5" strokeWidth="1.2" />
      <rect x="10" y="44" width="80" height="40" rx="5" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="3.4" />
      <rect x="22" y="44" width="6" height="40" fill={`url(#${uid}-gold)`} />
      <rect x="72" y="44" width="6" height="40" fill={`url(#${uid}-gold)`} />
      {/* luz saindo quando abre */}
      {open && <ellipse className="chest-light" cx="50" cy="44" rx="44" ry="30" fill={`url(#${uid}-light)`} />}
      {/* tampa */}
      <g className="chest-lid">
        <path d="M10 44 V30 C10 14 28 8 50 8 C72 8 90 14 90 30 V44 Z" fill={`url(#${uid}-wood)`} stroke="#1a0c05" strokeWidth="2" />
        <path d="M10 44 V30 C10 14 28 8 50 8 C72 8 90 14 90 30 V44" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="3.4" />
        <path d="M22 44 V16 M28 44 V13 M72 44 V13 M78 44 V16" stroke={`url(#${uid}-gold)`} strokeWidth="3" />
      </g>
      {/* fechadura com a pedra da raridade */}
      <g className="chest-lock">
        <rect x="41" y="38" width="18" height="20" rx="3" fill={`url(#${uid}-gold)`} stroke="#5a4210" strokeWidth="1.4" />
        <path d="M50 41 L56 48 L50 55 L44 48 Z" fill={gem} stroke="#fff" strokeOpacity=".7" strokeWidth=".8" />
      </g>
    </svg>
  );
}
