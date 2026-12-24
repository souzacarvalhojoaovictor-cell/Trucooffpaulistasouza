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

/** Pedido 203: peças extras das bolinhas exclusivas (acima do mítico): brilho na cera/borda, partículas, pétalas. */
export function SigExtras({ id }: { id?: string }) {
  const fx = signalFx(id);
  if (fx === 'sgs-fundador')
    return (
      <>
        <i className="sgx-clip" aria-hidden>
          <i className="sgx-sheen" />
        </i>
        <i className="sgx-glint" aria-hidden />
        {[0, 1, 2].map((k) => (
          <i key={k} className="sgx-p" style={{ ['--k' as string]: k } as React.CSSProperties} aria-hidden />
        ))}
      </>
    );
  if (fx === 'sgs-dama')
    return (
      <>
        <i className="sgx-clip" aria-hidden>
          <i className="sgx-ring" />
        </i>
        {[0, 1, 2].map((k) => (
          <i key={k} className="sgx-petal" style={{ ['--k' as string]: k } as React.CSSProperties} aria-hidden />
        ))}
      </>
    );
  return null;
}

/** Pedido 197: enfeites do menu "Sinal para o parceiro" a partir do lendário (só transform/opacity). */
export function SignalMenuFx({ id }: { id?: string }) {
  const fx = signalFx(id);
  const it = id ? itemById(id) : undefined;
  const tier = it?.kind === 'signal' ? SIG_TIER[it.rarity] ?? 0 : 0;
  if (tier < 3) return null;
  const n = (k: number, cls: string) => Array.from({ length: k }, (_, i) => <i key={i} className={cls} style={{ ['--i' as string]: i } as React.CSSProperties} />);
  return (
    <span className="sg-fx" aria-hidden>
      {tier >= 5 && <span className="sg-frame" />}
      <span className="sg-corners">{n(4, 'sg-corner')}</span>
      {fx === 'sgs-brasa' && n(9, 'sg-ember')}
      {fx === 'sgs-brasa' && <span className="sg-flame" />}
      {fx === 'sgs-holo' && <span className="sg-sweep" />}
      {fx === 'sgs-constelacao' &&
        Array.from({ length: 22 }, (_, i) => <i key={i} className="sg-star" style={{ top: `${8 + ((i * 37) % 84)}%`, left: `${4 + ((i * 53) % 92)}%`, animationDelay: `${-i * 0.31}s, ${-i * 0.7}s` }} />)}
      {fx === 'sgs-fundador' && (
        <>
          <span className="sg-sweep gold" />
          {n(12, 'sg-goldp')}
          <svg className="sg-seal" viewBox="0 0 64 64">
            <defs>
              <clipPath id="sg-seal-clip">
                <circle cx="32" cy="32" r="19" />
              </clipPath>
            </defs>
            <path d="M32 3c4 0 6 3 9 4s7 0 9 3 1 6 3 9 5 5 5 9-3 6-4 9 0 7-3 9-6 1-9 3-5 5-9 5-6-3-9-4-7 0-9-3-1-6-3-9-5-5-5-9 3-6 4-9 0-7 3-9 6-1 9-3 5-5 9-5z" fill="#a3141c" />
            <circle cx="32" cy="32" r="19" fill="#8a0f16" stroke="#d9ab4a" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="15.5" fill="none" stroke="#5e080d" strokeWidth="1" />
            <path d="M21 38l-2-13 7 6 6-9 6 9 7-6-2 13z" fill="#e8c260" stroke="#7a5208" strokeWidth="1" strokeLinejoin="round" />
            <rect x="21" y="38" width="22" height="3.5" rx="1" fill="#e8c260" stroke="#7a5208" strokeWidth="1" />
            <ellipse cx="25" cy="20" rx="7" ry="3" fill="#fff" opacity=".18" transform="rotate(-30 25 20)" />
            <g clipPath="url(#sg-seal-clip)">
              <rect className="sg-seal-gloss" x="4" y="0" width="7" height="64" fill="#fff" opacity=".4" transform="rotate(25 32 32)" />
            </g>
            <path className="sg-crown-glint" d="M32 16 L33 21 L38 22 L33 23 L32 28 L31 23 L26 22 L31 21Z" fill="#fffbe8" />
          </svg>
        </>
      )}
      {fx === 'sgs-dama' && (
        <>
          <span className="sg-sweep rose" />
          {n(12, 'sg-petal')}
          {n(8, 'sg-roseglint')}
          <svg className="sg-rose" viewBox="0 0 64 64">
            <path d="M32 40c-2 8-3 14-3 20" stroke="#5e8a4a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M30 52c-6-1-10-5-11-9 5 0 9 3 11 9z" fill="#7aa35e" />
            <circle cx="32" cy="27" r="15" fill="#c2405a" />
            <path d="M20 26c2-9 9-13 15-11 6 2 9 8 7 14-2 7-10 9-15 6" fill="none" stroke="#8f2238" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M27 26c1-5 6-6 9-4s3 7-1 9" fill="none" stroke="#8f2238" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="32" cy="27" r="15" fill="none" stroke="#f3c3b0" strokeWidth="2" />
            <ellipse cx="26" cy="19" rx="5" ry="2.5" fill="#fff" opacity=".25" transform="rotate(-30 26 19)" />
          </svg>
        </>
      )}
    </span>
  );
}

/** Bolinhas de sinal num estilo (prévia da coleção/loja e folhas). */
export function SignalBubbles({ id, types = ['zap', '3', 'copas'], size = 26 }: { id: string; types?: SignalType[]; size?: number }) {
  return (
    <span className="sig-bubbles" style={{ ['--sgz' as string]: `${size / 26}` } as React.CSSProperties}>
      {types.map((t) => (
        <span key={t} className={`sig-h-item still ${signalFx(id)} ${signalFx(id)}-g ${signalTierCls(id)}`}>
          <SignalGlyph type={t} />
          <SigExtras id={id} />
        </span>
      ))}
    </span>
  );
}
