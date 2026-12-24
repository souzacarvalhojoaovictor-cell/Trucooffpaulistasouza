/**
 * Sinais do parceiro como mini cartas vetoriais, sempre na versão clássica
 * (nunca com kit de manilha): manilhas com o naipe grande no centro e borda
 * dourada (Zap com o brilho mais forte), A/2/3 com o valor em destaque e o
 * joinha para baixo para "não tenho nada".
 */
import { useId } from 'react';
import type { SignalType } from '../engine/types';
import { SuitShape } from './cardArt';
import { itemById } from '../state/catalog';

const SUIT_OF: Partial<Record<SignalType, 'o' | 'e' | 'c' | 'p'>> = { ouros: 'o', espadas: 'e', copas: 'c', zap: 'p' };

export const SIGNAL_NAME: Record<SignalType, string> = {
  ouros: 'Pica-fumo',
  espadas: 'Espadilha',
  copas: 'Copas',
  zap: 'Zap',
  A: 'Ás',
  '2': 'Dois',
  '3': 'Três',
  nada: 'Nada',
};

export function SignalIcon({ type, size = 34 }: { type: SignalType; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const w = size * (5 / 7);
  const suit = SUIT_OF[type];
  if (type === 'nada')
    return (
      <svg className="sig-ico sig-nada" width={size} height={size} viewBox="0 0 70 70" role="img" aria-label="Não tenho nada">
        <defs>
          <linearGradient id={`sg-gold-n${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3d98b" />
            <stop offset="0.55" stopColor="#c9a04a" />
            <stop offset="1" stopColor="#8a6a25" />
          </linearGradient>
        </defs>
        <circle cx="35" cy="35" r="32" fill="#1b1f1b" stroke={`url(#sg-gold-n${uid})`} strokeWidth="4" />
        {/* joinha para baixo: punho + polegar */}
        <g fill="#f5ebd7" transform="translate(35 37) rotate(180) translate(-35 -35)">
          <path d="M22 33 h9 v22 h-9 a3 3 0 0 1 -3 -3 v-16 a3 3 0 0 1 3 -3 z" />
          <path d="M34 33 l7 -15 c1.6 -3.4 7.6 -2.6 7.6 1.8 c0 3 -1.4 7.2 -2.4 10.2 h7.6 c3.6 0 5.6 3.4 4.6 6.4 l-4.4 15 c-0.8 2.6 -3 3.6 -5.2 3.6 h-14.8 z" />
        </g>
      </svg>
    );
  const zap = type === 'zap';
  const red = type === 'ouros' || type === 'copas';
  return (
    <svg
      className={`sig-ico ${zap ? 'sig-zap' : suit ? 'sig-manilha' : 'sig-rank'}`}
      width={w}
      height={size}
      viewBox="0 0 50 70"
      role="img"
      aria-label={SIGNAL_NAME[type]}
    >
      <defs>
        <linearGradient id={`sg-gold-${type}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1c4" />
          <stop offset="0.35" stopColor="#e2bd62" />
          <stop offset="0.7" stopColor="#a67c2c" />
          <stop offset="1" stopColor="#f3d98b" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="46" height="66" rx="6" fill="#f8f1e1" stroke={suit ? `url(#sg-gold-${type})` : '#c9a04a'} strokeWidth={suit ? 4 : 2.5} />
      {suit && <rect x="6.5" y="6.5" width="37" height="57" rx="3.5" fill="none" stroke="#c9a04a" strokeOpacity="0.55" strokeWidth="1" />}
      {suit ? (
        <g transform="translate(25 35)">
          <SuitShape suit={suit} size={zap ? 0.36 : 0.32} />
        </g>
      ) : (
        <text x="25" y="47" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="800" fontSize="36" fill={red ? '#c8102e' : '#121512'}>
          {type}
        </text>
      )}
    </svg>
  );
}

/** Mini carta + nome curto, usada no balão, no painel e no histórico. */
export function SignalChip({ type, size = 26, count = 1 }: { type: SignalType; size?: number; count?: number }) {
  return (
    <span className="sig-chip">
      <SignalIcon type={type} size={size} />
      <span>{SIGNAL_NAME[type]}</span>
      {count > 1 && <b className="sig-count">×{count}</b>}
    </span>
  );
}

/** Pedido 119: sinal na mesa = só o símbolo dentro da bolinha (sem a carta em volta). */
const GLYPH: Record<SignalType, string> = { ouros: '', espadas: '', copas: '', zap: '', A: 'A', '2': '2', '3': '3', nada: '' };
export function SignalGlyph({ type }: { type: SignalType }) {
  if (type === 'nada')
    return (
      <svg className="sig-glyph sg-nada" viewBox="0 0 256 256" width="17" height="17" aria-label="Nada">
        <path fill="currentColor" d="M234 160.2l-12-96A20 20 0 0 0 202.2 47H32a16 16 0 0 0-16 16v88a16 16 0 0 0 16 16h44v.1l37.8 75.6A8 8 0 0 0 121 248a36 36 0 0 0 36-36v-20h59.1a20 20 0 0 0 17.9-31.8ZM72 151H32V63h40Z" />
      </svg>
    );
  const red = type === 'ouros' || type === 'copas';
  const su = SUIT_OF[type];
  // pedido 145: naipes desenhados no estilo do jogo (nada de emoji), todos do mesmo tamanho; A/2/3 centralizados e do mesmo tamanho visual
  if (su)
    return (
      <svg className="sig-glyph sg-suit" viewBox="-50 -50 100 100" width="17" height="17" aria-label={SIGNAL_NAME[type]}>
        {su === 'p' && <circle cx="0" cy="2" r="16" fill="#1b1b22" />}
        <SuitShape suit={su} />
      </svg>
    );
  return (
    <svg className={`sig-glyph sg-rank ${red ? 'sg-red' : ''}`} viewBox="0 0 20 20" width="17" height="17" aria-label={SIGNAL_NAME[type]}>
      <text x="10" y="10.6" textAnchor="middle" dominantBaseline="central" fontSize="19" fontWeight="700" fill="#1b1b22" fontFamily="Oswald, 'Arial Narrow', sans-serif">{GLYPH[type]}</text>
    </svg>
  );
}

/** Pedido 192: classe do estilo da bolinha de sinal (item 'signal'); sem item válido = clássica. */
export function signalFx(id?: string): string {
  const it = id ? itemById(id) : undefined;
  return it?.kind === 'signal' && it.fx ? it.fx : 'sgs-classico';
}

const SIG_TIER: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5, fundador: 6, dama: 6 };
/** Pedido 197: degrau da escada de raridade (cada degrau tem tudo do anterior) → classes sge-0 … sge-N. */
export function signalTierCls(id?: string): string {
  const it = id ? itemById(id) : undefined;
  const n = it?.kind === 'signal' ? SIG_TIER[it.rarity] ?? 0 : 0;
  return Array.from({ length: n + 1 }, (_, i) => `sge-${i}`).join(' ');
}

/** Bolinhas de sinal num estilo (prévia da coleção/loja e folhas). */
export function SignalBubbles({ id, types = ['zap', '3', 'copas'], size = 26 }: { id: string; types?: SignalType[]; size?: number }) {
  return (
    <span className="sig-bubbles" style={{ ['--sgz' as string]: `${size / 26}` } as React.CSSProperties}>
      {types.map((t) => (
        <span key={t} className={`sig-h-item still ${signalFx(id)} ${signalTierCls(id)}`}>
          <SignalGlyph type={t} />
        </span>
      ))}
    </span>
  );
}
