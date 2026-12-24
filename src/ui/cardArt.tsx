/**
 * Desenho próprio das cartas (frentes e naipes da loja) e do centro das manilhas (kits).
 * Regras: ♦ e ♥ sempre vermelhos, ♠ e ♣ sempre escuros; formas reconhecíveis.
 */
import { svgFit } from './FitText';
import { useId, type ReactNode } from 'react';
import iconData from '../generated/icons.json';
import { itemById } from '../state/catalog';
import type { Card, Suit } from '../engine/cards';

export const ICONS: Record<string, string> = {
  ...(iconData as { icons: Record<string, string> }).icons,
  // pedido 189: cometa da frente Holográfica (cauda em três rastros + núcleo com estrela)
  'holo-comet':
    '<path fill="currentColor" d="M330 120c62-8 112 42 104 104-6 52-52 92-104 92-30 0-58-12-78-32L60 476c-8 8-20 8-28 0s-8-20 0-28l192-192c-20-20-32-48-32-78 0-52 40-98 92-104z"/><path fill="currentColor" opacity=".55" d="M210 210L40 300c-10 6-14 18-8 28s18 12 28 6l178-96zM300 302l-90 170c-6 10-2 22 8 28s22 2 28-8l96-178z"/><path fill="#fff" opacity=".9" d="M340 170l12 34 36 2-28 22 10 34-30-20-30 20 10-34-28-22 36-2z"/>',
};
const RED_SUITS: Suit[] = ['o', 'c'];
export const SUIT_INDEX: Record<Suit, number> = { o: 0, e: 1, c: 2, p: 3 };

