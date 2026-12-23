/**
 * Peças do visual "Cassino Clássico": ficha de cassino, saldo animado, logo gravado,
 * pilhas de fichas, estrelas de dificuldade e o fundo com cartas e fichas flutuando.
 */
import { Star } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { SuitShape } from './cardArt';

/** Ficha de cassino dourada (SVG próprio). */
export function ChipIcon({ size = 18, tone = 'gold' }: { size?: number; tone?: 'gold' | 'wine' | 'emerald' }) {
  const c = tone === 'wine' ? ['#7A1F2B', '#4a0f18'] : tone === 'emerald' ? ['#1F7A4D', '#0f3d2e'] : ['#C9A04A', '#8A6A25'];
  const id = `chip-${tone}${useId().replace(/:/g, '')}`;
  return (
    <svg className="chip-ico" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={tone === 'gold' ? '#F3D98B' : c[0]} />
          <stop offset="0.6" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="19" fill={`url(#${id})`} stroke="#5a4214" strokeWidth="1" />
      <circle cx="20" cy="20" r="19" fill="none" stroke="#F5EBD7" strokeWidth="5" strokeDasharray="6 8.9" opacity="0.9" />
      <circle cx="20" cy="20" r="12" fill="none" stroke="#F5EBD7" strokeWidth="1.2" opacity="0.7" />
      <circle cx="20" cy="20" r="10" fill={tone === 'gold' ? '#B88E3A' : c[1]} />
      <path d="M20 13.5 L24.5 20 L20 26.5 L15.5 20 Z" fill="#F5EBD7" opacity="0.85" />
    </svg>
  );
}

/** Número que anima contando quando muda. */
export function CountUp({ value, ms = 600 }: { value: number; ms?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    if (a === value) return;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(a + (value - a) * e));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, ms]);
  return <span className="tabnum">{shown}</span>;
}

/** Logo "TRUCO" com gravação dourada e reflexo passando. */
export function Logo({ small }: { small?: boolean }) {
  return (
    <div className={`logo-gold ${small ? 'small' : ''}`}>
      <span className="logo-suits" aria-hidden>
        {/* pedido 133: da mais fraca para a mais forte (♦ ♠ ♥ ♣), todas com o mesmo tamanho visual */}
        {(['o', 'e', 'c', 'p'] as const).map((su) => (
          <i key={su} className={su === 'o' || su === 'c' ? 's-red' : 's-black'}>
            <svg viewBox="-50 -50 100 100" width="1em" height="1em" style={{ display: 'block' }}>
              {/* ♣: preenche o miolo entre as três bolas */}
              {su === 'p' && <circle cx="0" cy="2" r="16" fill="currentColor" />}
              <SuitShape suit={su} />
            </svg>
          </i>
        ))}
      </span>
      <h1 className="gold-engrave" data-text="TRUCO">
        TRUCO
      </h1>
      <p className="logo-sub">Paulista</p>
    </div>
  );
}

/** Pilha de fichas crescendo com o valor da aposta. */
export function ChipStack({ stake }: { stake: number }) {
  // 250, 500 e 1000: mesa alta, com pilhas lado a lado de fichas pretas e douradas
  const stacks: [number, string][] =
    stake >= 1000
      ? [[8, 'black'], [11, 'lux'], [6, 'black']]
      : stake >= 500
        ? [[10, 'black'], [8, 'lux']]
        : stake >= 250
          ? [[9, 'black'], [6, 'black']]
          : [[stake >= 100 ? 9 : stake >= 50 ? 7 : stake >= 25 ? 5 : stake >= 10 ? 3 : 1, stake >= 50 ? 'wine' : stake >= 25 ? 'emerald' : 'gold']];
  const tall = Math.max(...stacks.map(([n]) => n));
  let c = 0;
  return (
    <span className={`chip-stacks ${stake >= 250 ? 'lux' : ''} ${stake >= 1000 ? 'top' : ''}`} aria-hidden>
      {stacks.map(([count, tone], k) => (
        <span key={k} className="chip-stack" style={{ height: 10 + tall * 6 } as CSSProperties}>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className={`stack-chip t-${tone}`} style={{ bottom: i * 6, '--c': c++ } as CSSProperties} />
          ))}
        </span>
      ))}
    </span>
  );
}

/** Dificuldade em estrelas (1–4). */
export function Stars({ n, of = 4 }: { n: number; of?: number }) {
  return (
    <span className="stars" aria-label={`${n} de ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <Star key={i} size={16} weight={i < n ? 'fill' : 'regular'} className={i < n ? 'on' : ''} />
      ))}
    </span>
  );
}

/** Fundo do menu: cartas e fichas flutuando devagar, desfocadas. */
export function FloatingDecor() {
  const items = [
    { k: 'card', x: 8, y: 14, r: -18, d: 0, s: 1 },
    { k: 'chip', x: 82, y: 10, r: 0, d: 2, s: 0.9 },
    { k: 'card red', x: 86, y: 58, r: 22, d: 4, s: 1.1 },
    { k: 'chip wine', x: 6, y: 70, r: 0, d: 1, s: 1.2 },
    { k: 'card', x: 70, y: 86, r: -8, d: 3, s: 0.8 },
    { k: 'chip emerald', x: 22, y: 92, r: 0, d: 5, s: 0.7 },
  ];
  return (
    <div className="floating-decor" aria-hidden>
      {items.map((it, i) => (
        <i
          key={i}
          className={`float-${it.k.split(' ')[0]} ${it.k.split(' ')[1] ?? ''}`}
          style={{ left: `${it.x}%`, top: `${it.y}%`, ['--r' as string]: `${it.r}deg`, animationDelay: `${-it.d * 2}s`, transform: `rotate(${it.r}deg) scale(${it.s})` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Chuva de fichas e confete dourado (vitória). */
export function ChipRain({ count = 26 }: { count?: number }) {
  return (
    <div className="chip-rain" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className={i % 3 === 0 ? 'rain-chip' : 'rain-confetti'} style={{ ['--k' as string]: i, left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.18}s` } as CSSProperties} />
      ))}
    </div>
  );
}
