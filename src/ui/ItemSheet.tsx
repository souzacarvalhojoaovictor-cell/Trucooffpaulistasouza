import { CheckCircle, LockSimple, Sparkle } from '@phosphor-icons/react';
import { isSecret, type ShopItem } from '../state/catalog';
import { applyEquip, howToGet, ownsItem } from '../state/equip';
import { isEquipped } from '../state/themes';
import type { SaveData } from '../state/store';
import { Modal, RarityTag } from './common';
import { PreviewTable } from './screens/ItemPreview';

export type Viewer = { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; flash: (t: string) => void };

/** Pedido 111.5: prévia (a mesma da coleção) de um item que um amigo equipou. */
export function ItemSheet({ it, viewer, onClose }: { it: ShopItem; viewer: Viewer; onClose: () => void }) {
  const { save } = viewer;
  const own = ownsItem(save, it);
  const secret = isSecret(it);
  const how = own ? null : howToGet(it);
  const inUse = own && (it.kind === 'avatar' ? save.profile?.avatar === it.avatar : isEquipped(save, it));
  const equip = (side?: 'us' | 'them') => {
    viewer.update((s) => applyEquip(s, it, side));
    viewer.flash(`Equipado: ${it.name}`);
    onClose();
  };
  return (
    <Modal onClose={onClose} className="sheet item-detail">
      <div className="detail-head">
        <h3>{it.name}</h3>
        <RarityTag rarity={it.rarity} />
      </div>
      <PreviewTable it={it} save={save} />
      {it.desc && <p className="small muted">{it.desc}</p>}
      {own ? (
        <p className="li-have"><CheckCircle size={16} weight="fill" /> Você tem</p>
      ) : secret ? (
        <p className="li-exclusive"><Sparkle size={14} weight="fill" /> Exclusivo</p>
      ) : (
        <div className="locked-info">
          <p className="li-locked"><LockSimple size={14} weight="bold" /> Você não tem</p>
          {how && <ul className="li-how small">{how.map((h) => <li key={h}>{h}</li>)}</ul>}
        </div>
      )}
      <div className="modal-actions wrap">
        {own && it.kind === 'team' ? (
          <>
            <button className="btn primary" onClick={() => equip('us')}>No meu time</button>
            <button className="btn secondary" onClick={() => equip('them')}>Nos adversários</button>
          </>
        ) : own && it.kind !== 'phrases' ? (
          <button className="btn primary" disabled={inUse} onClick={() => equip()}>{inUse ? 'Em uso' : 'Equipar'}</button>
        ) : null}
        <button className="btn link" onClick={onClose}>Fechar</button>
      </div>
    </Modal>
  );
}