interface SuitStyle {
  red: string;
  dark: string;
  mode: 'classic' | 'outline' | 'geo' | 'rune' | 'blade' | 'deco' | 'wolf' | 'coin' | 'jewel' | 'ornament' | 'love' | 'crest';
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
  'suits:lobisomem': { red: '#9a0f22', dark: '#1b2246', mode: 'wolf' },
  'suits:pirata': { red: '#a8241a', dark: '#3a2412', mode: 'coin' },
  'suits:realeza': { red: '#b0102a', dark: '#0e3b2c', mode: 'jewel' },
  'suits:natal': { red: '#d0141e', dark: '#145a30', mode: 'ornament' },
  // pedido 55: mítico da Lenda do Truco
  'suits:lenda': { red: '#c0102e', dark: '#2a0610', mode: 'geo', gold: true, glow: true },
  // pedido 70: Primeira Dama, copas em destaque
  'suits:dama': { red: '#d0124f', dark: '#3a0d1f', mode: 'love', goldColor: '#d4907c' },
  // pedido 83: Fundador — naipes de sempre com filete dourado e leve relevo (pedido 102: sem lacre)
  'suits:fundador': { red: '#a3122c', dark: '#0e1631', mode: 'crest' },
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
    // pedido 186: Runas Talhadas — o naipe entalhado numa lasca de pedra (textura, borda talhada e traços de runa)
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
    const slab = 'M-38 -50 L-8 -55 L30 -50 L50 -30 L54 6 L46 40 L22 54 L-14 52 L-44 44 L-54 14 L-52 -24 Z';
    body = (
      <g>
        <path d={slab} fill="#9b968a" stroke="#3f3b34" strokeWidth="3.5" strokeLinejoin="bevel" />
        <path d="M-38 -50 L-8 -55 L30 -50 L50 -30" fill="none" stroke="#e8e4da" strokeOpacity=".55" strokeWidth="3" />
        <path d="M54 6 L46 40 L22 54 L-14 52" fill="none" stroke="#2c2924" strokeOpacity=".45" strokeWidth="3" />
        <g fill="#4a463e" opacity=".35">
          <circle cx="-34" cy="-30" r="2.2" /><circle cx="36" cy="-18" r="1.8" /><circle cx="-40" cy="22" r="2" /><circle cx="30" cy="38" r="2.4" /><circle cx="-4" cy="44" r="1.6" />
        </g>
        <path d="M-44 -6 L-36 -14 L-44 -22 M40 16 L46 24 M44 12 L38 30" stroke="#3f3b34" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <g transform="scale(0.74)">
          {shape({ fill: color, stroke: '#000', strokeOpacity: 0.55, strokeWidth: 5, strokeLinejoin: 'bevel' })}
          <g transform="translate(-2.5 -2.5) scale(0.6)">{shape({ fill: 'none', stroke: '#fff', strokeOpacity: 0.4, strokeWidth: 5, strokeLinejoin: 'bevel' })}</g>
        </g>
      </g>
    );
  } else if (st.mode === 'blade') {
    // pedido 186: Clã das Sombras — shuriken (ouros), coração com corte de lâmina; espadas e paus em forma de kunai
    const kunai = (top: ReactNode) => (
      <g>
        <g transform="translate(0 -12) scale(0.78)">{top}</g>
        <rect x="-4.5" y="16" width="9" height="20" rx="1.5" fill={color} />
        <path d="M-4.5 21 L4.5 24 M-4.5 27 L4.5 30" stroke="#fff" strokeOpacity=".8" strokeWidth="1.8" />
        <circle cy="44" r="8" fill="none" stroke={color} strokeWidth="5" />
      </g>
    );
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
      ) : suit === 'e' ? (
        kunai(<path fill={color} d="M0 -50 C-12 -34 -46 -14 -46 4 C-46 20 -24 24 -8 14 L0 30 L8 14 C24 24 46 20 46 4 C46 -14 12 -34 0 -50 Z" />)
      ) : (
        kunai(
          <g fill={color}>
            <circle cx="0" cy="-26" r="17" />
            <circle cx="-20" cy="2" r="17" />
            <circle cx="20" cy="2" r="17" />
            <path d="M-6 -4 L0 30 L6 -4 Z" />
          </g>,
        )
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
  } else if (st.mode === 'wolf') {
    // pedido 186: Alcateia — ouros com lua minguante recortada, copas com dentada, espadas com orelhas de lobo, paus como pegada
    body =
      suit === 'o' ? (
        <g>
          <path fill={color} d="M0 -48 Q13 -18 36 0 Q13 18 0 48 Q-13 18 -36 0 Q-13 -18 0 -48 Z" />
          <path fill="#fff" fillOpacity=".9" d="M6 -14 A15 15 0 1 0 6 14 A11 11 0 1 1 6 -14 Z" />
        </g>
      ) : suit === 'c' ? (
        <path fill={color} d="M0 38 C-12 26 -46 6 -46 -14 C-46 -34 -20 -42 0 -22 C6 -30 12 -34 18 -36 L14 -26 L22 -30 L20 -20 L28 -24 L28 -14 L38 -18 C44 -12 46 -8 46 -4 C44 10 12 26 0 38 Z" />
      ) : suit === 'e' ? (
        <path fill={color} d="M0 -48 L-14 -30 L-26 -44 L-30 -20 C-42 -8 -48 2 -46 12 C-44 26 -22 30 -6 18 L-14 44 L14 44 L6 18 C22 30 44 26 46 12 C48 2 42 -8 30 -20 L26 -44 L14 -30 Z" />
      ) : (
        <g fill={color}>
          <ellipse cx="0" cy="12" rx="22" ry="19" />
          <ellipse cx="-30" cy="-12" rx="10" ry="13" transform="rotate(-20 -30 -12)" />
          <ellipse cx="-11" cy="-30" rx="10" ry="13" transform="rotate(-6 -11 -30)" />
          <ellipse cx="11" cy="-30" rx="10" ry="13" transform="rotate(6 11 -30)" />
          <ellipse cx="30" cy="-12" rx="10" ry="13" transform="rotate(20 30 -12)" />
          <path d="M-5 26 L-10 46 L10 46 L5 26 Z" />
        </g>
      );
  } else if (st.mode === 'coin') {
    // pedido 186: Mapa do Tesouro — o naipe cunhado num dobrão de ouro
    body = (
      <g>
        <circle r="50" fill="#c8922e" />
        <circle r="50" fill="none" stroke="#8a5a14" strokeWidth="4" strokeDasharray="4 3.2" />
        <circle r="42" fill="#e3b552" stroke="#9a6a1c" strokeWidth="2" />
        <path d="M-30 -24 A38 38 0 0 1 22 -32" fill="none" stroke="#fff3c4" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        <g transform="scale(0.62)">{classicShape(suit, { fill: color, stroke: '#5a3a10', strokeWidth: 3, strokeLinejoin: 'round' })}</g>
      </g>
    );
  } else if (st.mode === 'jewel') {
    // pedido 186: Corte do Cassino — o naipe lapidado como joia (rubi e esmeralda) em engaste de ouro
    const facets = (
      <g>
        <path d="M0 -46 L0 46" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
        <path d="M-46 -4 L46 -4" stroke="#000" strokeOpacity=".18" strokeWidth="2" />
        <path d="M-30 -30 L30 22 M30 -30 L-30 22" stroke="#fff" strokeOpacity=".14" strokeWidth="2" />
      </g>
    );
    body = (
      <g>
        {classicShape(suit, { fill: color, stroke: '#d9b45a', strokeWidth: 6, strokeLinejoin: 'round' })}
        <clipPath id={`jw-${suit}`}>{classicShape(suit, {})}</clipPath>
        <g clipPath={`url(#jw-${suit})`}>
          {facets}
          <path d="M-46 -46 L10 -46 L-46 10 Z" fill="#fff" fillOpacity=".22" />
        </g>
      </g>
    );
  } else if (st.mode === 'ornament') {
    // pedido 186: Cartão de Natal — o naipe como enfeite de árvore (presilha dourada, argola e faixa de neve)
    body = (
      <g>
        <path d="M-6 -60 A6 6 0 1 1 6 -60" fill="none" stroke="#c9a04a" strokeWidth="3" />
        <rect x="-9" y="-58" width="18" height="10" rx="2" fill="#d9b45a" stroke="#8a6418" strokeWidth="1.5" />
        <g transform="translate(0 4) scale(0.9)">{classicShape(suit, { fill: color })}</g>
        <clipPath id={`or-${suit}`}><g transform="translate(0 4) scale(0.9)">{classicShape(suit, {})}</g></clipPath>
        <g clipPath={`url(#or-${suit})`}>
          <path d="M-60 2 C-30 -8 -10 10 20 -2 C40 -10 50 -4 60 -6 L60 8 C40 6 30 18 0 12 C-30 6 -40 16 -60 16 Z" fill="#fff" fillOpacity=".85" />
          <circle cx="-14" cy="-20" r="3" fill="#fff" fillOpacity=".7" /><circle cx="16" cy="26" r="2.6" fill="#fff" fillOpacity=".7" />
        </g>
      </g>
    );
  } else if (st.mode === 'love') {
    // pedido 186: Corte dos Namorados — contorno rose gold e um coraçãozinho de brilho em cada naipe
    body = (
      <g>
        {classicShape(suit, { fill: color, stroke: '#9c5a48', strokeWidth: 7, strokeLinejoin: 'round' })}
        {classicShape(suit, { fill: 'none', stroke: '#f6cdbd', strokeWidth: 3, strokeLinejoin: 'round' })}
        <g transform="translate(-3 -3) scale(0.8)">{classicShape(suit, { fill: 'none', stroke: '#fff', strokeOpacity: 0.28, strokeWidth: 4, strokeLinejoin: 'round' })}</g>
        <path transform="translate(-16 -14) scale(0.24)" fill="#fff" fillOpacity=".85" d="M0 38 C-12 26 -46 6 -46 -14 C-46 -34 -20 -42 0 -22 C20 -42 46 -34 46 -14 C46 6 12 26 0 38 Z" />
      </g>
    );
  } else if (st.mode === 'crest') {
    // pedido 186: Clube dos Fundadores — o naipe como brasão do estatuto: filete dourado e coroa
    body = (
      <g>
        <g transform="translate(0 7) scale(0.84)">
          {classicShape(suit, { fill: color, stroke: '#7a5410', strokeWidth: 9, strokeLinejoin: 'round' })}
          {classicShape(suit, { fill: 'none', stroke: '#e8c768', strokeWidth: 4.5, strokeLinejoin: 'round' })}
          {/* relevo: luz em cima à esquerda, sombra embaixo */}
          <g transform="translate(-3 -3) scale(0.78)">{classicShape(suit, { fill: 'none', stroke: '#fff3c4', strokeOpacity: 0.45, strokeWidth: 4, strokeLinejoin: 'round' })}</g>
          <g transform="translate(3 4) scale(0.8)">{classicShape(suit, { fill: 'none', stroke: '#000', strokeOpacity: 0.22, strokeWidth: 4, strokeLinejoin: 'round' })}</g>
        </g>
        <path d="M-15 -36 L-15 -48 L-8 -41 L0 -51 L8 -41 L15 -48 L15 -36 Z" fill="#c9a04a" stroke="#7a5a1c" strokeWidth="1.5" strokeLinejoin="round" />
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
  layout?: 'ring' | 'twin' | 'lozenge' | 'moon' | 'route' | 'chips' | 'tree' | 'heart' | 'ata' | 'court';
  /** pedido 186: cor do filete fino (degrau Incomum) quando a frente não tem moldura */
  accent?: string;
  paper2?: string;
}
export const FRONT_STYLES: Record<string, FrontStyle> = {
  'front:classica': { paper: '#ffffff', font: 'Georgia, "Times New Roman", serif', weight: 700, index: 46 },
  'front:moderna': { paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50 },
  'front:gigante': { accent: '#1d4ed8', paper: '#ffffff', font: 'Manrope, Inter, system-ui, sans-serif', weight: 900, index: 82 },
  'front:marfim': { paper: '#f5ebd7', border: '#8a6a25', font: '"Playfair Display", Georgia, serif', weight: 700, index: 48 },
  'front:real': { layout: 'court', paper: '#fffaf0', border: '#c9a04a', double: true, font: '"Playfair Display", Georgia, serif', weight: 800, index: 48 },
  'front:deco': { layout: 'lozenge', theme: 'deco', paper: '#f7f1e3', border: '#c9a04a', font: 'Barlow, "Arial Narrow", sans-serif', weight: 800, index: 48 , figures: { K: ['top-hat', 'MAGNATA'], Q: ['gem-necklace', 'DIVA'], J: ['bow-tie', 'GALÃ'] } },
  // pedido 189: figuras próprias cósmicas (Imperador, Estrela, Cometa) com acabamento iridescente
  'front:holo': { paper: '#ffffff', border: '#34386a', font: 'Manrope, Inter, system-ui, sans-serif', weight: 800, index: 50, figures: { K: ['ringed-planet', 'IMPERADOR'], Q: ['polar-star', 'ESTRELA'], J: ['holo-comet', 'COMETA'] } },
  'front:viking': { layout: 'ring', paper2: '#d6bd86', paper: '#efe2c4', border: '#3b4855', double: true, theme: 'viking', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['horned-helm', 'JARL'], Q: ['viking-shield', 'SKJALD'], J: ['battle-axe', 'HUSKARL'] } },
  'front:ninja': { layout: 'twin', paper2: '#e4dccb', font: 'Oswald, "Arial Narrow", sans-serif', weight: 600, paper: '#f4efe6', border: '#1a1a1a', double: true, theme: 'ninja', index: 48, figures: { K: ['ninja-head', 'SHOGUN'], Q: ['ninja-mask', 'KUNOICHI'], J: ['running-ninja', 'SHINOBI'] } },
  'front:lobisomem': { layout: 'moon', paper2: '#c6c9db', paper: '#e8e8f0', border: '#2b2d4a', double: true, theme: 'lobisomem', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['werewolf', 'ALFA'], Q: ['wolf-howl', 'LUA'], J: ['claw-slashes', 'CAÇADOR'] } },
  'front:pirata': { layout: 'route', paper2: '#d8bd84', paper: '#f1e3c2', border: '#5a3a1a', double: true, theme: 'pirata', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['pirate-captain', 'CAPITÃO'], Q: ['parrot-head', 'IMEDIATA'], J: ['pirate-hook', 'GRUMETE'] } },
  'front:natal': { layout: 'tree', paper: '#fffaf2', border: '#c8141e', double: true, theme: 'natal', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['santa-hat', 'NOEL'], Q: ['present', 'MAMÃE NOEL'], J: ['elf-helmet', 'DUENDE'] } },
  'front:dama': { layout: 'heart', paper2: '#f8dfe6', paper: '#fff6f8', border: '#a0163f', double: true, theme: 'dama', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['crowned-heart', 'REI'], Q: ['tiara', 'PRIMEIRA DAMA'], J: ['lovers', 'NAMORADO'] } },
  'front:fundador': { layout: 'ata', paper2: '#e6d6ab', paper: '#f6edd4', border: '#1a2547', double: true, theme: 'fundador', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['ribbon-medal', 'PRESIDENTE'], Q: ['glass-celebration', 'MADRINHA'], J: ['shaking-hands', 'SÓCIO'] } },
  'front:realeza': { layout: 'chips', paper2: '#ecdfbf', paper: '#fffaf0', border: '#c9a04a', double: true, theme: 'realeza', font: '"Playfair Display", Georgia, serif', weight: 900, index: 48, figures: { K: ['imperial-crown', 'REI'], Q: ['queen-crown', 'RAINHA'], J: ['cut-diamond', 'VALETE'] } },
};

