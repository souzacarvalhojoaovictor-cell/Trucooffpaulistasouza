/**
 * Cartas de kit de manilha (novo padrão): a ilustração do kit SUBSTITUI todo o miolo
 * da carta. Por baixo continua a carta normal do baralho; por cima vai esta camada,
 * com dois "furos" exatamente sobre os índices dos cantos — assim número e naipe
 * ficam idênticos aos das cartas comuns (mesma fonte, tamanho e posição).
 *
 * Acabamento soma por raridade:
 *  - incomum: traço monocromático (tinta + dourado), estático;
 *  - raro: colorido + moldura interna temática + padrão de fundo sutil + brilho ocasional;
 *  - épico: cena de ponta a ponta, movimento contínuo leve, foil, índices em plaquinha marfim;
 *  - lendário: tudo do épico + animação rica, holográfico, partículas e efeito ao entrar/ser jogada.
 * Zap: moldura dourada mais rica e brilho extra, em qualquer raridade.
 */
import { WaxSealG } from './fundadorArt';
import { useId, type ReactNode } from 'react';
import type { Card } from '../engine/cards';
import iconData from '../generated/icons.json';
import { FRONT_STYLES, needsCustomFace, SuitShape } from './cardArt';

const ICONS = (iconData as { icons: Record<string, string> }).icons;

export type KitTier = 'incomum' | 'raro' | 'epico' | 'lendario';
export type KitScene = 'space' | 'olympus' | 'fjord' | 'dojo' | 'sea' | 'moon' | 'velvet' | 'snow' | 'ata';

export interface KitStyle {
  tier: KitTier;
  /** Tinta principal da ilustração. */
  ink: string;
  /** Destaque (dourado, por padrão). */
  accent: string;
  /** Gradiente da ilustração colorida (raro+). */
  fill?: [string, string];
  /** Medalhão atrás do desenho (raro). */
  medal?: [string, string];
  pattern?: 'runes' | 'scales' | 'dots';
  frame?: 'knot' | 'classic';
  scene?: KitScene;
  /** Mítico (pedido 55): borda carmim-ouro com brilho prismático na manilha. */
  mythic?: boolean;
  /** Pedido 56: raios piscando na manilha (Panteão da Lenda). */
  bolts?: boolean;
}

/** Visual de cada kit no novo padrão. */
export const KIT_STYLES: Record<string, KitStyle> = {
  'kit:bichos': { tier: 'incomum', ink: '#17130d', accent: '#b8892f' },
  'kit:viking': {
    tier: 'raro',
    ink: '#1d2a3a',
    accent: '#c9a04a',
    fill: ['#e9eef3', '#6f8396'],
    medal: ['#9c2a22', '#5a1410'],
    pattern: 'runes',
    frame: 'knot',
  },
  'kit:espacial': { tier: 'epico', ink: '#0b0f2a', accent: '#9fe8ff', fill: ['#f4fbff', '#3f8fe0'], scene: 'space' },
  'kit:mar': { tier: 'raro', ink: '#0f3a4a', accent: '#c9a04a', fill: ['#e6f6fb', '#1f6f8b'], medal: ['#1f6f8b', '#0b2a36'], pattern: 'scales', frame: 'classic' },
  'kit:medieval': { tier: 'raro', ink: '#3a2a12', accent: '#c9a04a', fill: ['#f6efe0', '#7a5a25'], medal: ['#7a1a1a', '#2a0a0a'], pattern: 'dots', frame: 'classic' },
  'kit:ninja': { tier: 'epico', ink: '#120a0a', accent: '#ff6b75', fill: ['#fff0ee', '#c3121e'], scene: 'dojo' },
  'kit:pirata': { tier: 'epico', ink: '#2a1a0a', accent: '#ffd27a', fill: ['#fff3d8', '#b07a2a'], scene: 'sea' },
  'kit:lobisomem': { tier: 'lendario', ink: '#0b0e22', accent: '#c9d2ff', fill: ['#f4f6ff', '#6a76b0'], scene: 'moon' },
  'kit:realeza': { tier: 'lendario', ink: '#2a0610', accent: '#ffd98a', fill: ['#fff6d8', '#c0405a'], scene: 'velvet' },
  'kit:fichas': { tier: 'epico', ink: '#0b2a1c', accent: '#ffd76a', fill: ['#f2fff6', '#1f7a4a'], scene: 'velvet' },
  'kit:dama': { tier: 'lendario', ink: '#3a0d1f', accent: '#f4bfac', fill: ['#fff0f5', '#d0124f'], scene: 'velvet', mythic: true },
  // pedido 82: papel de ata com moldura esmeralda (sem o arco-íris do mítico)
  'kit:fundador': { tier: 'lendario', ink: '#070b1a', accent: '#d1aa55', fill: ['#fff2c4', '#b08a34'], scene: 'ata' },
  'kit:natal': { tier: 'lendario', ink: '#3a0a0e', accent: '#ffd76a', fill: ['#fff6f2', '#c8141e'], scene: 'snow' },
  'kit:mitologia': { tier: 'lendario', ink: '#2a1606', accent: '#f3d98b', fill: ['#fff0b0', '#b0761a'], scene: 'olympus', mythic: true, bolts: true },
  // pedido 55
  'kit:cofre-magnata': { tier: 'lendario', ink: '#3a0610', accent: '#ffd76a', fill: ['#fff6d8', '#c0102e'], scene: 'velvet', mythic: true },
};

