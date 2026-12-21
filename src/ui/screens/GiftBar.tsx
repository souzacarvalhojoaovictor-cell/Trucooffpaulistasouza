import { OnTop } from '../common';
/**
 * Pedido 82: barra de presentes do menu (no lugar e no estilo da faixa do evento).
 * 1 presente: tocar resgata direto e mostra a revelação. 2 ou mais: mostra a quantidade e abre a lista.
 */
import type { CSSProperties } from 'react';
import { CATEGORIES, type ShopItem } from '../../state/catalog';
import { inboxActions, presentBarLabel, type InboxEntry, type ReplayPresent } from '../../state/founders';
import type { SaveData } from '../../state/store';
import { ChestArt } from '../chestArt';
import { ChipIcon } from '../design';
import { WaxSeal } from '../fundadorArt';
import { useId, useState } from 'react';
import { ItemThumb } from './ItemPreview';

/** Presente desenhado no estilo do jogo (caixa vinho com fita e laço dourados) — pedido 83: nada de emoji. */
export function GiftIcon({ size = 22 }: { size?: number }) {
  const u = useId().replace(/:/g, '');
  return (
    <svg className="gift-icon" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <linearGradient id={`gi-b${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3243c" />
          <stop offset="1" stopColor="#6a0f20" />
        </linearGradient>
        <linearGradient id={`gi-g${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset="0.5" stopColor="#d9b25a" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
      </defs>
      <rect x="6" y="18" width="28" height="18" rx="2.5" fill={`url(#gi-b${u})`} stroke="#3a0612" strokeWidth="1.4" />
      <rect x="4" y="13" width="32" height="7" rx="2" fill="#c42e48" stroke="#3a0612" strokeWidth="1.4" />
      <rect x="17.5" y="13" width="5" height="23" fill={`url(#gi-g${u})`} stroke="#6a4a0c" strokeWidth=".8" />
      <path d="M20 13 C14 4 6 8 10 12 C12 14 17 13 20 13 Z M20 13 C26 4 34 8 30 12 C28 14 23 13 20 13 Z" fill={`url(#gi-g${u})`} stroke="#6a4a0c" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="20" cy="13" r="2.4" fill="#f0d98c" stroke="#6a4a0c" strokeWidth=".9" />
      <path d="M8 20 H32" stroke="#fff" strokeOpacity=".18" strokeWidth="1" />
    </svg>
  );
}

export function GiftStrip({ count, onClick, replays = 0 }: { count: number; onClick: () => void; replays?: number }) {
  if (count <= 0 && replays > 0)
    return (
      <button className="gift-strip quiet" onClick={onClick} aria-label="Seus presentes especiais">
        <GiftIcon size={18} /> Seus presentes · <b>Abrir caixa</b>
      </button>
    );
  if (count <= 0) return null;
  return (
    <button className="gift-strip" onClick={onClick} aria-label={count > 1 ? `${count} presentes para resgatar` : 'Presente para resgatar'}>
      <GiftIcon size={22} /> {count > 1 ? <b>{presentBarLabel(count)}</b> : presentBarLabel(count)}
      {count > 1 && <span className="gs-count">{count}</span>}
    </button>
  );
}

/** Pedido 94: ícones desenhados da caixa (sem emoji). */
function BoxCheck({ on, mixed }: { on: boolean; mixed?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
      <rect x="2" y="2" width="18" height="18" rx="4" fill={on || mixed ? '#e2bd5a' : 'rgba(0,0,0,.35)'} stroke="#e2bd5a" strokeWidth="1.6" />
      {on && <path d="M6 11.5l3.4 3.4L16.5 7.5" fill="none" stroke="#1d1405" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
      {!on && mixed && <path d="M6.5 11h9" stroke="#1d1405" strokeWidth="2.4" strokeLinecap="round" />}
    </svg>
  );
}
function DoneMark() {
  return (
    <svg className="gr-done" width="20" height="20" viewBox="0 0 20 20" aria-label="Resgatado">
      <circle cx="10" cy="10" r="9" fill="#2f8f5b" stroke="#bff0cf" strokeWidth="1.2" />
      <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GiftList({ list, onClaim, onDelete, onClose, replays = [], onReplay }: { list: InboxEntry[]; onClaim: (p: InboxEntry[]) => void; onDelete?: (p: InboxEntry[]) => void; onClose: () => void; replays?: ReplayPresent[]; onReplay?: (r: ReplayPresent) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const picked = list.filter((e) => sel.includes(e.key));
  const act = inboxActions(picked);
  const all = list.length > 0 && picked.length === list.length;
  const toggle = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  const pending = list.filter((e) => !e.claimed);
  const done = list.filter((e) => e.claimed);
  const run = (fn: ((p: InboxEntry[]) => void) | undefined, ps: InboxEntry[]) => {
    if (!ps.length || !fn) return;
    fn(ps);
    setSel([]);
  };
  return (
    <OnTop>
    <div className="gift-list-backdrop" role="dialog" aria-label="Caixa de presentes" onClick={onClose}>
      <div className="gift-list" onClick={(e) => e.stopPropagation()}>
        <h2><GiftIcon size={26} /> {pending.length ? 'Presentes para resgatar' : 'Seus presentes'}</h2>
        {list.length > 0 && (
          <div className="gift-tools">
            <button className="gift-all" onClick={() => setSel(all ? [] : list.map((e) => e.key))} aria-pressed={all}>
              <BoxCheck on={all} mixed={!all && picked.length > 0} /> Selecionar todos
            </button>
            <span className="gift-quick">
              {pending.length > 1 && <button className="btn primary small" onClick={() => run(onClaim, pending)}>Resgatar todos</button>}
              {done.length > 0 && <button className="btn secondary small" onClick={() => run(onDelete, done)}><TrashIcon /> Apagar resgatados</button>}
            </span>
          </div>
        )}
        {list.map((p) => (
          <div key={p.key} className={`gift-row ${p.source === 'kit' ? 'fundador' : ''} ${p.claimed ? 'claimed' : ''} ${sel.includes(p.key) ? 'picked' : ''}`} onClick={() => toggle(p.key)}>
            <span className="gr-check" role="checkbox" aria-checked={sel.includes(p.key)} aria-label={`Selecionar ${p.title}`}>
              <BoxCheck on={sel.includes(p.key)} />
            </span>
            <span className="gr-icon" aria-hidden>
              {p.source === 'kit' ? <WaxSeal size={40} /> : p.gift?.kind === 'chest' ? <ChestArt tier="comum" size={36} /> : <ChipIcon size={30} />}
            </span>
            <span className="gr-text">
              <b>{p.title}</b>
              <small>{p.claimed ? `Resgatado · ${p.sub}` : p.sub}</small>
            </span>
            {p.claimed ? (
              <DoneMark />
            ) : (
              <button className="btn primary small" onClick={(e) => { e.stopPropagation(); run(onClaim, [p]); }}>
                Resgatar
              </button>
            )}
          </div>
        ))}
        {picked.length > 0 && (
          <div className="gift-sel-actions">
            <button className="btn primary small" disabled={!act.claim} onClick={() => run(onClaim, picked)}>
              Resgatar ({picked.length})
            </button>
            <button className="btn secondary small" disabled={!act.del} onClick={() => run(onDelete, picked)}>
              <TrashIcon /> Apagar ({picked.length})
            </button>
          </div>
        )}
        {act.why && <p className="gift-why">{act.why}</p>}
        {picked.length > 0 && !act.why && !act.del && <p className="gift-why soft">Presente não resgatado não pode ser apagado.</p>}
        {list.length === 0 && replays.length === 0 && <p style={{ textAlign: 'center', opacity: 0.8 }}>Caixa vazia.</p>}
        {replays.length > 0 && <h3 className="gift-sub">Presentes especiais já resgatados</h3>}
        {replays.map((r) => (
          <div key={r.key} className={`gift-row ${r.key === 'kit' ? 'fundador' : 'dama'}`}>
            <span className="gr-icon" aria-hidden>
              {r.key === 'kit' ? <WaxSeal size={40} /> : <GiftIcon size={30} />}
            </span>
            <span className="gr-text">
              <b>{r.title}</b>
              <small>Já é seu · repete a revelação</small>
            </span>
            <button className="btn secondary small" onClick={() => onReplay?.(r)}>
              Ver de novo
            </button>
          </div>
        ))}
        <div className="gv-actions">
          <button className="btn secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
    </OnTop>
  );
}

export interface Reveal {
  title: string;
  sub: string;
  kit: boolean;
  items: ShopItem[];
  coins: number;
  chests: number;
}

export function GiftReveal({ r, save, onEquipAll, onClose }: { r: Reveal; save: SaveData; onEquipAll?: () => void; onClose: () => void }) {
  const label = (it: ShopItem) => CATEGORIES.find((c) => c.kind === it.kind)?.label ?? (it.kind === 'title' ? 'Título' : '');
  return (
    <OnTop>
    <div className={`gift-reveal ${r.kit ? 'kit' : 'plain'}`} role="dialog" aria-label={r.title}>
      <div className="gv-card">
        {r.kit && (
          <>
            <span className="gv-seal" aria-hidden>
              <WaxSeal size={78} />
            </span>
            <span className="gv-stamp">EDIÇÃO BETA</span>
          </>
        )}
        <h2>{r.title}</h2>
        <p className="gv-sub">{r.sub}</p>
        <div className="gv-scroll">
        {r.items.length > 0 && (
          <div className="gv-items">
            {r.items.map((it, i) => (
              <div key={it.id} className="gv-item" style={{ ['--k' as string]: i } as CSSProperties}>
                <span className="gv-thumb shelf-preview">
                  <ItemThumb it={it} save={save} />
                </span>
                <small>{label(it)}</small>
                <b>{it.name}</b>
              </div>
            ))}
          </div>
        )}
        {(r.coins > 0 || r.chests > 0) && (
          <div className="gv-items" style={{ gridTemplateColumns: '1fr' }}>
            <div className="gv-item" style={{ ['--k' as string]: 0, fontSize: '1rem', padding: 14 } as CSSProperties}>
              <span aria-hidden>{r.chests ? <ChestArt tier="comum" size={52} /> : <ChipIcon size={44} />}</span>
              <b>{[r.coins ? `+${r.coins} moedas` : '', r.chests ? `${r.chests} Baú Comum` : ''].filter(Boolean).join(' e ')}</b>
            </div>
          </div>
        )}
        </div>
        <div className="gv-actions">
          {onEquipAll && r.items.length > 0 && (
            <button className="btn primary" onClick={onEquipAll}>
              Equipar tudo
            </button>
          )}
          <button className="btn gv-close" onClick={onClose}>
            {r.items.length > 0 ? 'Fechar' : 'Oba!'}
          </button>
        </div>
      </div>
    </div>
    </OnTop>
  );
}
