import { Coins, Gift } from '@phosphor-icons/react';
import { useState, type CSSProperties } from 'react';
import { sound } from '../../audio/sound';
import { CATEGORIES, RARITY, type ShopItem } from '../../state/catalog';
import { applyGift, checkGiftCode, type GlobalClaim } from '../../state/gifts';
import { claimGlobalCode, cloudConfigured, getSession } from '../../state/cloud';
import type { SaveData } from '../../state/store';
import { Modal, RarityTag } from '../common';
import { ItemThumb } from './ItemPreview';
import { DamaGift, equipAll, keepDamaNote } from './DamaGift';
import { NatalGift } from './NatalGift';
import type { ChestTier } from '../../state/chests';

/** "Resgatar código": campo do código e, se válido, o presente abrindo com os itens. */
export function RedeemModal({ save, update, onClose }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onClose: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<ShopItem[] | null>(null);
  const [opened, setOpened] = useState(false);
  const [coins, setCoins] = useState(0);
  /** Mensagem engraçada do "Pidão", mostrada antes do presente. */
  const [joke, setJoke] = useState<string | null>(null);
  const [stamp, setStamp] = useState<[string, string]>(['PIDÃO', 'CERTIFICADO']);
  /** Pedido 70: presente Primeira Dama (envelope em tela cheia). */
  const [dama, setDama] = useState<{ items: ShopItem[]; message: string } | null>(null);
  /** Pedidos 272/273: presente de Natal (folha vermelha com a mensagem formada pela neve). */
  const [natal, setNatal] = useState<{ items: ShopItem[]; message: string; coins: number; chests: ChestTier[] } | null>(null);
  const submit = async () => {
    setBusy(true);
    setError('');
    // código único no jogo inteiro: trava na nuvem com a conta logada
    const claim: GlobalClaim = async (hash) => {
      const ses = getSession();
      if (!cloudConfigured() || !ses || !navigator.onLine) return 'offline';
      return claimGlobalCode(hash, ses.username);
    };
    const r = await checkGiftCode(save, code, undefined, claim, getSession()?.username);
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    update((s) => applyGift(s, r));
    if (r.natal) {
      setNatal({ items: r.items, message: r.message ?? 'Feliz Natal!', coins: r.coins, chests: r.chests ?? [] });
      return;
    }
    if (r.dama) {
      setDama({ items: r.items, message: r.message ?? '' });
      keepDamaNote(r.message ?? '');
      return;
    }
    setItems(r.items);
    setCoins(r.coins);
    if (r.message) setJoke(r.message);
    if (r.stamp) setStamp(r.stamp);
  };
  const open = () => {
    if (opened) return;
    setOpened(true);
    sound.play('legend');
  };
  const label = (it: ShopItem) => CATEGORIES.find((c) => c.kind === it.kind)?.label ?? '';
  if (natal) return <NatalGift message={natal.message} items={natal.items} coins={natal.coins} chests={natal.chests} save={save} onClose={onClose} />;
  if (dama)
    return (
      <DamaGift
        items={dama.items}
        message={dama.message}
        save={save}
        onEquipAll={() => {
          update((s) => equipAll(s, dama.items));
          onClose();
        }}
        onClose={onClose}
      />
    );
  return (
    <Modal onClose={onClose} className="sheet redeem">
      {items && joke ? (
        <div className="pidao-joke">
          <span className={`pidao-stamp ${stamp[0] === 'MÍTICO' ? 'stamp-mythic' : ''}`}>
            {stamp[0]}
            <small>{stamp[1]}</small>
          </span>
          <p>{joke}</p>
          <div className="modal-actions">
            <button className="btn gold" onClick={() => setJoke(null)}>
              Abrir o presente
            </button>
          </div>
        </div>
      ) : !items ? (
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
          <h3>{opened ? `Você ganhou ${items.length} itens${coins ? ` e ${coins} moedas` : ''}!` : 'Um presente para você!'}</h3>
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
              {coins > 0 && (
                <div className="gift-item gift-coins" style={{ ['--rar' as string]: '#f2c14e', ['--k' as string]: items.length } as CSSProperties}>
                  <span className="shelf-preview gift-coin-icon">
                    <Coins size={40} weight="duotone" />
                  </span>
                  <small className="muted">Moedas</small>
                  <b>+{coins}</b>
                </div>
              )}
            </div>
          )}
          {opened && (
            <div className="modal-actions">
              <button className="btn primary" onClick={onClose}>
                Ver na Coleção depois
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
