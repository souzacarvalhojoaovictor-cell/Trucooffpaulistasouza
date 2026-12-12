import { Backpack, Sparkle } from '@phosphor-icons/react';
import { useState } from 'react';
import { sound } from '../../audio/sound';
import { CATEGORIES, dailyHighlights, isOwned, itemsOf, RARITY, RARITY_ORDER, type ItemKind, type ShopItem } from '../../state/catalog';
import { localDate, type SaveData } from '../../state/store';
import { Header } from '../App';
import { Coins, Modal, RarityTag } from '../common';
import { ItemThumb, KitBuilder, PreviewTable } from './ItemPreview';

interface Props {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  onBack: () => void;
  onInventory: () => void;
  flash: (t: string) => void;
}

/** Cartão de item na prateleira, com a borda da raridade. */
export function ShelfItem({ it, save, onOpen, footer }: { it: ShopItem; save: SaveData; onOpen: () => void; footer: React.ReactNode }) {
  return (
    <button className={`shelf-item r-${it.rarity} ${it.animated ? 'is-animated' : ''}`} style={{ ['--rar' as string]: RARITY[it.rarity].color }} onClick={onOpen}>
      <span className="shelf-preview">
        <ItemThumb it={it} save={save} />
      </span>
      <span className="shelf-name">{it.name}</span>
      <RarityTag rarity={it.rarity} />
      <span className="shelf-foot">{footer}</span>
    </button>
  );
}

export function Shop({ save, update, onBack, onInventory, flash }: Props) {
  const [tab, setTab] = useState<ItemKind>('avatar');
  const [open, setOpen] = useState<ShopItem | null>(null);
  const [builder, setBuilder] = useState<string | null>(null);
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  const buy = (it: ShopItem) => {
    if (has(it)) return;
    if (save.coins < it.price) {
      flash('Moedas insuficientes');
      return;
    }
    update((s) => ({ ...s, coins: s.coins - it.price, owned: [...s.owned, it.id] }));
    sound.play('coins');
    flash(`Comprado: ${it.name}`);
    if (it.kind === 'kit') setBuilder(it.id);
    setOpen(null);
  };
  const items = itemsOf(tab)
    .filter((i) => i.price > 0)
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.price - b.price);
  const highlights = dailyHighlights(localDate());
  const priceTag = (it: ShopItem) => (has(it) ? <span className="small ok">No inventário</span> : <Coins n={it.price} />);
  return (
    <div className="screen shop">
      <Header title="Loja" onBack={onBack} />
      <div className="shop-top">
        <span>
          Saldo: <Coins n={save.coins} pill />
        </span>
        <button className="btn small secondary" onClick={onInventory}>
          <Backpack size={18} weight="duotone" /> Inventário
        </button>
      </div>
      <p className="center small muted">Só cosméticos: nada aqui dá vantagem no jogo.</p>

      <h3 className="shelf-title">
        <Sparkle size={18} weight="duotone" /> Destaques do dia
      </h3>
      <div className="shelf highlights-row">
        {highlights.map((it) => (
          <ShelfItem key={it.id} it={it} save={save} onOpen={() => setOpen(it)} footer={priceTag(it)} />
        ))}
      </div>

      <div className="cat-chips" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.kind} role="tab" aria-selected={tab === c.kind} className={`chip ${tab === c.kind ? 'on' : ''}`} onClick={() => setTab(c.kind)}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="shelf grid">
        {items.map((it) => (
          <ShelfItem key={it.id} it={it} save={save} onOpen={() => setOpen(it)} footer={priceTag(it)} />
        ))}
      </div>

      {open && (
        <Modal onClose={() => setOpen(null)} className="sheet item-detail">
          <div className="detail-head">
            <h3>{open.name}</h3>
            <RarityTag rarity={open.rarity} />
          </div>
          {open.desc && <p className="small muted">{open.desc}</p>}
          <PreviewTable it={open} save={save} />
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setOpen(null)}>
              Fechar
            </button>
            {has(open) ? (
              <button className="btn primary" onClick={onInventory}>
                No inventário
              </button>
            ) : (
              <button className="btn gold" disabled={save.coins < open.price} onClick={() => buy(open)}>
                Comprar · <Coins n={open.price} />
              </button>
            )}
          </div>
        </Modal>
      )}
      {builder && (
        <KitBuilder
          kitId={builder}
          save={save}
          onClose={() => setBuilder(null)}
          onSave={(map) => {
            update((s) => ({ ...s, kitMaps: { ...s.kitMaps, [builder]: map }, equipped: { ...s.equipped, kit: builder } }));
            setBuilder(null);
            flash('Kit montado e equipado');
          }}
        />
      )}
    </div>
  );
}
