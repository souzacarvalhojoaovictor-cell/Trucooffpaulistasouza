import { GiftIcon } from './GiftBar';
import { useState } from 'react';
import { itemById, ownedAvatars } from '../../state/catalog';
import { purchaseHistory } from '../../state/acq';
import { DevPanel, isDev } from './DevPanel';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { FloatingDecor } from '../design';
import { Coins, ProfileTabs } from '../common';
import { AccountPanel } from './Account';
import { summarize } from '../../state/friends';
import { localDate } from '../../state/store';
import { FeaturedPicker, ProfileShowcase } from '../ProfileShowcase';

export function ProfileScreen({ onAvatar2, save, update, onBack, syncNow, flash, onStats, onGiftHistory }: { onAvatar2?: () => void; onGiftHistory?: () => void; onStats?: () => void; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; syncNow: () => Promise<void>; flash: (t: string) => void }) {
  const [name, setName] = useState(save.profile?.name ?? '');
  const [showBuys, setShowBuys] = useState(false);
  const [devTaps, setDevTaps] = useState(0);
  const [dev, setDev] = useState(false);
  const buys = purchaseHistory(save);
  const [picking, setPicking] = useState(false);
  const avatars = ownedAvatars(save.owned);
  const setProfile = (patch: Partial<NonNullable<SaveData['profile']>>) =>
    update((s) => ({ ...s, profile: { ...(s.profile ?? { name: '', avatar: avatars[0], createdAt: new Date().toISOString() }), ...patch } }));
  // pedido 73: o seu perfil é uma vitrine (o seu jogo mostra tudo, inclusive a Primeira Dama, se for sua)
  const me = { ...summarize(save.profile?.name ?? 'Você', save, localDate()), me: true };
  return (
    <div className="screen decor profile-screen">
      <FloatingDecor />
      <Header title="Perfil" onBack={onBack} />
      {onStats && <ProfileTabs on="perfil" onProfile={() => {}} onStats={onStats} />}
      <ProfileShowcase p={me} onPickFeatured={() => setPicking(true)} />
      {/* pedido 169: 5 toques em "Desenvolvedor" abrem o painel (só para a conta souza) */}
      {isDev() && (
        <p className="dev-title" onClick={() => { const n = devTaps + 1; setDevTaps(n >= 5 ? 0 : n); if (n >= 5) setDev(true); }}>Desenvolvedor</p>
      )}
      {dev && <DevPanel onClose={() => setDev(false)} />}
      <AccountPanel save={save} onSynced={(s) => update(() => s)} syncNow={syncNow} flash={flash} />
      <label className="field">
        <span>Nome</span>
        <input
          value={name}
          maxLength={12}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && setProfile({ name: name.trim() })}
        />
      </label>
      {/* pedido 123: histórico dos presentes especiais (Fundador, Primeira Dama...) */}
      {onGiftHistory && (
        <section className="gift-history">
          <h3 className="section-title">Histórico de presentes</h3>
          <button className="btn ghost wide" onClick={onGiftHistory}>
            <GiftIcon size={18} /> Ver presentes recebidos
          </button>
        </section>
      )}
      {/* pedido 168: histórico de compras (item, valor e data), gravado a partir desta versão */}
      <section className="gift-history">
        <h3 className="section-title">Histórico de compras</h3>
        {!buys.length ? (
          <p className="small muted">As compras na loja aparecem aqui (a partir desta versão).</p>
        ) : (
          <>
            <ul className="purchase-list">
              {(showBuys ? buys : buys.slice(0, 5)).map((b) => (
                <li key={b.id}>
                  <span>{itemById(b.id)?.name ?? b.id}{b.pack ? ' (pacote)' : ''}</span>
                  <Coins n={b.price} animate={false} />
                  <span className="pl-date">{new Date(b.at).toLocaleDateString('pt-BR')}</span>
                </li>
              ))}
            </ul>
            {buys.length > 5 && (
              <button className="btn ghost wide" onClick={() => setShowBuys((v) => !v)}>{showBuys ? 'Ver menos' : `Ver todas (${buys.length})`}</button>
            )}
          </>
        )}
      </section>
      {/* pedido 232: no avatar novo a troca de personagem e itens fica só na Coleção > Avatares */}
      <p className="muted center small">{onAvatar2 ? 'Para trocar personagem e itens, vá à Coleção > Perfil > Avatar.' : `Para trocar de avatar, vá à Coleção > Perfil (${avatars.length} ${avatars.length === 1 ? 'liberado' : 'liberados'}).`}</p>
      {picking && <FeaturedPicker save={save} onSave={(ids) => setProfile({ featured: ids })} onClose={() => setPicking(false)} />}
    </div>
  );
}
