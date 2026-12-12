import { Gift } from '@phosphor-icons/react';
import { useState, type CSSProperties } from 'react';
import { sound } from '../../audio/sound';
import { CATEGORIES, RARITY, type ShopItem } from '../../state/catalog';
import { applyGift, checkGiftCode } from '../../state/gifts';
import type { SaveData } from '../../state/store';
import { Modal, RarityTag } from '../common';
import { ItemThumb } from './ItemPreview';

/** "Resgatar código": campo do código e, se válido, o presente abrindo com os itens. */
export function RedeemModal({ save, update, onClose }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onClose: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<ShopItem[] | null>(null);
  const [opened, setOpened] = useState(false);
  const submit = async () => {
    setBusy(true);
    setError('');
    const r = await checkGiftCode(save, code);
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    update((s) => applyGift(s, r));
    setItems(r.items);
  };
  const open = () => {
    if (opened) return;
    setOpened(true);
    sound.play('legend');
  };
  const label = (it: ShopItem) => CATEGORIES.find((c) => c.kind === it.kind)?.label ?? '';
  return (
    <Modal onClose={onClose} className="sheet redeem">
      {!items ? (
        <>
          <h3>
            <Gift size={22} weight="duotone" /> Resgatar código
          </h3>
          <p className="small muted">Digite o código de presente. Cada código vale uma vez por conta.</p>
          <input className="redeem-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="TRUCO-XXXX-XXXX" autoCapitalize="characters" autoCorrect="off" spellCheck={false} onKeyDown={(e) => e.key === 'Enter' && submit()} />
          {error && <p className="redeem-error">{error}</p>}
          <div className="modal-actions">
            <button className="btn secondary" onClick={onClose}>
              Fechar
            </button>
            <button className="btn gold" disabled={busy} onClick={submit}>
              Resgatar
            </button>
          </div>
        </>
      ) : (
        <>
          <h3>{opened ? `Você ganhou ${items.length} itens!` : 'Um presente para você!'}</h3>
          <button className={`gift-box ${opened ? 'open' : ''}`} onClick={open} aria-label="Abrir presente">
            <span className="gift-lid" />
            <span className="gift-body" />
            <span className="gift-ribbon" />
            <span className="gift-glow" />
          </button>
          {!opened && <p className="small muted center">Toque no presente para abrir</p>}
          {opened && (
            <div className="gift-items">
              {items.map((it, i) => (
                <div key={it.id} className={`gift-item r-${it.rarity}`} style={{ ['--rar' as string]: RARITY[it.rarity].color, ['--k' as string]: i } as CSSProperties}>
                  <span className="shelf-preview">
                    <ItemThumb it={it} save={save} />
                  </span>
                  <small className="muted">{label(it)}</small>
                  <b>{it.name}</b>
                  <RarityTag rarity={it.rarity} />
                </div>
              ))}
            </div>
          )}
          {opened && (
            <div className="modal-actions">
              <button className="btn primary" onClick={onClose}>
                Ver no inventário depois
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
