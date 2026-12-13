/**
 * Evento de Natal e Réveillon (pedido 32.1): banner do menu com contagem regressiva,
 * neve, fogos e a tela com as missões do evento e o Chefão de Natal.
 */
import { useEffect, useState } from 'react';
import { CheckCircle, Coins, Crown, Gift, LockSimple, Snowflake, Sparkle } from '@phosphor-icons/react';
import { ChestArt } from '../chestArt';
import { LEVEL_LABEL } from '../App';
import { itemById, themeItems, isOwned } from '../../state/catalog';
import { claimEventMission, claimTrailPrize, EVENT_BOSS_ID, TRAIL_LEVELS, TRAIL_PRIZES, trailPrizeClaimed, trailStars, trailTotal, trailUnlocked, EVENT_MISSIONS, eventEnds, eventPhase, eventState, missionDone, type EventPhase } from '../../state/event';
import type { SaveData } from '../../state/store';
import { BOSSES } from '../../state/journey';
import { Avatar, RarityTag, TopBar } from '../common';
import { Header } from '../App';
import { countdown } from './Shop';
import { ItemThumb } from './ItemPreview';
import { ModifierBadges } from './Journey';
import { sound } from '../../audio/sound';

/** Biscoito de Natal: a "estrela" da Trilha de Natal (desenho game-icons, CC BY 3.0). */
export function Biscoito({ size = 16, on = true, className = '' }: { size?: number; on?: boolean; className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}event/biscoito.png`} width={size} height={size} alt="" className={`biscoito ${on ? 'on' : 'off'} ${className}`} draggable={false} />;
}

/** Neve leve caindo (menu e tela do evento). */
export function Snow({ n = 26 }: { n?: number }) {
  return (
    <div className="ev-snow" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-((i * 1.7) % 9)}s`, animationDuration: `${7 + (i % 5) * 1.3}s`, fontSize: `${8 + (i % 4) * 3}px`, opacity: 0.45 + (i % 3) * 0.18 }} />
      ))}
    </div>
  );
}

/** Fogos de artifício (vitória no Réveillon). */
export function Fireworks({ n = 7 }: { n?: number }) {
  const colors = ['#ffd76a', '#ff6b8a', '#7ad8ff', '#a6ff7a', '#ffffff', '#ff9f43', '#c58aff'];
  return (
    <div className="fireworks" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="fw" style={{ left: `${10 + ((i * 29) % 80)}%`, top: `${12 + ((i * 17) % 40)}%`, color: colors[i % colors.length], animationDelay: `${(i * 0.43) % 2.6}s` }}>
          {Array.from({ length: 12 }, (_, k) => (
            <i key={k} style={{ transform: `rotate(${k * 30}deg)` }} />
          ))}
        </span>
      ))}
    </div>
  );
}

/** Luzinhas de Natal sobre o logo. */
export function LogoLights() {
  return (
    <div className="logo-lights" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} style={{ left: `${3 + i * 7}%`, top: `${Math.abs(Math.sin(i * 0.8)) * 10}px`, animationDelay: `${(i % 4) * 0.35}s` }} className={`ll-${i % 4}`} />
      ))}
    </div>
  );
}

