/**
 * Desenho próprio das cartas (frentes e naipes da loja) e do centro das manilhas (kits).
 * Regras: ♦ e ♥ sempre vermelhos, ♠ e ♣ sempre escuros; formas reconhecíveis.
 */
import { svgFit } from './FitText';
import { useId, type ReactNode } from 'react';
import iconData from '../generated/icons.json';
import type { Card, Suit } from '../engine/cards';

export const ICONS = (iconData as { icons: Record<string, string> }).icons;
const RED_SUITS: Suit[] = ['o', 'c'];
export const SUIT_INDEX: Record<Suit, number> = { o: 0, e: 1, c: 2, p: 3 };

interface SuitStyle {
  red: string;
  dark: string;
  mode: 'classic' | 'outline' | 'geo' | 'rune' | 'blade' | 'deco';
  gold?: boolean;
  glow?: boolean;
  /** Pedido 70: só as copas brilham (versão romântica). */
  heartGlow?: boolean;
  /** pedido 93: cor do filete (Primeira Dama em ouro rosé) */
  goldColor?: string;
  /** pedido 83: relevo + gota de lacre (Fundador) */
  club?: boolean;
}
export const SUIT_STYLES: Record<string, SuitStyle> = {
  'suits:classicos': { red: '#c8102e', dark: '#111418', mode: 'classic' },
  'suits:vinho': { red: '#8c1d2c', dark: '#26303b', mode: 'classic' },
  'suits:contorno': { red: '#c8102e', dark: '#111418', mode: 'outline' },
  'suits:geometricos': { red: '#d0182f', dark: '#14171c', mode: 'geo' },
  // pedido 186: naipes próprios do conjunto Art Déco (geometria escalonada com filete de ouro por dentro)
  'suits:deco': { red: '#a4161a', dark: '#0b2545', mode: 'deco' },
  'suits:neon': { red: '#ff2d55', dark: '#0d1014', mode: 'classic', glow: true },
  'suits:viking': { red: '#a3141f', dark: '#1e2833', mode: 'rune' },
  // pedido 186: naipes próprios do Clã das Sombras (shuriken, coração cortado, kunai)
  'suits:ninja': { red: '#c1121f', dark: '#121212', mode: 'blade' },
  'suits:lobisomem': { red: '#9a0f22', dark: '#1b2246', mode: 'classic', glow: true },
  'suits:pirata': { red: '#a8241a', dark: '#3a2412', mode: 'classic', gold: true },
  'suits:realeza': { red: '#b0102a', dark: '#0d0d14', mode: 'geo', gold: true },
  'suits:natal': { red: '#d0141e', dark: '#145a30', mode: 'classic', gold: true },
  // pedido 55: mítico da Lenda do Truco
  'suits:lenda': { red: '#c0102e', dark: '#2a0610', mode: 'geo', gold: true, glow: true },
  // pedido 70: Primeira Dama, copas em destaque
  'suits:dama': { red: '#d0124f', dark: '#3a0d1f', mode: 'classic', gold: true, heartGlow: true, goldColor: '#d4907c' },
  // pedido 83: Fundador — naipes de sempre com filete dourado e leve relevo (pedido 102: sem lacre)
  'suits:fundador': { red: '#a3122c', dark: '#0e1631', mode: 'classic', gold: true, club: true },
};

export function suitColor(suit: Suit, set = 'suits:classicos'): string {
  const st = SUIT_STYLES[set] ?? SUIT_STYLES['suits:classicos'];
  return RED_SUITS.includes(suit) ? st.red : st.dark;
}

