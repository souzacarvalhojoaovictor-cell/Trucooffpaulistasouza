/**
 * Gritos de truco (pedido 61): a animação do pedido segue o item de QUEM pediu.
 *  Incomum: fonte e cores · Raro: + efeito leve do tema (som vem do controlador)
 *  Épico: animação própria nos 4 níveis (estampa, ondas, varredura, cena)
 *  Lendário: + cena de DOZE em tela cheia e efeito na mesa · Mítico: + coroa e raios.
 * Só transform/opacity; no máximo 1 clarão por pedido (bem abaixo de 3 por segundo).
 */
import type { CSSProperties, ReactNode } from 'react';
import { KitIcon } from './cardArt';

export type ShoutTier = 'classic' | 'incomum' | 'raro' | 'epico' | 'lendario' | 'mitico';
type Part = 'spark' | 'puff' | 'confetti' | 'drop' | 'chip' | 'star' | 'ember' | 'icon';
type Sweep = 'rain' | 'rise' | 'beams' | 'slash';

interface ShoutStyle {
  tier: ShoutTier;
  part?: Part;
  /** Ícone grande do tema (épico ou acima). */
  icon?: string;
  /** Ícones das partículas quando part = 'icon'. */
  icons?: string[];
  sweep?: Sweep;
}

const STYLES: Record<string, ShoutStyle> = {
  'shout:boteco': { tier: 'incomum' },
  'shout:neon': { tier: 'incomum' },
  'shout:giz': { tier: 'incomum' },
  'shout:faisca': { tier: 'raro', part: 'spark' },
  'shout:fumaca': { tier: 'raro', part: 'puff' },
  'shout:quermesse': { tier: 'raro', part: 'confetti' },
  'shout:tempestade': { tier: 'epico', part: 'drop', icon: 'lightning-storm', sweep: 'rain' },
  'shout:fichas': { tier: 'epico', part: 'chip', icon: 'poker-hand', sweep: 'rise' },
  'shout:arena': { tier: 'epico', part: 'star', icon: 'boxing-glove', sweep: 'beams' },
  'shout:vulcao': { tier: 'lendario', part: 'ember', icon: 'volcano', sweep: 'rise' },
  'shout:viking': { tier: 'lendario', part: 'icon', icons: ['rune-stone', 'thor-hammer'], icon: 'thor-hammer', sweep: 'beams' },
  'shout:ninja': { tier: 'lendario', part: 'icon', icons: ['ninja-star', 'lotus-flower'], icon: 'katana', sweep: 'slash' },
  'shout:lobisomem': { tier: 'lendario', part: 'icon', icons: ['paw', 'moon-claws'], icon: 'wolf-howl', sweep: 'slash' },
  'shout:pirata': { tier: 'lendario', part: 'icon', icons: ['two-coins', 'pirate-skull'], icon: 'cannon', sweep: 'rise' },
  'shout:realeza': { tier: 'lendario', part: 'icon', icons: ['cut-diamond', 'imperial-crown'], icon: 'imperial-crown', sweep: 'beams' },
  'shout:natal': { tier: 'lendario', part: 'icon', icons: ['snowflake-1', 'present'], icon: 'ringing-bell', sweep: 'rain' },
  'shout:dama': { tier: 'lendario', part: 'icon', icons: ['hearts', 'rose'], icon: 'heart-wings', sweep: 'rise' },
  'shout:fundador': { tier: 'lendario', part: 'icon', icons: ['wax-seal', 'quill-ink'], icon: 'wax-seal', sweep: 'beams' },
  'shout:rei': { tier: 'mitico', part: 'icon', icons: ['laurel-crown', 'crown-coin'], icon: 'jewel-crown', sweep: 'beams' },
};

export const shoutStyle = (id?: string): ShoutStyle => (id && STYLES[id]) || { tier: 'classic' };
/** Classe do tema (cores e fonte), ou '' no Truco Clássico. */
export const shoutCls = (id?: string) => (id && STYLES[id] ? `sh sh-${id.slice(6)}` : '');

