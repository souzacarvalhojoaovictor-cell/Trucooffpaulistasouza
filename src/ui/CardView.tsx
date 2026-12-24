import { useId, useSyncExternalStore } from 'react';
import { THEME_BACKS } from './themeArt';
import { CleanAceOfSpades } from './AceOfSpades';
import type { ComponentType, CSSProperties } from 'react';
import { isManilha, isZap, strength, SUIT_NAME, type Card } from '../engine/cards';
import { itemById } from '../state/catalog';
import { CustomFace, needsCustomFace, SUIT_INDEX } from './cardArt';
import { KitFace, kitStyleOf, MythicKitFx } from './kitArt';

type Svg = ComponentType<{ style?: CSSProperties; title?: string }>;
// pedido 207: o desenho do baralho clássico (~480 KB) vem num pedaço separado, carregado logo na abertura;
// até chegar (frações de segundo, e só na primeira vez sem cache) a carta usa o desenho próprio do jogo.
let FACES: Record<string, Svg> | null = null;
const facesSubs = new Set<() => void>();
const facesReady = import('@letele/playing-cards').then((m) => {
  const { Sa: _ignored, ...rest } = m as unknown as Record<string, Svg>;
  FACES = { ...rest, Sa: CleanAceOfSpades } as Record<string, Svg>;
  facesSubs.forEach((f) => f());
});
void facesReady;
const useFaces = () => useSyncExternalStore((f) => (facesSubs.add(f), () => facesSubs.delete(f)), () => FACES, () => FACES);

const SUIT_LETTER = { o: 'D', e: 'S', c: 'H', p: 'C' } as const;
const RANK_LETTER: Record<string, string> = { A: 'a', J: 'j', Q: 'q', K: 'k' };
const RANK_NAME: Record<string, string> = { A: 'Ás', J: 'Valete', Q: 'Dama', K: 'Rei' };

export function cardName(c: Card): string {
  return `${RANK_NAME[c.rank] ?? c.rank} de ${SUIT_NAME[c.suit]}`;
}

interface Props {
  card: Card | null;
  vira?: Card;
  /** Destaque dourado de manilhas (só na mão do próprio jogador). */
  highlight?: boolean;
  back?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  label?: string;
  /** Estilo da frente das cartas (loja). */
  front?: string;
  /** Conjunto de naipes (loja). */
  suits?: string;
  /** Kit de manilha de quem jogou a carta. */
  kit?: { kit: string; map: [number, number, number, number] | null };
  /** Sem animação do kit (miniaturas, mãos mostradas, histórico). */
  still?: boolean;
}

/** Verso clássico (desenho próprio, SVG): moldura branca, treliça e ornamento central. */
function ClassicBack({ color, dark }: { color: string; dark: string }) {
  const id = `p${color.replace('#', '')}${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 250 350" width="100%" height="100%" style={{ display: 'block' }} aria-hidden>
      <defs>
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill={color} />
          <path d="M0 8h16M8 0v16" stroke={dark} strokeWidth="2.2" />
          <circle cx="8" cy="8" r="2.2" fill="#fff" opacity=".55" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="250" height="350" rx="16" fill="#fff" />
      <rect x="8.5" y="8.5" width="233" height="333" rx="11" fill={`url(#${id})`} />
      <rect x="8.5" y="8.5" width="233" height="333" rx="11" fill="none" stroke={dark} strokeWidth="2.5" />
      <rect x="16" y="16" width="218" height="318" rx="8" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".7" />
      <g transform="translate(125 175)">
        <ellipse rx="54" ry="72" fill={color} stroke="#fff" strokeWidth="4" />
        <ellipse rx="43" ry="59" fill="none" stroke={dark} strokeWidth="2" />
        <text y="24" textAnchor="middle" fontSize="68" fontFamily="Georgia, serif" fill="#fff">♣</text>
      </g>
    </svg>
  );
}

/** Verso fixo da casa: só o monte da mesa usa (não é item da loja). */
function HouseBack() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 60 84" width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
      <defs>
        <radialGradient id={`hb-felt${uid}`} cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#1d6b4a" />
          <stop offset="1" stopColor="#0b3324" />
        </radialGradient>
        <pattern id={`hb-grid${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 3h6" stroke="#d9b45a" strokeOpacity=".14" strokeWidth=".8" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="60" height="84" rx="5" fill={`url(#hb-felt${uid})`} />
      <rect x="0" y="0" width="60" height="84" rx="5" fill={`url(#hb-grid${uid})`} />
      <rect x="3" y="3" width="54" height="78" rx="3.5" fill="none" stroke="#d9b45a" strokeWidth="1.2" />
      <rect x="5.5" y="5.5" width="49" height="73" rx="2.5" fill="none" stroke="#d9b45a" strokeOpacity=".5" strokeWidth=".6" />
      <circle cx="30" cy="42" r="13" fill="#7a1a24" stroke="#e8c66a" strokeWidth="1.4" />
      <circle cx="30" cy="42" r="8.5" fill="#0f3d2e" stroke="#e8c66a" strokeWidth=".7" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="29" y="29.6" width="2" height="3.2" fill="#f5e6c4" transform={`rotate(${a} 30 42)`} />
      ))}
      <g fill="#e8c66a">
        <circle cx="30" cy="39.3" r="2.4" />
        <circle cx="27.4" cy="43" r="2.4" />
        <circle cx="32.6" cy="43" r="2.4" />
        <path d="M29.3 43.5h1.4l1 3.6h-3.4z" />
      </g>
    </svg>
  );
}

