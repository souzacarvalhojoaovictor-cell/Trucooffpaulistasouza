import { useState } from 'react';
import { sound } from '../../audio/sound';
import { AVATAR_ITEMS, BACKS, FRAMES, PHRASE_PACK, TABLES, type ShopItem } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { CardBack } from '../CardView';
import { Avatar, Coins } from '../common';

type Tab = 'back' | 'table' | 'avatar' | 'extra';

export function Shop({ save, update, onBack, flash }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; flash: (t: string) => void }) {
  const [tab, setTab] = useState<Tab>('back');
  const owned = new Set(save.owned);
  const buy = (it: ShopItem) => {
    if (owned.has(it.id)) return;
    if (save.coins < it.price) {
      flash('Moedas insuficientes');
      return;
    }
    update((s) => ({ ...s, coins: s.coins - it.price, owned: [...s.owned, it.id] }));
    sound.play('coins');
    flash(`Comprado: ${it.name}`);
  };
  const equip = (it: ShopItem) => {
    if (it.kind === 'back' || it.kind === 'table' || it.kind === 'frame') update((s) => ({ ...s, equipped: { ...s.equipped, [it.kind]: it.id } }));
    if (it.kind === 'avatar' && it.avatar) update((s) => ({ ...s, profile: s.profile ? { ...s.profile, avatar: it.avatar! } : s.profile }));
  };
  const isEquipped = (it: ShopItem) =>
    (it.kind === 'back' && save.equipped.back === it.id) ||
    (it.kind === 'table' && save.equipped.table === it.id) ||
    (it.kind === 'frame' && save.equipped.frame === it.id) ||
    (it.kind === 'avatar' && save.profile?.avatar === it.avatar);
  const items: ShopItem[] = tab === 'back' ? BACKS : tab === 'table' ? TABLES : tab === 'avatar' ? AVATAR_ITEMS : [...FRAMES, PHRASE_PACK];
  return (
    <div className="screen">
      <Header title="Loja" onBack={onBack} />
      <p className="center">
        Saldo: <Coins n={save.coins} />
      </p>
      <p className="center small muted">Só cosméticos: nada aqui dá vantagem no jogo.</p>
      <div className="tabs" role="tablist">
        {([
          ['back', 'Versos'],
          ['table', 'Mesas'],
          ['avatar', 'Avatares'],
          ['extra', 'Extras'],
        ] as [Tab, string][]).map(([t, l]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {l}
          </button>
        ))}
      </div>
      <div className="shop-grid">
        {items.map((it) => {
          const has = owned.has(it.id) || it.price === 0;
          const eq = isEquipped(it);
          return (
            <div key={it.id} className={`shop-item ${eq ? 'equipped' : ''}`}>
              <div className="shop-preview">
                {it.kind === 'back' && <CardBack back={it.id} style={{ width: 56 }} />}
                {it.kind === 'table' && <div className="table-swatch" style={{ background: it.css }} />}
                {it.kind === 'avatar' && it.avatar && <Avatar id={it.avatar} size={64} />}
                {it.kind === 'frame' && save.profile && <Avatar id={save.profile.avatar} size={60} frame={it.id} />}
                {it.kind === 'phrases' && <div className="phr-preview">💬 “Marreco!”</div>}
              </div>
              <span className="shop-name">{it.name}</span>
              {!has ? (
                <button className="btn small gold" disabled={save.coins < it.price} onClick={() => buy(it)}>
                  <Coins n={it.price} />
                </button>
              ) : it.kind === 'phrases' ? (
                <span className="small muted">Liberado</span>
              ) : eq ? (
                <span className="small ok">Em uso</span>
              ) : (
                <button className="btn small" onClick={() => equip(it)}>
                  Usar
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