/** Kits ainda no formato antigo usam um estilo genérico da raridade. */
export function kitStyleOf(id: string, rarity: string, ring = '#7a5a25'): KitStyle {
  if (KIT_STYLES[id]) return KIT_STYLES[id];
  const tier: KitTier = rarity === 'lendario' || rarity === 'mitico' ? 'lendario' : rarity === 'epico' ? 'epico' : rarity === 'raro' ? 'raro' : 'incomum';
  return {
    tier,
    ink: ring,
    accent: '#c9a04a',
    fill: ['#fff7e0', ring],
    medal: [ring, '#1d1a14'],
    pattern: 'dots',
    frame: 'classic',
    scene: tier === 'epico' || tier === 'lendario' ? 'fjord' : undefined,
  };
}

/** Caixa dos índices do canto (coordenadas 250×350) para cada estilo de frente. */
export function indexBox(front?: string, suits?: string): { x: number; y: number; w: number; h: number } {
  if (!needsCustomFace(front, suits)) return { x: 3, y: 7, w: 40, h: 78 };
  const f = FRONT_STYLES[front ?? 'front:classica'] ?? FRONT_STYLES['front:classica'];
  const corner = f.index > 60 ? 44 : 32;
  const half = f.index * 0.4 + 8;
  const bottom = 18 + f.index * 0.8 + 26 + (f.index > 60 ? 0.42 : 0.3) * 46 + 6;
  // pedido 95: a janela não pode pegar os filetes da carta de baixo (borda dupla em x/y 10 e o painel das figuras em x 56),
  // senão uma linha vaza pela plaquinha; o índice (sem 10 no truco) cabe folgado entre eles.
  const x0 = corner === 32 ? Math.max(corner - half, 12) : corner - half;
  const x1 = corner === 32 ? Math.min(corner + half, 54) : corner + half;
  const y0 = corner === 32 ? 12 : 8;
  return { x: x0, y: y0, w: x1 - x0, h: bottom - y0 };
}

export function paperOf(front?: string): string {
  return (FRONT_STYLES[front ?? 'front:classica'] ?? FRONT_STYLES['front:classica']).paper;
}

