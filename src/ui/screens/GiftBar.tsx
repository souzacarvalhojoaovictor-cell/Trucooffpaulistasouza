/**
 * Pedido 82: barra de presentes do menu (no lugar e no estilo da faixa do evento).
 * 1 presente: tocar resgata direto e mostra a revelação. 2 ou mais: mostra a quantidade e abre a lista.
 */
import type { CSSProperties } from 'react';
import { CATEGORIES, type ShopItem } from '../../state/catalog';
import { presentBarLabel, type PendingPresent } from '../../state/founders';
import type { SaveData } from '../../state/store';
import { WaxSeal } from '../fundadorArt';
import { ItemThumb } from './ItemPreview';

export function GiftStrip({ count, onClick }: { count: number; onClick: () => void }) {
  if (count <= 0) return null;
  return (
    <button className="gift-strip" onClick={onClick} aria-label={count > 1 ? `${count} presentes para resgatar` : 'Presente para resgatar'}>
      <span aria-hidden>🎁</span> {count > 1 ? <b>{presentBarLabel(count)}</b> : presentBarLabel(count)}
      {count > 1 && <span className="gs-count">{count}</span>}
    </button>
  );
}

export function GiftList({ list, onClaim, onClose }: { list: PendingPresent[]; onClaim: (p: PendingPresent) => void; onClose: () => void }) {
  return (
    <div className="gift-list-backdrop" role="dialog" aria-label="Presentes para resgatar" onClick={onClose}>
      <div className="gift-list" onClick={(e) => e.stopPropagation()}>
        <h2>🎁 Presentes para resgatar</h2>
        {list.map((p) => (
          <div key={p.key} className={`gift-row ${p.source === 'kit' ? 'fundador' : ''}`}>
            <span className="gr-icon" aria-hidden>
              {p.source === 'kit' ? <WaxSeal size={40} /> : p.gift?.kind === 'chest' ? '🧰' : '🪙'}
            </span>
            <span className="gr-text">
              <b>{p.title}</b>
              <small>{p.sub}</small>
            </span>
            <button className="btn primary small" onClick={() => onClaim(p)}>
              Resgatar
            </button>
          </div>
        ))}
        {list.length === 0 && <p style={{ textAlign: 'center', opacity: 0.8 }}>Tudo resgatado!</p>}
        <div className="gv-actions">
          <button className="btn secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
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
              <span style={{ fontSize: 40 }} aria-hidden>
                {r.chests ? '🧰' : '🪙'}
              </span>
              <b>{[r.coins ? `+${r.coins} moedas` : '', r.chests ? `${r.chests} Baú Comum` : ''].filter(Boolean).join(' e ')}</b>
            </div>
          </div>
        )}
        <div className="gv-actions">
          {onEquipAll && r.items.length > 0 && (
            <button className="btn primary" onClick={onEquipAll}>
              Equipar tudo
            </button>
          )}
          <button className="btn secondary" onClick={onClose}>
            {r.items.length > 0 ? 'Fechar' : 'Oba!'}
          </button>
        </div>
      </div>
    </div>
  );
}
