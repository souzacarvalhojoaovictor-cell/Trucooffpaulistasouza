/**
 * Efeito especial quando uma manilha é jogada na mesa.
 * - Baralho padrão (sem kit): só o Zap, com brilho dourado forte e impacto.
 * - Kits: cada manilha tem um efeito ligado ao tema; o Zap tem a versão maior.
 * - Intensidade (partículas, duração, tremida) cresce com a raridade do kit.
 * - Efeitos reduzidos: versão curta (só o clarão e o anel, sem partículas).
 */
import type { CSSProperties } from 'react';
import { itemById } from '../state/catalog';
import iconData from '../generated/icons.json';

const ICONS = (iconData as { icons: Record<string, string> }).icons;

export type FxKind = 'gold' | 'meteor' | 'bolt' | 'moon' | 'slash' | 'coins' | 'gems' | 'bubbles' | 'swords' | 'paws' | 'runes';

/** Tema do efeito de cada kit e o ícone que aparece no Zap. */
const KIT_FX: Record<string, { kind: FxKind; icon: string; color: string; zapText?: string }> = {
  'kit:bichos': { kind: 'paws', icon: 'wolf-head', color: '#b8892f' },
  'kit:viking': { kind: 'bolt', icon: 'thor-hammer', color: '#8cd2ff', zapText: 'TROVÃO!' },
  'kit:mar': { kind: 'bubbles', icon: 'octopus', color: '#5fd0ff' },
  'kit:medieval': { kind: 'swords', icon: 'crossed-swords', color: '#ffd27a' },
  'kit:espacial': { kind: 'meteor', icon: 'astronaut-helmet', color: '#9fe8ff', zapText: 'IMPACTO!' },
  'kit:ninja': { kind: 'slash', icon: 'ninja-star', color: '#ff3b4a', zapText: 'CORTE!' },
  'kit:pirata': { kind: 'coins', icon: 'pirate-skull', color: '#ffd27a', zapText: 'ARRR!' },
  'kit:mitologia': { kind: 'bolt', icon: 'lightning-trio', color: '#ffe9a0', zapText: 'ZEUS!' },
  'kit:lobisomem': { kind: 'moon', icon: 'wolf-howl', color: '#c9d2ff', zapText: 'AUUUU!' },
  'kit:realeza': { kind: 'gems', icon: 'imperial-crown', color: '#ffd98a', zapText: 'REAL!' },
};

const TIER: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4 };

/** Qual efeito tocar (ou nenhum). Também diz o som. */
export function manilhaFxFor(kitId: string | undefined, zap: boolean): { kind: FxKind; tier: number; icon?: string; color: string; text?: string; sound: 'thunder' | 'legend' | 'epic' | 'slap' } | null {
  const fx = kitId ? KIT_FX[kitId] : undefined;
  if (!fx) return zap ? { kind: 'gold', tier: 2, color: '#ffd77a', text: 'ZAP!', sound: 'slap' } : null;
  const tier = TIER[itemById(kitId!)?.rarity ?? 'incomum'] ?? 1;
  const sound = fx.kind === 'bolt' && zap ? 'thunder' : tier >= 4 ? 'legend' : tier >= 3 ? 'epic' : 'slap';
  return { kind: fx.kind, tier: zap ? tier + 1 : tier, icon: zap ? fx.icon : undefined, color: fx.color, text: zap ? (fx.zapText ?? 'ZAP!') : undefined, sound };
}

export function ManilhaFx({ fx, reduced }: { fx: NonNullable<ReturnType<typeof manilhaFxFor>>; reduced: boolean }) {
  const n = reduced ? 0 : 3 + fx.tier * 3;
  const style = { ['--fx' as string]: fx.color, ['--dur' as string]: `${reduced ? 0.7 : 1.1 + fx.tier * 0.25}s` } as CSSProperties;
  return (
    <div className={`mfx mfx-${fx.kind} t${Math.min(5, fx.tier)} ${reduced ? 'short' : ''}`} style={style} aria-hidden>
      <i className="mfx-flash" />
      <i className="mfx-ring" />
      {!reduced && fx.tier >= 3 && <i className="mfx-ring r2" />}
      {!reduced && fx.kind === 'meteor' && fx.icon && <i className="mfx-meteor" />}
      {!reduced && fx.kind === 'bolt' && (
        <svg className="mfx-bolt" viewBox="0 0 40 120">
          <path d="M24 0 L8 54 L20 54 L6 120 L34 44 L22 44 L32 0 Z" />
        </svg>
      )}
      {!reduced && fx.kind === 'moon' && <i className="mfx-moon" />}
      {!reduced && fx.kind === 'slash' && (
        <>
          <i className="mfx-slash s1" />
          <i className="mfx-slash s2" />
        </>
      )}
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 2) * 0.3;
        const d = 55 + ((i * 37) % 45);
        return <i key={i} className="mfx-p" style={{ ['--tx' as string]: `${Math.cos(a) * d}px`, ['--ty' as string]: `${Math.sin(a) * d}px`, animationDelay: `${(i % 4) * 40}ms` } as CSSProperties} />;
      })}
      {fx.icon && !reduced && <span className="mfx-icon" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 512 512">${ICONS[fx.icon] ?? ''}</svg>` }} />}
      {fx.text && <b className="mfx-text">{fx.text}</b>}
    </div>
  );
}