/** Naipes clássicos (forma única, usada também para o filete interno). */
function classicShape(suit: Suit, p: Record<string, unknown>): ReactNode {
  return suit === 'o' ? (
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

/** Forma do naipe centrada em (0,0), cabendo em ~90×90. */
export function SuitShape({ suit, set = 'suits:classicos', size = 1 }: { suit: Suit; set?: string; size?: number }) {
  const st = SUIT_STYLES[set] ?? SUIT_STYLES['suits:classicos'];
  const color = suitColor(suit, set);
  const fill = st.mode === 'outline' ? 'none' : color;
  const stroke = st.mode === 'outline' ? color : st.gold ? (st.goldColor ?? '#c9a04a') : 'none';
  const sw = st.mode === 'outline' ? 8 : st.gold ? 4 : 0;
  const p = { fill, stroke, strokeWidth: sw, strokeLinejoin: 'round' as const };
  let body: ReactNode;
  if (st.mode === 'rune') {
    // pedra rúnica: forma angular cheia + entalhe claro por dentro + golpes de cinzel
    const shape = (q: Record<string, unknown>) =>
      suit === 'o' ? (
        <path {...q} d="M0 -46 L30 -4 L4 46 L-30 4 Z" />
      ) : suit === 'c' ? (
        <path {...q} d="M0 42 L-44 -2 L-34 -36 L-12 -40 L0 -20 L12 -40 L34 -36 L44 -2 Z" />
      ) : suit === 'e' ? (
        <path {...q} d="M0 -46 L42 0 L30 24 L8 14 L16 44 L-16 44 L-8 14 L-30 24 L-42 0 Z" />
      ) : (
        <path {...q} d="M0 -46 L18 -30 L14 -10 L36 -14 L46 6 L30 24 L8 14 L16 44 L-16 44 L-8 14 L-30 24 L-46 6 L-36 -14 L-14 -10 L-18 -30 Z" />
      );
    body = (
      <g>
        {shape({ fill: color, stroke: '#000', strokeOpacity: 0.35, strokeWidth: 3, strokeLinejoin: 'round' })}
        <g transform="scale(0.56)">{shape({ fill: 'none', stroke: '#fff', strokeOpacity: 0.45, strokeWidth: 5, strokeLinejoin: 'round' })}</g>
        <path d="M-10 -30 L-4 -20 M14 18 L20 28" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  } else if (st.mode === 'blade') {
    // pedido 186: Clã das Sombras — shuriken (ouros), coração com corte de lâmina, espadas e paus com argola de kunai
    body =
      suit === 'o' ? (
        <g>
          <path fill={color} d="M0 -48 L11 -11 L48 0 L11 11 L0 48 L-11 11 L-48 0 L-11 -11 Z" />
          <circle r="7" fill="#fff" opacity=".92" />
        </g>
      ) : suit === 'c' ? (
        <g>
          {classicShape('c', { fill: color })}
          <path d="M-44 -4 L44 -26" stroke="#fff" strokeWidth="5" opacity=".92" />
        </g>
      ) : (
        <g>
          <g transform="translate(0 -6) scale(0.88)">{classicShape(suit, { fill: color })}</g>
          <circle cy="43" r="6.5" fill="none" stroke={color} strokeWidth="4.5" />
        </g>
      );
  } else if (st.mode === 'deco') {
    // pedido 186: Art Déco — formas escalonadas com filete de ouro por dentro
    const D: Record<Suit, string> = {
      o: 'M0 -48 L27 0 L0 48 L-27 0 Z',
      c: 'M0 42 L-44 -2 L-44 -22 L-28 -38 L-12 -38 L0 -26 L12 -38 L28 -38 L44 -22 L44 -2 Z',
      e: 'M0 -46 L42 -4 L42 12 L28 26 L10 20 L16 46 L-16 46 L-10 20 L-28 26 L-42 12 L-42 -4 Z',
      p: 'M-8 -46 L8 -46 L20 -34 L20 -18 L10 -8 L28 -8 L42 4 L42 20 L28 30 L10 24 L16 46 L-16 46 L-10 24 L-28 30 L-42 20 L-42 4 L-28 -8 L-10 -8 L-20 -18 L-20 -34 Z',
    };
    body = (
      <g>
        <path d={D[suit]} fill={color} stroke="#000" strokeOpacity=".2" strokeWidth="2" strokeLinejoin="miter" />
        <path d={D[suit]} fill="none" stroke="#d9b45a" strokeWidth="5" transform="scale(0.58)" strokeLinejoin="miter" />
        {suit === 'o' && <path d="M-9 0 H9" stroke="#d9b45a" strokeWidth="3" />}
      </g>
    );
  } else if (st.mode === 'geo') {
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
    body = classicShape(suit, p);
  }
  return (
    <g transform={`scale(${size})`} className={st.glow ? 'suit-glow' : undefined} style={st.glow ? { filter: `drop-shadow(0 0 6px ${color})` } : st.heartGlow && suit === 'c' ? { filter: 'drop-shadow(0 0 5px #ff7aa8)' } : st.club ? { filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.28))' } : undefined}>
      {body}
      {st.club && (
        <>
          {/* relevo: brilho no alto (pedido 102: sem gota de lacre — cartas limpas) */}
          {/* pedido 86: filete de ouro gravado por dentro e bisel */}
          {suit !== 'p' && <g transform="scale(0.72)">{classicShape(suit, { fill: 'none', stroke: '#f0d98c', strokeWidth: 3.2, strokeOpacity: 0.85, strokeLinejoin: 'round' })}</g>}
          {suit === 'p' && <path d="M-3 4 L-8 38 M3 4 L8 38" stroke="#f0d98c" strokeWidth="2" strokeOpacity=".8" />}
          <ellipse cx="-13" cy="-18" rx="11" ry="6" fill="#fff" opacity=".3" transform="rotate(-30 -13 -18)" />
        </>
      )}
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
  /** Frente de coleção temática: moldura e figuras próprias. */
  theme?: string;
  /** Figuras temáticas: ícone e título de K, Q e J. */
  figures?: Record<'K' | 'Q' | 'J', [string, string]>;
  /** pedido 186: como os naipes se distribuem nas cartas de número */
  layout?: 'ring' | 'slash' | 'lozenge';
  paper2?: string;
}
export const FRONT_STYLES: Record<string, FrontStyle> = {
  'front:classica': { paper: '#ffffff', font: 'Georgia, "Times New Roman", serif', weight: 700, index: 46 },
  'front:moderna': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:gigante': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 900, index: 82 },
  'front:marfim': { paper: '#f5ebd7', border: '#8a6a25', font: '"Playfair Display", Georgia, serif', weight: 700, index: 48 },
  'front:real': { paper: '#fffaf0', border: '#c9a04a', double: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:deco': { layout: 'lozenge', theme: 'deco', paper: '#f7f1e3', border: '#c9a04a', font: 'Barlow, "Arial Narrow", sans-serif', weight: 800, index: 48 },
  'front:holo': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:viking': { layout: 'ring', paper2: '#d6bd86', paper: '#efe2c4', border: '#3b4855', double: true, theme: 'viking', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['horned-helm', 'JARL'], Q: ['viking-shield', 'SKJALD'], J: ['battle-axe', 'HUSKARL'] } },
  'front:ninja': { layout: 'slash', paper2: '#e4dccb', font: 'Oswald, "Arial Narrow", sans-serif', weight: 600, paper: '#f4efe6', border: '#1a1a1a', double: true, theme: 'ninja', index: 48, figures: { K: ['ninja-head', 'SHOGUN'], Q: ['ninja-mask', 'KUNOICHI'], J: ['running-ninja', 'SHINOBI'] } },
  'front:lobisomem': { paper: '#e8e8f0', border: '#2b2d4a', double: true, theme: 'lobisomem', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['werewolf', 'ALFA'], Q: ['wolf-howl', 'LUA'], J: ['claw-slashes', 'CAÇADOR'] } },
  'front:pirata': { paper: '#f1e3c2', border: '#5a3a1a', double: true, theme: 'pirata', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['pirate-captain', 'CAPITÃO'], Q: ['parrot-head', 'IMEDIATA'], J: ['pirate-hook', 'GRUMETE'] } },
  'front:natal': { paper: '#fffaf2', border: '#c8141e', double: true, theme: 'natal', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['santa-hat', 'NOEL'], Q: ['present', 'MAMÃE NOEL'], J: ['elf-helmet', 'DUENDE'] } },
  'front:dama': { paper: '#fff6f8', border: '#a0163f', double: true, theme: 'dama', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['crowned-heart', 'REI'], Q: ['tiara', 'PRIMEIRA DAMA'], J: ['lovers', 'NAMORADO'] } },
  'front:fundador': { paper: '#f6edd4', border: '#1a2547', double: true, theme: 'fundador', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['ribbon-medal', 'PRESIDENTE'], Q: ['glass-celebration', 'MADRINHA'], J: ['shaking-hands', 'SÓCIO'] } },
  'front:realeza': { paper: '#fffaf0', border: '#c9a04a', double: true, theme: 'realeza', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['imperial-crown', 'REI'], Q: ['queen-crown', 'RAINHA'], J: ['cut-diamond', 'VALETE'] } },
};

