/**
 * Efeitos quando uma manilha é jogada na mesa.
 * - Manilhas comuns (ouros, espadas, copas): efeito curto ligado ao tema do kit,
 *   com uma variação própria por naipe (símbolo, cor e desenho das partículas).
 * - ZAP: cena exclusiva, maior e mais longa, que ocupa a mesa inteira e é diferente
 *   em cada kit (e no baralho padrão). Ver `ZapScene`.
 * - Intensidade cresce com a raridade do kit. Efeitos reduzidos: versão curta.
 */
import { WaxSeal } from './fundadorArt';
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
  | 'natal'
  | 'dama'
  | 'fundador'
  | 'dama-m'
  | 'fundador-m'
  | 'olimpo'
  | 'cofre';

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
  // pedido 55: Panteão da Lenda (mítico) ganhou cena épica própria
  'kit:mitologia': { kind: 'bolt', icon: 'laurel-crown', color: '#ffe9a0', scene: 'olimpo', zapText: 'LENDA!', zapSound: 'zeus', shake: 2 },
  'kit:cofre-magnata': { kind: 'coins', icon: 'gold-bar', color: '#ffd76a', scene: 'cofre', zapText: 'MAGNATA!', zapSound: 'cannon', shake: 2 },
  'kit:lobisomem': { kind: 'moon', icon: 'wolf-howl', color: '#c9d2ff', scene: 'lobisomem', zapText: 'AUUUU!', zapSound: 'howl', shake: 1 },
  'kit:realeza': { kind: 'gems', icon: 'imperial-crown', color: '#ffd98a', scene: 'realeza', zapText: 'REAL!', zapSound: 'royal', shake: 1 },
  'kit:natal': { kind: 'gems', icon: 'santa-hat', color: '#ff5a64', scene: 'natal', zapText: 'HO HO HO!', zapSound: 'sleigh', shake: 1 },
  'kit:dama': { kind: 'gems', icon: 'cupidon-arrow', color: '#ff7aa8', scene: 'dama', zapText: 'FLECHADA!', zapSound: 'royal', shake: 1 },
  // pedido 82: Fundador — o selo de cera desce e carimba a mesa
  'kit:fundador': { kind: 'gems', icon: 'wax-seal', color: '#f0d98c', scene: 'fundador', zapText: 'SELADO!', zapSound: 'royal', shake: 1 },
  'kit:fichas': { kind: 'chips', icon: 'poker-hand', color: '#7dffb0', scene: 'fichas', zapText: 'ALL-IN!', zapSound: 'allin', shake: 1 },
};

const PADRAO: KitFx = { kind: 'gold', icon: 'star-medal', color: '#ffd77a', scene: 'padrao', zapText: 'ZAP!', zapSound: 'zapGold', shake: 2 };

const TIER: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5, fundador: 5, dama: 5 };

export type ManilhaSuit = 'o' | 'e' | 'c';

export interface ManilhaFxDef {
  kind: FxKind;
  tier: number;
  color: string;
  sound: Sfx;
  /** Manilha comum (igual para os 3 naipes) ou 'zap'. */
  variant: 'manilha' | 'zap';
  /** Duração em segundos (o Zap é bem mais longo). */
  dur: number;
  icon?: string;
  text?: string;
  /** Só no Zap: a cena exclusiva. */
  scene?: ZapSceneId;
  shake: 0 | 1 | 2;
  suit?: ManilhaSuit;
}

/** Kits exclusivos (Fundador/Primeira Dama): a manilha também ganha cena de mesa inteira. */
const SPECIAL: Record<string, { zap: number; man: number }> = { fundador: { zap: 3.4, man: 2.3 }, dama: { zap: 3.7, man: 2.5 } };

