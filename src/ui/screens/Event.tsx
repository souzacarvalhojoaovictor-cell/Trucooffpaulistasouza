/**
 * Evento de Natal e Réveillon (pedido 32.1): banner do menu com contagem regressiva,
 * neve, fogos e a tela com as missões do evento e o Chefão de Natal.
 */
import { FitText } from '../FitText';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, Coins, Crown, Gift, LockSimple, Snowflake, Sparkle } from '@phosphor-icons/react';
import { ChestArt } from '../chestArt';
import { LEVEL_LABEL } from '../App';
import { itemById, EVENT_ITEMS, isOwned, RARITY, ALL_RARITIES } from '../../state/catalog';
import { CHEST_COINS, CHEST_LABEL, CHEST_ODDS, type ChestTier } from '../../state/chests';
import { claimReveillon, REVEILLON_LEVEL, REVEILLON_PRIZES, reveillonClaimed, reveillonReady, claimTrailLevel, claimTrailPrize, EVENT_BOSS_ID, trailLevelPrizeClaimed, trailLevelPrizeReady, TRAIL_LEVELS, TRAIL_PRIZES, trailPrizeClaimed, trailStars, trailTotal, trailUnlocked, eventEnds, eventPhase, eventState, type EventPhase } from '../../state/event';
import type { SaveData } from '../../state/store';
import { BOSSES, starText } from '../../state/journey';
import { Avatar, Modal, RarityTag, TopBar } from '../common';
import { Header } from '../App';
import { countdown } from './Shop';
import { ItemThumb, PreviewTable } from './ItemPreview';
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
/** Pedido 127: varal de luzes de ponta a ponta da tela, passando acima do título (a plaquinha dos naipes fica no centro).
 *  Cores pelo evento: Natal colorido; Ano Novo branco e dourado. */
