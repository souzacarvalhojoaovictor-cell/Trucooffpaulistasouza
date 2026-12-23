import { useState, type ReactNode } from 'react';
import { Info } from '@phosphor-icons/react';

/** Pedido 124: blocos dos Ajustes no estilo clean — painel com faixa de título, linha = ícone + nome curto + controle,
 *  explicação só num "i" que abre ao tocar. */
export function SPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="s-panel">
      <h3 className="s-band">{title}</h3>
      <div className="s-body">{children}</div>
    </section>
  );
}

export function SRow({ icon, label, info, children }: { icon: ReactNode; label: string; info?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="s-row">
      <div className="s-line">
        <span className="s-ico" aria-hidden>{icon}</span>
        <span className="s-label">
          {label}
          {info && (
            <button className="s-info" aria-label={`Sobre: ${label}`} aria-expanded={open} onClick={() => setOpen(!open)}>
              <Info size={15} weight="bold" />
            </button>
          )}
        </span>
        <span className="s-ctl">{children}</span>
      </div>
      {open && info && <p className="s-tip">{info}</p>}
    </div>
  );
}

/** Liga/desliga "gordinho" com LIGADO/DESLIGADO escrito. */
export function OnOff({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`s-onoff ${value ? 'on' : 'off'}`} role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)}>
      {value ? 'LIGADO' : 'DESLIGADO'}
    </button>
  );
}

/** Escolha compacta numa linha só. */
export function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <span className="s-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>
          {o.l}
        </button>
      ))}
    </span>
  );
}

/** Volume fino embaixo da linha (só quando ligado). */
export function SVol({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return <input className="s-vol" type="range" min={0} max={1} step={0.05} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />;
}
