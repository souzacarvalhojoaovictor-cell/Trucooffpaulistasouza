/**
 * Efeitos quando uma manilha é jogada na mesa.
 * - Manilhas comuns (ouros, espadas, copas): efeito curto ligado ao tema do kit,
 *   com uma variação própria por naipe (símbolo, cor e desenho das partículas).
 * - ZAP: cena exclusiva, maior e mais longa, que ocupa a mesa inteira e é diferente
 *   em cada kit (e no baralho padrão). Ver `ZapScene`.
 * - Intensidade cresce com a raridade do kit. Efeitos reduzidos: versão curta.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { Sfx } from '../audio/sound';
import { itemById } from '../state/catalog';
import iconData from '../generated/icons.json';

const ICONS = (iconData as { icons: Record<string, string> }).icons;

export type FxKind = 'gold' | 'meteor' | 'bolt' | 'moon' | 'slash' | 'coins' | 'gems' | 'bubbles' | 'swords' | 'paws' | 'runes' | 'chips' | 'suits';

/** Cena do Zap: uma por kit + a do baralho padrão. */
export type ZapSceneId =
  | 'padrao'
  | 'classico'
  | 'bichos'
  | 'viking'
  | 'mar'
  | 'medieval'
  | 'espacial'
  | 'ninja'
  | 'pirata'
  | 'mitologia'
  | 'lobisomem'
  | 'realeza'
  | 'fichas'
  | 'natal';

interface KitFx {
  kind: FxKind;
  icon: string;
  color: string;
  scene: ZapSceneId;
  zapText: string;
  zapSound: Sfx;
  /** Tremida da mesa no Zap (0, 1 ou 2). */
  shake: 0 | 1 | 2;
}

/** Tema de cada kit: efeito das manilhas comuns e a cena do Zap. */
export const KIT_FX: Record<string, KitFx> = {
  'kit:classico': { kind: 'suits', icon: 'poker-hand', color: '#ffe3a3', scene: 'classico', zapText: 'ZAP!', zapSound: 'flourish', shake: 0 },
  'kit:bichos': { kind: 'paws', icon: 'wolf-head', color: '#d9a441', scene: 'bichos', zapText: 'GRRR!', zapSound: 'roar', shake: 1 },
  'kit:viking': { kind: 'runes', icon: 'thor-hammer', color: '#8cd2ff', scene: 'viking', zapText: 'TROVÃO!', zapSound: 'thunder', shake: 2 },
  'kit:mar': { kind: 'bubbles', icon: 'octopus', color: '#5fd0ff', scene: 'mar', zapText: 'MAREMOTO!', zapSound: 'wave', shake: 1 },
  'kit:medieval': { kind: 'swords', icon: 'crossed-swords', color: '#ffd27a', scene: 'medieval', zapText: 'AVANTE!', zapSound: 'clash', shake: 1 },
  'kit:espacial': { kind: 'meteor', icon: 'alien-skull', color: '#9fe8ff', scene: 'espacial', zapText: 'IMPACTO!', zapSound: 'meteor', shake: 2 },
  'kit:ninja': { kind: 'slash', icon: 'ninja-star', color: '#ff3b4a', scene: 'ninja', zapText: 'CORTE!', zapSound: 'katana', shake: 1 },
  'kit:pirata': { kind: 'coins', icon: 'pirate-skull', color: '#ffd27a', scene: 'pirata', zapText: 'ARRR!', zapSound: 'cannon', shake: 2 },
  'kit:mitologia': { kind: 'bolt', icon: 'laurel-crown', color: '#ffe9a0', scene: 'mitologia', zapText: 'ZEUS!', zapSound: 'zeus', shake: 2 },
  'kit:lobisomem': { kind: 'moon', icon: 'wolf-howl', color: '#c9d2ff', scene: 'lobisomem', zapText: 'AUUUU!', zapSound: 'howl', shake: 1 },
  'kit:realeza': { kind: 'gems', icon: 'imperial-crown', color: '#ffd98a', scene: 'realeza', zapText: 'REAL!', zapSound: 'royal', shake: 1 },
  'kit:natal': { kind: 'gems', icon: 'santa-hat', color: '#ff5a64', scene: 'natal', zapText: 'HO HO HO!', zapSound: 'sleigh', shake: 1 },
  'kit:fichas': { kind: 'chips', icon: 'poker-hand', color: '#7dffb0', scene: 'fichas', zapText: 'ALL-IN!', zapSound: 'allin', shake: 1 },
};