/** Qual efeito tocar. Manilhas comuns têm efeito por naipe; o Zap tem cena própria. */
export function manilhaFxFor(kitId: string | undefined, zap: boolean, suit: ManilhaSuit = 'o'): ManilhaFxDef {
  const fx = (kitId && KIT_FX[kitId]) || PADRAO;
  const tier = kitId && KIT_FX[kitId] ? (TIER[itemById(kitId)?.rarity ?? 'incomum'] ?? 1) : 1;
  const sp = SPECIAL[fx.scene];
  if (sp) {
    return zap
      ? { kind: fx.kind, tier: 6, color: fx.color, sound: fx.zapSound, variant: 'zap', dur: sp.zap, icon: fx.icon, text: fx.zapText, scene: fx.scene, shake: 2, suit }
      : { kind: fx.kind, tier: 5, color: fx.color, sound: 'legend', variant: 'manilha', dur: sp.man, icon: fx.icon, text: 'MANILHA!', scene: `${fx.scene}-m` as ZapSceneId, shake: 1, suit };
  }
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
  // Manilha comum: o mesmo efeito para ouros, espadas e copas (só o Zap é diferente).
  void suit;
  return { kind: fx.kind, tier, color: fx.color, sound, variant: 'manilha', dur: 1.5 + tier * 0.12, icon: fx.icon, text: 'MANILHA!', shake: tier >= 2 ? 1 : 0 };
}

/** Efeito das manilhas comuns (sobre a carta): o mesmo para ouros, espadas e copas. */
export function ManilhaFx({ fx, reduced }: { fx: ManilhaFxDef; reduced: boolean }) {
  const n = reduced ? 0 : 14 + fx.tier * 3;
  const style = { ['--fx' as string]: fx.color, ['--dur' as string]: `${reduced ? 0.8 : fx.dur}s` } as CSSProperties;
  return (
    <div className={`mfx mfx-${fx.kind} mfx-common t${Math.min(5, fx.tier)} ${reduced ? 'short' : ''}`} style={style} aria-hidden data-variant={fx.variant}>
      <i className="mfx-glow" />
      <i className="mfx-flash" />
      <i className="mfx-ring" />
      {!reduced && <i className="mfx-ring r2" />}
      {!reduced && <i className="mfx-ring r3" />}
      {!reduced && <i className="mfx-rays" />}
      {!reduced && fx.kind === 'bolt' && (
        <svg className="mfx-bolt" viewBox="0 0 40 120">
          <path d="M24 0 L8 54 L20 54 L6 120 L34 44 L22 44 L32 0 Z" />
        </svg>
      )}
      {!reduced && fx.kind === 'moon' && <i className="mfx-moon" />}
      {!reduced && fx.kind === 'slash' && (
        <>
          <i className="mfx-cut s1" />
          <i className="mfx-cut s2" />
        </>
      )}
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 2) * 0.2;
        const d = 70 + ((i * 37) % 50);
        return <i key={i} className="mfx-p" style={{ ['--tx' as string]: `${Math.cos(a) * d}px`, ['--ty' as string]: `${Math.sin(a) * d}px`, animationDelay: `${80 + (i % 3) * 50}ms` } as CSSProperties} />;
      })}
      {!reduced && fx.icon && icon(fx.icon, 'mfx-icon')}
      {fx.text && <b className="mfx-text">{fx.text}</b>}
    </div>
  );
}

const icon = (name: string, cls: string, style?: CSSProperties, key?: number | string) => (
  <span key={key} className={cls} style={style} dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 512 512">${ICONS[name] ?? ''}</svg>` }} />
);