/** Ícone (game-icons, caixa 512) como grupo SVG. */
function Icon({ name, x, y, size, fill, stroke, sw = 0, className }: { name: string; x: number; y: number; size: number; fill: string; stroke?: string; sw?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 512})`} className={className}>
      <g
        fill={fill}
        stroke={stroke}
        strokeWidth={sw ? (sw * 512) / size : undefined}
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: (ICONS[name] ?? '').replace(/currentColor/g, fill) }}
      />
    </g>
  );
}

// estrelas e faíscas com posição fixa (mesmas em todas as cartas)
function seeded(n: number, seed: number) {
  let s = seed;
  const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return Array.from({ length: n }, () => ({ x: r() * 250, y: r() * 350, r: r(), d: r() }));
}
const STARS = seeded(46, 7);
const SPARKS = seeded(14, 99);

interface Props {
  card: Card;
  design: string;
  style: KitStyle;
  front?: string;
  suits?: string;
  zap?: boolean;
  /** Animações só na mão do jogador e na carta jogada na mesa. */
  animate?: boolean;
}

export function KitFace({ card, design, style: k, front, suits, zap, animate = true }: Props) {
  const uid = useId().replace(/:/g, '');
  const id = (s: string) => `${uid}-${s}`;
  const ib = indexBox(front, suits);
  const paper = paperOf(front);
  const full = k.tier === 'epico' || k.tier === 'lendario';
  const holes = [
    { x: ib.x, y: ib.y, w: ib.w, h: ib.h },
    { x: 250 - ib.x - ib.w, y: 350 - ib.y - ib.h, w: ib.w, h: ib.h },
  ];
  // pedido 86: no Fundador o ícone fica um pouco menor (o malhete encostava na borda)
  const iconSize = k.scene === 'ata' ? 138 : full ? 158 : k.tier === 'raro' ? 128 : 150;
  const cx = 125;
  const cy = full ? 168 : k.tier === 'raro' ? 168 : 165;
  const ix = cx - iconSize / 2;
  const iy = cy - iconSize / 2;

  let body: ReactNode;
  if (k.tier === 'incomum') {
    // tinta + dourado: contorno gravado, hachura dourada e filete com o naipe
    body = (
      <g>
        <Icon name={design} x={ix} y={iy} size={iconSize} fill={k.accent} stroke={k.accent} sw={9} />
        <Icon name={design} x={ix} y={iy} size={iconSize} fill={paper} stroke={paper} sw={4.5} />
        <Icon name={design} x={ix} y={iy} size={iconSize} fill={k.ink} />
        <g mask={`url(#${id('icon')})`}>
          <rect x={ix} y={iy} width={iconSize} height={iconSize} fill={`url(#${id('hatch')})`} />
        </g>
        <Ornament y={262} color={k.accent} ink={k.ink} card={card} suits={suits} />
        <path d={`M70 62 H180`} stroke={k.accent} strokeWidth="1.4" />
        <path d={`M92 56 H158`} stroke={k.ink} strokeWidth="0.9" opacity="0.7" />
      </g>
    );
  } else if (k.tier === 'raro') {
    body = (
      <g>
        <rect x="46" y="12" width="158" height="326" fill={`url(#${id('pat')})`} />
        <RareFrame k={k} />
        <circle cx={cx} cy={cy} r={78} fill={`url(#${id('medal')})`} stroke={k.accent} strokeWidth="4" />
        <circle cx={cx} cy={cy} r={70} fill="none" stroke={k.accent} strokeWidth="1.2" strokeDasharray="2 5" opacity="0.9" />
        <Icon name={design} x={ix} y={iy} size={iconSize} fill={k.ink} stroke={k.ink} sw={7} />
        <Icon name={design} x={ix} y={iy} size={iconSize} fill={`url(#${id('fill')})`} />
        <g mask={`url(#${id('icon')})`} className="kf-sheen-wrap">
          <rect className="kf-sheen" x={-60} y={iy - 20} width={70} height={iconSize + 40} fill={`url(#${id('sheen')})`} />
        </g>
        <Ornament y={276} color={k.accent} ink={k.ink} card={card} suits={suits} />
      </g>
    );
  } else {
    body = (
      <g>
        <Scene k={k} id={id} />
        <circle cx={cx} cy={cy} r={86} fill={`url(#${id('halo')})`} className="kf-halo" />
        <g className="kf-float">
          <Icon name={design} x={ix} y={iy} size={iconSize} fill={k.ink} stroke={k.ink} sw={8} />
          <Icon name={design} x={ix} y={iy} size={iconSize} fill={`url(#${id('fill')})`} />
          <g mask={`url(#${id('icon')})`}>
            <rect className="kf-sheen" x={-60} y={iy - 20} width={70} height={iconSize + 40} fill={`url(#${id('sheen')})`} />
          </g>
        </g>
        {k.tier === 'lendario' && <Legendary k={k} id={id} band={k.scene === 'ata'} />}
        {k.scene === 'ata' ? (
          // pedido 86: brilho = faixa diagonal que atravessa a carta por dentro (entra e sai fora da borda)
          <rect className="kf-band" x="-90" y="-140" width="56" height="630" fill={`url(#${id('band')})`} transform="rotate(24 125 175)" style={{ mixBlendMode: 'screen' }} />
        ) : (
          <rect x="0" y="0" width="250" height="350" fill={`url(#${id('foil')})`} className="kf-foil" style={{ mixBlendMode: 'overlay' }} />
        )}
        {k.mythic && (
          <g className="kf-mythic" aria-hidden>
            <defs>
              <linearGradient id={id('myth')} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff3b5c" />
                <stop offset="0.25" stopColor={k.accent} />
                <stop offset="0.5" stopColor="#7ae0ff" />
                <stop offset="0.75" stopColor="#c08aff" />
                <stop offset="1" stopColor="#ff3b5c" />
              </linearGradient>
            </defs>
            {/* pedido 60: o brilho, os raios e as faíscas ficam em camadas HTML (MythicKitFx), animadas só com transform/opacity */}
            <rect x="9" y="9" width="232" height="332" rx="16" fill="none" stroke={`url(#${id('myth')})`} strokeWidth="7" className="kf-myth-edge" />
            <rect x="17" y="17" width="216" height="316" rx="11" fill="none" stroke={k.accent} strokeOpacity="0.7" strokeWidth="2" />
          </g>
        )}
      </g>
    );
  }

  return (
    <svg
      viewBox="0 0 250 350"
      className={`kit-face tier-${k.tier} ${animate ? 'animate' : ''} ${zap ? 'is-zap' : ''}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <mask id={id('m')} maskUnits="userSpaceOnUse" x="0" y="0" width="250" height="350">
          <rect width="250" height="350" fill="#fff" />
          {holes.map((h, i) => (
            <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx="6" fill="#000" />
          ))}
        </mask>
        <mask id={id('icon')} maskUnits="userSpaceOnUse" x="0" y="0" width="250" height="350">
          <Icon name={design} x={ix} y={iy} size={iconSize} fill="#fff" />
        </mask>
        <pattern id={id('hatch')} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="5" height="5" fill="none" />
          <path d="M0 0 V5" stroke={k.accent} strokeWidth="1.1" opacity="0.55" />
        </pattern>
        <linearGradient id={id('fill')} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={k.fill?.[0] ?? '#fff'} />
          <stop offset="1" stopColor={k.fill?.[1] ?? k.ink} />
        </linearGradient>
        <radialGradient id={id('medal')} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor={k.medal?.[0] ?? '#444'} />
          <stop offset="1" stopColor={k.medal?.[1] ?? '#111'} />
        </radialGradient>
        <linearGradient id={id('sheen')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('halo')}>
          <stop offset="0" stopColor={k.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={k.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('band')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff2c4" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff2c4" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#fffaf0" stopOpacity="0.55" />
          <stop offset="0.65" stopColor="#fff2c4" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff2c4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('foil')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6ad5" stopOpacity="0" />
          <stop offset="0.35" stopColor="#ff9de2" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#8ef6ff" stopOpacity="0.5" />
          <stop offset="0.65" stopColor="#fff59d" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7c4dff" stopOpacity="0" />
        </linearGradient>
        <RarePatterns k={k} id={id} />
      </defs>

      <g mask={`url(#${id('m')})`}>
        <rect width="250" height="350" rx="16" fill={paper} />
        {body}
        {zap && <ZapFrame k={k} full={full} />}
      </g>
      {full &&
        holes.map((h, i) => (
          <g key={i}>
            {/* plaquinha marfim: o índice original aparece por baixo, tingido de marfim */}
            <rect x={h.x} y={h.y} width={h.w} height={h.h} rx="6" fill="#f3e6c4" style={{ mixBlendMode: 'multiply' }} />
            <rect x={h.x - 0.75} y={h.y - 0.75} width={h.w + 1.5} height={h.h + 1.5} rx="6.5" fill="none" stroke={zap ? '#f3d98b' : k.accent} strokeWidth="3" />
          </g>
        ))}
      {k.tier === 'lendario' && <circle className="kf-burst" cx="125" cy="170" r="40" fill="none" stroke="#fff8d8" strokeWidth="10" />}
    </svg>
  );
}

/** Filete com o naipe da carta embaixo da ilustração. */
function Ornament({ y, color, ink, card, suits }: { y: number; color: string; ink: string; card: Card; suits?: string }) {
  return (
    <g>
      <path d={`M62 ${y} H104 M146 ${y} H188`} stroke={color} strokeWidth="1.6" />
      <path d={`M74 ${y + 5} H100 M150 ${y + 5} H176`} stroke={ink} strokeWidth="0.8" opacity="0.6" />
      <circle cx="58" cy={y} r="2.4" fill={color} />
      <circle cx="192" cy={y} r="2.4" fill={color} />
      <g transform={`translate(125 ${y + 2})`}>
        <SuitShape suit={card.suit} set={suits} size={0.3} />
      </g>
    </g>
  );
}

function RarePatterns({ k, id }: { k: KitStyle; id: (s: string) => string }) {
  if (k.pattern === 'runes')
    return (
      <pattern id={id('pat')} width="26" height="26" patternUnits="userSpaceOnUse">
        <g fill="none" stroke={k.ink} strokeWidth="1.3" opacity="0.13" strokeLinecap="round">
          <path d="M5 4 V16 M5 7 L10 4 M5 11 L10 8" />
          <path d="M18 17 V25 M15 19 L21 23 M21 19 L15 23" />
        </g>
      </pattern>
    );
  if (k.pattern === 'scales')
    return (
      <pattern id={id('pat')} width="16" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 10 A8 8 0 0 1 16 10 M-8 5 A8 8 0 0 1 8 5 M8 5 A8 8 0 0 1 24 5" fill="none" stroke={k.ink} strokeWidth="1" opacity="0.14" />
      </pattern>
    );
  return (
    <pattern id={id('pat')} width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="6" r="1.2" fill={k.ink} opacity="0.16" />
    </pattern>
  );
}

/** Moldura interna temática do raro (nós nórdicos nos cantos). */
function RareFrame({ k }: { k: KitStyle }) {
  const knot = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke={k.accent} strokeWidth="2">
      <path d="M0 0 C10 -10 20 0 10 10 C0 20 -10 10 0 0 Z" />
      <path d="M0 0 C-10 -10 0 -20 10 -10" />
      <circle r="2.4" fill={k.accent} stroke="none" />
    </g>
  );
  return (
    <g>
      <rect x="50" y="16" width="150" height="318" rx="10" fill="none" stroke={k.ink} strokeWidth="2.2" />
      <rect x="56" y="22" width="138" height="306" rx="7" fill="none" stroke={k.accent} strokeWidth="1.4" />
      {k.frame === 'knot' ? (
        <>
          {knot(60, 26, 0)}
          {knot(190, 26, 90)}
          {knot(60, 324, -90)}
          {knot(190, 324, 180)}
          <path d="M100 22 L125 34 L150 22" fill="none" stroke={k.accent} strokeWidth="1.6" />
          <path d="M100 328 L125 316 L150 328" fill="none" stroke={k.accent} strokeWidth="1.6" />
        </>
      ) : (
        <path d="M110 22 L125 30 L140 22 M110 328 L125 320 L140 328" fill="none" stroke={k.accent} strokeWidth="1.6" />
      )}
    </g>
  );
}

