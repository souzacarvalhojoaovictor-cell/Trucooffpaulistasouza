import type { CSSProperties, ReactNode } from 'react';
import { Crown } from '@phosphor-icons/react';
import { hasDailyCrown } from '../state/cloud';
import { ChipIcon, CountUp } from './design';
import { avatarUrl, itemById, RARITY, type Rarity } from '../state/catalog';
import { dailyAvailable, localDate, type SaveData } from '../state/store';

export function Avatar({ id, size = 48, frame, className = '', style, team }: { id: string; size?: number; frame?: string; className?: string; style?: CSSProperties; team?: 'us' | 'them' }) {
  const it = frame ? itemById(frame) : undefined;
  const f = it?.css;
  const fx = it?.fx;
  return (
    <span
      className={`avatar ${team ? 'team-' + team : ''} ${fx ? 'frame-fx ' + fx : ''} ${className}`}
      style={{ width: size, height: size, ...(f || fx ? { background: f, padding: Math.max(3, Math.round(size / 16)) } : {}), ...style }}
    >
      <img src={avatarUrl(id)} alt="" width={size} height={size} draggable={false} />
      {fx === 'fr-cartas' && (
        <i className="orbit" aria-hidden>
          <b />
          <b />
          <b />
        </i>
      )}
    </span>
  );
}

/** Selo de raridade com a cor da raridade. */
export function RarityTag({ rarity }: { rarity: Rarity }) {
  return (
    <span className={`rarity-tag r-${rarity}`} style={{ color: RARITY[rarity].color }}>
      {RARITY[rarity].label}
    </span>
  );
}

/** Saldo em fichas de cassino; o número anima contando quando muda. */
export function Coins({ n, pill, animate = true }: { n: number; pill?: boolean; animate?: boolean }) {
  return (
    <span className={`coins ${pill ? 'coins-pill' : ''}`}>
      <ChipIcon size={pill ? 20 : 16} />
      {animate ? <CountUp value={n} /> : <span className="tabnum">{n}</span>}
    </span>
  );
}

export function TopBar({ save }: { save: SaveData }) {
  if (!save.profile) return null;
  return (
    <div className="topbar">
      <span className="topbar-av">
        <Avatar id={save.profile.avatar} size={40} frame={save.equipped.frame} />
        {hasDailyCrown(localDate()) && <i className="daily-crown" title="1º lugar no desafio de hoje"><Crown size={16} weight="fill" /></i>}
      </span>
      <b className="topbar-name">{save.profile.name}</b>
      <span className="spacer" />
      <Coins n={save.coins} pill />
      {dailyAvailable(save) && <span className="dot-new" aria-label="Moedas diárias disponíveis" />}
    </div>
  );
}

export function Modal({ children, onClose, className = '' }: { children: ReactNode; onClose?: () => void; className?: string }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${className}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="row toggle">
      <span>
        {label}
        {hint && <small className="muted block">{hint}</small>}
      </span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <i className="switch" aria-hidden />
    </label>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="row seg-row">
      <span>{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.v)} role="radio" aria-checked={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Nome do jogador com o efeito de nome equipado. */
export function PlayerName({ name, fx }: { name: string; fx?: string }) {
  const key = fx && fx !== 'name:padrao' ? fx.replace('name:', 'nfx-') : '';
  // a pílula (fundo) fica no span de fora; o efeito (gradiente recortado no texto) no de dentro,
  // senão o fundo da pílula apaga o gradiente e o texto transparente some
  return (
    <span className="pname" title={name}>
      <span className={`pname-text ${key}`}>{name}</span>
    </span>
  );
}
