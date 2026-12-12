/**
 * Desenho próprio das cartas (frentes e naipes da loja) e do centro das manilhas (kits).
 * Regras: ♦ e ♥ sempre vermelhos, ♠ e ♣ sempre escuros; formas reconhecíveis.
 */
import type { ReactNode } from 'react';
import iconData from '../generated/icons.json';
import type { Card, Suit } from '../engine/cards';

const ICONS = (iconData as { icons: Record<string, string> }).icons;
const RED_SUITS: Suit[] = ['o', 'c'];
export const SUIT_INDEX: Record<Suit, number> = { o: 0, e: 1, c: 2, p: 3 };

interface SuitStyle {
  red: string;
  dark: string;
  mode: 'classic' | 'outline' | 'geo';
  gold?: boolean;
  glow?: boolean;
}
export const SUIT_STYLES: Record<string, SuitStyle> = {
  'suits:classicos': { red: '#c8102e', dark: '#111418', mode: 'classic' },
  'suits:vinho': { red: '#8c1d2c', dark: '#26303b', mode: 'classic' },
  'suits:contorno': { red: '#c8102e', dark: '#111418', mode: 'outline' },
  'suits:geometricos': { red: '#d0182f', dark: '#14171c', mode: 'geo' },
  'suits:deco': { red: '#a8182a', dark: '#15171b', mode: 'geo', gold: true },
  'suits:neon': { red: '#ff2d55', dark: '#0d1014', mode: 'classic', glow: true },
};

export function suitColor(suit: Suit, set = 'suits:classicos'): string {
  const st = SUIT_STYLES[set] ?? SUIT_STYLES['suits:classicos'];
  return RED_SUITS.includes(suit) ? st.red : st.dark;
}

/** Forma do naipe centrada em (0,0), cabendo em ~90×90. */
export function SuitShape({ suit, set = 'suits:classicos', size = 1 }: { suit: Suit; set?: string; size?: number }) {
  const st = SUIT_STYLES[set] ?? SUIT_STYLES['suits:classicos'];
  const color = suitColor(suit, set);
  const fill = st.mode === 'outline' ? 'none' : color;
  const stroke = st.mode === 'outline' ? color : st.gold ? '#c9a04a' : 'none';
  const sw = st.mode === 'outline' ? 8 : st.gold ? 4 : 0;
  const p = { fill, stroke, strokeWidth: sw, strokeLinejoin: 'round' as const };
  let body: ReactNode;
  if (st.mode === 'geo') {
    body =
      suit === 'o' ? (
        <path {...p} d="M0 -46 L34 0 L0 46 L-34 0 Z" />
      ) : suit === 'c' ? (
        <path {...p} d="M0 40 L-44 -4 L-26 -38 L0 -18 L26 -38 L44 -4 Z" />
      ) : suit === 'e' ? (
        <path {...p} d="M0 -44 L44 4 L24 24 L6 12 L14 44 L-14 44 L-6 12 L-24 24 L-44 4 Z" />
      ) : (
        <g {...p}>
          <path d="M0 -44 L18 -24 L0 -4 L-18 -24 Z" />
          <path d="M-22 -14 L-4 6 L-22 26 L-40 6 Z" />
          <path d="M22 -14 L40 6 L22 26 L4 6 Z" />
          <path d="M-5 6 L-13 44 L13 44 L5 6 Z" />
        </g>
      );
  } else {
    body =
      suit === 'o' ? (
        <path {...p} d="M0 -46 Q12 -18 34 0 Q12 18 0 46 Q-12 18 -34 0 Q-12 -18 0 -46 Z" />
      ) : suit === 'c' ? (
        <path {...p} d="M0 38 C-12 26 -46 6 -46 -14 C-46 -34 -20 -42 0 -22 C20 -42 46 -34 46 -14 C46 6 12 26 0 38 Z" />
      ) : suit === 'e' ? (
        <path {...p} d="M0 -44 C-12 -30 -46 -10 -46 8 C-46 26 -22 32 -6 18 L-14 44 L14 44 L6 18 C22 32 46 26 46 8 C46 -10 12 -30 0 -44 Z" />
      ) : (
        <g {...p}>
          <circle cx="0" cy="-22" r="18" />
          <circle cx="-21" cy="8" r="18" />
          <circle cx="21" cy="8" r="18" />
          <path d="M-5 0 L-14 44 L14 44 L5 0 Z" />
        </g>
      );
  }
  return (
    <g transform={`scale(${size})`} className={st.glow ? 'suit-glow' : undefined} style={st.glow ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined}>
      {body}
    </g>
  );
}