export function CardBack({ back = 'back:classico', style, className = '', light }: { back?: string; style?: CSSProperties; className?: string; light?: boolean }) {
  if (back === 'mesa')
    return (
      <div className={`card house-back ${className}`} style={style}>
        <HouseBack />
      </div>
    );
  const item = itemById(back);
  if (back === 'back:azul')
    return (
      <div className={`card ${className}`} style={style}>
        <ClassicBack color="#1f5fb8" dark="#0f3a78" />
      </div>
    );
  const ThemeBack = item?.fx ? THEME_BACKS[item.fx] : undefined;
  if (ThemeBack)
    return (
      <div className={`card card-css-back ${className}`} style={style}>
        <div className={`card-css-inner bk-viking ${item!.fx} ${light ? 'fx-light' : ''}`}>
          <ThemeBack />
        </div>
        {item!.rarity === 'mitico' && <i className="myth-sheen" aria-hidden />}
      </div>
    );
  if (item?.fx)
    return (
      <div className={`card card-css-back ${className}`} style={style}>
        {/* versão leve nas mãos dos bots: sem animação pesada */}
        <div className={`card-css-inner ${item.fx} ${light ? 'fx-light' : ''}`} />
        {item.rarity === 'mitico' && <i className="myth-sheen" aria-hidden />}
      </div>
    );
  if (!item?.css)
    return (
      <div className={`card ${className}`} style={style}>
        <ClassicBack color="#c42a2a" dark="#7d1414" />
      </div>
    );
  return (
    <div className={`card card-css-back ${className} ${back === 'back:preto' ? 'gold-trim' : ''}`} style={style}>
      <div className="card-css-inner" style={{ background: item.css }} />
    </div>
  );
}

/** Manilha com kit: a ilustração do kit ocupa todo o miolo (ver kitArt). */
function KitLayer({ card, kit, front, suits, zap, still }: { card: Card; kit: { kit: string; map: [number, number, number, number] | null }; front?: string; suits?: string; zap: boolean; still?: boolean }) {
  const it = itemById(kit.kit);
  if (!it?.designs) return null;
  const map = kit.map ?? [0, 1, 2, 3];
  const design = it.designs[map[SUIT_INDEX[card.suit]]] ?? it.designs[0];
  const ks = kitStyleOf(it.id, it.rarity, it.theme?.ring);
  return (
    <>
      <KitFace card={card} design={design} style={ks} front={front} suits={suits} zap={zap} animate={!still} />
      {ks.mythic && !still && <MythicKitFx bolts={ks.bolts} />}
    </>
  );
}

export function CardView({ card, vira, highlight, back, className = '', style, onClick, selected, disabled, label, front, suits, kit, still }: Props) {
  if (!card) {
    return (
      <button type="button" className={`card-btn ${className} ${selected ? 'selected' : ''}`} style={style} onClick={onClick} disabled={disabled || !onClick} aria-label={label ?? 'Carta virada'}>
        <CardBack back={back} />
      </button>
    );
  }
  const faces = useFaces();
  const Face = faces?.[SUIT_LETTER[card.suit] + (RANK_LETTER[card.rank] ?? card.rank)];
  const man = !!vira && isManilha(card, vira);
  const zap = !!vira && isZap(card, vira);
  const s = vira ? strength(card, vira) : 0;
  const cls = [
    'card',
    highlight && man ? (zap ? 'manilha zap' : 'manilha') : '',
  ].join(' ');
  const showKit = man && !!kit && kit.kit !== 'kit:classico';
  const inner = (
    <div className={`${cls} ${front === 'front:holo' ? 'holo' : ''}`}>
      {needsCustomFace(front, suits) || !Face ? <CustomFace card={card} front={front} suits={suits} /> : <Face style={{ width: '100%', height: '100%', display: 'block' }} />}
      {showKit && <KitLayer card={card} kit={kit!} front={front} suits={suits} zap={zap} still={still} />}
    </div>
  );
  const aria = label ?? `${cardName(card)}${man ? (zap ? ', Zap' : ', manilha') : ''}`;
  if (!onClick) return <div className={`card-wrap ${className}`} style={style} aria-label={aria} data-strength={s}>{inner}</div>;
  return (
    <button type="button" className={`card-btn ${className} ${selected ? 'selected' : ''}`} style={style} onClick={onClick} disabled={disabled} aria-label={aria}>
      {inner}
    </button>
  );
}
