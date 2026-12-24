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
  mode: 'classic' | 'outline' | 'geo' | 'rune';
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
  'suits:deco': { red: '#a8182a', dark: '#15171b', mode: 'geo', gold: true },
  'suits:neon': { red: '#ff2d55', dark: '#0d1014', mode: 'classic', glow: true },
  'suits:viking': { red: '#a3141f', dark: '#1e2833', mode: 'rune' },
  'suits:ninja': { red: '#c3121e', dark: '#0d0d10', mode: 'geo' },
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
export function SuitShape({ suit, set = 'suits:classicos', size = 1, tint }: { suit: Suit; set?: string; size?: number; tint?: { red: string; dark: string } }) {
  const st = SUIT_STYLES[set] ?? SUIT_STYLES['suits:classicos'];
  // pedido 185: com os naipes padrão, a frente pode dar a sua própria cor aos naipes
  const color = tint ? (RED_SUITS.includes(suit) ? tint.red : tint.dark) : suitColor(suit, set);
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
  /** pedido 185: identidade própria de cada frente */
  paper2?: string;
  tint?: { red: string; dark: string };
  frame?: string;
  corner?: 'dots' | 'flourish' | 'crown' | 'fan' | 'spark' | 'hanko' | 'moon' | 'compass' | 'diamond' | 'none';
  texture?: 'vignette' | 'fiber' | 'grid' | 'pearl';
  panel?: 'block';
  tab?: boolean;
  italic?: boolean;
  band?: string;
  rainbow?: boolean;
  watermark?: 'sun' | 'moon' | 'compass';
}

/** Pedido 185: o que faz cada frente diferente (papel, cor dos naipes, tipografia, moldura e cantos). */
const LOOK: Record<string, Partial<FrontStyle>> = {
  'front:moderna': { tab: true,  paper: '#fbfbfd', tint: { red: '#e63946', dark: '#1d3557' }, font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, frame: '#d9dee8', corner: 'dots', panel: 'block' },
  'front:gigante': { paper: '#ffffff', tint: { red: '#d00000', dark: '#000000' }, font: 'Barlow, "Arial Narrow", sans-serif', weight: 800, index: 86, frame: '#111111', corner: 'none', panel: 'block' },
  'front:marfim': { italic: true,  paper: '#f6e9cc', paper2: '#dcc394', border: '#7a5a26', tint: { red: '#9b2226', dark: '#3d2b1f' }, font: 'Georgia, "Times New Roman", serif', weight: 700, corner: 'flourish', texture: 'vignette' },
  'front:real': { band: '#c9a04a',  paper: '#fffaf0', paper2: '#f3e6c4', tint: { red: '#b5121b', dark: '#141414' }, font: '"Playfair Display", Georgia, serif', weight: 900, corner: 'crown', texture: 'vignette' },
  'front:deco': { band: '#0b2545',  paper: '#f7f1e3', border: '#b8902f', tint: { red: '#a4161a', dark: '#0b2545' }, font: 'Oswald, "Arial Narrow", sans-serif', weight: 700, corner: 'fan', frame: '#0b2545' },
  'front:holo': { rainbow: true,  paper: '#ffffff', paper2: '#e9edff', tint: { red: '#e0115f', dark: '#2b2d42' }, font: 'Barlow, "Arial Narrow", sans-serif', weight: 800, corner: 'spark', texture: 'pearl', frame: '#c7cdf2' },
  'front:viking': { paper2: '#d9c28f', tint: { red: '#8d1b1b', dark: '#2f3e46' }, font: 'Oswald, "Arial Narrow", sans-serif', weight: 700, texture: 'vignette' },
  'front:ninja': { watermark: 'sun',  tint: { red: '#c1121f', dark: '#121212' }, font: 'Oswald, "Arial Narrow", sans-serif', weight: 600, corner: 'hanko', texture: 'fiber' },
  'front:lobisomem': { watermark: 'moon',  paper: '#eceef6', paper2: '#c4c8da', tint: { red: '#8b0f1f', dark: '#1b2246' }, corner: 'moon', texture: 'vignette' },
  'front:pirata': { watermark: 'compass',  paper: '#f3e2b9', paper2: '#d6b97c', tint: { red: '#9c2a16', dark: '#3a2412' }, font: 'Georgia, "Times New Roman", serif', weight: 700, corner: 'compass', texture: 'grid' },
  'front:natal': { tint: { red: '#c8141e', dark: '#145a30' } },
  'front:dama': { paper2: '#f8dfe6', tint: { red: '#c2185b', dark: '#4a0e24' }, weight: 700, texture: 'vignette' },
  'front:fundador': { paper2: '#e6d6ab', tint: { red: '#a3122c', dark: '#0e1631' }, texture: 'vignette' },
  'front:realeza': { band: '#0d3b2e',  paper: '#fbf6ea', paper2: '#ecdfbf', tint: { red: '#9e0e28', dark: '#0d3b2e' }, font: 'Georgia, "Times New Roman", serif', weight: 700, corner: 'diamond', texture: 'vignette' },
};