/** Cena de ponta a ponta (épico e lendário). */
function Scene({ k, id }: { k: KitStyle; id: (s: string) => string }) {
  if (k.scene === 'space')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#060818" />
            <stop offset="0.55" stopColor="#1a1450" />
            <stop offset="1" stopColor="#0b1d3d" />
          </linearGradient>
          <radialGradient id={id('neb1')}>
            <stop offset="0" stopColor="#ff5fc8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ff5fc8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id('neb2')}>
            <stop offset="0" stopColor="#3fd5ff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#3fd5ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id('planet')} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffd08a" />
            <stop offset="0.6" stopColor="#d9692c" />
            <stop offset="1" stopColor="#5a1d10" />
          </radialGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        <ellipse className="kf-drift" cx="190" cy="90" rx="120" ry="80" fill={`url(#${id('neb1')})`} />
        <ellipse className="kf-drift2" cx="50" cy="250" rx="130" ry="90" fill={`url(#${id('neb2')})`} />
        {STARS.map((s, i) => (
          <circle key={i} className="kf-twinkle" cx={s.x} cy={s.y} r={0.6 + s.r * 1.4} fill="#fff" style={{ animationDelay: `${-s.d * 3}s` }} />
        ))}
        <g transform="translate(46 296)">
          <circle r="34" fill={`url(#${id('planet')})`} />
          <g className="kf-spin-slow">
            <ellipse rx="56" ry="11" fill="none" stroke="#ffe2b0" strokeWidth="3" opacity="0.85" transform="rotate(-18)" />
          </g>
        </g>
        <g className="kf-orbit" style={{ transformOrigin: '125px 168px' }}>
          <circle cx="125" cy="72" r="6" fill="#cfe8ff" />
          <circle cx="123" cy="70" r="2" fill="#fff" />
        </g>
        <ellipse cx="125" cy="168" rx="98" ry="98" fill="none" stroke="#9fe8ff" strokeOpacity="0.25" strokeDasharray="2 6" />
      </g>
    );
  if (k.scene === 'olympus')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b0f3a" />
            <stop offset="0.5" stopColor="#5a2a6a" />
            <stop offset="0.85" stopColor="#e3954a" />
            <stop offset="1" stopColor="#ffd98a" />
          </linearGradient>
          <linearGradient id={id('marble')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c9922e" />
            <stop offset="0.5" stopColor="#ffe9a8" />
            <stop offset="1" stopColor="#a8741f" />
          </linearGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        <g className="kf-rays" style={{ transformOrigin: '125px 168px' }} opacity="0.32">
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M125 168 L119 -40 L131 -40 Z" fill="#fff3c4" transform={`rotate(${i * 22.5} 125 168)`} />
          ))}
        </g>
        {/* templo */}
        <g fill={`url(#${id('marble')})`} stroke="#5a3510" strokeWidth="1.2">
          <path d="M28 268 L104 244 L180 268 Z" />
          <rect x="32" y="268" width="144" height="8" />
          {[44, 70, 96, 122, 148, 170].map((x) => (
            <rect key={x} x={x - 5.5} y="276" width="11" height="46" />
          ))}
          <rect x="26" y="322" width="156" height="9" />
        </g>
        {/* nuvens */}
        <g fill="#fff6e6" opacity="0.92" className="kf-clouds">
          <ellipse cx="30" cy="330" rx="46" ry="16" />
          <ellipse cx="80" cy="340" rx="50" ry="14" />
          <ellipse cx="190" cy="336" rx="56" ry="16" />
          <ellipse cx="240" cy="326" rx="40" ry="14" />
        </g>
        <g fill="#fff" opacity="0.5">
          <ellipse cx="60" cy="110" rx="34" ry="8" />
          <ellipse cx="200" cy="60" rx="28" ry="7" />
        </g>
      </g>
    );
  if (k.scene === 'dojo')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a0608" />
            <stop offset="0.6" stopColor="#6a1018" />
            <stop offset="1" stopColor="#e88a5a" />
          </linearGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        <circle cx="125" cy="168" r="82" fill="#e2242f" opacity="0.85" />
        <circle cx="125" cy="168" r="96" fill="none" stroke="#ff8a7a" strokeOpacity="0.3" strokeWidth="6" />
        <g fill="#0b0506" className="kf-clouds">
          {[14, 36, 214, 236].map((x, i) => (
            <g key={x}>
              <rect x={x - 5} y={i % 2 ? 40 : 0} width="10" height="350" />
              {[60, 130, 200, 270].map((y) => (
                <rect key={y} x={x - 7} y={y + (i % 2) * 30} width="14" height="4" />
              ))}
              <path d={`M${x} ${90 + i * 20} q${i < 2 ? 28 : -28} -10 ${i < 2 ? 40 : -40} 8 q${i < 2 ? -20 : 20} 4 ${i < 2 ? -40 : 40} -8 Z`} />
            </g>
          ))}
        </g>
        <path d="M0 330 L250 330 L250 350 L0 350 Z" fill="#0b0506" />
        {STARS.slice(0, 16).map((s, i) => (
          <ellipse key={i} className="kf-twinkle" cx={20 + s.x * 2.1} cy={s.y * 3.2} rx="3" ry="1.8" fill="#ffb3c1" transform={`rotate(${s.r * 90} ${20 + s.x * 2.1} ${s.y * 3.2})`} style={{ animationDelay: `${-s.d * 3}s` }} />
        ))}
      </g>
    );
  if (k.scene === 'sea')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24183f" />
            <stop offset="0.5" stopColor="#c0603a" />
            <stop offset="0.72" stopColor="#ffd27a" />
            <stop offset="0.72" stopColor="#0f4a5a" />
            <stop offset="1" stopColor="#06222c" />
          </linearGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        <circle cx="125" cy="252" r="46" fill="#ffe7a0" opacity="0.9" />
        <rect x="0" y="252" width="250" height="98" fill="#0f4a5a" />
        <g stroke="#ffd27a" strokeOpacity="0.55" strokeWidth="2.4" fill="none" className="kf-drift">
          {[266, 286, 308, 332].map((y, i) => (
            <path key={y} d={`M${-20 + i * 8} ${y} q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`} />
          ))}
        </g>
        <g fill="#fff6e0" opacity="0.6" className="kf-clouds">
          <ellipse cx="50" cy="70" rx="40" ry="8" />
          <ellipse cx="200" cy="110" rx="34" ry="7" />
        </g>
      </g>
    );
  if (k.scene === 'snow')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1a3a" />
            <stop offset="0.7" stopColor="#2a5a8a" />
            <stop offset="0.7" stopColor="#eef4ff" />
            <stop offset="1" stopColor="#c8d8f0" />
          </linearGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        <path d="M0 245 Q60 225 125 240 T250 235 V350 H0 Z" fill="#f4f8ff" />
        <g fill="#fff" className="kf-drift">
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={(i * 47) % 250} cy={(i * 61) % 240} r={1.5 + (i % 3)} opacity={0.5 + (i % 2) * 0.4} />
          ))}
        </g>
        <g stroke="#ffd76a" strokeWidth="2" fill="none" opacity="0.7">
          <path d="M0 30 Q62 55 125 30 T250 30" strokeDasharray="2 10" />
        </g>
        {[20, 55, 90, 125, 160, 195, 230].map((x, i) => (
          <circle key={x} className="kf-twinkle" cx={x} cy={30 + Math.sin(i * 1.4) * 10 + (i % 2 ? 8 : 0)} r="4.5" fill={['#ff4a5a', '#ffd76a', '#7ad8ff', '#a6ff7a'][i % 4]} style={{ animationDelay: `${(i % 4) * 0.3}s` }} />
        ))}
      </g>
    );
  if (k.scene === 'moon')
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#03050f" />
            <stop offset="0.7" stopColor="#1b2452" />
            <stop offset="1" stopColor="#2c3a6a" />
          </linearGradient>
          <radialGradient id={id('moon')} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#e6e8f4" />
            <stop offset="1" stopColor="#b8bcd6" />
          </radialGradient>
          <radialGradient id={id('halo')}>
            <stop offset="0.55" stopColor="#c9d2ff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#c9d2ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('sky')})`} />
        {STARS.map((s, i) => (
          <circle key={i} className="kf-twinkle" cx={s.x} cy={s.y * 0.7} r={0.5 + s.r} fill="#fff" style={{ animationDelay: `${-s.d * 3}s` }} />
        ))}
        <circle cx="125" cy="168" r="120" fill={`url(#${id('halo')})`} className="kf-halo-pulse" />
        <circle cx="125" cy="168" r="82" fill={`url(#${id('moon')})`} />
        <g fill="#b8bcd6" opacity="0.6">
          <circle cx="98" cy="140" r="12" />
          <circle cx="150" cy="196" r="9" />
          <circle cx="160" cy="130" r="6" />
        </g>
        <g fill="#141a36" opacity="0.85" className="kf-clouds">
          <ellipse cx="40" cy="120" rx="60" ry="10" />
          <ellipse cx="220" cy="210" rx="56" ry="9" />
        </g>
        <path d="M0 350 L0 300 L14 300 L22 262 L30 300 L40 300 L52 248 L64 300 L80 290 L90 270 L100 300 L150 300 L160 272 L170 300 L190 290 L200 252 L212 300 L226 300 L236 266 L250 300 L250 350 Z" fill="#050812" />
      </g>
    );
  if (k.scene === 'ata')
    // pedido 83: Salão do Clube — veludo azul-meia-noite, guilhoché dourado, cantos de filigrana e o selo de cera
    return (
      <g>
        <defs>
          <radialGradient id={id('ata')} cx="0.5" cy="0.45" r="0.8">
            <stop offset="0" stopColor="#24356e" />
            <stop offset="0.6" stopColor="#111a3a" />
            <stop offset="1" stopColor="#060914" />
          </radialGradient>
          <linearGradient id={id('atag')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6e2a4" />
            <stop offset="0.5" stopColor="#d1aa55" />
            <stop offset="1" stopColor="#7a5a1e" />
          </linearGradient>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('ata')})`} />
        {/* guilhoché: anéis finos em volta da ilustração */}
        <g fill="none" stroke="#d1aa55" strokeOpacity="0.22" strokeWidth="1">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx="125" cy="168" rx={60 + i * 9} ry={52 + i * 11} transform={`rotate(${i * 15} 125 168)`} />
          ))}
        </g>
        <rect x="9" y="9" width="232" height="332" rx="14" fill="none" stroke={`url(#${id('atag')})`} strokeWidth="6" />
        <rect x="18" y="18" width="214" height="314" rx="9" fill="none" stroke="#d1aa55" strokeWidth="1.4" strokeDasharray="3 4" />
        {[
          [24, 24, 1, 1],
          [226, 24, -1, 1],
          [24, 326, 1, -1],
          [226, 326, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`} fill="none" stroke={`url(#${id('atag')})`} strokeWidth="3" strokeLinecap="round">
            <path d="M0 34 C0 14 14 0 34 0 M8 34 C8 20 20 8 34 8 M4 22 C12 22 22 12 22 4" />
            <circle cx="6" cy="6" r="4" fill="#a3122c" stroke="#7a5a1e" strokeWidth="1.5" />
          </g>
        ))}
        <path d="M70 286 H180" stroke={`url(#${id('atag')})`} strokeWidth="1.6" />
        <g transform="translate(125 302) scale(0.3)">
          <WaxSealG />
        </g>
      </g>
    );
  if (k.scene === 'velvet')
    return (
      <g>
        <defs>
          <radialGradient id={id('vel')} cx="0.5" cy="0.45" r="0.75">
            <stop offset="0" stopColor="#c0203e" />
            <stop offset="0.6" stopColor="#6a0a1e" />
            <stop offset="1" stopColor="#2a030a" />
          </radialGradient>
          <pattern id={id('lat')} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0 H28 M0 0 V28" stroke="#f3c969" strokeOpacity="0.22" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2" fill="#f3c969" fillOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="250" height="350" fill={`url(#${id('vel')})`} />
        <rect width="250" height="350" fill={`url(#${id('lat')})`} />
        <g className="kf-rays" style={{ transformOrigin: '125px 168px' }} opacity="0.22">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M125 168 L119 -40 L131 -40 Z" fill="#ffe6a0" transform={`rotate(${i * 30} 125 168)`} />
          ))}
        </g>
        {STARS.slice(0, 18).map((s, i) => (
          <path key={i} className="kf-twinkle" d={`M${s.x} ${s.y * 1.4} l4 -6 l4 6 l-4 6 Z`} fill="#e8f8ff" style={{ animationDelay: `${-s.d * 3}s` }} />
        ))}
      </g>
    );
  // fjord genérico (kits antigos até ganharem cena própria)
  return (
    <g>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={k.ink} />
          <stop offset="1" stopColor="#f6ecd2" />
        </linearGradient>
      </defs>
      <rect width="250" height="350" fill={`url(#${id('sky')})`} />
      <path d="M0 290 L60 230 L110 280 L170 220 L250 300 L250 350 L0 350 Z" fill={k.ink} opacity="0.55" />
    </g>
  );
}