const PIPS: Record<string, [number, number][]> = {
  '2': [[125, 92], [125, 258]],
  '3': [[125, 92], [125, 175], [125, 258]],
  '4': [[84, 92], [166, 92], [84, 258], [166, 258]],
  '5': [[84, 92], [166, 92], [125, 175], [84, 258], [166, 258]],
  '6': [[84, 92], [166, 92], [84, 175], [166, 175], [84, 258], [166, 258]],
  '7': [[84, 92], [166, 92], [125, 133], [84, 175], [166, 175], [84, 258], [166, 258]],
};

/** Pedido 186: distribuição própria dos naipes nas cartas de número de cada frente: [x, y, escala, giro]. */
type Pip = [number, number, number, number];
function layoutPips(layout: NonNullable<FrontStyle['layout']>, rank: string): Pip[] {
  const n = Number(rank);
  if (layout === 'ring') {
    const ang: Record<number, (number | null)[]> = { 2: [-90, 90], 3: [-90, null, 90], 4: [-135, -45, 45, 135], 5: [-135, -45, null, 45, 135], 6: [-90, -30, 30, 90, 150, 210], 7: [-90, -30, 30, null, 90, 150, 210] };
    return (ang[n] ?? []).map((a) => {
      if (a === null) return [125, 175, 0.52, 0];
      const x = 125 + 64 * Math.cos((a * Math.PI) / 180);
      const y = 175 + 64 * Math.sin((a * Math.PI) / 180);
      return [x, y, 0.5, y > 176 ? 180 : 0];
    });
  }
  if (layout === 'slash') {
    const A = [182, 92], d = [-116, 166];
    const len = Math.hypot(d[0], d[1]);
    const pp = [d[1] / len, -d[0] / len];
    return Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      const mid = n % 2 === 1 && i === (n - 1) / 2;
      const side = mid ? 0 : i % 2 === 0 ? 1 : -1;
      const off = n <= 3 ? 0 : 30;
      const x = A[0] + t * d[0] + side * off * pp[0];
      const y = A[1] + t * d[1] + side * off * pp[1];
      return [x, y, n >= 6 ? 0.46 : 0.52, t > 0.5 ? 180 : 0] as Pip;
    });
  }
  const L: Record<number, [number, number][]> = {
    2: [[125, 108], [125, 242]],
    3: [[125, 100], [125, 175], [125, 250]],
    4: [[125, 98], [76, 175], [174, 175], [125, 252]],
    5: [[125, 98], [76, 175], [125, 175], [174, 175], [125, 252]],
    6: [[125, 90], [80, 140], [170, 140], [80, 210], [170, 210], [125, 260]],
    7: [[125, 90], [80, 140], [170, 140], [125, 175], [80, 210], [170, 210], [125, 260]],
  };
  return (L[n] ?? []).map(([x, y]) => [x, y, 0.5, y > 176 ? 180 : 0]);
}