/** Enfeite pequeno dos cantos livres (alto-direita e baixo-esquerda), centrado em (0,0), ~26 px. */
function CornerDeco({ kind, c, gold }: { kind: NonNullable<FrontStyle['corner']>; c: { red: string; dark: string }; gold: string }) {
  switch (kind) {
    case 'dots':
      return (
        <g>
          <circle cx="-7" cy="0" r="3.4" fill={c.red} />
          <circle cx="2" cy="0" r="3.4" fill={c.dark} />
          <rect x="7" y="-1.6" width="9" height="3.2" rx="1.6" fill={c.dark} opacity=".35" />
        </g>
      );
    case 'flourish':
      return <path d="M-12 8 C-12 -6 -2 -12 10 -12 M-6 8 C-6 -2 0 -6 8 -6 M-12 8 C-8 4 -6 0 -7 -4" fill="none" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />;
    case 'crown':
      return <path d="M-11 6 L-12 -6 L-6 -1 L0 -9 L6 -1 L12 -6 L11 6 Z" fill={gold} stroke="#7a5a18" strokeWidth="1" strokeLinejoin="round" />;
    case 'fan':
      return (
        <g fill="none" stroke={gold} strokeWidth="1.6">
          <path d="M-12 10 A22 22 0 0 1 10 -12" />
          <path d="M-12 10 A15 15 0 0 1 3 -5" />
          <path d="M-12 10 L-2 -9 M-12 10 L4 -4 M-12 10 L9 2" />
        </g>
      );
    case 'spark':
      return <path d="M0 -12 C1.4 -3 3 -1.4 12 0 C3 1.4 1.4 3 0 12 C-1.4 3 -3 1.4 -12 0 C-3 -1.4 -1.4 -3 0 -12 Z" fill={c.red} opacity=".8" />;
    case 'hanko':
      return (
        <g>
          <rect x="-9" y="-9" width="18" height="18" rx="2.5" fill={c.red} opacity=".9" />
          <path d="M-4 -5 V5 M0 -5 V5 M4 -5 V5 M-5 -1 H5" stroke="#fff" strokeWidth="1.4" opacity=".85" />
        </g>
      );
    case 'moon':
      return <path d="M4 -11 A11 11 0 1 0 4 11 A8.5 8.5 0 1 1 4 -11 Z" fill={c.dark} opacity=".8" />;
    case 'compass':
      return (
        <g>
          <circle r="9" fill="none" stroke={c.dark} strokeWidth="1" opacity=".6" />
          <path d="M0 -13 L2.6 0 L0 13 L-2.6 0 Z" fill={c.red} />
          <path d="M-13 0 L0 -2.6 L13 0 L0 2.6 Z" fill={c.dark} />
        </g>
      );
    case 'diamond':
      return <path d="M0 -11 L8 0 L0 11 L-8 0 Z" fill={c.red} stroke={gold} strokeWidth="1.6" />;
    default:
      return null;
  }
}