/** Raios, holográfico e faíscas (lendário). */
function Legendary({ k, id, band }: { k: KitStyle; id: (s: string) => string; band?: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id={id('holo')} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#ff8a8a" stopOpacity="0.0" />
          <stop offset="0.2" stopColor="#ffd36e" stopOpacity="0.45" />
          <stop offset="0.4" stopColor="#7dffb2" stopOpacity="0.45" />
          <stop offset="0.6" stopColor="#7dc8ff" stopOpacity="0.45" />
          <stop offset="0.8" stopColor="#d58bff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff8a8a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#fffbe0" strokeWidth="3.2" opacity={k.scene === 'velvet' ? 0 : 1} strokeLinejoin="round" strokeLinecap="round">
        <path className="kf-bolt" d="M62 20 L50 58 L64 60 L46 104 L58 106 L40 150" style={{ filter: `drop-shadow(0 0 4px ${k.accent})` }} />
        <path className="kf-bolt b2" d="M198 26 L208 64 L194 66 L214 108 L200 110 L220 146" style={{ filter: `drop-shadow(0 0 4px ${k.accent})` }} />
      </g>
      {SPARKS.map((s, i) => (
        <circle
          key={i}
          className="kf-spark"
          cx={40 + s.x * 0.68}
          cy={250 + s.r * 60}
          r={1.2 + s.d * 1.8}
          fill="#fff3b0"
          style={{ animationDelay: `${-s.d * 4}s`, animationDuration: `${3 + s.r * 2}s` }}
        />
      ))}
      {!band && <rect x="0" y="0" width="250" height="350" fill={`url(#${id('holo')})`} className="kf-holo" style={{ mixBlendMode: 'color-dodge' }} />}
    </g>
  );
}

