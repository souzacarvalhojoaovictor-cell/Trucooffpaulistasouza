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
import { useState } from 'react';
import { ItemThumb } from './ItemPreview';

/** Presente desenhado no estilo do jogo (caixa vinho com fita e laço dourados) — pedido 83: nada de emoji. */
export function GiftIcon({ size = 22 }: { size?: number }) {
  // pedido 123: ícone desenhado no estilo do jogo (traço dourado, sem cara de emoji)
  return (
    <svg className="gift-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="9" width="17" height="4" rx="1" />
      <path d="M5 13v7.2a.8.8 0 0 0 .8.8h12.4a.8.8 0 0 0 .8-.8V13" />
      <path d="M12 9v12" />
      <path d="M12 9C10.6 6 7.4 4.8 6.6 6.6 5.9 8.2 8.6 9 12 9Zm0 0c1.4-3 4.6-4.2 5.4-2.4.7 1.6-2 2.4-5.4 2.4Z" />
    </svg>
  );
}

/** Pedido 145: presente da barra de cima — caixinha com laço, colorida no estilo do baú (sem emoji). */
export function GiftArt({ size = 31 }: { size?: number }) {
  const ink = '#2a1608';
  return (
    <svg className="gift-art" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <linearGradient id="gaBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2414f" /><stop offset="1" stopColor="#9c1726" /></linearGradient>
        <linearGradient id="gaRib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f7df8a" /><stop offset="0.5" stopColor="#e0b34a" /><stop offset="1" stopColor="#b8862a" /></linearGradient>
      </defs>
      {/* laço */}
      <path d="M20 13 C15 5 7 5 8.5 10.5 C9.6 14 15 13.6 20 13 Z" fill="url(#gaRib)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 13 C25 5 33 5 31.5 10.5 C30.4 14 25 13.6 20 13 Z" fill="url(#gaRib)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      {/* caixa e tampa */}
      <rect x="7" y="19" width="26" height="17" rx="2" fill="url(#gaBox)" stroke={ink} strokeWidth="1.8" />
      <rect x="5" y="13" width="30" height="7" rx="2" fill="url(#gaBox)" stroke={ink} strokeWidth="1.8" />
      {/* fita */}
      <rect x="17.3" y="13" width="5.4" height="23" fill="url(#gaRib)" stroke={ink} strokeWidth="1.2" />
      <path d="M8 15 H33" stroke="#ff9aa4" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <circle cx="20" cy="13" r="2.4" fill="#f7df8a" stroke={ink} strokeWidth="1.3" />
    </svg>
  );
}

export function GiftStrip({ count, onClick, replays = 0 }: { count: number; onClick: () => void; replays?: number }) {
  // pedido 123: só aparece com presente para resgatar (o histórico fica no perfil)
  void replays;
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
