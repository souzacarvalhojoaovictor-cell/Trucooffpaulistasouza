import { ChestArt } from './chestArt';
import { GiftIcon } from './screens/GiftBar';
/** Pedido 75: faixa fina do topo do menu — avatar+nome (Perfil) · 🔥 sequência · moedas · engrenagem. */
import { Crown, Fire, GearSix } from '@phosphor-icons/react';
import { hasDailyCrown } from '../state/cloud';
import { localDate, type SaveData } from '../state/store';
import { Avatar, Coins } from './common';
import { mythicGlowClass } from './mythicShowcase';
import { useLayoutEffect, useRef } from 'react';

/** Pedido 143: o nome sempre inteiro — diminui a letra até caber; se ainda não couber, quebra em 2 linhas. */
function useFitName(dep: unknown[]) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.classList.remove('wrap');
      let fs = 19;
      el.style.fontSize = fs + 'px';
      while (fs > 13 && el.scrollWidth > el.clientWidth + 0.5) el.style.fontSize = --fs + 'px';
      if (el.scrollWidth > el.clientWidth + 0.5) {
        el.classList.add('wrap');
        fs = 16;
        el.style.fontSize = fs + 'px';
        while (fs > 11 && el.scrollHeight > el.clientHeight + 0.5) el.style.fontSize = --fs + 'px';
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dep);
  return ref;
}

export function MenuTop({ save, streakDay, onProfile, onStreak, onSettings, onChests, dailyReady, onDaily, gifts = 0, onGifts }: { dailyReady?: boolean; onDaily?: () => void; gifts?: number; onGifts?: () => void; save: SaveData; streakDay: number | null; onProfile: () => void; onStreak: () => void; onSettings: () => void; onChests?: () => void }) {
  const nameRef = useFitName([save.profile?.name, gifts, dailyReady, streakDay]);
  if (!save.profile) return null;
  const glow = mythicGlowClass(Object.values(save.equipped).filter((v): v is string => typeof v === 'string').concat(`avatar:${save.profile.avatar}`));
  return (
    <div className="menu-top">
      <button className="mt-me" onClick={onProfile} aria-label="Perfil">
        <span className="topbar-av">
          <Avatar id={save.profile.avatar} size={44} frame={save.equipped.frame} className={glow} />
          {hasDailyCrown(localDate()) && (
            <i className="daily-crown" title="1º lugar no desafio de hoje">
              <Crown size={14} weight="fill" />
            </i>
          )}
        </span>
        <b className="mt-name" ref={nameRef}>{save.profile.name}</b>
      </button>
      <span className="spacer" />
      {streakDay !== null && (
        <button className="mt-streak" onClick={onStreak} aria-label={`Sequência de ${streakDay} dias`}>
          <Fire size={16} weight="fill" /> {streakDay}
        </button>
      )}
      {onChests && (
        <button className={`mt-chests ${save.chests.length ? '' : 'empty'}`} onClick={onChests} aria-label={save.chests.length ? `${save.chests.length} baús guardados` : 'Nenhum baú guardado'}>
          <ChestArt tier={save.chests.length ? 'raro' : 'comum'} size={31} />
          {save.chests.length > 0 && <b className="mt-chest-count">{save.chests.length}</b>}
        </button>
      )}
      {gifts > 0 && onGifts && (
        <button className="mt-gift" onClick={onGifts} aria-label={gifts > 1 ? `${gifts} presentes para resgatar` : 'Presente para resgatar'}>
          <GiftIcon size={31} />
          <b className="mt-chest-count">{gifts}</b>
        </button>
      )}
      {dailyReady && onDaily ? (
        <button className="mt-coins-daily" onClick={onDaily} aria-label="Resgatar 100 moedas diárias">
          <Coins n={save.coins} pill />
          <b className="mt-plus">+100</b>
        </button>
      ) : (
        <Coins n={save.coins} pill />
      )}
      <button className="mt-gear" onClick={onSettings} aria-label="Configurações">
        <GearSix size={31} weight="duotone" />
      </button>
    </div>
  );
}