const n = (k: number) => Array.from({ length: k }, (_, i) => i);
/** Pseudoaleatório fixo por índice (mesma animação toda vez). */
const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const v = (o: Record<string, string | number>) => o as CSSProperties;

function Particle({ st, i, cls, style }: { st: ShoutStyle; i: number; cls: string; style: CSSProperties }) {
  const part = st.part ?? 'spark';
  if (part === 'icon' && st.icons?.length) {
    return (
      <i className={`sx-p p-icon ${cls}`} style={style}>
        <KitIcon name={st.icons[i % st.icons.length]} />
      </i>
    );
  }
  return <i className={`sx-p p-${part} ${cls}`} style={style} />;
}

/** Explosão do centro para fora. */
function Burst({ st, k, r, delay }: { st: ShoutStyle; k: number; r: number; delay: number }) {
  return (
    <div className="sx-burst" aria-hidden>
      {n(k).map((i) => {
        const a = (i / k) * Math.PI * 2 + rnd(i) * 0.5;
        const d = r * (0.6 + rnd(i, 2) * 0.5);
        return <Particle key={i} st={st} i={i} cls="b" style={v({ '--x': `${Math.cos(a) * d}vmin`, '--y': `${Math.sin(a) * d}vmin`, '--d': `${delay + rnd(i, 3) * 0.12}s`, '--r': `${Math.round(rnd(i, 4) * 360)}deg` })} />;
      })}
    </div>
  );
}

/** Partículas caindo de cima (chuva do doze). */
function Rain({ st, k, delay }: { st: ShoutStyle; k: number; delay: number }) {
  return (
    <div className="sx-rain" aria-hidden>
      {n(k).map((i) => (
        <Particle key={i} st={st} i={i} cls="f" style={v({ left: `${(i / k) * 100 + rnd(i) * 4}%`, '--d': `${delay + rnd(i, 5) * 0.5}s`, '--t': `${0.9 + rnd(i, 6) * 0.6}s`, '--r': `${Math.round(rnd(i, 7) * 540 - 270)}deg` })} />
      ))}
    </div>
  );
}

function SweepFx({ st }: { st: ShoutStyle }) {
  switch (st.sweep) {
    case 'rain':
      return (
        <div className="sx-sweep rain" aria-hidden>
          {n(16).map((i) => (
            <i key={i} style={v({ left: `${(i / 16) * 110 - 5}%`, '--d': `${rnd(i, 8) * 0.5}s` })} />
          ))}
        </div>
      );
    case 'rise':
      return (
        <div className="sx-sweep rise" aria-hidden>
          {n(14).map((i) => (
            <Particle key={i} st={st} i={i} cls="u" style={v({ left: `${(i / 14) * 100 + rnd(i, 9) * 5}%`, '--d': `${0.1 + rnd(i, 10) * 0.6}s`, '--t': `${1 + rnd(i, 11) * 0.5}s` })} />
          ))}
        </div>
      );
    case 'beams':
      return (
        <div className="sx-sweep beams" aria-hidden>
          <i className="l" />
          <i className="r" />
          <i className="c" />
        </div>
      );
    case 'slash':
    default:
      return (
        <div className="sx-sweep slash" aria-hidden>
          {n(3).map((i) => (
            <i key={i} style={v({ '--d': `${0.25 + i * 0.12}s`, top: `${30 + i * 18}%` })} />
          ))}
        </div>
      );
  }
}

/** Efeito leve do Raro, por cima da animação clássica (mais partículas a cada nível). */
export function ShoutSprinkle({ id, lvl }: { id?: string; lvl: number }) {
  const st = shoutStyle(id);
  if (st.tier !== 'raro') return null;
  const k = lvl >= 12 ? 16 : lvl >= 9 ? 12 : lvl >= 6 ? 10 : 8;
  const delay = lvl >= 12 ? 1.35 : lvl >= 9 ? 0.3 : lvl >= 6 ? 0.6 : 0.35;
  return <Burst st={st} k={k} r={lvl >= 9 ? 42 : 30} delay={delay} />;
}

