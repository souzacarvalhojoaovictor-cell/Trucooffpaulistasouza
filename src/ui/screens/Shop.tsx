import { Backpack, CalendarBlank, Clock, Sparkle } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { sound } from '../../audio/sound';
import { isOwned, nextRotation, RARITY, rotatingShop, type ShopItem, type ShopRotation } from '../../state/catalog';
import type { SaveData } from '../../state/store';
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
export function ShelfItem({
  it,
  save,
  onOpen,
  footer,
  sold,
  locked,
}: {
  it: ShopItem;
  save: SaveData;
  onOpen: () => void;
  footer: React.ReactNode;
  sold?: boolean;
  locked?: boolean;
}) {
  return (
    <button
      className={`shelf-item r-${it.rarity} ${it.animated ? 'is-animated' : ''} ${sold ? 'sold' : ''} ${locked ? 'locked' : ''}`}
      style={{ ['--rar' as string]: RARITY[it.rarity].color }}
      onClick={onOpen}
    >
      {sold && <span className="sold-stamp">COMPRADO</span>}
      <span className="shelf-preview">
        <ItemThumb it={it} save={save} />
      </span>
      <span className="shelf-name">{it.name}</span>
      <RarityTag rarity={it.rarity} />
      <span className="shelf-foot">{footer}</span>
    </button>
  );
}

/** "5h 12min" / "2d 5h" até a próxima troca. */
export function countdown(to: Date, now = new Date()): string {
  const min = Math.max(1, Math.ceil((to.getTime() - now.getTime()) / 60000));
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}min` : `${m}min`;
}

export function Shop({ save, update, onBack, onInventory, flash }: Props) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(t);
  }, []);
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
  const priceTag = (it: ShopItem) => (has(it) ? <span className="small muted">Já é seu</span> : <Coins n={it.price} />);
  const section = (kind: ShopRotation) => (
    <section className={`rot rot-${kind}`} key={kind}>
      <div className="rot-head">
        <h3 className="shelf-title">
          {kind === 'dia' ? <Sparkle size={18} weight="duotone" /> : <CalendarBlank size={18} weight="duotone" />}
          {kind === 'dia' ? 'Loja do dia' : 'Loja da semana'}
        </h3>
        <span className="rot-timer">
          <Clock size={14} weight="bold" /> Nova loja em {countdown(nextRotation(kind, now), now)}
        </span>
      </div>
      <div className="shelf grid">
        {rotatingShop(kind, now).map((it) => (
          <ShelfItem key={it.id} it={it} save={save} sold={has(it)} onOpen={() => setOpen(it)} footer={priceTag(it)} />
        ))}
      </div>
    </section>
  );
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

      {section('dia')}
      {section('semana')}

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
              <>
                <button className="btn" onClick={onInventory}>
                  Ver no inventário
                </button>
                <button className="btn gold" disabled>
                  Comprado
                </button>
              </>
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
