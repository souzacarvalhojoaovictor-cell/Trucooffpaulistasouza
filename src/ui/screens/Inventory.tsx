import { eventPhase } from '../../state/event';
import { CheckCircle, Clock, LockSimple, Sparkle, Star, Storefront } from '@phosphor-icons/react';
import { useState } from 'react';
import { shopAvailability, collectionProgress, isOwned, itemsOf, RARITY_ORDER, THEMES, type ItemKind, type ShopItem } from '../../state/catalog';
import { activeSetBonus, equipTheme, isEquipped, themeProgress } from '../../state/themes';
import { KitIcon } from '../cardArt';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Coins, Modal, RarityTag } from '../common';
import { KitBuilder, PreviewTable } from './ItemPreview';
import { countdown, ShelfItem } from './Shop';

interface Props {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  onBack: () => void;
  onShop: (focus: string) => void;
  onJourney: (level?: number) => void;
  flash: (t: string) => void;
}

export function Inventory({ save, update, onBack, onShop, onJourney, flash }: Props) {
  const [tab, setTab] = useState<ItemKind | 'colecoes'>('avatar');
  const [open, setOpen] = useState<ShopItem | null>(null);
  const [builder, setBuilder] = useState<string | null>(null);
  const eq = save.equipped;
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  // coleção: todos os itens do jogo; os seus primeiro, depois por raridade
  const items = (tab === 'colecoes' ? [] : itemsOf(tab)).sort(
    (a, b) => Number(has(b)) - Number(has(a)) || RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.price - b.price,
  );
  const prog = collectionProgress(save.owned);
  const cur = prog.byKind.find((k) => k.kind === tab) ?? { label: 'Coleções', have: 0, total: 0 };
  const bonus = activeSetBonus(save);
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
        <button role="tab" aria-selected={tab === 'colecoes'} className={`chip theme-chip ${tab === 'colecoes' ? 'on' : ''}`} onClick={() => setTab('colecoes')}>
          Coleções <small className="tabnum">{THEMES.length}</small>
        </button>
        {prog.byKind.map((c) => (
          <button key={c.kind} role="tab" aria-selected={tab === c.kind} className={`chip ${tab === c.kind ? 'on' : ''} ${c.have === c.total ? 'done' : ''}`} onClick={() => setTab(c.kind)}>
            {c.label} <small className="tabnum">{c.have}/{c.total}</small>
          </button>
        ))}
      </div>
      {tab === 'colecoes' && (
        <div className="theme-list">
          {THEMES.map((t) => {
            const p = themeProgress(save, t.id);
            const on = bonus?.id === t.id;
            return (
              <section key={t.id} className={`theme-card theme-${t.id} ${on ? 'bonus-on' : ''}`} style={{ ['--th' as string]: t.color }}>
                <div className="theme-head">
                  <span className="theme-icon">
                    <KitIcon name={t.icon} color={t.color} size={34} />
                  </span>
                  <div>
                    <b>{t.name}</b>
                    <small className="tabnum">
                      {p.have}/{p.total} peças
                    </small>
                  </div>
                  <button className="btn small primary" disabled={!p.have} onClick={() => { update((s) => equipTheme(s, t.id)); flash(`Conjunto ${t.name} equipado`); }}>
                    Equipar conjunto
                  </button>
                </div>
                <div className="coll-bar thin">
                  <i style={{ width: pct(p.have, p.total) }} />
                </div>
                <div className="shelf grid theme-pieces">
                  {p.items.map((it) => {
                    const own = has(it);
                    return (
                      <ShelfItem
                        key={it.id}
                        it={it}
                        save={save}
                        locked={!own}
                        wish={!own && save.wishlist.includes(it.id)}
                        onOpen={() => setOpen(it)}
                        footer={
                          !own ? (
                            <span className="small muted">
                              <LockSimple size={12} weight="bold" /> Não tem
                            </span>
                          ) : isEquipped(save, it) ? (
                            <span className="small ok">
                              <CheckCircle size={12} weight="fill" /> Em uso
                            </span>
                          ) : (
                            <span className="small">Usar</span>
                          )
                        }
                      />
                    );
                  })}
                </div>
                <p className={`theme-bonus small ${on ? 'on' : ''}`}>
                  <Sparkle size={14} weight="fill" /> <b>Bônus de conjunto completo{on ? ' (ativo!)' : ''}:</b> {t.bonus}
                </p>
              </section>
            );
          })}
        </div>
      )}
      {tab !== 'colecoes' && <div className="coll-line small">
        <span>
          {cur.label} {cur.have}/{cur.total}
        </span>
        <div className="coll-bar thin">
          <i style={{ width: pct(cur.have, cur.total) }} />
        </div>
      </div>}
      {tab === 'avatar' && <p className="small muted center">Toque num avatar liberado para usar. Os bloqueados se desbloqueiam na loja.</p>}
      <div className="shelf grid">
        {items.map((it) => {
          if (!has(it))
            return (
              <ShelfItem
                key={it.id}
                it={it}
                save={save}
                locked
                wish={save.wishlist.includes(it.id)}
                onOpen={() => setOpen(it)}
                footer={
                  it.event ? (
                    <span className="small jx-foot ev-foot">{eventLabel()}</span>
                  ) : it.journey ? (
                    <span className="small jx-foot">{it.journey.level ? `Jornada · Fase ${it.journey.level}` : `Jornada · ${it.journey.stars}★`}</span>
                  ) : (
                  <span className="small muted">
                    <LockSimple size={12} weight="bold" /> Não tem
                  </span>
                  )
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
          {!has(open) && open.event ? <EventLocked it={open} /> : !has(open) && open.journey ? <JourneyLocked it={open} onGo={() => onJourney(open.journey!.level)} /> : !has(open) && <LockedInfo it={open} save={save} onShop={() => onShop(open.id)} onWish={() => {
            const on = save.wishlist.includes(open.id);
            update((s) => ({ ...s, wishlist: on ? s.wishlist.filter((x) => x !== open.id) : [...s.wishlist, open.id] }));
            flash(on ? 'Saiu da lista de desejos' : 'Na lista de desejos: avisaremos na loja');
          }} />}
          <div className="modal-actions wrap">
            {!has(open) ? null : open.kind === 'team' ? (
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

/** Item exclusivo da Jornada: selo com a fase e atalho para o mapa. */
/** Rótulo das peças de evento que o jogador não tem: no evento, onde ganhar; depois, "Evento passado". */
function eventLabel(): string {
  return eventPhase() === 'fora' ? 'Evento passado · pode voltar no próximo ano' : 'Missão do Evento de Natal';
}

function EventLocked({ it }: { it: ShopItem }) {
  const on = eventPhase() !== 'fora';
  return (
    <div className="locked-info journey-locked">
      <p className="jx-seal">
        <LockSimple size={14} weight="bold" /> {on ? it.exclusive : 'Evento passado · pode voltar no próximo ano'}
      </p>
      <p className="small muted">{on ? 'Peça do evento: ganhe nas missões do banner de Natal no menu. Não sai na loja nem em baús.' : 'Peças de evento não ficam na loja nem nos baús fora da temporada.'}</p>
    </div>
  );
}

function JourneyLocked({ it, onGo }: { it: ShopItem; onGo: () => void }) {
  return (
    <div className="locked-info journey-locked">
      <p className="jx-seal">
        <LockSimple size={14} weight="bold" /> {it.exclusive}
      </p>
      <p className="small muted">Não sai na loja nem em sorteios: só vencendo na Jornada.</p>
      <div className="modal-actions wrap">
        <button className="btn gold" onClick={onGo}>
          {it.journey?.level ? 'Ir para a fase' : 'Ver baús no mapa'}
        </button>
      </div>
    </div>
  );
}

/** Ficha de um item que o jogador ainda não tem: preço, tema, onde está à venda e "Quero esse". */
function LockedInfo({ it, save, onShop, onWish }: { it: ShopItem; save: SaveData; onShop: () => void; onWish: () => void }) {
  const now = new Date();
  const where = shopAvailability(it.id, now);
  const theme = it.set ? THEMES.find((t) => t.id === it.set) : undefined;
  const wished = save.wishlist.includes(it.id);
  return (
    <div className="locked-info">
      <div className="li-row">
        <span>
          <Coins n={it.price} />
        </span>
        {theme && (
          <span className="li-theme" style={{ ['--th' as string]: theme.color }}>
            Coleção {theme.name}
          </span>
        )}
      </div>
      {where ? (
        <p className="li-where on">
          <Storefront size={16} weight="duotone" /> {where.kind === 'dia' ? 'Na loja diária' : 'Na loja semanal'}
          <span className="muted">
            <Clock size={12} weight="bold" /> mais {countdown(where.ends, now)}
          </span>
        </p>
      ) : (
        <p className="li-where muted">
          <LockSimple size={14} weight="bold" /> Fora da loja no momento
        </p>
      )}
      <div className="modal-actions wrap">
        {where && (
          <button className="btn gold" onClick={onShop}>
            Ver na loja
          </button>
        )}
        <button className={`btn ${wished ? 'secondary' : 'primary'}`} onClick={onWish}>
          <Star size={16} weight={wished ? 'fill' : 'bold'} /> {wished ? 'Na lista' : 'Quero esse'}
        </button>
      </div>
    </div>
  );
}
