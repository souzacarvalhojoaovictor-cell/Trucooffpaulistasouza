import { LockSimple } from '@phosphor-icons/react';
import { useState } from 'react';
import { collectionProgress, isOwned, itemsOf, RARITY_ORDER, type ItemKind, type ShopItem } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Modal, RarityTag } from '../common';
import { KitBuilder, PreviewTable } from './ItemPreview';
import { ShelfItem } from './Shop';

interface Props {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  onBack: () => void;
  flash: (t: string) => void;
}

export function Inventory({ save, update, onBack, flash }: Props) {
  const [tab, setTab] = useState<ItemKind>('avatar');
  const [open, setOpen] = useState<ShopItem | null>(null);
  const [builder, setBuilder] = useState<string | null>(null);
  const eq = save.equipped;
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  // coleção: todos os itens do jogo; os seus primeiro, depois por raridade
  const items = itemsOf(tab).sort(
    (a, b) => Number(has(b)) - Number(has(a)) || RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.price - b.price,
  );
  const prog = collectionProgress(save.owned);
  const cur = prog.byKind.find((k) => k.kind === tab)!;
  const pct = (h: number, t: number) => `${t ? Math.round((h / t) * 100) : 0}%`;

  const equippedLabel = (it: ShopItem): string | null => {
    switch (it.kind) {
      case 'avatar':
        return save.profile?.avatar === it.avatar ? 'Em uso' : null;
      case 'name':
        return eq.nameFx === it.id ? 'Em uso' : null;
      case 'team':
        return eq.teamUs === it.id && eq.teamThem === it.id ? 'Nos dois' : eq.teamUs === it.id ? 'Meu time' : eq.teamThem === it.id ? 'Adversários' : null;
      case 'phrases':
        return 'Liberado';
      default:
        return (eq as unknown as Record<string, string>)[it.kind] === it.id ? 'Em uso' : null;
    }
  };

  const equip = (it: ShopItem, side?: 'us' | 'them') => {
    update((s) => {
      const e = { ...s.equipped };
      if (it.kind === 'avatar') return { ...s, profile: s.profile ? { ...s.profile, avatar: it.avatar! } : s.profile };
      if (it.kind === 'name') e.nameFx = it.id;
      else if (it.kind === 'team') {
        if (side === 'them') e.teamThem = it.id;
        else e.teamUs = it.id;
      } else if (it.kind !== 'phrases') (e as unknown as Record<string, string>)[it.kind] = it.id;
      return { ...s, equipped: e };
    });
    flash(`Equipado: ${it.name}`);
    setOpen(null);
  };

  // avatares gratuitos não são itens da loja: mostra os liberados também
  return (
    <div className="screen inventory">
      <Header title="Inventário" onBack={onBack} />
      <div className="collection-total">
        <div className="coll-line">
          <b>Coleção</b>
          <span className="tabnum">
            {prog.have}/{prog.total}
          </span>
        </div>
        <div className="coll-bar">
          <i style={{ width: pct(prog.have, prog.total) }} />
        </div>
      </div>
      <div className="cat-chips" role="tablist">
        {prog.byKind.map((c) => (
          <button key={c.kind} role="tab" aria-selected={tab === c.kind} className={`chip ${tab === c.kind ? 'on' : ''} ${c.have === c.total ? 'done' : ''}`} onClick={() => setTab(c.kind)}>
            {c.label} <small className="tabnum">{c.have}/{c.total}</small>
          </button>
        ))}
      </div>
      <div className="coll-line small">
        <span>
          {cur.label} {cur.have}/{cur.total}
        </span>
        <div className="coll-bar thin">
          <i style={{ width: pct(cur.have, cur.total) }} />
        </div>
      </div>
      {tab === 'avatar' && <p className="small muted center">Os 12 avatares iniciais ficam em Perfil.</p>}
      <div className="shelf grid">
        {items.map((it) => {
          if (!has(it))
            return (
              <ShelfItem
                key={it.id}
                it={it}
                save={save}
                locked
                onOpen={() => setOpen(it)}
                footer={
                  <span className="small muted">
                    <LockSimple size={12} weight="bold" /> Não tem
                  </span>
                }
              />
            );
          const lab = equippedLabel(it);
          return <ShelfItem key={it.id} it={it} save={save} onOpen={() => setOpen(it)} footer={lab ? <span className="small ok">{lab}</span> : <span className="small">Usar</span>} />;
        })}
      </div>

      {open && (
        <Modal onClose={() => setOpen(null)} className="sheet item-detail">
          <div className="detail-head">
            <h3>{open.name}</h3>
            <RarityTag rarity={open.rarity} />
          </div>
          <PreviewTable it={open} save={save} />
          <div className="modal-actions wrap">
            {!has(open) ? (
              <span className="muted small">
                <LockSimple size={14} weight="bold" /> Ainda não é seu. Fique de olho na loja do dia e da semana.
              </span>
            ) : open.kind === 'team' ? (
              <>
                <button className="btn primary" onClick={() => equip(open, 'us')}>
                  No meu time
                </button>
                <button className="btn secondary" onClick={() => equip(open, 'them')}>
                  Nos adversários
                </button>
              </>
            ) : open.kind === 'phrases' ? (
              <span className="muted small">As frases já aparecem no chat da mesa.</span>
            ) : (
              <button className="btn primary" disabled={equippedLabel(open) === 'Em uso'} onClick={() => equip(open)}>
                {equippedLabel(open) === 'Em uso' ? 'Em uso' : 'Equipar'}
              </button>
            )}
            {has(open) && open.kind === 'kit' && open.designs && (
              <button
                className="btn gold"
                onClick={() => {
                  setBuilder(open.id);
                  setOpen(null);
                }}
              >
                Montar manilhas
              </button>
            )}
            <button className="btn link" onClick={() => setOpen(null)}>
              Fechar
            </button>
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