export function LogoLights({ phase = 'natal' }: { phase?: 'natal' | 'reveillon' }) {
  const N = 24;
  // duas barrigas do fio (esquerda e direita), presas no centro atrás da plaquinha
  // pedido 131: a plaquinha fica inteira acima do fio; as duas metades saem das bordas, fazem a barriga
  // e sobem até o preguinho na borda de baixo da plaquinha (x=50, y=PIN, em px)
  const PIN = 22; // corpo do prego: ~6 px acima da borda de baixo da plaquinha, abaixo dos naipes
  const curve = (t: number) => {
    const u = 1 - t;
    return { x: 3 * u * u * t * 12 + 3 * u * t * t * 40 + t * t * t * 50, y: u * u * u * 2 + 3 * u * u * t * 40 + 3 * u * t * t * 40 + t * t * t * PIN };
  };
  const sag = (x: number) => {
    const xx = x < 50 ? x : 100 - x;
    let best = 2;
    let d = 1e9;
    for (let i = 0; i <= 200; i++) {
      const c = curve(i / 200);
      if (Math.abs(c.x - xx) < d) { d = Math.abs(c.x - xx); best = c.y; }
    }
    return best;
  };
  return (
    <div className={`logo-lights ll-${phase}`} aria-hidden>
      <svg className="ll-wire" viewBox="0 0 100 40" preserveAspectRatio="none">
        <path d={`M0 2 C12 40 40 40 50 ${PIN} C60 40 88 40 100 2`} fill="none" stroke="rgba(10,16,12,.75)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* cabeça do prego na frente do fio */}
      <b className="ll-nail" style={{ top: `${PIN}px` }} />
      {Array.from({ length: N }, (_, i) => {
        const x = 2 + (i * 96) / (N - 1);
        if (Math.abs(x - 50) < 17) return null; // a plaquinha fica no centro
        return <i key={i} style={{ left: `${x}%`, top: `${sag(x)}px`, animationDelay: `${(i % 4) * 0.35}s` }} className={`ll-${i % 4}`} />;
      })}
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
  const done = trailTotal(st);
  const rv = REVEILLON_PRIZES.filter((_, k) => reveillonClaimed(save, k, now)).length;
  return (
    <button className={`event-banner ev-${phase}`} onClick={onOpen}>
      <span className="eb-icon" aria-hidden>{phase === 'reveillon' ? <Sparkle size={26} weight="fill" /> : <Snowflake size={26} weight="bold" />}</span>
      <span className="eb-text">
        <b>{phase === 'reveillon' ? 'Réveillon no Boteco' : 'Natal no Boteco'}</b>
        <small>
          {phase === 'natal' ? `${done}/${TRAIL_LEVELS.length * 3} biscoitos · Réveillon em ${countdown(ends.natal, now)}` : `Contagem Regressiva · ${rv}/3 peças · acaba em ${countdown(ends.fim, now)}`}
        </small>
      </span>
      <span className="eb-go">Ver evento</span>
    </button>
  );
}

/** Slide do evento no carrossel de "Como você quer jogar?" (pedido 65). */
export function EventSlide({ save, phase, onOpen, pending }: { save: SaveData; phase: EventPhase; onOpen: () => void; pending?: boolean }) {
  const now = useNow();
  const ends = eventEnds(now);
  const st = eventState(save, now);
  const rv = phase === 'reveillon';
  const have = rv ? REVEILLON_PRIZES.filter((_, k) => reveillonClaimed(save, k, now)).length : trailTotal(st);
  const total = rv ? 3 : TRAIL_LEVELS.length * 3;
  return (
    <div className={`hl-card hl-event ev-${phase}`}>
      {pending && <span className="dot-new" aria-label="Prêmios do evento para resgatar" />}
      <span className="hl-art big" aria-hidden>
        {rv ? <Sparkle className="mode-ic" size={46} weight="duotone" /> : <Snowflake className="mode-ic" size={46} weight="duotone" />}
      </span>
      <span className="hl-body">
        <small className="hl-kicker">EVENTO</small>
        <b>{rv ? 'Réveillon no Boteco' : 'Natal no Boteco'}</b>
        <span className="hl-progress">
          <i style={{ width: `${(have / total) * 100}%` }} />
        </span>
        <small>
          {rv ? `${have}/3 peças de Ano Novo` : `${have}/${total} biscoitos`} · {rv ? `acaba em ${countdown(ends.fim, now)}` : `Réveillon em ${countdown(ends.natal, now)}`}
        </small>
      </span>
      <button className="btn small primary hl-go" onClick={onOpen}>
        Ver evento
      </button>
    </div>
  );
}

export function EventScreen({ save, update, flash, onBack, onPlay }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; flash: (t: string) => void; onBack: () => void; onPlay: (id: number) => void }) {
  const now = useNow();
  const phase = eventPhase(now);
  const st = eventState(save, now);
  const ends = eventEnds(now);
  const total = trailTotal(st);
  const claimPrize = (n: number) => {
    const r = claimTrailPrize(save, n);
    if (!r.prize) return;
    update((s) => claimTrailPrize(s, n).save);
    sound.play('coins');
    flash(`Prêmio de ${n} biscoitos: ${r.prize.item && r.coins >= 300 ? `${r.prize.label} (já tinha: +${r.coins} moedas)` : r.prize.label}`);
  };
  // pedido 48: o prêmio de cada fase vencida é resgatado aqui, com a revelação do que chegou
  const [reveal, setReveal] = useState<{ name: string; coins: number; item?: string; dup: boolean } | null>(null);
  const claimLevel = (id: number) => {
    const r = claimTrailLevel(save, id);
    if (!r.coins && !r.item) return;
    update((s) => claimTrailLevel(s, id).save);
    sound.play(r.item && !r.dup ? 'legend' : 'coins');
    setReveal({ name: TRAIL_LEVELS.find((l) => l.id === id)!.name, coins: r.coins, item: r.item, dup: r.dup });
  };
  const claimRv = (k: number) => {
    const r = claimReveillon(save, k);
    if (!r.item) return;
    update((s) => claimReveillon(s, k).save);
    sound.play(r.dup ? 'coins' : 'legend');
    setReveal({ name: REVEILLON_LEVEL.name, coins: r.coins, item: r.item, dup: r.dup });
  };
  const rvStars = trailStars(st, REVEILLON_LEVEL.id);
  const natalOver = phase !== 'natal';
  const have = EVENT_ITEMS.filter((i) => isOwned(save.owned, i.id)).length;
  // pedido 58: tocar num prêmio mostra a prévia (mesa, kit, nome…) antes de ganhar
  const [peek, setPeek] = useState<Peek | null>(null);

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
          {phase === 'reveillon' && (
            <section className="rv-stage">
              <div className="rv-head">
                <Avatar id={BOSSES.champanhe.avatar} size={64} frame={BOSSES.champanhe.frame} />
                <span>
                  <b>{REVEILLON_LEVEL.name}</b>
                  <small>
                    {BOSSES.champanhe.name} · {REVEILLON_LEVEL.mode} · {LEVEL_LABEL[REVEILLON_LEVEL.bossLevel ?? REVEILLON_LEVEL.level]}
                  </small>
                </span>
                <button className={`btn small ${rvStars[0] ? '' : 'primary shine'}`} onClick={() => onPlay(REVEILLON_LEVEL.id)}>
                  {rvStars[0] ? 'Jogar de novo' : 'Jogar'}
                </button>
              </div>
              <ModifierBadges mods={REVEILLON_LEVEL.modifiers} compact />
              <p className="small muted">Cada objetivo cumprido libera uma peça de Ano Novo.</p>
              <ul className="rv-goals">
                {REVEILLON_LEVEL.stars.map((g, k) => {
                  const it = itemById(REVEILLON_PRIZES[k])!;
                  const got = reveillonClaimed(save, k);
                  const ready = reveillonReady(save, k);
                  return (
                    <li key={k} className={got ? 'got' : ready ? 'ready' : ''}>
                      <button
                        type="button"
                        className="rv-prize"
                        onClick={() =>
                          setPeek({
                            from: `Réveillon · ${starText(g)}`,
                            item: it.id,
                            status: got ? 'Você já resgatou esta peça.' : ready ? 'Liberado! Toque em Resgatar.' : 'Cumpra este objetivo na Contagem Regressiva.',
                            action: ready ? () => claimRv(k) : undefined,
                          })
                        }
                      >
                        <ItemThumb it={it} save={save} />
                      </button>
                      <span className="rv-text">
                        <b>{it.name}</b>
                        <small>{starText(g)}</small>
                      </span>
                      {got ? (
                        <CheckCircle size={20} weight="fill" />
                      ) : ready ? (
                        <button className="btn small primary shine" onClick={() => claimRv(k)}>
                          <Gift size={14} weight="fill" /> Resgatar
                        </button>
                      ) : (
                        <LockSimple size={16} />
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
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
              // pedido 75: o próximo prêmio ainda não resgatado brilha em dourado
              const next = TRAIL_PRIZES.find((x) => !trailPrizeClaimed(st, x.stars))?.stars === p.stars;
              const ready = !got && total >= p.stars;
              const it = p.item ? itemById(p.item) : undefined;
              return (
                <button
                  key={p.stars}
                  role="listitem"
                  className={`tp ${got ? 'got' : ready ? 'ready' : ''} ${next ? 'next' : ''}`}
                  onClick={() =>
                    setPeek({
                      from: `Trilha · ${p.stars} biscoitos`,
                      item: p.item,
                      chest: p.chest,
                      coins: p.coins,
                      label: p.label,
                      status: got ? 'Você já resgatou este prêmio.' : ready ? 'Liberado! Toque em Resgatar.' : `Faltam ${p.stars - total} biscoitos.`,
                      action: ready ? () => claimPrize(p.stars) : undefined,
                    })
                  }
                  title={p.label}
                >
                  <span className="tp-icon">
                    {it?.kind === 'title' ? (
                      <span className={`tp-titlebox r-${it.rarity}`}>
                        <FitText min={7}>{it.name}</FitText>
                      </span>
                    ) : it ? <ItemThumb it={it} save={save} /> : p.chest ? <ChestArt tier={p.chest} size={34} /> : <Coins size={26} weight="duotone" />}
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
                    </small>
                    {l.reward.item && (
                      <button
                        type="button"
                        className="tn-prize"
                        onClick={() =>
                          setPeek({
                            from: `Prêmio da fase · ${l.name}`,
                            item: l.reward.item,
                            coins: l.reward.coins,
                            status: trailLevelPrizeClaimed(save, l.id) ? 'Você já ganhou este prêmio.' : trailLevelPrizeReady(save, l.id) ? 'Liberado! Toque em Resgatar.' : 'Vença esta fase para ganhar.',
                            action: trailLevelPrizeReady(save, l.id) ? () => claimLevel(l.id) : undefined,
                          })
                        }
                      >
                        <Gift size={12} weight="duotone" /> Vencendo: <b>{itemById(l.reward.item)?.name}</b> + {l.reward.coins} moedas
                        {trailLevelPrizeClaimed(save, l.id) ? <CheckCircle size={12} weight="fill" /> : <span className="tn-see">Ver</span>}
                      </button>
                    )}
                    <ModifierBadges mods={l.modifiers} compact />
                    {/* pedido 44: os objetivos de cada biscoito aparecem antes de jogar */}
                    <ul className="tn-goals" aria-label={`${stars.filter(Boolean).length} de 3 biscoitos`}>
                      {l.stars.map((g, k) => (
                        <li key={k} className={stars[k] ? 'on' : ''}>
                          <Biscoito size={15} on={stars[k]} />
                          <FitText min={10}>{starText(g)}</FitText>
                        </li>
                      ))}
                    </ul>
                  </span>
                  {trailLevelPrizeReady(save, l.id) ? (
                    <button className="btn small primary shine tn-claim" onClick={() => claimLevel(l.id)}>
                      <Gift size={16} weight="fill" /> Resgatar
                    </button>
                  ) : natalOver ? (
                    <span className="evm-lock">
                      <LockSimple size={16} /> Trilha encerrada
                    </span>
                  ) : open ? (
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
          {!natalOver && (() => {
            // pedido 75: botão fixo para a fase atual (o card dela pode ficar fora da tela)
            const cur = TRAIL_LEVELS.find((l) => trailUnlocked(st, l.id) && !trailStars(st, l.id)[0]);
            if (!cur) return null;
            const n = TRAIL_LEVELS.indexOf(cur) + 1;
            return (
              <div className="trail-sticky">
                <button className="btn primary shine" onClick={() => onPlay(cur.id)}>
                  Jogar fase {cur.id === EVENT_BOSS_ID ? 'final' : n}
                </button>
              </div>
            );
          })()}
          {peek && createPortal(<PrizePeek peek={peek} save={save} onClose={() => setPeek(null)} />, document.body)}
          {reveal && createPortal(
            <Modal onClose={() => setReveal(null)} className="trail-reveal">
              <Fireworks n={5} />
              <small className="muted">Prêmio da fase · {reveal.name}</small>
              {reveal.item && itemById(reveal.item) && (
                <div className="tr-item">
                  <span className="tr-glow" aria-hidden />
                  <ItemThumb it={itemById(reveal.item)!} save={save} />
                </div>
              )}
              {reveal.item && <h3>{itemById(reveal.item)?.name}</h3>}
              {reveal.item && <p className="muted small">{reveal.dup ? 'Você já tinha esta peça: virou +100 moedas.' : 'Nova peça na sua coleção!'}</p>}
              <p className="tr-coins">
                <Coins size={22} weight="fill" /> +{reveal.coins} moedas
              </p>
              <button className="btn primary" onClick={() => setReveal(null)}>
                Pegar
              </button>
            </Modal>,
            document.body,
          )}
          <p className="small muted">
            <Gift size={14} weight="duotone" /> Coleção do evento: {have}/{EVENT_ITEMS.length} peças. Elas não aparecem na loja nem nos baús. O que você ganhar é seu para sempre.
          </p>
        </>
      )}
    </div>
  );
}

interface Peek {
  from: string;
  item?: string;
  chest?: ChestTier;
  coins?: number;
  label?: string;
  status: string;
  action?: () => void;
}

/** Prévia de um prêmio do evento (pedido 58): o item na mesa, o baú com as chances ou as moedas. */
function PrizePeek({ peek, save, onClose }: { peek: Peek; save: SaveData; onClose: () => void }) {
  const it = peek.item ? itemById(peek.item) : undefined;
  return (
    <Modal onClose={onClose} className="sheet item-detail prize-peek">
      <small className="muted">{peek.from}</small>
      {it ? (
        <>
          <div className="detail-head">
            <h3>{it.name}</h3>
            <RarityTag rarity={it.rarity} />
          </div>
          <PreviewTable it={it} save={save} />
          {it.desc && <p className="small muted">{it.desc}</p>}
          {isOwned(save.owned, it.id) && <p className="small">Você já tem esta peça: se ganhar de novo, vira moedas.</p>}
          {peek.chest && (
            <p className="peek-chest">
              <ChestArt tier={peek.chest} size={40} /> + {CHEST_LABEL[peek.chest]} (1 item sorteado + {CHEST_COINS[peek.chest]} moedas)
            </p>
          )}
          {!!peek.coins && (
            <p className="tr-coins">
              <Coins size={20} weight="fill" /> + {peek.coins} moedas
            </p>
          )}
        </>
      ) : peek.chest ? (
        <>
          <h3>{CHEST_LABEL[peek.chest]}</h3>
          <div className="center">
            <ChestArt tier={peek.chest} size={110} />
          </div>
          <p className="small muted">Abre com 1 item sorteado + {CHEST_COINS[peek.chest]} moedas. Chances de cada raridade:</p>
          <ul className="peek-odds">
            {ALL_RARITIES.filter((r) => CHEST_ODDS[peek.chest!][r] > 0).map((r) => (
              <li key={r} style={{ color: RARITY[r].color }}>
                {RARITY[r].label} <b>{CHEST_ODDS[peek.chest!][r]}%</b>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h3>{peek.label ?? `${peek.coins} moedas`}</h3>
          <p className="tr-coins">
            <Coins size={26} weight="fill" /> + {peek.coins} moedas
          </p>
        </>
      )}
      <p className="peek-status">{peek.status}</p>
      <div className="modal-actions">
        <button className="btn secondary" onClick={onClose}>
          Fechar
        </button>
        {peek.action && (
          <button
            className="btn gold shine"
            onClick={() => {
              peek.action!();
              onClose();
            }}
          >
            <Gift size={16} weight="fill" /> Resgatar
          </button>
        )}
      </div>
    </Modal>
  );
}