/** Fundo do meio das cartas de número, conforme o layout (escudo, corte de lâmina, raios déco). */
function LayoutBg({ layout, ink, red, gold, empty }: { layout: NonNullable<FrontStyle['layout']>; ink: string; red: string; gold: string; empty: boolean }) {
  if (layout === 'ring')
    return (
      <g fill="none" stroke={ink} strokeOpacity=".28">
        <circle cx="125" cy="175" r="64" strokeWidth="2.5" />
        <circle cx="125" cy="175" r="86" strokeWidth="1" strokeDasharray="3 5" />
        {empty && <circle cx="125" cy="175" r="12" fill={gold} fillOpacity=".55" stroke={ink} strokeOpacity=".45" strokeWidth="2" />}
      </g>
    );
  if (layout === 'slash')
    return (
      <g strokeLinecap="round">
        <path d="M196 72 L52 278" stroke={red} strokeOpacity=".16" strokeWidth="20" />
        <path d="M198 70 L50 280" stroke={ink} strokeOpacity=".35" strokeWidth="1.4" />
      </g>
    );
  return (
    <g stroke={gold} strokeOpacity=".35">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <path key={i} d={`M${125 + 22 * Math.cos(a)} ${175 + 22 * Math.sin(a)} L${125 + 70 * Math.cos(a)} ${175 + 70 * Math.sin(a)}`} strokeWidth="1.6" />;
      })}
      <path d="M78 64 H172 M90 58 H160 M78 286 H172 M90 292 H160" strokeWidth="2" strokeOpacity=".7" />
    </g>
  );
}