export const FRONT_STYLES: Record<string, FrontStyle> = {
  'front:classica': { paper: '#ffffff', font: 'Georgia, "Times New Roman", serif', weight: 700, index: 46 },
  'front:moderna': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:gigante': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 900, index: 82 },
  'front:marfim': { paper: '#f5ebd7', border: '#8a6a25', font: '"Playfair Display", Georgia, serif', weight: 700, index: 48 },
  'front:real': { paper: '#fffaf0', border: '#c9a04a', double: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:deco': { paper: '#f5ebd7', border: '#c9a04a', deco: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:holo': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:viking': { paper: '#efe2c4', border: '#3b4855', double: true, theme: 'viking', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['horned-helm', 'JARL'], Q: ['viking-shield', 'SKJALD'], J: ['battle-axe', 'HUSKARL'] } },
  'front:ninja': { paper: '#f4efe6', border: '#1a1a1a', double: true, theme: 'ninja', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['ninja-head', 'SHOGUN'], Q: ['ninja-mask', 'KUNOICHI'], J: ['running-ninja', 'SHINOBI'] } },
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

/** Usa o desenho próprio quando frente ou naipes não são os padrões ilustrados. */
export function needsCustomFace(front?: string, suits?: string): boolean {
  return (!!front && front !== 'front:classica') || (!!suits && suits !== 'suits:classicos');
}

export function CustomFace({ card, front = 'front:classica', suits = 'suits:classicos' }: { card: Card; front?: string; suits?: string }) {
  let f: FrontStyle = { ...(FRONT_STYLES[front] ?? FRONT_STYLES['front:classica']), ...(LOOK[front] ?? {}) };
  const uid = useId().replace(/:/g, '');
  const tint = (!suits || suits === 'suits:classicos') && f.tint ? f.tint : undefined;
  const color = tint ? (RED_SUITS.includes(card.suit) ? tint.red : tint.dark) : suitColor(card.suit, suits);
  const gold = f.border && f.border !== '#1a1a1a' ? f.border : '#c9a04a';
  // pedido 54: índice ~12% maior e mais perto da borda
  f = { ...f, index: Math.round(f.index * 1.12) };
  const white = { red: f.paper, dark: f.paper };
  const idx = (
    <g>
      {f.tab && <rect x={-f.index * 0.42} y={-6} width={f.index * 0.84} height={f.index * 0.8 + 46} rx="9" fill={color} />}
      <text x="0" y={f.index * 0.8} textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontStyle={f.italic ? 'italic' : undefined} fontSize={f.index} fill={f.tab ? f.paper : color}>
        {card.rank}
      </text>
      <g transform={`translate(0 ${f.index * 0.8 + 26})`}>
        <SuitShape suit={card.suit} set={suits} tint={f.tab ? white : tint} size={f.index > 60 ? 0.44 : 0.33} />
      </g>
    </g>
  );
  const corner = f.index > 60 ? 46 : 31;
  let center: ReactNode;
  if (card.rank === 'A') {
    center = (
      <g transform="translate(125 175)">
        <SuitShape suit={card.suit} set={suits} tint={tint} size={1.45} />
      </g>
    );
  } else if (PIPS[card.rank]) {
    center = PIPS[card.rank].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) ${y > 175 ? 'rotate(180)' : ''}`}>
        <SuitShape suit={card.suit} set={suits} tint={tint} size={0.52} />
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
          <SuitShape suit={card.suit} set={suits} tint={tint} size={0.36} />
        </g>
      </g>
    );
  } else {
    // figuras: painel com a letra grande e o naipe
    const crown = card.rank === 'K';
    center = (
      <g>
        <rect x="56" y="50" width="138" height="250" rx="12" fill={color} fillOpacity={f.panel === 'block' ? 0.12 : 0.07} stroke={color} strokeWidth="3" />
        {f.panel === 'block' && <rect x="56" y="50" width="138" height="72" rx="12" fill={color} />}
        <rect x="63" y="57" width="124" height="236" rx="8" fill="none" stroke={f.border ?? color} strokeOpacity="0.5" strokeWidth="1.5" />
        {crown && <path d="M93 104 L104 82 L115 100 L125 76 L135 100 L146 82 L157 104 Z" fill={f.panel === 'block' ? f.paper : (f.border ?? '#c9a04a')} />}
        {card.rank === 'Q' && <circle cx="125" cy="92" r="12" fill="none" stroke={f.panel === 'block' ? f.paper : (f.border ?? color)} strokeWidth="4" />}
        {card.rank === 'J' && <path d="M110 102 Q125 72 142 88 Q128 90 124 104 Z" fill={f.panel === 'block' ? f.paper : (f.border ?? color)} />}
        <text x="125" y="214" textAnchor="middle" fontFamily={f.font} fontWeight={f.weight} fontSize="112" fill={color}>
          {card.rank}
        </text>
        <g transform="translate(125 262)">
          <SuitShape suit={card.suit} set={suits} tint={tint} size={0.48} />
        </g>
      </g>
    );
  }
  return (
    <svg viewBox="0 0 250 350" width="100%" height="100%" style={{ display: 'block' }} aria-hidden>
      {f.paper2 && (
        <defs>
          <radialGradient id={`pp${uid}`} cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.55" stopColor={f.paper} />
            <stop offset="1" stopColor={f.paper2} />
          </radialGradient>
          <linearGradient id={`pl${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={f.paper} />
            <stop offset="0.5" stopColor={f.paper2} />
            <stop offset="1" stopColor={f.paper} />
          </linearGradient>
        </defs>
      )}
      <rect x="1" y="1" width="248" height="348" rx="16" fill={f.paper2 ? `url(#${f.texture === 'pearl' ? 'pl' : 'pp'}${uid})` : f.paper} stroke="#c8c8c8" strokeWidth="2" />
      {f.texture === 'fiber' && (
        <g stroke={f.tint?.dark ?? '#000'} strokeOpacity=".07" strokeWidth="1.2" fill="none">
          <path d="M20 60 C70 52 120 70 180 58 M40 140 C90 150 150 128 230 142 M18 220 C80 210 140 232 220 214 M30 300 C90 292 160 312 232 296" />
        </g>
      )}
      {f.texture === 'grid' && (
        <g stroke={f.tint?.dark ?? '#3a2412'} strokeOpacity=".09" strokeWidth="1">
          <path d="M62 10 V340 M125 10 V340 M188 10 V340 M10 88 H240 M10 175 H240 M10 262 H240" />
        </g>
      )}
      {f.frame && <rect x="9" y="9" width="232" height="332" rx="11" fill="none" stroke={f.frame} strokeWidth={f.frame === '#111111' ? 3 : 1.5} />}
      {f.band && <rect x="7" y="7" width="236" height="336" rx="12" fill="none" stroke={f.band} strokeWidth="12" />}
      {f.rainbow && (
        <>
          <defs>
            <linearGradient id={`rb${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff5fa2" />
              <stop offset="0.25" stopColor="#ffd25f" />
              <stop offset="0.5" stopColor="#5fffc1" />
              <stop offset="0.75" stopColor="#5fb8ff" />
              <stop offset="1" stopColor="#b45fff" />
            </linearGradient>
          </defs>
          <rect x="5" y="5" width="240" height="340" rx="13" fill="none" stroke={`url(#rb${uid})`} strokeWidth="6" />
        </>
      )}
      {f.watermark === 'sun' && <circle cx="125" cy="175" r="62" fill={color === tint?.dark ? (tint?.red ?? '#c1121f') : (tint?.red ?? '#c1121f')} opacity=".1" />}
      {f.watermark === 'moon' && <path d="M140 110 A66 66 0 1 0 140 240 A52 52 0 1 1 140 110 Z" fill={tint?.dark ?? '#1b2246'} opacity=".09" />}
      {f.watermark === 'compass' && (
        <g transform="translate(125 175)" opacity=".1" fill={tint?.dark ?? '#3a2412'}>
          <circle r="58" fill="none" stroke={tint?.dark ?? '#3a2412'} strokeWidth="2" />
          <path d="M0 -70 L10 0 L0 70 L-10 0 Z" />
          <path d="M-70 0 L0 -10 L70 0 L0 10 Z" />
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
      {f.corner && f.corner !== 'none' && (
        <>
          <g transform="translate(222 30)"><CornerDeco kind={f.corner} c={tint ?? { red: suitColor('o', suits), dark: suitColor('p', suits) }} gold={gold} /></g>
          <g transform="translate(28 320) rotate(180)"><CornerDeco kind={f.corner} c={tint ?? { red: suitColor('o', suits), dark: suitColor('p', suits) }} gold={gold} /></g>
        </>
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