/** Épico, Lendário e Mítico: a animação inteira é do tema. */
export function ThemedShout({ id, lvl, text, who, ours }: { id: string; lvl: number; text: string; who: string; ours: boolean }) {
  const st = shoutStyle(id);
  const big = st.tier === 'lendario' || st.tier === 'mitico';
  const root = `tb tbx tbx${lvl} ${shoutCls(id)} t-${st.tier} ${ours ? 'ours' : 'theirs'}`;
  const word = <span className="tb-word">{text}</span>;
  const whoEl = <small className="tb-who">{who}</small>;
  const icon = (cls: string) =>
    st.icon ? (
      <i className={`sx-icon ${cls}`} aria-hidden>
        <KitIcon name={st.icon} />
      </i>
    ) : null;
  let body: ReactNode;
  if (lvl === 3) {
    // TRUCO: a estampa do tema + estouro
    body = (
      <>
        {icon('stamp')}
        <Burst st={st} k={10} r={32} delay={0.38} />
        {word}
        {whoEl}
      </>
    );
  } else if (lvl === 6) {
    // SEIS: duas ondas vindo das laterais + anel
    body = (
      <>
        <i className="tb-dim" aria-hidden />
        <div className="sx-waves" aria-hidden>
          {n(12).map((i) => (
            <Particle key={i} st={st} i={i} cls={i % 2 ? 'wr' : 'wl'} style={v({ top: `${38 + (i >> 1) * 4.5}%`, '--d': `${(i >> 1) * 0.07}s` })} />
          ))}
        </div>
        <i className="sx-ring" aria-hidden />
        <div className="sx-row">
          {icon('side l')}
          {word}
          {icon('side r')}
        </div>
        {whoEl}
      </>
    );
  } else if (lvl === 9) {
    // NOVE: varredura do tema, um clarão e a palavra tremendo
    body = (
      <>
        <i className="tb-dim strong" aria-hidden />
        {icon('ghost')}
        <SweepFx st={st} />
        <i className="tb-flash sx-flash" aria-hidden />
        {word}
        {whoEl}
      </>
    );
  } else {
    // DOZE: congela → 3… 6… 9… → cena (tela cheia no Lendário/Mítico)
    body = (
      <>
        <i className="sx-freeze" aria-hidden />
        <div className="tb12-count sx-count" aria-hidden>
          <b className="c1">3…</b>
          <b className="c2">6…</b>
          <b className="c3">9…</b>
        </div>
        <div className="sx-boom">
          {big && (
            <div className="sx-scene" aria-hidden>
              <i className="sx-rays" />
              {icon('giant')}
            </div>
          )}
          <i className="tb-flash sx-flash late" aria-hidden />
          {!big && icon('zoom')}
          <Rain st={st} k={big ? 22 : 16} delay={1.4} />
          {st.tier === 'mitico' && (
            <i className="sx-crown" aria-hidden>
              <KitIcon name="laurel-crown" />
            </i>
          )}
          {word}
          {whoEl}
        </div>
      </>
    );
  }
  return (
    <div className={root} role="alert">
      {body}
    </div>
  );
}

/** Efeito na mesa enquanto vale 12: bordas no tom do grito lendário/mítico de quem pediu. */
export function ShoutEdges({ id }: { id: string }) {
  const st = shoutStyle(id);
  return (
    <div className={`doze-edges dz-themed ${shoutCls(id)}`} aria-hidden>
      {st.icon &&
        ['tl', 'tr', 'bl', 'br'].map((c) => (
          <i key={c} className={`dz-corner ${c}`}>
            <KitIcon name={st.icon!} />
          </i>
        ))}
    </div>
  );
}
