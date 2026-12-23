import { FitText } from '../FitText';
import { Backpack, CalendarBlank, Check, Clock, Sparkle, Star, CheckCircle } from '@phosphor-icons/react';
import { ACQ_LABEL, acqOf, noteAcq } from '../../state/acq';
import { useEffect, useState } from 'react';
import { sound } from '../../audio/sound';
import { isOwned, nextRotation, packPrice, RARITY, rotatingShop, weeklyThemeOffer, type ShopItem, type ShopRotation } from '../../state/catalog';
import { KitIcon } from '../cardArt';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Coins, Modal, RarityTag } from '../common';
import { ItemThumb, KitBuilder, PreviewTable } from './ItemPreview';

interface Props {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  onBack: () => void;
  onInventory: () => void;
  /** Item para rolar até ele ao abrir ("Ver na loja"). */
  focus?: string;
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
  wish,
  equipped,
}: {
  it: ShopItem;
  save: SaveData;
  onOpen: () => void;
  footer: React.ReactNode;
  sold?: boolean;
  locked?: boolean;
  wish?: boolean;
  /** Pedido 60: selo "Equipado" no cartão. */
  equipped?: boolean;
}) {
  return (
    <button
      className={`shelf-item r-${it.rarity} ${it.animated ? 'is-animated' : ''} ${sold ? 'sold' : ''} ${locked ? 'locked' : ''} ${equipped ? 'is-equipped' : ''}`}
      style={{ ['--rar' as string]: RARITY[it.rarity].color }}
      onClick={onOpen}
      data-item={it.id}
    >
      {/* pedido 75: comprado = esmaecido com ✓ dourado; equipado = ✓ dourado (sem verde) */}
      {sold && !equipped && (
        <span className="gold-check" aria-label="Comprado">
          <CheckCircle size={18} weight="fill" />
        </span>
      )}
      {equipped && (
        <span className="gold-check equipped" aria-label="Equipado">
          <CheckCircle size={18} weight="fill" /> Equipado
        </span>
      )}
      {wish && (
        <span className="wish-star" aria-label="Na sua lista de desejos">
          <Star size={13} weight="fill" />
        </span>
      )}
      <span className="shelf-preview">
        <ItemThumb it={it} save={save} />
      </span>
      <span className="shelf-name">
        <FitText min={10}>{it.name}</FitText>
      </span>
      <RarityTag rarity={it.rarity} />
      <span className="shelf-foot">{footer}</span>
    </button>
  );
}

/** Pedido 168: item já seu — o valor pago (moedas) com um check discreto, ou a origem quando veio de graça.
 *  Sem registro (compras antigas): preço de catálogo. */