interface FrontStyle {
  paper: string;
  border?: string;
  double?: boolean;
  font: string;
  weight: number;
  index: number;
  deco?: boolean;
}
export const FRONT_STYLES: Record<string, FrontStyle> = {
  'front:classica': { paper: '#ffffff', font: 'Georgia, "Times New Roman", serif', weight: 700, index: 46 },
  'front:moderna': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:gigante': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 900, index: 82 },
  'front:marfim': { paper: '#f5ebd7', border: '#8a6a25', font: '"Playfair Display", Georgia, serif', weight: 700, index: 48 },
  'front:real': { paper: '#fffaf0', border: '#c9a04a', double: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:deco': { paper: '#f5ebd7', border: '#c9a04a', deco: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:holo': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
};

const PIPS: Record<string, [number, number][]> = {
  '2': [[125, 95], [125, 255]],
  '3': [[125, 95], [125, 175], [125, 255]],
  '4': [[82, 95], [168, 95], [82, 255], [168, 255]],
  '5': [[82, 95], [168, 95], [125, 175], [82, 255], [168, 255]],
  '6': [[82, 95], [168, 95], [82, 175], [168, 175], [82, 255], [168, 255]],
  '7': [[82, 95], [168, 95], [125, 135], [82, 175], [168, 175], [82, 255], [168, 255]],
};

/** Usa o desenho próprio quando frente ou naipes não são os padrões ilustrados. */
export function needsCustomFace(front?: string, suits?: string): boolean {
  return (!!front && front !== 'front:classica') || (!!suits && suits !== 'suits:classicos');
}

export function CustomFace({ card, front = 'front:classica', suits = 'suits:classicos' }: { card: Card; front?: string; suits?: string }) {
  const f = FRONT_STYLES[front] ?? FRONT_STYLES['front:classica'];
  const color = suitColor(card.suit, suits);
  const idx = (
    <g>
      <text x="0" y={f.index * 0.8} textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize={f.index} fill={color}>
        {card.rank}
      </text>
      <g transform={`translate(0 ${f.index * 0.8 + 26})`}>
        <SuitShape suit={card.suit} set={suits} size={f.index > 60 ? 0.42 : 0.3} />
      </g>
    </g>
  );
  const corner = f.index > 60 ? 44 : 32;
  let center: ReactNode;
  if (card.rank === 'A') {
    center = (
      <g transform="translate(125 175)">
        <SuitShape suit={card.suit} set={suits} size={1.25} />
      </g>
    );
  } else if (PIPS[card.rank]) {
    center = PIPS[card.rank].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) ${y > 175 ? 'rotate(180)' : ''}`}>
        <SuitShape suit={card.suit} set={suits} size={0.5} />
      </g>
    ));
  } else {
    // figuras: painel com a letra grande e o naipe
    const crown = card.rank === 'K';
    center = (
      <g>
        <rect x="58" y="66" width="134" height="218" rx="12" fill={color} fillOpacity="0.07" stroke={color} strokeWidth="3" />
        <rect x="66" y="74" width="118" height="202" rx="8" fill="none" stroke={f.border ?? color} strokeOpacity="0.5" strokeWidth="1.5" />
        {crown && <path d="M95 112 L105 92 L115 108 L125 86 L135 108 L145 92 L155 112 Z" fill={f.border ?? '#c9a04a'} />}
        {card.rank === 'Q' && <circle cx="125" cy="100" r="10" fill="none" stroke={f.border ?? color} strokeWidth="4" />}
        {card.rank === 'J' && <path d="M112 108 Q125 82 140 96 Q128 98 124 110 Z" fill={f.border ?? color} />}
        <text x="125" y="210" textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize="96" fill={color}>
          {card.rank}
        </text>
        <g transform="translate(125 250)">
          <SuitShape suit={card.suit} set={suits} size={0.42} />
        </g>
      </g>
    );
  }
  return (
    <svg viewBox="0 0 250 350" width="100%" height="100%" style={{ display: 'block' }} aria-hidden>
      <rect x="1" y="1" width="248" height="348" rx="16" fill={f.paper} stroke="#c8c8c8" strokeWidth="2" />
      {f.border && <rect x="9" y="9" width="232" height="332" rx="11" fill="none" stroke={f.border} strokeWidth={f.double ? 3 : 2} />}
      {f.double && <rect x="15" y="15" width="220" height="320" rx="8" fill="none" stroke={f.border} strokeWidth="1.2" />}
      {f.deco && (
        <g fill="none" stroke={f.border} strokeWidth="3">
          <path d="M18 60 L18 18 L60 18" />
          <path d="M232 290 L232 332 L190 332" />
          <path d="M190 18 L232 18 L232 60" />
          <path d="M60 332 L18 332 L18 290" />
        </g>
      )}
      <g transform={`translate(${corner} 18)`}>{idx}</g>
      <g transform={`translate(${250 - corner} 332) rotate(180)`}>{idx}</g>
      {center}
    </svg>
  );
}

/** Ícone de um kit (game-icons.net) na cor pedida. */
export function KitIcon({ name, color = 'currentColor', size }: { name: string; color?: string; size?: number | string }) {
  return (
    <svg viewBox="0 0 512 512" width={size ?? '100%'} height={size ?? '100%'} style={{ color, display: 'block' }} aria-hidden dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
  );
}