const PADRAO: KitFx = { kind: 'gold', icon: 'star-medal', color: '#ffd77a', scene: 'padrao', zapText: 'ZAP!', zapSound: 'zapGold', shake: 2 };

const TIER: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4 };

export type ManilhaSuit = 'o' | 'e' | 'c';

export interface ManilhaFxDef {
  kind: FxKind;
  tier: number;
  color: string;
  sound: Sfx;
  /** Naipe da manilha comum, ou 'zap'. */
  variant: ManilhaSuit | 'zap';
  /** Duração em segundos (o Zap é bem mais longo). */
  dur: number;
  icon?: string;
  text?: string;
  /** Só no Zap: a cena exclusiva. */
  scene?: ZapSceneId;
  shake: 0 | 1 | 2;
}

/** Qual efeito tocar. Manilhas comuns têm efeito por naipe; o Zap tem cena própria. */
export function manilhaFxFor(kitId: string | undefined, zap: boolean, suit: ManilhaSuit = 'o'): ManilhaFxDef {
  const fx = (kitId && KIT_FX[kitId]) || PADRAO;
  const tier = kitId && KIT_FX[kitId] ? (TIER[itemById(kitId)?.rarity ?? 'incomum'] ?? 1) : 1;
  if (zap) {
    return {
      kind: fx.kind,
      tier: tier + 1,
      color: fx.color,
      sound: fx.zapSound,
      variant: 'zap',
      dur: 2.4 + tier * 0.15,
      icon: fx.icon,
      text: fx.zapText,
      scene: fx.scene,
      shake: fx.shake,
    };
  }
  const sound: Sfx = tier >= 4 ? 'legend' : tier >= 3 ? 'epic' : fx.kind === 'chips' ? 'chips' : 'slap';
  return { kind: fx.kind, tier, color: SUIT_TINT[suit](fx.color), sound, variant: suit, dur: 1.1 + tier * 0.2, shake: tier >= 3 ? 1 : 0 };
}

/** Cada naipe puxa a cor do tema para um lado (ouros mais quente, espadas mais fria, copas mais rosada). */
const SUIT_TINT: Record<ManilhaSuit, (c: string) => string> = {
  o: (c) => mix(c, '#ffb347', 0.35),
  e: (c) => mix(c, '#9fd3ff', 0.35),
  c: (c) => mix(c, '#ff6b8a', 0.35),
};
function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join('');
}

const SUIT_SYMBOL: Record<ManilhaSuit, string> = { o: '♦', e: '♠', c: '♥' };