/** Usa o desenho próprio quando frente ou naipes não são os padrões ilustrados. */
export function needsCustomFace(front?: string, suits?: string): boolean {
  return (!!front && front !== 'front:classica') || (!!suits && suits !== 'suits:classicos');
}

export function CustomFace({ card, front = 'front:classica', suits = 'suits:classicos' }: { card: Card; front?: string; suits?: string }) {
  let f = FRONT_STYLES[front] ?? FRONT_STYLES['front:classica'];
  const uid = useId().replace(/:/g, '');
  const color = suitColor(card.suit, suits);
  // pedido 54: índice ~12% maior e mais perto da borda
  f = { ...f, index: Math.round(f.index * 1.12) };
  const idx = (
    <g>
      <text x="0" y={f.index * 0.8} textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize={f.index} fill={color}>
        {card.rank}
      </text>
      <g transform={`translate(0 ${f.index * 0.8 + 26})`}>
        <SuitShape suit={card.suit} set={suits} size={f.index > 60 ? 0.44 : 0.33} />
      </g>
    </g>
  );
  const corner = f.index > 60 ? 46 : 31;
  let center: ReactNode;
  if (card.rank === 'A') {
    center = (
      <g transform="translate(125 175)">
        <SuitShape suit={card.suit} set={suits} size={1.45} />
      </g>
    );
  } else if (PIPS[card.rank] && f.layout) {
    const pts = layoutPips(f.layout, card.rank);
    const empty = !pts.some(([x, y]) => Math.abs(x - 125) < 2 && Math.abs(y - 175) < 2);
    center = (
      <g>
        <LayoutBg layout={f.layout} ink={f.border ?? '#333'} red={suitColor('o', suits)} gold="#c9a04a" empty={empty} />
        {pts.map(([x, y, sc, r], i) => (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) ${r ? `rotate(${r})` : ''}`}>
            <SuitShape suit={card.suit} set={suits} size={sc} />
          </g>
        ))}
      </g>
    );
  } else if (PIPS[card.rank]) {
    center = PIPS[card.rank].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) ${y > 175 ? 'rotate(180)' : ''}`}>
        <SuitShape suit={card.suit} set={suits} size={0.52} />
      </g>
    ));
  } else if (f.figures && (card.rank === 'K' || card.rank === 'Q' || card.rank === 'J')) {
    // figuras temáticas (ex.: Viking: Rei de elmo, Dama escudeira, Valete do machado)
    const [icon, title] = f.figures[card.rank];
    center = (
      <g>
        <rect x="56" y="48" width="138" height="254" rx="10" fill={color} fillOpacity="0.08" stroke={f.border} strokeWidth="3" />
        <path d="M56 92 L194 92 M56 262 L194 262" stroke={f.border} strokeWidth="2" strokeDasharray="6 4" />
        <svg x="60" y="96" width="130" height="130" viewBox="0 0 512 512" style={{ color }} dangerouslySetInnerHTML={{ __html: ICONS[icon] ?? '' }} />
        {(() => {
          // pedido 73: auto-fit do título da figura (faixa de 138 px): diminui e, no mínimo, quebra em 2 linhas
          const t = svgFit(title, 122, 30, 13, 2);
          return t.lines.length === 1 ? (
            <text x="125" y={70 + t.size * 0.36} textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize={t.size} fill={f.border} letterSpacing="2">
              {title}
            </text>
          ) : (
            <text x="125" y={66} textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize={t.size} fill={f.border} letterSpacing="1.5">
              <tspan x="125" dy={-t.size * 0.15}>{t.lines[0]}</tspan>
              <tspan x="125" dy={t.size * 1.05}>{t.lines[1]}</tspan>
            </text>
          );
        })()}
        <text x="125" y="294" textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize="40" fill={color}>
          {card.rank}
        </text>
        <g transform="translate(125 244) ">
          <SuitShape suit={card.suit} set={suits} size={0.36} />
        </g>
      </g>
    );
  } else {
    // figuras: painel com a letra grande e o naipe
    const crown = card.rank === 'K';
    center = (
      <g>
        <rect x="56" y="50" width="138" height="250" rx="12" fill={color} fillOpacity="0.07" stroke={color} strokeWidth="3" />
        <rect x="63" y="57" width="124" height="236" rx="8" fill="none" stroke={f.border ?? color} strokeOpacity="0.5" strokeWidth="1.5" />
        {crown && <path d="M93 104 L104 82 L115 100 L125 76 L135 100 L146 82 L157 104 Z" fill={f.border ?? '#c9a04a'} />}
        {card.rank === 'Q' && <circle cx="125" cy="92" r="12" fill="none" stroke={f.border ?? color} strokeWidth="4" />}
        {card.rank === 'J' && <path d="M110 102 Q125 72 142 88 Q128 90 124 104 Z" fill={f.border ?? color} />}
        <text x="125" y="214" textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize="112" fill={color}>
          {card.rank}
        </text>
        <g transform="translate(125 262)">
          <SuitShape suit={card.suit} set={suits} size={0.48} />
        </g>
      </g>
    );
  }
  return (
    <svg viewBox="0 0 250 350" width="100%" height="100%" style={{ display: 'block' }} aria-hidden>
      {f.paper2 && (
        <defs>
          <radialGradient id={`pp${uid}`} cx="0.5" cy="0.45" r="0.78">
            <stop offset="0.5" stopColor={f.paper} />
            <stop offset="1" stopColor={f.paper2} />
          </radialGradient>
        </defs>
      )}
      <rect x="1" y="1" width="248" height="348" rx="16" fill={f.paper2 ? `url(#pp${uid})` : f.paper} stroke="#c8c8c8" strokeWidth="2" />
      {f.theme === 'ninja' && (
        <g>
          {/* papel de arroz: fibras */}
          <g stroke="#3a3328" strokeOpacity=".08" strokeWidth="1.2" fill="none">
            <path d="M20 60 C70 52 120 70 180 58 M40 140 C90 150 150 128 230 142 M18 220 C80 210 140 232 220 214 M30 300 C90 292 160 312 232 296 M60 30 C70 120 50 220 66 330" />
          </g>
          {/* carimbos (hanko) nos cantos livres */}
          {[[222, 30], [28, 320]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <rect x="-10" y="-10" width="20" height="20" rx="3" fill="#c1121f" opacity=".9" />
              <path d="M-5 -6 V6 M0 -6 V6 M5 -6 V6 M-6 -1 H6" stroke="#fff" strokeWidth="1.5" opacity=".9" />
            </g>
          ))}
        </g>
      )}
      {f.theme === 'deco' && (
        <g>
          <rect x="7" y="7" width="236" height="336" rx="12" fill="none" stroke="#0b2545" strokeWidth="12" />
          <rect x="16" y="16" width="218" height="318" rx="7" fill="none" stroke="#c9a04a" strokeWidth="1.6" />
          {/* cantoneiras escalonadas só nos cantos livres */}
          <g fill="none" stroke="#c9a04a" strokeWidth="2.2">
            <path d="M234 62 V40 H222 V28 H200 V16" />
            <path d="M16 288 V310 H28 V322 H50 V334" />
          </g>
        </g>
      )}
      {f.border && <rect x="5" y="5" width="240" height="340" rx="13" fill="none" stroke={f.border} strokeWidth={f.double ? 3 : 2} />}
      {f.double && <rect x="10" y="10" width="230" height="330" rx="10" fill="none" stroke={f.border} strokeWidth="1.2" />}
      {f.theme === 'viking' && <VikingBorder />}
      {f.theme === 'dama' && (
        <g fill="#d4907c">
          {[[22, 22], [228, 22], [22, 328], [228, 328]].map(([x, y]) => (
            <path key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(.5)`} d="M0 8 C-14 -6 -10 -16 0 -9 C10 -16 14 -6 0 8 Z" />
          ))}
        </g>
      )}
      {f.theme === 'fundador' && (
        <g>
          {/* pedido 83: nada cobre os índices — enfeites só nos cantos livres (alto-direita e baixo-esquerda) */}
          <rect x="14" y="14" width="222" height="322" rx="8" fill="none" stroke="#c9a04a" strokeWidth="1.2" strokeDasharray="2 3" />
          {/* pedido 95: o filete tracejado não passa por baixo dos índices (vazava na plaquinha dos kits) */}
          <rect x="12.5" y="12.5" width="41" height="88" rx="5" fill={f.paper} />
          <rect x="196.5" y="249.5" width="41" height="88" rx="5" fill={f.paper} />
          <g fill="none" stroke="#c9a04a" strokeWidth="2.4" strokeLinecap="round">
            <path d="M232 46 C232 30 226 20 206 18 M224 40 C222 30 218 26 210 25" />
            <path d="M18 304 C18 320 24 330 44 332" />
          </g>
        </g>
      )}
      {f.theme === 'natal' && <rect x="6" y="6" width="238" height="338" rx="12" fill="none" stroke="#c8141e" strokeWidth="5" strokeDasharray="10 8" />}
      {f.deco && (
        <g fill="none" stroke={f.border} strokeWidth="3">
          <path d="M11 54 L11 11 L54 11" />
          <path d="M239 296 L239 339 L196 339" />
          <path d="M196 11 L239 11 L239 54" />
          <path d="M54 339 L11 339 L11 296" />
        </g>
      )}
      <g transform={`translate(${corner} 13)`}>{idx}</g>
      <g transform={`translate(${250 - corner} 337) rotate(180)`}>{idx}</g>
      {center}
    </svg>
  );
}

/** Moldura de nós nórdicos da frente Saga Nórdica (cantos entrelaçados + filete com runas). */
function VikingBorder() {
  const knot = 'M0 0 C14 -10 28 4 18 16 C8 28 -8 18 2 6 C10 -4 26 6 30 20';
  return (
    <g fill="none" stroke="#3b4855" strokeWidth="2.5" strokeLinecap="round">
      <rect x="14" y="14" width="222" height="322" rx="6" strokeOpacity="0.35" strokeDasharray="2 5" />
      {/* nós só nos cantos sem índice (o índice fica em cima à esquerda e embaixo à direita) */}
      {[
        [232, 18, 90],
        [18, 332, 270],
      ].map(([x, y, r]) => (
        <path key={r} d={knot} transform={`translate(${x} ${y}) rotate(${r})`} stroke="#8a6a25" strokeWidth="3" />
      ))}
      <g stroke="#8a6a25" strokeOpacity="0.55" strokeWidth="2">
        <path d="M116 17 L116 27 M116 17 L122 22 M116 22 L122 27" />
        <path d="M130 17 L130 27 M126 17 L134 27 M134 17 L126 27" />
        <path d="M116 323 L116 333 M116 323 L122 328 M116 328 L122 333" />
        <path d="M130 323 L130 333 M126 323 L134 333 M134 323 L126 333" />
      </g>
    </g>
  );
}

/** Ícone de um kit (game-icons.net) na cor pedida. */
export function KitIcon({ name, color = 'currentColor', size }: { name: string; color?: string; size?: number | string }) {
  return (
    <svg viewBox="0 0 512 512" width={size ?? '100%'} height={size ?? '100%'} style={{ color, display: 'block' }} aria-hidden dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
  );
}
