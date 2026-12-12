import type { CSSProperties, ReactNode } from 'react';
import { avatarUrl, itemById } from '../state/catalog';
import { dailyAvailable, type SaveData } from '../state/store';

export function Avatar({ id, size = 48, frame, className = '', style }: { id: string; size?: number; frame?: string; className?: string; style?: CSSProperties }) {
  const f = frame ? itemById(frame)?.css : undefined;
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, ...(f ? { background: f, padding: 3 } : {}), ...style }}>
      <img src={avatarUrl(id)} alt="" width={size} height={size} draggable={false} />
    </span>
  );
}

export function Coins({ n }: { n: number }) {
  return (
    <span className="coins">
      <span className="coin-ico" aria-hidden>●</span>
      {n}
    </span>
  );
}

export function TopBar({ save }: { save: SaveData }) {
  if (!save.profile) return null;
  return (
    <div className="topbar">
      <Avatar id={save.profile.avatar} size={40} frame={save.equipped.frame} />
      <b className="topbar-name">{save.profile.name}</b>
      <span className="spacer" />
      <Coins n={save.coins} />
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