/** Efeito curto das manilhas comuns (sobre a carta). */
export function ManilhaFx({ fx, reduced }: { fx: ManilhaFxDef; reduced: boolean }) {
  const n = reduced ? 0 : 4 + fx.tier * 3;
  const v = fx.variant === 'zap' ? 'o' : fx.variant;
  const style = { ['--fx' as string]: fx.color, ['--dur' as string]: `${reduced ? 0.7 : fx.dur}s` } as CSSProperties;
  return (
    <div className={`mfx mfx-${fx.kind} v-${v} t${Math.min(5, fx.tier)} ${reduced ? 'short' : ''}`} style={style} aria-hidden data-variant={fx.variant}>
      <i className="mfx-flash" />
      <i className="mfx-ring" />
      {!reduced && fx.tier >= 3 && <i className="mfx-ring r2" />}
      {!reduced && fx.kind === 'bolt' && (
        <svg className="mfx-bolt" viewBox="0 0 40 120">
          <path d="M24 0 L8 54 L20 54 L6 120 L34 44 L22 44 L32 0 Z" />
        </svg>
      )}
      {!reduced && fx.kind === 'moon' && <i className="mfx-moon" />}
      {!reduced && fx.kind === 'slash' && <i className={`mfx-slash s-${v}`} />}
      {Array.from({ length: n }, (_, i) => {
        // ouros: estrela de 4 pontas; espadas: leque para cima; copas: coração que sobe
        const a = v === 'e' ? -Math.PI / 2 + ((i / n) - 0.5) * 2.2 : (i / n) * Math.PI * 2 + (i % 2) * 0.3;
        const d = (v === 'o' ? (i % 2 ? 40 : 80) : 55) + ((i * 37) % 30);
        const ty = v === 'c' ? Math.sin(a) * d * 0.5 - 40 : Math.sin(a) * d;
        return <i key={i} className="mfx-p" style={{ ['--tx' as string]: `${Math.cos(a) * d}px`, ['--ty' as string]: `${ty}px`, animationDelay: `${(i % 4) * 40}ms` } as CSSProperties} />;
      })}
      {!reduced && <b className={`mfx-suit s-${v}`}>{SUIT_SYMBOL[v]}</b>}
    </div>
  );
}

const icon = (name: string, cls: string, style?: CSSProperties, key?: number | string) => (
  <span key={key} className={cls} style={style} dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 512 512">${ICONS[name] ?? ''}</svg>` }} />
);

/** n partículas com posição/atraso determinísticos. */
const many = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));
const pct = (i: number, k: number, off = 0) => ((i * k + off) % 100) + '%';

/**
 * Cena exclusiva do Zap: cobre a mesa inteira. `x`/`y` = centro da carta (px dentro do feltro).
 * `card` (opcional) é a própria carta, usada no Ninja (some na fumaça e reaparece no centro).
 */