export function PaidTag({ save, it }: { save: SaveData; it: ShopItem }) {
  const a = acqOf(save, it.id);
  const paid = a ? (a.src === 'loja' || a.src === 'pacote' ? a.price : null) : it.price > 0 ? it.price : null;
  return (
    <span className="paid-tag" title={a?.at ? `Desde ${new Date(a.at).toLocaleDateString('pt-BR')}` : undefined}>
      <Check size={11} weight="bold" className="paid-check" aria-hidden />
      {paid !== null ? <Coins n={paid} animate={false} /> : <span className="paid-src">{a ? ACQ_LABEL[a.src] : 'Seu'}</span>}
    </span>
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

export function Shop({ save, update, onBack, onInventory, focus, flash }: Props) {
  useEffect(() => {
    if (!focus) return;
    const el = document.querySelector<HTMLElement>(`.shop [data-item="${focus}"]`);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('focus-pulse');
  }, [focus]);
  const wished = (it: ShopItem) => save.wishlist.includes(it.id) && !isOwned(save.owned, it.id);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(t);
  }, []);
  const [open, setOpen] = useState<ShopItem | null>(null);
  /** Peça aberta a partir de um pacote: só prévia (pacote se compra inteiro). */
  const [fromPack, setFromPack] = useState(false);
  const [builder, setBuilder] = useState<string | null>(null);
  const has = (it: ShopItem) => isOwned(save.owned, it.id);
  const buy = (it: ShopItem) => {
    if (has(it)) return;
    if (save.coins < it.price) {
      flash('Moedas insuficientes');
      return;
    }
    update((s) => noteAcq({ ...s, coins: s.coins - it.price, owned: [...s.owned, it.id] }, [it.id], 'loja', it.price));
    sound.play('coins');
    flash(`Comprado: ${it.name}`);
    if (it.kind === 'kit') setBuilder(it.id);
    setOpen(null);
  };
  const offer = weeklyThemeOffer(now);
  const pack = offer?.kind === 'pacote' ? packPrice(offer.theme.id, save.owned) : null;
  const buyPack = () => {
    if (!offer || !pack || !pack.missing.length) return;
    if (save.coins < pack.price) {
      flash('Moedas insuficientes');
      return;
    }
    update((s) => noteAcq({ ...s, coins: s.coins - pack.price, owned: [...s.owned, ...pack.missing.map((i) => i.id)] }, pack.missing.map((i) => i.id), 'pacote', pack.price / Math.max(1, pack.missing.length)));
    sound.play('coins');
    flash(`Pacote ${offer.theme.name} comprado: ${pack.missing.length} peças`);
  };
  const themeSection = () => offer && (
    <section className="rot rot-tema" style={{ ['--th' as string]: offer.theme.color }}>
      <div className="rot-head">
        <h3 className="shelf-title">
          <KitIcon name={offer.theme.icon} color={offer.theme.color} size={20} />
          {offer.kind === 'pacote' ? `Pacote completo ${offer.theme.name}` : `Destaque do tema: ${offer.theme.name}`}
        </h3>
        <span className="rot-timer">
          <Clock size={14} weight="bold" /> Até {countdown(nextRotation('semana', now), now)}
        </span>
      </div>
      {offer.kind === 'pacote' && pack ? (
        <div className="pack-card">
          <div className="pack-thumbs">
            {offer.items.map((it) => (
              <button key={it.id} className={`pack-thumb r-${it.rarity} ${has(it) ? 'have' : ''}`} style={{ ['--rar' as string]: RARITY[it.rarity].color }} onClick={() => { setFromPack(true); setOpen(it); }} aria-label={it.name}>
                <ItemThumb it={it} save={save} />
              </button>
            ))}
          </div>
          <p className="small muted">
            As {offer.items.length} peças da coleção com ~20% de desconto (de <s>{pack.full}</s>){pack.missing.length < offer.items.length ? '; as que você já tem saem do preço' : ''}. Só se compra o pacote inteiro.
          </p>
          {pack.missing.length ? (
            <button className="btn gold big buy-btn" disabled={save.coins < pack.price} onClick={buyPack}>
              <Coins n={pack.price} animate={false} />
            </button>
          ) : (
            <button className="btn gold big" disabled>
              Coleção completa
            </button>
          )}
        </div>
      ) : (
        <div className="shelf grid">
          {offer.items.map((it) => (
            <ShelfItem key={it.id} it={it} save={save} sold={has(it)} wish={wished(it)} onOpen={() => { setFromPack(false); setOpen(it); }} footer={priceTag(it)} />
          ))}
        </div>
      )}
    </section>
  );
  // pedido 73: com o carimbo COMPRADO, sem o "Já é seu" (redundante)
  const priceTag = (it: ShopItem) => (has(it) ? <PaidTag save={save} it={it} /> : <Coins n={it.price} />);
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
          <ShelfItem key={it.id} it={it} save={save} sold={has(it)} wish={wished(it)} onOpen={() => { setFromPack(false); setOpen(it); }} footer={priceTag(it)} />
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
          <Backpack size={18} weight="duotone" /> Coleção
        </button>
      </div>
      <p className="center small muted">Só cosméticos: nada aqui dá vantagem no jogo.</p>
      {[...rotatingShop('dia', now), ...rotatingShop('semana', now), ...(offer?.items ?? [])].some(wished) && (
        <div className="wish-banner">
          <Star size={16} weight="fill" /> Um item da sua lista chegou!
        </div>
      )}

      {section('dia')}
      {section('semana')}
      {themeSection()}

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
                  Ver na Coleção
                </button>
                <span className="paid-detail"><PaidTag save={save} it={open} /></span>
              </>
            ) : fromPack ? (
              <span className="small muted pack-only">Esta peça faz parte do pacote: compre o pacote inteiro.</span>
            ) : (
              <button className="btn gold buy-btn" disabled={save.coins < open.price} onClick={() => buy(open)}>
                <Coins n={open.price} animate={false} />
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
