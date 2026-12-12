import {
  C2, C3, C4, C5, C6, C7, Ca, Cj, Ck, Cq,
  D2, D3, D4, D5, D6, D7, Da, Dj, Dk, Dq,
  H2, H3, H4, H5, H6, H7, Ha, Hj, Hk, Hq,
  S2, S3, S4, S5, S6, S7, Sa, Sj, Sk, Sq,
} from '@letele/playing-cards';
import type { ComponentType, CSSProperties } from 'react';
import { isManilha, isZap, strength, SUIT_NAME, type Card } from '../engine/cards';
import { BACKS } from '../state/catalog';

type Svg = ComponentType<{ style?: CSSProperties; title?: string }>;
const FACES: Record<string, Svg> = {
  C2, C3, C4, C5, C6, C7, Ca, Cj, Ck, Cq,
  D2, D3, D4, D5, D6, D7, Da, Dj, Dk, Dq,
  H2, H3, H4, H5, H6, H7, Ha, Hj, Hk, Hq,
  S2, S3, S4, S5, S6, S7, Sa, Sj, Sk, Sq,
} as Record<string, Svg>;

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
  /** Barrinhas de força para 2, 3 e A (Fácil / modo dica). */
  strengthBars?: boolean;
  back?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  label?: string;
}

/** Verso clássico (desenho próprio, SVG): moldura branca, treliça e ornamento central. */
function ClassicBack({ color, dark }: { color: string; dark: string }) {
  const id = `p${color.replace('#', '')}`;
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
      <rect x="13" y="13" width="224" height="324" rx="10" fill={`url(#${id})`} />
      <rect x="13" y="13" width="224" height="324" rx="10" fill="none" stroke={dark} strokeWidth="3" />
      <rect x="22" y="22" width="206" height="306" rx="7" fill="none" stroke="#fff" strokeWidth="2" opacity=".8" />
      <g transform="translate(125 175)">
        <ellipse rx="46" ry="62" fill={color} stroke="#fff" strokeWidth="4" />
        <ellipse rx="36" ry="50" fill="none" stroke={dark} strokeWidth="2" />
        <text y="20" textAnchor="middle" fontSize="58" fontFamily="Georgia, serif" fill="#fff">♣</text>
      </g>
    </svg>
  );
}

export function CardBack({ back = 'back:classico', style, className = '' }: { back?: string; style?: CSSProperties; className?: string }) {
  const item = BACKS.find((b) => b.id === back);
  if (back === 'back:azul')
    return (
      <div className={`card ${className}`} style={style}>
        <ClassicBack color="#1f5fb8" dark="#0f3a78" />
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

export function CardView({ card, vira, highlight, strengthBars, back, className = '', style, onClick, selected, disabled, label }: Props) {
  if (!card) {
    return (
      <button type="button" className={`card-btn ${className} ${selected ? 'selected' : ''}`} style={style} onClick={onClick} disabled={disabled || !onClick} aria-label={label ?? 'Carta virada'}>
        <CardBack back={back} />
      </button>
    );
  }
  const Face = FACES[SUIT_LETTER[card.suit] + (RANK_LETTER[card.rank] ?? card.rank)];
  const man = !!vira && isManilha(card, vira);
  const zap = !!vira && isZap(card, vira);
  const s = vira ? strength(card, vira) : 0;
  const bars = strengthBars && !man && vira ? (card.rank === '3' ? 3 : card.rank === '2' ? 2 : card.rank === 'A' ? 1 : 0) : 0;
  const cls = [
    'card',
    highlight && man ? (zap ? 'manilha zap' : 'manilha') : '',
  ].join(' ');
  const inner = (
    <div className={cls}>
      <Face style={{ width: '100%', height: '100%', display: 'block' }} />
      {highlight && zap && <span className="zap-tag">ZAP</span>}
      {highlight && man && !zap && <span className="man-tag">MANILHA</span>}
      {bars > 0 && (
        <span className="str-bars" aria-label={`força ${bars}`}>
          {Array.from({ length: 3 }, (_, i) => <i key={i} className={i < bars ? 'on' : ''} />)}
        </span>
      )}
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