export function ZapScene({ fx, x, y, reduced, card }: { fx: ManilhaFxDef; x: number; y: number; reduced: boolean; card?: ReactNode }) {
  const scene = fx.scene ?? 'padrao';
  const dur = reduced ? 0.9 : fx.dur;
  const style = { ['--fx' as string]: fx.color, ['--zd' as string]: `${dur}s`, ['--cx' as string]: `${x}px`, ['--cy' as string]: `${y}px` } as CSSProperties;
  const text = <b className="zs-text">{fx.text}</b>;
  if (reduced) {
    return (
      <div className={`zap-scene zs-${scene} short`} style={style} aria-hidden data-scene={scene}>
        <i className="zs-flash" />
        <i className="zs-glow" />
        {text}
      </div>
    );
  }
  let back: ReactNode = null;
  let front: ReactNode = null;
  switch (scene) {
    case 'padrao':
      back = <i className="zs-rays" />;
      front = (
        <>
          <i className="zs-glow" />
          <i className="zs-shock" />
          <i className="zs-shock d2" />
          {many(18, (i) => <i key={i} className="zs-spark" style={{ ['--a' as string]: `${i * 20}deg`, animationDelay: `${0.15 + (i % 3) * 0.08}s` } as CSSProperties} />)}
        </>
      );
      break;
    case 'classico':
      back = <i className="zs-spot" />;
      front = (
        <>
          {['♦', '♠', '♥', '♣'].map((s, i) => (
            <b key={s} className={`zs-orbit o${i}`} style={{ ['--a' as string]: `${i * 90}deg` } as CSSProperties}>
              {s}
            </b>
          ))}
          <i className="zs-glow" />
        </>
      );
      break;
    case 'bichos':
      front = (
        <>
          {many(8, (i) =>
            icon('paw', 'zs-paw', { left: `calc(4% + (var(--cx) - 4%) * ${i / 8})`, top: `calc(92% + (var(--cy) - 92%) * ${i / 8} + ${i % 2 ? 16 : -16}px)`, animationDelay: `${i * 0.11}s` }, i),
          )}
          {icon('wolf-head', 'zs-beast')}
          <i className="zs-shock" />
        </>
      );
      break;
    case 'viking':
      back = <i className="zs-storm" />;
      front = (
        <>
          <svg className="zs-bolt" viewBox="0 0 60 300" preserveAspectRatio="none">
            <path d="M34 0 L14 120 L30 120 L8 300 L50 100 L32 100 L46 0 Z" />
          </svg>
          <i className="zs-flash" />
          <i className="zs-shock" />
          {many(10, (i) => <b key={i} className="zs-rune" style={{ ['--a' as string]: `${i * 36}deg`, animationDelay: `${0.5 + (i % 3) * 0.06}s` } as CSSProperties}>{'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᛉ'[i]}</b>)}
          {icon('thor-hammer', 'zs-emblem')}
        </>
      );
      break;
    case 'mar':
      back = <i className="zs-wave" />;
      front = (
        <>
          {many(4, (i) => <i key={i} className={`zs-tentacle k${i}`} />)}
          {many(16, (i) => <i key={i} className="zs-bubble" style={{ left: pct(i, 37, 5), animationDelay: `${(i % 6) * 0.12}s` }} />)}
          {icon('octopus', 'zs-emblem')}
        </>
      );
      break;
    case 'medieval':
      front = (
        <>
          {icon('crossed-swords', 'zs-sword l')}
          {icon('crossed-swords', 'zs-sword r')}
          <i className="zs-flash" />
          {many(14, (i) => <i key={i} className="zs-spark" style={{ ['--a' as string]: `${i * 26}deg`, animationDelay: `${0.55 + (i % 3) * 0.05}s` } as CSSProperties} />)}
          {icon('shield', 'zs-emblem')}
        </>
      );
      break;
    case 'espacial':
      back = <i className="zs-stars" />;
      front = (
        <>
          <i className="zs-meteor" />
          <i className="zs-crater" />
          <i className="zs-shock" />
          <i className="zs-shock d2" />
          {many(14, (i) => <i key={i} className="zs-debris" style={{ ['--a' as string]: `${i * 26}deg`, animationDelay: `${0.75 + (i % 3) * 0.05}s` } as CSSProperties} />)}
        </>
      );
      break;
    case 'ninja':
      front = (
        <>
          {many(7, (i) => <i key={i} className="zs-smoke" style={{ ['--i' as string]: i } as CSSProperties} />)}
          {many(7, (i) => <i key={'c' + i} className="zs-smoke center" style={{ ['--i' as string]: i } as CSSProperties} />)}
          {card && <div className="zs-clone">{card}</div>}
          {many(4, (i) => icon('ninja-star', `zs-shuriken k${i}`, undefined, i))}
          <i className="zs-katana" />
          <i className="zs-katana-flash" />
        </>
      );
      break;
    case 'pirata':
      front = (
        <>
          <i className="zs-cannon-smoke" />
          <i className="zs-ball" />
          <i className="zs-flash" />
          <i className="zs-shock" />
          {many(16, (i) => <i key={i} className="zs-coin" style={{ ['--a' as string]: `${-160 + i * 9}deg`, animationDelay: `${0.6 + (i % 4) * 0.05}s` } as CSSProperties} />)}
          {icon('pirate-flag', 'zs-flag')}
        </>
      );
      break;
    case 'natal':
      back = (
        <>
          <i className="zs-night" />
          {many(26, (i) => <i key={i} className="zs-flake" style={{ left: pct(i, 37), animationDelay: `${(i % 7) * 0.12}s`, ['--d' as string]: `${1.6 + (i % 5) * 0.3}s` } as CSSProperties} />)}
        </>
      );
      front = (
        <>
          <svg className="zs-sleigh" viewBox="0 0 300 80" aria-hidden>
            {[0, 1, 2].map((k) => (
              <g key={k} transform={`translate(${k * 52} ${k % 2 ? 4 : 0})`}>
                <path d="M10 44 Q20 30 40 34 L44 24 L48 34 Q54 36 52 44 L46 46 L44 58 M18 46 L16 58" stroke="#7a4a1c" strokeWidth="4" fill="#9a5a24" strokeLinecap="round" />
                <path d="M42 24 L38 14 M44 24 L50 12" stroke="#5a3010" strokeWidth="2.5" />
                {k === 0 && <circle cx="52" cy="38" r="3.5" fill="#ff2a2a" className="zs-rudolph" />}
              </g>
            ))}
            <path d="M150 40 C170 40 175 44 180 44" stroke="#ffd76a" strokeWidth="1.5" fill="none" />
            <path d="M178 30 H250 Q262 30 262 44 Q262 60 244 60 H186 Q176 60 178 48 Z" fill="#c8141e" stroke="#ffd76a" strokeWidth="2.5" />
            <path d="M172 66 H262 Q272 66 274 58" stroke="#ffd76a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <rect x="200" y="14" width="18" height="18" fill="#2a7ad8" stroke="#fff" strokeWidth="1.5" />
            <rect x="222" y="18" width="16" height="14" fill="#1f8a3a" stroke="#ffd76a" strokeWidth="1.5" />
            <circle cx="248" cy="22" r="7" fill="#ffd8c0" />
            <path d="M240 20 Q248 6 258 18 Z" fill="#c8141e" />
            <circle cx="259" cy="18" r="2.5" fill="#fff" />
            <path d="M242 26 Q248 36 254 26 Z" fill="#fff" />
          </svg>
          {many(6, (i) => icon(i % 2 ? 'present' : 'candy-canes', `zs-gift g${i}`, { left: pct(i, 17, 18), animationDelay: `${0.7 + i * 0.12}s` } as CSSProperties, i))}
          <i className="zs-flash" />
          {icon('santa-hat', 'zs-hat')}
        </>
      );
      break;
    case 'mitologia':
      back = <i className="zs-godlight" />;
      front = (
        <>
          {many(3, (i) => (
            <svg key={i} className={`zs-bolt b${i}`} viewBox="0 0 60 300" preserveAspectRatio="none">
              <path d="M34 0 L14 120 L30 120 L8 300 L50 100 L32 100 L46 0 Z" />
            </svg>
          ))}
          <i className="zs-flash" />
          {icon('laurel-crown', 'zs-crown')}
          <i className="zs-shock" />
        </>
      );
      break;
    case 'lobisomem':
      back = (
        <>
          <i className="zs-night" />
          <i className="zs-fullmoon" />
        </>
      );
      front = (
        <>
          {icon('wolf-howl', 'zs-wolf')}
          {many(3, (i) => <i key={i} className={`zs-claw k${i}`} />)}
        </>
      );
      break;
    case 'realeza':
      back = <i className="zs-spot gold" />;
      front = (
        <>
          {many(22, (i) => (
            <i key={i} className={`zs-rain ${i % 3 === 0 ? 'gem' : 'chip'} c${i % 4}`} style={{ left: pct(i, 41, 3), animationDelay: `${(i % 7) * 0.1}s` }} />
          ))}
          {icon('imperial-crown', 'zs-crown drop')}
        </>
      );
      break;
    case 'fichas':
      front = (
        <>
          {many(6, (i) => <i key={'t' + i} className="zs-stack" style={{ ['--i' as string]: i } as CSSProperties} />)}
          {many(20, (i) => <i key={i} className={`zs-chipfly c${i % 4}`} style={{ ['--a' as string]: `${i * 18}deg`, animationDelay: `${0.7 + (i % 4) * 0.04}s` } as CSSProperties} />)}
          <i className="zs-shock" />
        </>
      );
      break;
  }
  return (
    <>
      {back && (
        <div className={`zap-scene back zs-${scene}`} style={style} aria-hidden>
          {back}
        </div>
      )}
      <div className={`zap-scene zs-${scene}`} style={style} aria-hidden data-scene={scene}>
        {front}
        {text}
      </div>
    </>
  );
}