function useNow(ms = 30000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

export function EventBanner({ save, phase, onOpen }: { save: SaveData; phase: EventPhase; onOpen: () => void }) {
  const now = useNow();
  const ends = eventEnds(now);
  const st = eventState(save, now);
  const done = EVENT_MISSIONS.filter((m) => m.phase === 'natal' && st.claimed.includes(m.id)).length;
  return (
    <button className={`event-banner ev-${phase}`} onClick={onOpen}>
      <span className="eb-icon" aria-hidden>{phase === 'reveillon' ? <Sparkle size={26} weight="fill" /> : <Snowflake size={26} weight="bold" />}</span>
      <span className="eb-text">
        <b>{phase === 'reveillon' ? 'Réveillon no Boteco' : 'Natal no Boteco'}</b>
        <small>
          {done}/10 peças · {phase === 'natal' ? `Réveillon em ${countdown(ends.natal, now)}` : `acaba em ${countdown(ends.fim, now)}`}
        </small>
      </span>
      <span className="eb-go">Ver evento</span>
    </button>
  );
}

export function EventScreen({ save, update, flash, onBack, onPlay }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; flash: (t: string) => void; onBack: () => void; onPlay: (id: number) => void }) {
  const now = useNow();
  const phase = eventPhase(now);
  const st = eventState(save, now);
  const ends = eventEnds(now);
  const kitOwned = save.owned.includes('kit:natal');
  const total = trailTotal(st);
  const claimPrize = (n: number) => {
    const r = claimTrailPrize(save, n);
    if (!r.prize) return;
    update((s) => claimTrailPrize(s, n).save);
    sound.play('coins');
    flash(`Prêmio de ${n} biscoitos: ${r.prize.item && r.coins >= 300 ? `${r.prize.label} (já tinha: +${r.coins} moedas)` : r.prize.label}`);
  };
  const natal = EVENT_MISSIONS.filter((m) => m.phase === 'natal');
  const rev = EVENT_MISSIONS.filter((m) => m.phase === 'reveillon');
  const have = themeItems('natal').filter((i) => isOwned(save.owned, i.id)).length;

  const claim = (id: string) => {
    const r = claimEventMission(save, id);
    if (!r.item && !r.coins) return;
    update((s) => claimEventMission(s, id).save);
    sound.play('coins');
    flash(`Você ganhou: ${r.item ? itemById(r.item)?.name ?? r.item : `${r.coins} moedas`}${r.chest ? ' · e um Baú Lendário!' : ''}`);
  };

  const row = (m: (typeof EVENT_MISSIONS)[number], locked: boolean) => {
    const it = m.item ? itemById(m.item) : undefined;
    const p = st.progress[m.id] ?? 0;
    const ok = missionDone(st, m);
    const claimed = st.claimed.includes(m.id);
    return (
      <li key={m.id} className={`ev-mission ${claimed ? 'claimed' : ok ? 'ready' : ''} ${locked ? 'locked' : ''}`}>
        <span className="evm-thumb">
          {it ? <ItemThumb it={it} save={save} /> : <Coins size={30} weight="duotone" className="evm-coins" />}
        </span>
        <span className="evm-body">
          <b>{m.text}</b>
          <small>
            {it ? (
              <>
                {it.name} <RarityTag rarity={it.rarity} />
              </>
            ) : (
              `${m.coins} moedas`
            )}
          </small>
          <span className="evm-bar" aria-hidden>
            <i style={{ width: `${(p / m.target) * 100}%` }} />
          </span>
        </span>
        {claimed ? (
          <span className="evm-done">
            <CheckCircle size={22} weight="fill" /> Ganho
          </span>
        ) : locked ? (
          <span className="evm-lock">
            <LockSimple size={16} /> 31/12
          </span>
        ) : ok ? (
          <button className="btn small primary" onClick={() => claim(m.id)}>
            Resgatar
          </button>
        ) : (
          <span className="evm-count tabnum">
            {p}/{m.target}
          </span>
        )}
      </li>
    );
  };

  return (
    <div className={`screen event-screen ev-${phase}`}>
      <Snow />
      {phase === 'reveillon' && <Fireworks n={4} />}
      <TopBar save={save} />
      <Header title={phase === 'reveillon' ? 'Réveillon no Boteco' : 'Natal no Boteco'} onBack={onBack} />
      {phase === 'fora' ? (
        <p className="muted">O evento acabou. Volta no próximo Natal!</p>
      ) : (
        <>
          <p className="ev-count">
            <Snowflake size={16} weight="duotone" />{' '}
            {phase === 'natal' ? (
              <>
                Natal até 30/12 · Réveillon em <b>{countdown(ends.natal, now)}</b>
              </>
            ) : (
              <>
                Evento acaba em <b>{countdown(ends.fim, now)}</b> (06/01)
              </>
            )}
          </p>
          <h3 className="ev-sub">
            <span className="trail-title">
              Trilha de Natal
              <span className="trail-count">
                <Biscoito size={18} /> {total}/{TRAIL_LEVELS.length * 3}
              </span>
            </span>
            <small>Vença as fases, junte biscoitos e troque por prêmios: quanto melhor o prêmio, mais biscoitos.</small>
          </h3>
          <div className="trail-prizes" role="list">
            <span className="tp-bar" aria-hidden>
              <i style={{ width: `${(total / (TRAIL_LEVELS.length * 3)) * 100}%` }} />
            </span>
            {TRAIL_PRIZES.map((p) => {
              const got = trailPrizeClaimed(st, p.stars);
              const ready = !got && total >= p.stars;
              const it = p.item ? itemById(p.item) : undefined;
              return (
                <button key={p.stars} role="listitem" className={`tp ${got ? 'got' : ready ? 'ready' : ''}`} disabled={!ready} onClick={() => claimPrize(p.stars)} title={p.label}>
                  <span className="tp-icon">
                    {it ? <ItemThumb it={it} save={save} /> : p.chest ? <ChestArt tier={p.chest} size={34} /> : <Coins size={26} weight="duotone" />}
                  </span>
                  <small className="tp-label">{p.label}</small>
                  <b className="tp-stars">
                    {got ? <CheckCircle size={13} weight="fill" /> : <Biscoito size={13} />} {p.stars}
                  </b>
                </button>
              );
            })}
          </div>
          <ol className="trail">
            {TRAIL_LEVELS.map((l, i) => {
              const b = BOSSES[l.boss!];
              const stars = trailStars(st, l.id);
              const open = trailUnlocked(st, l.id);
              const final = l.id === EVENT_BOSS_ID;
              return (
                <li key={l.id} className={`trail-node ${open ? '' : 'locked'} ${stars[0] ? 'won' : ''} ${final ? 'final' : ''}`}>
                  <span className="tn-num">{final ? <Crown size={16} weight="fill" /> : i + 1}</span>
                  <Avatar id={b.avatar} size={final ? 64 : 52} frame={b.frame} />
                  <span className="tn-body">
                    <b>{l.name}</b>
                    <small>
                      {b.name} · {l.mode} · {LEVEL_LABEL[l.bossLevel ?? l.level]}
                      {final && <> · prêmio: kit Natal do Zap {kitOwned && <CheckCircle size={12} weight="fill" />}</>}
                    </small>
                    <ModifierBadges mods={l.modifiers} compact />
                    <span className="tn-stars" aria-label={`${stars.filter(Boolean).length} de 3 biscoitos`}>
                      {stars.map((g, k) => (
                        <Biscoito key={k} size={17} on={g} />
                      ))}
                    </span>
                  </span>
                  {open ? (
                    <button className={`btn small ${stars[0] ? '' : 'primary'} ${final && !stars[0] ? 'shine' : ''}`} onClick={() => onPlay(l.id)}>
                      {stars[0] ? 'Jogar de novo' : final ? 'Enfrentar' : 'Jogar'}
                    </button>
                  ) : (
                    <span className="evm-lock">
                      <LockSimple size={16} /> Vença a anterior
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <h3 className="ev-sub">
            Coleção Natal no Boteco · {have}/10
            <small>
              <Gift size={14} weight="duotone" /> As 10 missões dão um Baú Lendário {st.chest && <CheckCircle size={12} weight="fill" />}
            </small>
          </h3>
          <ul className="ev-missions">{natal.map((m) => row(m, false))}</ul>
          <h3 className="ev-sub">Réveillon · 31/12 a 06/01</h3>
          <ul className="ev-missions">{rev.map((m) => row(m, phase !== 'reveillon'))}</ul>
          <p className="small muted">Peças do evento não aparecem na loja nem nos baús. O que você ganhar é seu para sempre.</p>
        </>
      )}
    </div>
  );
}
