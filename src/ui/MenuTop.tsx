import { myAvatarId } from '../avatar/v2/save';
import { ChestArt } from './chestArt';
import { GiftArt } from './screens/GiftBar';
/** Pedido 75: faixa fina do topo do menu — avatar+nome (Perfil) · 🔥 sequência · moedas · engrenagem. */
import { Crown, Fire, GearSix } from '@phosphor-icons/react';
import { hasDailyCrown } from '../state/cloud';
import { localDate, type SaveData } from '../state/store';
import { Avatar, Coins } from './common';
import { mythicGlowClass } from './mythicShowcase';
import { useLayoutEffect, useRef } from 'react';

/**
 * Pedido 147: o nome nunca quebra no meio de uma palavra e nunca fica minúsculo.
 * Diminui um pouco (até 18 px); com várias palavras, quebra entre elas (2 linhas, até 17 px);
 * se ainda não couber, reticências só no fim.
 */
function useFitName(dep: unknown[]) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.classList.remove('wrap', 'ellip');
      const wide = () => el.scrollWidth > el.clientWidth + 0.5;
      const tall = () => el.scrollHeight > el.clientHeight + 0.5;
      let fs = 24;
      el.style.fontSize = fs + 'px';
      while (fs > 18 && wide()) el.style.fontSize = --fs + 'px';
      if (!wide()) return;
      if (/\s/.test((el.textContent ?? '').trim())) {
        el.classList.add('wrap');
        fs = 20;
        el.style.fontSize = fs + 'px';
        while (fs > 17 && (wide() || tall())) el.style.fontSize = --fs + 'px';
        if (!wide() && !tall()) return;
        el.classList.remove('wrap');
      }
      el.style.fontSize = '18px';
      el.classList.add('ellip');
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => undefined);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dep);
  return ref;
}

export function MenuTop({ save, streakDay, onProfile, onStreak, onSettings, onChests, dailyReady, onDaily, gifts = 0, onGifts }: { dailyReady?: boolean; onDaily?: () => void; gifts?: number; onGifts?: () => void; save: SaveData; streakDay: number | null; onProfile: () => void; onStreak: () => void; onSettings: () => void; onChests?: () => void }) {
  const nameRef = useFitName([save.profile?.name]);
  if (!save.profile) return null;
  const streak = streakDay ?? save.loginStreak?.day ?? 0;
  const glow = mythicGlowClass(Object.values(save.equipped).filter((v): v is string => typeof v === 'string').concat(`avatar:${save.profile.avatar}`));
  return (
    <div className="menu-top two-rows">
      {/* pedido 147: linha 1 = avatar + nome grandes e engrenagem; linha 2 = status (foguinho, baú, presente, moedas) */}
      <div className="mt-row1">
        <button className="mt-me" onClick={onProfile} aria-label="Perfil">
          <span className="topbar-av">
            <Avatar id={myAvatarId(save)} size={52} frame={save.equipped.frame} className={glow} />
            {hasDailyCrown(localDate()) && (
              <i className="daily-crown" title="1º lugar no desafio de hoje">
                <Crown size={14} weight="fill" />
              </i>
            )}
          </span>
          <b className="mt-name" ref={nameRef}>{save.profile.name}</b>
        </button>
        <button className="mt-gear" onClick={onSettings} aria-label="Configurações">
          <GearSix size={32} weight="duotone" />
        </button>
      </div>
      <div className="mt-row2">
        {/* pedido 149: o foguinho sempre aparece (com a sequência atual, mesmo antes de resgatar o dia) */}
        <button className="mt-streak" onClick={onStreak} aria-label={`Sequência de ${streak} dias`}>
          <Fire size={30} weight="fill" /> {streak}
        </button>
        {onChests && (
          <button className={`mt-chests ${save.chests.length ? '' : 'empty'}`} onClick={onChests} aria-label={save.chests.length ? `${save.chests.length} baús guardados` : 'Nenhum baú guardado'}>
            <ChestArt tier={save.chests.length ? 'raro' : 'comum'} size={40} />
            {save.chests.length > 0 && <b className="mt-chest-count">{save.chests.length}</b>}
          </button>
        )}
        {gifts > 0 && onGifts && (
          <button className="mt-gift" onClick={onGifts} aria-label={gifts > 1 ? `${gifts} presentes para resgatar` : 'Presente para resgatar'}>
            <GiftArt size={40} />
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
      </div>
    </div>
  );
}