const PIPS: Record<string, [number, number][]> = {
  '2': [[125, 92], [125, 258]],
  '3': [[125, 92], [125, 175], [125, 258]],
  '4': [[84, 92], [166, 92], [84, 258], [166, 258]],
  '5': [[84, 92], [166, 92], [125, 175], [84, 258], [166, 258]],
  '6': [[84, 92], [166, 92], [84, 175], [166, 175], [84, 258], [166, 258]],
  '7': [[84, 92], [166, 92], [125, 133], [84, 175], [166, 175], [84, 258], [166, 258]],
};

/** Pedido 186: distribuição própria dos naipes nas cartas de número de cada frente: [x, y, escala, giro].
 *  Regra: contável de relance — sempre em grupos pequenos (fileiras de até 3–4) bem separados. */
type Pip = [number, number, number, number];
type Layout = NonNullable<FrontStyle['layout']>;
const CLASSIC_PIPS = (rank: string): Pip[] => (PIPS[rank] ?? []).map(([x, y]) => [x, y, 0.52, y > 176 ? 180 : 0]);
/** fileiras de cima para baixo (quantos naipes em cada), centradas */
function rows(spec: number[], top = 96, bottom = 254, gap = 52, sc = 0.5): Pip[] {
  const out: Pip[] = [];
  spec.forEach((k, r) => {
    const y = spec.length === 1 ? 175 : top + ((bottom - top) * r) / (spec.length - 1);
    for (let i = 0; i < k; i++) out.push([125 + (i - (k - 1) / 2) * gap, y, sc, y > 176 ? 180 : 0]);
  });
  return out;
}
function layoutPips(layout: Layout, rank: string): Pip[] {
  const n = Number(rank);
  if (layout === 'ring') {
    const ang: Record<number, (number | null)[]> = { 2: [-90, 90], 3: [-90, null, 90], 4: [-135, -45, 45, 135], 5: [-135, -45, null, 45, 135], 6: [-90, -30, 30, 90, 150, 210], 7: [-90, -30, 30, null, 90, 150, 210] };
    return (ang[n] ?? []).map((a) => {
      if (a === null) return [125, 175, 0.5, 0];
      const x = 125 + 68 * Math.cos((a * Math.PI) / 180);
      const y = 175 + 68 * Math.sin((a * Math.PI) / 180);
      return [x, y, 0.46, y > 176 ? 180 : 0];
    });
  }
  if (layout === 'twin') {
    // duas fileiras retas paralelas à lâmina (ex.: 7 = 4 + 3); 2 e 3 em cima da linha
    const A = [178, 84], d = [-106, 182];
    const len = Math.hypot(d[0], d[1]);
    const pp = [d[1] / len, -d[0] / len];
    const line = (k: number, side: number, off: number): Pip[] =>
      Array.from({ length: k }, (_, i) => {
        const t = k === 1 ? 0.5 : 0.1 + (0.8 * i) / (k - 1);
        const x = A[0] + t * d[0] + side * off * pp[0];
        const y = A[1] + t * d[1] + side * off * pp[1];
        return [x, y, k >= 4 ? 0.44 : 0.5, t > 0.5 ? 180 : 0] as Pip;
      });
    if (n <= 3) return line(n, 0, 0);
    return [...line(Math.ceil(n / 2), 1, 40), ...line(Math.floor(n / 2), -1, 40)];
  }
  if (layout === 'lozenge') {
    const L: Record<number, [number, number][]> = {
      2: [[125, 108], [125, 242]],
      3: [[125, 100], [125, 175], [125, 250]],
      4: [[125, 98], [74, 175], [176, 175], [125, 252]],
      5: [[125, 98], [74, 175], [125, 175], [176, 175], [125, 252]],
      6: [[125, 90], [78, 140], [172, 140], [78, 210], [172, 210], [125, 260]],
      7: [[125, 90], [78, 140], [172, 140], [125, 175], [78, 210], [172, 210], [125, 260]],
    };
    return (L[n] ?? []).map(([x, y]) => [x, y, 0.48, y > 176 ? 180 : 0]);
  }
  if (layout === 'moon') {
    // colunas em arco, como ( ): mesma contagem das colunas clássicas
    return CLASSIC_PIPS(rank).map(([x, y, , r]) => {
      const k = 1 - ((y - 175) / 90) ** 2;
      return [x === 125 ? 125 : x < 125 ? x - 14 * k : x + 14 * k, y, 0.5, r];
    });
  }
  if (layout === 'tree') return rows(({ 2: [1, 1], 3: [1, 2], 4: [1, 2, 1], 5: [1, 2, 2], 6: [1, 2, 3], 7: [1, 2, 3, 1] } as Record<number, number[]>)[n] ?? [], 92, 258, 56, 0.48);
  if (layout === 'heart') return rows(({ 2: [1, 1], 3: [2, 1], 4: [2, 2], 5: [2, 2, 1], 6: [2, 3, 1], 7: [3, 3, 1] } as Record<number, number[]>)[n] ?? [], 104, 250, 54, 0.48);
  // route (pirata), chips (cassino), ata (fundador): posições clássicas com fundo próprio
  return CLASSIC_PIPS(rank).map(([x, y, , r]) => [x, y, layout === 'chips' ? 0.38 : 0.5, r]);
}