/** Flecha do cupido (SVG). */
function CupidArrow() {
  return (
    <svg viewBox="0 0 200 24" aria-hidden>
      <path d="M0 12 L170 12" stroke="#e79882" strokeWidth="4" strokeLinecap="round" />
      <path d="M4 12 L-8 2 M4 12 L-8 22 M18 12 L6 2 M18 12 L6 22" stroke="#ff9ec4" strokeWidth="4" strokeLinecap="round" transform="translate(10 0)" />
      <path d="M170 2 C162 -6 150 2 160 12 C150 22 162 30 170 22 L198 12 Z" fill="#e0245e" stroke="#e79882" strokeWidth="2" />
    </svg>
  );
}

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
  const text = scene === 'fundador' ? null : <b className="zs-text">{fx.text}</b>;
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
    case 'olimpo':
      // Panteão da Lenda: céu prismático, templo surgindo, 5 raios e a coroa de louros descendo
      back = (
        <>
          <i className="zs-aurora" />
          <i className="zs-godlight" />
        </>
      );
      front = (
        <>
          {icon('greek-temple', 'zs-temple')}
          {many(5, (i) => (
            <svg key={i} className={`zs-bolt b${i} myth`} viewBox="0 0 60 300" preserveAspectRatio="none" style={{ ['--bx' as string]: `${8 + i * 21}%`, animationDelay: `${0.25 + i * 0.12}s` } as CSSProperties}>
              <path d="M34 0 L14 120 L30 120 L8 300 L50 100 L32 100 L46 0 Z" />
            </svg>
          ))}
          <i className="zs-flash" />
          <i className="zs-shock myth" />
          <i className="zs-shock myth d2" />
          {many(24, (i) => <i key={i} className="zs-spark myth" style={{ ['--a' as string]: `${i * 15}deg`, ['--h' as string]: `${i * 15}deg`, animationDelay: `${0.9 + (i % 3) * 0.06}s` } as CSSProperties} />)}
          {icon('laurel-crown', 'zs-crown myth')}
        </>
      );
      break;
    case 'cofre':
      // Cofre do Magnata: o cofre treme e explode, barras de ouro chovem e as moedas voam
      back = <i className="zs-spot gold" />;
      front = (
        <>
          {icon('bank', 'zs-vault')}
          <i className="zs-flash late" />
          <i className="zs-shock late" />
          <i className="zs-shock late d2" />
          {many(18, (i) => icon('gold-bar', 'zs-goldbar', { left: pct(i, 41, 4), animationDelay: `${0.95 + (i % 6) * 0.09}s`, ['--r' as string]: `${(i * 47) % 80 - 40}deg` } as CSSProperties, i))}
          {many(16, (i) => <i key={'c' + i} className="zs-coin" style={{ ['--a' as string]: `${-170 + i * 10}deg`, animationDelay: `${1 + (i % 4) * 0.05}s` } as CSSProperties} />)}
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
    case 'fundador':
      back = (
        <>
          <i className="zf-night" />
          <i className="zs-rays fund" />
        </>
      );
      front = (
        <>
          {/* pedido 184: o decreto inteiro (pergaminho, texto, varas) na camada da frente, junto com faixas e selo */}
          <div className="zf-decree">
            <i className="zf-paper" />
            <svg className="zf-writing" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden>
              <text x="200" y="22" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1a2547" fontFamily="Georgia, serif" letterSpacing="3">DECRETO DO CLUBE</text>
              <path d="M150 30 H250" stroke="#b08a34" strokeWidth="1.5" />
              <g fill="none" stroke="#1d2a58" strokeWidth="1.6" strokeLinecap="round">
                {many(4, (i) => (
                  <path key={'l' + i} className="zf-line" pathLength={100} style={{ animationDelay: `${0.35 + i * 0.12}s` } as CSSProperties} d={`M34 ${48 + i * 16} q8 -4 16 0 t16 0 t16 -1 t16 1 t16 0 t16 -1 t16 0 ${i === 3 ? '' : 't16 0'}`} />
                ))}
                {many(4, (i) => (
                  <path key={'r' + i} className="zf-line" pathLength={100} style={{ animationDelay: `${0.4 + i * 0.12}s` } as CSSProperties} d={`M246 ${48 + i * 16} q8 -4 16 0 t16 0 t16 -1 t16 1 t16 0 t16 -1 t16 0 ${i === 3 ? '' : 't16 0'}`} />
                ))}
                <path className="zf-line sig" pathLength={100} d="M290 110 c6 -12 10 -12 8 0 c-2 8 6 -12 12 -8 c4 2 -2 10 4 8 c6 -2 8 -10 12 -6 c2 4 0 6 6 2" />
              </g>
            </svg>
            <i className="zf-rod l" />
            <i className="zf-rod r" />
          </div>
          {many(4, (i) => (
            <i key={'k' + i} className={`zf-corner k${i}`}>
              <WaxSeal size={60} />
            </i>
          ))}
          <i className="zs-seal-drop zf-on-card">
            <WaxSeal size={120} />
          </i>
          <i className="zs-shock fund" />
          <i className="zs-shock fund d2" />
          <i className="zs-shock fund d3" />
          {many(24, (i) => (
            <i key={i} className={`zs-fund-flake zf-at c${i % 3}`} style={{ ['--a' as string]: `${i * 15}deg`, animationDelay: `${1.05 + (i % 4) * 0.04}s` } as CSSProperties} />
          ))}
          {many(18, (i) => <i key={'g' + i} className="zf-coin" style={{ left: pct(i, 41, 4), animationDelay: `${1.3 + (i % 6) * 0.12}s`, ['--d' as string]: `${1.3 + (i % 4) * 0.25}s` } as CSSProperties} />)}
          <i className="zf-glint" />
          <i className="zs-beta-stamp">EDIÇÃO BETA</i>
          <b className="zf-title">SELADO!</b>
        </>
      );
      break;
    case 'fundador-m':
      back = (
        <>
          <i className="zs-spot fundador" />
          <i className="zs-rays fund m" />
        </>
      );
      // pedido 176: faixas e lacre sempre POR CIMA da carta (qualquer regra e número de cartas)
      front = (
        <>
          <i className={`zf-ribbon h s-${fx.suit ?? 'o'}`} />
          <i className={`zf-ribbon v s-${fx.suit ?? 'o'}`} />
          <i className="zf-lacre">
            <WaxSeal size={90} />
          </i>
          <i className="zs-shock fund m" />
          {many(12, (i) => (
            <i key={i} className={`zs-fund-flake zf-at m c${i % 3}`} style={{ ['--a' as string]: `${i * 30}deg`, animationDelay: `${0.62 + (i % 3) * 0.04}s` } as CSSProperties} />
          ))}
        </>
      );
      break;
    case 'dama':
      back = (
        <>
          <i className="zd-night" />
          <div className="zd-beams">{many(10, (i) => <i key={i} style={{ ['--a' as string]: `${i * 36}deg` } as CSSProperties} />)}</div>
          <i className="zd-bigheart" />
          <i className="zd-oval" />
        </>
      );
      front = (
        <>
          {['l', 'r', 't'].map((k) => (
            <i key={k} className={`zd-arrow-wrap ${k}`}>
              <CupidArrow />
            </i>
          ))}
          <i className="zs-shock dama" />
          <i className="zs-shock dama d2" />
          <div className="zd-gems">{many(12, (i) => <i key={i} className="zd-gem" style={{ ['--a' as string]: `${i * 30}deg` } as CSSProperties} />)}</div>
          {icon('tiara', 'zd-crown')}
          {many(10, (i) => <b key={'b' + i} className="zs-heart-burst zd-at" style={{ ['--a' as string]: `${i * 36}deg`, animationDelay: `${0.5 + (i % 3) * 0.05}s` } as CSSProperties}>♥</b>)}
          {many(28, (i) => (
            <b key={i} className={`zs-heart h${i % 3}`} style={{ left: pct(i, 37, 3), animationDelay: `${0.9 + (i % 8) * 0.12}s`, ['--s' as string]: `${0.7 + (i % 4) * 0.25}` } as CSSProperties}>
              ♥
            </b>
          ))}
          {many(3, (k) => (
            <div key={'f' + k} className="zd-fw" style={{ left: `${20 + k * 30}%`, top: `${18 + (k % 2) * 10}%`, ['--d' as string]: `${1.5 + k * 0.25}s` } as CSSProperties}>
              {many(10, (i) => <b key={i} style={{ ['--a' as string]: `${i * 36}deg` } as CSSProperties} />)}
            </div>
          ))}
        </>
      );
      break;
    case 'dama-m':
      back = (
        <>
          <i className="zs-spot dama" />
          <i className="zd-heart-m" />
        </>
      );
      front = (
        <>
          <i className={`zd-arrow-wrap m ${fx.suit === 'e' ? 'r' : fx.suit === 'c' ? 't' : 'l'}`}>
            <CupidArrow />
          </i>
          <i className="zs-shock dama m" />
          {many(10, (i) => <b key={'b' + i} className="zs-heart-burst zd-at" style={{ ['--a' as string]: `${i * 36}deg`, animationDelay: `${0.42 + (i % 3) * 0.05}s` } as CSSProperties}>♥</b>)}
          {many(14, (i) => <i key={i} className="zd-petal" style={{ ['--a' as string]: `${i * 26}deg`, animationDelay: `${0.45 + (i % 4) * 0.06}s` } as CSSProperties} />)}
          {icon('tiara', 'zd-crown m')}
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