/** Zap: moldura dourada mais rica, coroa e brilho a mais. */
function ZapFrame({ k, full }: { k: KitStyle; full: boolean }) {
  const x0 = full ? 8 : 48;
  const x1 = full ? 242 : 202;
  const y0 = full ? 92 : 12;
  const y1 = full ? 258 : 338;
  const gold = '#f3d98b';
  const fleur = (x: number, y: number, r: number) => (
    <path transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0 C8 -2 12 -8 10 -14 C6 -10 2 -10 0 -16 C-2 -10 -6 -10 -10 -14 C-12 -8 -8 -2 0 0 Z" fill={gold} stroke="#7a5a1a" strokeWidth="0.8" />
  );
  return (
    <g className="kf-zap">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="9" fill="none" stroke="#7a5a1a" strokeWidth="5" opacity="0.7" />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="9" fill="none" stroke={gold} strokeWidth="2.6" className="kf-zap-glow" />
      {fleur(125, y0 + 2, 180)}
      {fleur(125, y1 - 2, 0)}
      <g transform={`translate(125 ${full ? 66 : 50})`}>
        <path d="M-18 8 L-14 -8 L-6 2 L0 -12 L6 2 L14 -8 L18 8 Z" fill={gold} stroke="#7a5a1a" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="0" cy="-13" r="2.6" fill="#fff" />
      </g>
      <circle cx="125" cy="168" r="96" fill="none" stroke={k.accent} strokeOpacity="0.0" />
    </g>
  );
}

/** Pedido 60: efeito mítico da manilha em camadas próprias (GPU): faixa de luz, raios e faíscas. */
export function MythicKitFx({ bolts }: { bolts?: boolean }) {
  return (
    <div className="kf-myth-fx" aria-hidden>
      <i className="kf-sweep" />
      {bolts && (
        <svg viewBox="0 0 250 350" preserveAspectRatio="none" className="kf-myth-bolts">
          <g fill="#fff6c8" stroke="#ffd76a" strokeWidth="2" strokeLinejoin="round">
            <path d="M46 34 L30 74 L44 74 L34 108 L62 64 L48 64 L58 34 Z" />
            <path d="M204 242 L188 282 L202 282 L192 316 L220 272 L206 272 L216 242 Z" />
          </g>
        </svg>
      )}
      {[
        [14.4, 45.7],
        [85.6, 34.3],
        [50, 8.6],
        [50, 92],
      ].map(([x, y], i) => (
        <i key={i} className="kf-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.55}s` }} />
      ))}
    </div>
  );
}
