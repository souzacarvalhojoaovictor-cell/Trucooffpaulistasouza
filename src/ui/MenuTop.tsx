/** Pedido 75: faixa fina do topo do menu — avatar+nome (Perfil) · 🔥 sequência · moedas · engrenagem. */
import { Crown, Fire, GearSix } from '@phosphor-icons/react';
import { hasDailyCrown } from '../state/cloud';
import { localDate, type SaveData } from '../state/store';
import { Avatar, Coins } from './common';
import { mythicGlowClass } from './mythicShowcase';

export function MenuTop({ save, streakDay, onProfile, onStreak, onSettings }: { save: SaveData; streakDay: number | null; onProfile: () => void; onStreak: () => void; onSettings: () => void }) {
  if (!save.profile) return null;
  const glow = mythicGlowClass(Object.values(save.equipped).filter((v): v is string => typeof v === 'string').concat(`avatar:${save.profile.avatar}`));
  return (
    <div className="menu-top">
      <button className="mt-me" onClick={onProfile} aria-label="Perfil">
        <span className="topbar-av">
          <Avatar id={save.profile.avatar} size={34} frame={save.equipped.frame} className={glow} />
          {hasDailyCrown(localDate()) && (
            <i className="daily-crown" title="1º lugar no desafio de hoje">
              <Crown size={14} weight="fill" />
            </i>
          )}
        </span>
        <b className="mt-name">{save.profile.name}</b>
      </button>
      <span className="spacer" />
      {streakDay !== null && (
        <button className="mt-streak" onClick={onStreak} aria-label={`Sequência de ${streakDay} dias`}>
          <Fire size={16} weight="fill" /> {streakDay}
        </button>
      )}
      <Coins n={save.coins} pill />
      <button className="mt-gear" onClick={onSettings} aria-label="Configurações">
        <GearSix size={24} weight="duotone" />
      </button>
    </div>
  );
}