/** Fundo do meio das cartas de número, conforme o layout. */
function LayoutBg({ layout, ink, red, gold, empty, pts }: { layout: Layout; ink: string; red: string; gold: string; empty: boolean; pts: Pip[] }) {
  switch (layout) {
    case 'ring':
      return (
        <g fill="none" stroke={ink} strokeOpacity=".28">
          <circle cx="125" cy="175" r="68" strokeWidth="2.5" />
          <circle cx="125" cy="175" r="90" strokeWidth="1" strokeDasharray="3 5" />
          {empty && <circle cx="125" cy="175" r="12" fill={gold} fillOpacity=".55" stroke={ink} strokeOpacity=".45" strokeWidth="2" />}
        </g>
      );
    case 'twin':
      return (
        <g strokeLinecap="round">
          <path d="M190 64 L60 286" stroke={red} strokeOpacity=".1" strokeWidth="4" />
          <path d="M190 64 L60 286" stroke={ink} strokeOpacity=".3" strokeWidth="1" />
        </g>
      );
    case 'lozenge':
      return (
        <g stroke={gold} strokeOpacity=".35">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return <path key={i} d={`M${125 + 22 * Math.cos(a)} ${175 + 22 * Math.sin(a)} L${125 + 70 * Math.cos(a)} ${175 + 70 * Math.sin(a)}`} strokeWidth="1.6" />;
          })}
          <path d="M78 64 H172 M90 58 H160 M78 286 H172 M90 292 H160" strokeWidth="2" strokeOpacity=".7" />
        </g>
      );
    case 'moon':
      return <circle cx="125" cy="175" r="58" fill="none" stroke={ink} strokeOpacity=".12" strokeWidth="1.2" strokeDasharray="1.5 5" strokeLinecap="round" />;
    case 'tree':
      return (
        <g>
          <path d="M125 62 L196 270 L54 270 Z" fill="#145a30" fillOpacity=".07" stroke="#145a30" strokeOpacity=".25" strokeWidth="2" strokeLinejoin="round" />
          <path d="M125 50 L128.5 59 L138 59 L130.5 64.5 L133.5 73.5 L125 68 L116.5 73.5 L119.5 64.5 L112 59 L121.5 59 Z" fill={gold} />
        </g>
      );
    case 'heart':
      return <path d="M125 282 C100 258 46 220 46 170 C46 126 94 108 125 146 C156 108 204 126 204 170 C204 220 150 258 125 282 Z" fill={red} fillOpacity=".05" stroke={red} strokeOpacity=".2" strokeWidth="2" />;
    case 'route':
      return (
        <g>
          <path d={`M${pts.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join(' L')}`} fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          <path d="M186 284 l10 10 m0 -10 l-10 10" stroke={red} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'chips':
      return (
        <g>
          {pts.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="22" fill="#0e3b2c" fillOpacity=".08" stroke={gold} strokeOpacity=".7" strokeWidth="2" />
              <circle cx={x} cy={y} r="22" fill="none" stroke={gold} strokeOpacity=".5" strokeWidth="3.5" strokeDasharray="4 6" />
            </g>
          ))}
        </g>
      );
    case 'court':
      return (
        <g fill="none" stroke={gold}>
          <ellipse cx="125" cy="175" rx="74" ry="112" strokeOpacity=".45" strokeWidth="2" />
          <ellipse cx="125" cy="175" rx="66" ry="104" strokeOpacity=".3" strokeWidth="1" strokeDasharray="2 4" />
          <path d="M113 58 L118 48 L125 56 L132 48 L137 58 Z M113 292 L118 302 L125 294 L132 302 L137 292 Z" fill={gold} fillOpacity=".7" stroke="none" />
        </g>
      );
    case 'ata':
      return (
        <g stroke={ink} strokeOpacity=".12" strokeWidth="1">
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M62 ${80 + i * 24} H188`} />)}
          <path d="M70 70 V290" stroke="#a3122c" strokeOpacity=".25" />
        </g>
      );
  }
}

/** Usa o desenho próprio quando frente ou naipes não são os padrões ilustrados. */
export function needsCustomFace(front?: string, suits?: string): boolean {
  return (!!front && front !== 'front:classica') || (!!suits && suits !== 'suits:classicos');
}

export function CustomFace({ card, front = 'front:classica', suits = 'suits:classicos' }: { card: Card; front?: string; suits?: string }) {
  let f = FRONT_STYLES[front] ?? FRONT_STYLES['front:classica'];
  const uid = useId().replace(/:/g, '');
  const tier = frontTier(front);
  // pedido 187: Lendário para cima ganha moldura iridescente e textura holográfica (exclusivos mantêm o metal próprio)
  const iri = tier >= 4 && f.theme !== 'fundador' && f.theme !== 'dama';
  const rose = f.theme === 'dama';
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
        <LayoutBg layout={f.layout} ink={f.border ?? '#333'} red={suitColor('o', suits)} gold="#c9a04a" empty={empty} pts={pts} />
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
        {iri ? (
          <>
            <rect x="56" y="48" width="138" height="254" rx="10" fill="#fff" />
            <rect x="56" y="48" width="138" height="254" rx="10" fill={`url(#hb${uid})`} fillOpacity="0.45" />
            <rect x="56" y="48" width="138" height="254" rx="10" fill="none" stroke={`url(#ir${uid})`} strokeWidth="4" />
            <rect x="61" y="53" width="128" height="244" rx="7" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" />
            <path d="M56 92 L194 92 M56 262 L194 262" stroke={`url(#ir${uid})`} strokeWidth="2.4" strokeDasharray="6 4" />
            {[[72, 112], [176, 120], [80, 214], [170, 206], [125, 104]].map(([x, y], i) => (
              <path key={i} transform={`translate(${x} ${y}) scale(${i === 4 ? 0.7 : 0.5})`} d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill={`url(#ir${uid})`} />
            ))}
          </>
        ) : (
          <>
            <rect x="56" y="48" width="138" height="254" rx="10" fill={color} fillOpacity="0.08" stroke={f.border} strokeWidth="3" />
            <path d="M56 92 L194 92 M56 262 L194 262" stroke={f.border} strokeWidth="2" strokeDasharray="6 4" />
          </>
        )}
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
      <defs>
        {f.paper2 && (
          <radialGradient id={`pp${uid}`} cx="0.5" cy="0.45" r="0.78">
            <stop offset="0.5" stopColor={f.paper} />
            <stop offset="1" stopColor={f.paper2} />
          </radialGradient>
        )}
        <linearGradient id={`mt${uid}`} x1="0" y1="0" x2="1" y2="1">
          {METAL[rose ? 'rose' : 'gold'].map((c, i, a) => (
            <stop key={i} offset={i / (a.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={`sh${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {iri && (
          <>
            <linearGradient id={`ir${uid}`} x1="0" y1="0" x2="1" y2="1">
              {['#ff5fa2', '#ffd36e', '#7dffb0', '#5ec8ff', '#b483ff', '#ff5fa2', '#ffe08a', '#6fe3ff'].map((c, i, a) => (
                <stop key={i} offset={i / (a.length - 1)} stopColor={c} />
              ))}
            </linearGradient>
            <linearGradient id={`hb${uid}`} x1="0" y1="0" x2="1" y2="0.6" spreadMethod="repeat" gradientUnits="userSpaceOnUse" gradientTransform="scale(90)">
              {['#ffb3d6', '#fff0b3', '#b8ffd9', '#b3e6ff', '#dcc2ff', '#ffb3d6'].map((c, i, a) => (
                <stop key={i} offset={i / (a.length - 1)} stopColor={c} />
              ))}
            </linearGradient>
          </>
        )}
        <clipPath id={`cl${uid}`}>
          <rect x="1" y="1" width="248" height="348" rx="16" />
        </clipPath>
      </defs>
      <rect x="1" y="1" width="248" height="348" rx="16" fill={f.paper2 ? `url(#pp${uid})` : f.paper} stroke="#c8c8c8" strokeWidth="2" />
      {tier >= 5 && <TierUnder theme={f.theme} />}
      {iri && (
        <g clipPath={`url(#cl${uid})`} pointerEvents="none">
          {/* pedido 187: textura holográfica fixa e leve (o brilho animado continua por cima) */}
          <rect x="1" y="1" width="248" height="348" fill={`url(#hb${uid})`} opacity=".22" />
          <g stroke="#fff" strokeOpacity=".35" strokeWidth="1">
            {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-120 + i * 34} 0 L${80 + i * 34} 350`} />)}
          </g>
        </g>
      )}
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
      <TierOver tier={tier} theme={f.theme} border={f.border ?? f.accent} uid={uid} iri={iri} />
      <g transform={`translate(${corner} 13)`}>{idx}</g>
      <g transform={`translate(${250 - corner} 337) rotate(180)`}>{idx}</g>
      {center}
      {tier >= 4 && (
        <g clipPath={`url(#cl${uid})`} pointerEvents="none">
          <rect className="cf-shine" x="-100" y="-40" width="56" height="430" fill={`url(#sh${uid})`} transform="rotate(14 125 175)" />
        </g>
      )}
    </svg>
  );
}

/** Pedido 186: degrau visual da raridade (cada degrau soma ao anterior). */
const TIER: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5, dama: 5, fundador: 5 };
export function frontTier(front: string): number {
  return TIER[itemById(front)?.rarity ?? 'comum'] ?? 0;
}
const METAL: Record<'gold' | 'rose', string[]> = {
  gold: ['#7a5410', '#f6e3a3', '#b8862b', '#fff4cc', '#8a6418'],
  rose: ['#8e4a3c', '#f9d9cc', '#c98572', '#fff0ea', '#9c5a48'],
};
/** Camada de baixo (marca d'água dos exclusivos), desenhada antes do miolo. */
function TierUnder({ theme }: { theme?: string }) {
  if (theme === 'fundador')
    return (
      <g className="cf-wm" opacity=".1" fill="none" stroke="#7a1220" strokeWidth="2.5" strokeLinejoin="round">
        {/* lacre com a coroa, só em traço (não vira mancha atrás dos naipes) */}
        <path d="M125 105 C150 100 178 112 186 138 C198 160 192 196 176 214 C160 238 132 248 108 240 C80 234 60 210 58 182 C54 152 70 120 96 110 C106 106 114 106 125 105 Z" />
        <circle cx="125" cy="175" r="48" strokeDasharray="3 4" />
        <path d="M95 192 L95 160 L110 174 L125 150 L140 174 L155 160 L155 192 Z" strokeWidth="3" />
      </g>
    );
  if (theme === 'dama')
    return (
      <g className="cf-wm" opacity=".11" fill="none" stroke="#a0163f" strokeWidth="4" strokeLinecap="round">
        {/* rosa: espiral de pétalas + caule e folhas */}
        <path d="M125 160 C133 156 138 166 130 172 C120 180 108 168 114 156 C122 140 146 146 148 164 C150 186 124 196 108 186 C88 172 96 136 124 132 C156 128 170 156 162 180" />
        <path d="M128 196 C126 220 124 240 126 262" />
        <path d="M126 228 C108 216 96 222 92 232 C106 238 118 236 126 228 Z M126 244 C142 232 156 236 160 246 C146 252 134 250 126 244 Z" fill="#a0163f" fillOpacity=".5" />
      </g>
    );
  return null;
}
/** Camada de cima: filete (Incomum), metal (Épico), enfeites dos exclusivos. */
function TierOver({ tier, theme, border, uid, iri }: { tier: number; theme?: string; border?: string; uid: string; iri: boolean }) {
  const metal = `url(#mt${uid})`;
  return (
    <g>
      {tier >= 1 && border && <rect x="8.5" y="8.5" width="233" height="333" rx="11" fill="none" stroke={border} strokeWidth="1.6" strokeOpacity=".9" />}
      {tier >= 3 && (
        <g>
          <rect x="3" y="3" width="244" height="344" rx="14.5" fill="none" stroke={metal} strokeWidth={theme === 'fundador' ? 6 : 3.5} />
          {/* cantoneiras metálicas só nos cantos livres (os índices ficam nos outros dois) */}
          {tier < 4 && <g fill="none" stroke={metal} strokeWidth="3.2" strokeLinecap="round">
            <path d="M206 16 H234 V44" />
            <path d="M16 306 V334 H44" />
          </g>}
          {tier < 4 && <g fill={metal}>
            <path d="M234 16 m-5 0 l5 -5 l5 5 l-5 5 Z" />
            <path d="M16 334 m-5 0 l5 -5 l5 5 l-5 5 Z" />
          </g>}
        </g>
      )}
      {iri && (
        <g>
          {/* pedido 187: moldura iridescente (arco-íris metálico) por cima do ouro */}
          <rect x="3" y="3" width="244" height="344" rx="14.5" fill="none" stroke={`url(#ir${uid})`} strokeWidth="5" />
          <rect x="7.5" y="7.5" width="235" height="335" rx="11.5" fill="none" stroke={`url(#ir${uid})`} strokeWidth="1.4" strokeOpacity=".9" />
          <rect x="3" y="3" width="244" height="344" rx="14.5" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
        </g>
      )}
      {tier >= 4 && (
        <g>
          {/* cantos mais fortes que os do Épico: cantoneira dupla com joia */}
          <g fill="none" stroke={iri ? `url(#ir${uid})` : metal} strokeWidth="4.2" strokeLinecap="round">
            <path d="M196 14 H236 V54" />
            <path d="M14 296 V336 H54" />
          </g>
          <g fill="none" stroke={metal} strokeWidth="2" strokeLinecap="round">
            <path d="M204 22 H228 V46" />
            <path d="M22 304 V328 H46" />
          </g>
          {[[228, 22], [22, 328]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill={iri ? `url(#ir${uid})` : metal} stroke="#fff" strokeWidth="1.2" />
              <path d="M0 -8 L3 0 L0 8" fill="#fff" fillOpacity=".55" />
            </g>
          ))}
        </g>
      )}
      {theme === 'fundador' && (
        <g>
          {/* folha de ouro: textura batida por cima do metal */}
          <rect x="3" y="3" width="244" height="344" rx="14.5" fill="none" stroke="#fff6d8" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="1 6 3 4" />
          <g fontFamily='"Playfair Display", Georgia, serif' fontSize="9.5" fontWeight="700" fill="#8a6418" letterSpacing="1.2" opacity=".75">
            <text x="226" y="60" textAnchor="middle" transform="rotate(90 226 60)">ANNO MMXXVI</text>
            <text x="24" y="290" textAnchor="middle" transform="rotate(-90 24 290)">ANNO MMXXVI</text>
          </g>
        </g>
      )}
      {theme === 'dama' && (
        <g fill={metal}>
          {/* pétalas discretas nos cantos livres */}
          {[[222, 28, 20], [212, 22, -30], [226, 40, 70], [28, 322, 200], [38, 328, 150], [24, 310, 250]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="6.5" ry="3.4" transform={`rotate(${r} ${x} ${y})`} opacity=".9" />
          ))}
        </g>
      )}
    </g>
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
