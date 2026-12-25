import { myAvatarId } from '../../avatar/v2/save';
/**
 * Jornada: mapa vertical de fases (estilo "caminho"), ficha da fase e fim de fase.
 * Visual Cassino Clássico: fases são fichas no caminho; chefões, fichas maiores.
 */
import { Copy, Eye, Cards, Skull } from '@phosphor-icons/react';
import {
  ArrowsOut,
  Broom,
  Coins as CoinsIcon,
  Crown,
  Gift,
  LockKey,
  ArrowsClockwise,
  NumberCircleOne,
  Swap,
  LightningA,
  Question,
  Trophy,
  EyeSlash,
  HandPalm,
  Hourglass,
  Lightning,
  LockSimple,
  Prohibit,
  PushPin,
  SpeakerSlash,
  Star,
  Timer,
  TrendDown,
} from '@phosphor-icons/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { placeMilestones, type Box } from '../journeyLayout';
import { itemById, RARITY } from '../../state/catalog';
import { ItemThumb } from './ItemPreview';
import { CHEST_COLOR } from '../../state/chests';
import { ChestArt } from '../chestArt';
import { KitIcon } from '../cardArt';
import {
  BOSSES,
  CHEST_LABEL,
  MILESTONES,
  WORLDS,
  milestoneState,
  claimMilestone,
  LEVELS,
  MODIFIERS,
  SERIES_TARGET,
  isSeries,
  STAR_COINS,
  journeyStats,
  levelStars,
  starText,
  totalStars,
  unlockedUpTo,
  worldOf,
  type JourneyLevel,
  type JourneyResult,
  type ModifierRef,
} from '../../state/journey';
import type { SaveData } from '../../state/store';
import { Header, LEVEL_LABEL } from '../App';
import { Avatar, Coins, Modal, PlayerName, TopBar } from '../common';
import { ChipRain, FloatingDecor } from '../design';
import { MiniTable } from './Select';

const MOD_ICON: Record<string, ReactNode> = {
  broom: <Broom weight="duotone" />,
  prohibit: <Prohibit weight="duotone" />,
  lightning: <Lightning weight="fill" />,
  'push-pin': <PushPin weight="duotone" />,
  'trend-down': <TrendDown weight="bold" />,
  timer: <Timer weight="duotone" />,
  'speaker-slash': <SpeakerSlash weight="duotone" />,
  'hand-palm': <HandPalm weight="duotone" />,
  'arrows-out': <ArrowsOut weight="bold" />,
  'eye-slash': <EyeSlash weight="duotone" />,
  hourglass: <Hourglass weight="duotone" />,
  copy: <Copy weight="duotone" />,
  eye: <Eye weight="duotone" />,
  cards: <Cards weight="duotone" />,
  question: <Question weight="bold" />,
  gift: <Gift weight="duotone" />,
  lock: <LockKey weight="duotone" />,
  trophy: <Trophy weight="duotone" />,
  crown: <Crown weight="fill" />,
  'arrows-clockwise': <ArrowsClockwise weight="bold" />,
  'number-one': <NumberCircleOne weight="duotone" />,
  swap: <Swap weight="bold" />,
  'lightning-a': <LightningA weight="fill" />,
};

/** Selo "Lenda do Truco" (venceu a fase 100): no perfil e no perfil visto pelos amigos. */
export function LegendBadge() {
  return (
    <span className="legend-badge" title="Venceu O Rei do Truco, a fase 100 da Jornada">
      <Crown size={16} weight="fill" /> Lenda do Truco
    </span>
  );
}

/** Cena final da Jornada (venceu a fase 100): créditos com os chefões derrotados e os números da Jornada. */
export function JourneyCredits({ save, onContinue }: { save: SaveData; onContinue: () => void }) {
  const st = journeyStats(save);
  const name = save.profile?.name ?? 'Você';
  return (
    <div className="screen journey-credits">
      <ChipRain />
      <div className="jc-scroll">
        <div className="jc-roll">
          <Crown size={64} weight="fill" className="jc-crown" />
          <h1>Fim da Jornada</h1>
          <p className="jc-lead">
            {name} derrubou o Rei do Truco e agora é <b>Lenda do Truco</b>.
          </p>
          <LegendBadge />
          <h2>Chefões derrotados</h2>
          <ul className="jc-bosses">
            {st.bosses.map((b) => (
              <li key={b.id}>
                <Avatar id={b.avatar} size={44} frame={b.frame} />
                <span>
                  <b>{b.name}</b>
                  <small>
                    Fase {b.level}
                    {b.title ? ` · ${b.title}` : ''}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          <h2>A sua Jornada</h2>
          <div className="jc-stats">
            <div>
              <b>{st.cleared}</b>
              <small>fases vencidas</small>
            </div>
            <div>
              <b>
                {st.stars}/{st.maxStars}
              </b>
              <small>estrelas</small>
            </div>
            <div>
              <b>{st.bosses.length}</b>
              <small>chefões</small>
            </div>
          </div>
          <h2>Mundos</h2>
          <ul className="jc-worlds">
            {WORLDS.map((w) => (
              <li key={w.id}>
                Mundo {w.id} · {w.name}
              </li>
            ))}
          </ul>
          <p className="jc-thanks">Obrigado por jogar Truco Paulista.</p>
        </div>
      </div>
      <div className="jc-actions">
        <button className="btn big primary" onClick={onContinue}>
          Continuar
        </button>
      </div>
    </div>
  );
}

/** Selos dos modificadores (ficha da fase e topo da mesa). */
export function ModifierBadges({ mods, compact }: { mods: ModifierRef[]; compact?: boolean }) {
  if (!mods.length) return <span className="mod-badge plain">Regras normais</span>;
  return (
    <>
      {mods.map((m) => (
        <span key={m.id} className={`mod-badge ${compact ? 'compact' : ''}`} title={MODIFIERS[m.id].short(m)}>
          {MOD_ICON[MODIFIERS[m.id].icon]}
          {MODIFIERS[m.id].label}
        </span>
      ))}
    </>
  );
}

function StarsRow({ got, size = 16, animate }: { got: boolean[]; size?: number; animate?: boolean }) {
  return (
    <span className={`jstars ${animate ? 'pop' : ''}`}>
      {got.map((g, i) => (
        <Star key={i} size={size} weight="fill" className={g ? 'on' : ''} style={{ '--k': i } as CSSProperties} />
      ))}
    </span>
  );
}

/** Posição de cada fase no caminho (de baixo para cima, serpenteando). */
const STEP = 112;
const xOf = (i: number) => 50 + Math.sin(i * 1.05) * 27;

/** Nomes curtos nas abas (pedido 50): cabem os 5 mundos lado a lado sem cortar. */
const WORLD_SHORT: Record<number, string> = { 1: 'Boteco', 2: 'Clube', 3: 'Cassino', 4: 'Salão', 5: 'Lendários' };

export function JourneyMap({ save, update, onBack, onPlay, focus, flash }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; onPlay: (id: number) => void; focus?: number; flash: (t: string) => void }) {
  const [open, setOpen] = useState<JourneyLevel | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [msPos, setMsPos] = useState<Record<number, { x: number; y: number }>>({});
  const current = unlockedUpTo(save);
  const stars = totalStars(save);
  // pedido 158: estrelas possíveis nas fases já jogadas e as deixadas para trás (fases com menos de 3)
  const played = LEVELS.filter((l) => l.id < current || levelStars(save, l.id).some(Boolean));
  const playedStars = played.reduce((a, l) => a + levelStars(save, l.id).filter(Boolean).length, 0);
  const missIds = played.filter((l) => levelStars(save, l.id).filter(Boolean).length < 3).map((l) => l.id);
  const [missOn, setMissOn] = useState(false);
  const [missGo, setMissGo] = useState<number | null>(null);
  const [wid, setWid] = useState(() => (focus !== undefined ? worldOf(focus)?.id : undefined) ?? worldOf(current)?.id ?? 1);
  const world = WORLDS.find((w) => w.id === wid) ?? worldOf(1)!;
  // pedido 265: marcos de estrelas nunca em cima de nó, nome ou estrelas (medidos de verdade na tela)
  useLayoutEffect(() => {
    const root = worldRef.current;
    if (!root) return;
    const run = () => {
      const r0 = root.getBoundingClientRect();
      if (!r0.width) return;
      const box = (el: Element): Box => {
        const r = el.getBoundingClientRect();
        return { x: r.left - r0.left + r.width / 2, y: r.top - r0.top + r.height / 2, w: r.width, h: r.height };
      };
      const obstacles = [...root.querySelectorAll('.jnode, .jnode .jpin, .jportal, .world-banner')].map(box);
      const ms = [...root.querySelectorAll<HTMLElement>('.jmilestone')].map((el) => {
        const i = Number(el.dataset.after);
        const r = el.getBoundingClientRect();
        const pt = (k: number) => ({ x: (xOf(k) / 100) * r0.width, y: yOf(k) });
        return { key: Number(el.dataset.ms), w: r.width, h: r.height, a: pt(i), b: pt(i + 1) };
      });
      const next = placeMilestones(r0.width, obstacles, ms);
      setMsPos((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next));
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(root);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world.id, current, stars]);
  const openWorlds = WORLDS.filter((w) => w.from <= current && LEVELS.some((l) => l.id === w.from));
  // o mapa mostra o mundo inteiro (20 fases); as que ainda não existem aparecem como "em breve"
  const slots = Array.from({ length: world.to - world.from + 1 }, (_, i) => world.from + i);
  // pedido 266: folga no topo: a faixa do próximo mundo não encosta na coroa do chefão
  const height = slots.length * STEP + 330;
  const yOf = (i: number) => height - 150 - i * STEP;
  const path = useMemo(() => {
    const pts = slots.map((_, i) => [xOf(i), yOf(i)] as const);
    return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height]);

  const nextWorld = WORLDS.find((w) => w.id === world.id + 1);
  const focusOut = focus !== undefined && focus > world.to;
  useEffect(() => {
    // centraliza a fase atual (ou a fase pedida pelo inventário) na tela
    const sel = focus !== undefined ? (focusOut ? '.jportal' : `.jnode[data-id="${focus}"]`) : '.jnode.current';
    const el = (scrollRef.current?.querySelector(sel) ?? scrollRef.current?.querySelector('.jnode.current')) as HTMLElement | null;
    if (focusOut && nextWorld) flash(`A fase ${focus} fica em um mundo que ainda vai chegar`);
    if (el && scrollRef.current) scrollRef.current.scrollTop = el.offsetTop - scrollRef.current.clientHeight / 2;
  }, []);

  // pedido 158: leva a fase deixada para trás até o meio da tela
  useEffect(() => {
    if (missGo === null) return;
    const t = window.setTimeout(() => {
      const el = scrollRef.current?.querySelector(`.jnode[data-id="${missGo}"]`) as HTMLElement | null;
      if (el && scrollRef.current) scrollRef.current.scrollTo({ top: el.offsetTop - scrollRef.current.clientHeight / 2, behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [missGo, wid]);

  // aba do mundo escolhido sempre visível na faixa rolável
  useEffect(() => {
    const t = document.querySelector('.world-tabs .wt.on') as HTMLElement | null;
    const bar = t?.parentElement;
    if (t && bar) bar.scrollLeft = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
  }, [wid]);

  // trocou de mundo: mostra a fase atual daquele mundo (ou o começo dele)
  const firstWid = useRef(wid);
  useEffect(() => {
    if (firstWid.current === wid) return;
    const sc = scrollRef.current;
    if (!sc) return;
    const el = (sc.querySelector('.jnode.current') as HTMLElement | null) ?? null;
    sc.scrollTop = el ? el.offsetTop - sc.clientHeight / 2 : sc.scrollHeight;
  }, [wid]);

  return (
    <div className={`screen journey ${missOn ? 'miss-on' : ''}`}>
      <TopBar save={save} />
      <Header title="Jornada" onBack={onBack} />
      {/* pedido 159: uma linha só — fase atual, estrelas sobre o máximo possível até aqui e as deixadas para trás */}
      <div className="journey-sum">
        <span>
          Fase <b>{current}</b>
        </span>
        <span className="js-dot">·</span>
        <span>
          <Star size={15} weight="fill" className="on" /> <b>{playedStars}</b> de {played.length * 3}
        </span>
        {missIds.length > 0 && (
          <>
            <span className="js-dot">·</span>
            <button
              className={`jm-left ${missOn ? 'on' : ''}`}
              onClick={() => {
                // cada toque leva à próxima fase com menos de 3 estrelas (e destaca todas elas)
                const after = missIds.find((id) => missGo !== null && id > missGo) ?? missIds[0];
                setMissOn(true);
                setMissGo(after);
                setWid(worldOf(after)?.id ?? wid);
              }}
            >
              {played.length * 3 - playedStars} para trás
            </button>
          </>
        )}
        {missOn && (
          <button className="jm-clear" onClick={() => (setMissOn(false), setMissGo(null))} aria-label="Mostrar todas as fases">
            ✕
          </button>
        )}
      </div>
      {openWorlds.length > 1 && (
        <div className="world-tabs" role="tablist">
          {openWorlds.map((w) => (
            <button key={w.id} role="tab" aria-selected={w.id === world.id} className={`wt ${w.id === world.id ? 'on' : ''}`} onClick={() => setWid(w.id)}>
              <small>Mundo {w.id}</small> <span className="wt-name">{WORLD_SHORT[w.id] ?? w.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="journey-scroll" ref={scrollRef} key={world.id}>
        <div ref={worldRef} className={`journey-world scene-${world.scene}`} style={{ height }}>
          {world.scene === 'clube' && <ClubScene height={height} />}
          {world.scene === 'cassino' && <CasinoScene height={height} />}
          {world.scene === 'salao' && <SalaoScene height={height} />}
          {world.scene === 'lendas' && <LendasScene height={height} />}
          <BotecoScene
            hidden={world.scene !== 'boteco'}
            height={height}
            sideAt={(y) => {
              // fases mais próximas dessa altura: decoração vai para o lado com mais espaço
              const near = slots.map((_, i) => i).filter((i) => Math.abs(yOf(i) - y) < STEP * 1.1);
              const avg = near.length ? near.reduce((a, i) => a + xOf(i), 0) / near.length : 50;
              return avg > 50 ? 'l' : 'r';
            }}
          />
          <div className="world-banner">
            <small>Mundo {world.id} · bots {LEVEL_LABEL[world.level]}{world.id === 5 ? ' agressivo' : ''}</small>
            <b>{world.name}</b>
          </div>
          <svg className="journey-path" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
            <path d={path} vectorEffect="non-scaling-stroke" />
            <path d={path} vectorEffect="non-scaling-stroke" className="dash" />
          </svg>
          {slots.map((id, i) => {
            const l = LEVELS.find((x) => x.id === id);
            const st = levelStars(save, id);
            const locked = !l || id > current;
            const boss = id % 10 === 0;
            const cls = ['jnode', boss ? 'boss' : '', locked ? 'locked' : '', id === current ? 'current' : '', st[0] ? 'done' : '', !l ? 'soon' : '', missOn && missIds.includes(id) ? 'miss' : ''].join(' ');
            return (
              <button
                key={id}
                data-id={id}
                className={`${cls} ${focus === id ? 'focus-pulse' : ''}`}
                style={{ left: `${xOf(i)}%`, top: yOf(i) }}
                disabled={!l}
                onClick={() => l && setOpen(l)}
                aria-label={`Fase ${id}${locked ? ', bloqueada' : ''}`}
              >
                {id === current && save.profile && (
                  <span className="jpin">
                    <Avatar id={myAvatarId(save)} size={34} frame={save.equipped.frame} />
                  </span>
                )}
                <span className="jchip">
                  {boss && l?.boss ? <Avatar id={BOSSES[l.boss].avatar} size={46} /> : <b>{id}</b>}
                  {locked && (
                    <i className="jlock">
                      <LockSimple size={14} weight="fill" />
                    </i>
                  )}
                  {boss && <Crown className="jcrown" size={20} weight="fill" />}
                  {boss && <Skull className="jboss-ic" size={18} weight="fill" />}
                </span>
                {l && !locked && <StarsRow got={st} size={boss ? 15 : 13} />}
                {!l && <small className="jsoon">em breve</small>}
                {l && !boss && <small className="jname">{l.name}</small>}
                {boss && l && <small className="jboss-name">{BOSSES[l.boss!]?.name}</small>}
              </button>
            );
          })}
          {MILESTONES.filter((m) => m.after >= world.from && m.after < world.to).map((m) => {
            const i = m.after - world.from;
            const st = milestoneState(save, m);
            const prize = m.item ? itemById(m.item) : undefined;
            return (
              <button
                key={m.stars}
                className={`jmilestone ${st}`}
                data-ms={m.stars}
                data-after={i}
                style={{ left: msPos[m.stars] ? msPos[m.stars].x : `${(xOf(i) + xOf(i + 1)) / 2 + (xOf(i) > 50 ? -18 : 18)}%`, top: msPos[m.stars]?.y ?? (yOf(i) + yOf(i + 1)) / 2, ['--tier' as string]: CHEST_COLOR[m.chest] }}
                onClick={() => {
                  if (st === 'ready') {
                    update((s) => claimMilestone(s, m));
                    flash(`Marco de ${m.stars} estrelas: ${CHEST_LABEL[m.chest]}${prize ? ` e ${prize.name}` : ''}! Toque no baú lá em cima (no menu) para abrir.`);
                  } else if (st === 'locked') flash(`Marco de ${m.stars} estrelas: ${CHEST_LABEL[m.chest]}${prize ? ` + ${prize.name}` : ''} (você tem ${stars})`);
                  else flash('Marco já resgatado');
                }}
                aria-label={`Marco de ${m.stars} estrelas`}
              >
                <span className="jm-medal">
                  <Star size={22} weight="fill" />
                  <b>{m.stars}</b>
                </span>
                <small>{st === 'open' ? 'Resgatado' : 'Marco de estrelas'}</small>
              </button>
            );
          })}
          {nextWorld && LEVELS.some((l) => l.id >= nextWorld.from) && (() => {
            // pedido 50: portal para o próximo mundo, liberado ao vencer o chefão deste mundo
            const unlocked = current > world.to;
            return (
              <button
                className={`jportal ${unlocked ? 'open' : 'locked'} ${focusOut ? 'focus-pulse' : ''}`}
                style={{ top: 96 }}
                onClick={() => (unlocked ? setWid(nextWorld.id) : flash(`Vença o chefão da fase ${world.to} para abrir o Mundo ${nextWorld.id}`))}
              >
                {unlocked ? <KitIcon name="wooden-door" size={40} color="#f3d98b" /> : <LockSimple size={34} weight="bold" />}
                <span>
                  <small>Mundo {nextWorld.id} · {nextWorld.name}</small>
                  <b>{unlocked ? `Ir para o Mundo ${nextWorld.id}` : 'Vença o chefão'}</b>
                </span>
              </button>
            );
          })()}
        </div>
      </div>
      {open && (
        <LevelSheet
          level={open}
          save={save}
          locked={open.id > current}
          onClose={() => setOpen(null)}
          onPlay={() => {
            setOpen(null);
            onPlay(open.id);
          }}
        />
      )}
    </div>
  );
}

/** Cenário do Mundo 1: parede de tijolos, letreiros neon, lâmpadas, prateleiras e quadros ao longo do caminho. */
/** Cenário do Mundo 2: salão de clube com lustres, feltro verde, madeira escura e quadros. */
function ClubScene({ height }: { height: number }) {
  const rows = Math.floor((height - 260) / 340);
  return (
    <div className="club-scene" aria-hidden>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="club-row" style={{ top: 200 + r * 340 }}>
          <i className={`chandelier ${r % 2 ? 'l' : 'r'}`} />
          <i className={`portrait ${r % 2 ? 'r' : 'l'}`} />
          {r % 2 === 0 && <i className="felt-table l" />}
        </div>
      ))}
    </div>
  );
}

/** Cenário do Mundo 3: porão escuro, luz vermelha, roletas, fichas e fumaça. */
function CasinoScene({ height }: { height: number }) {
  const rows = Math.floor((height - 260) / 320);
  return (
    <div className="casino-scene" aria-hidden>
      <div className="casino-sign" style={{ top: height - 70 }}>
        Cassino Clandestino
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="casino-row" style={{ top: 210 + r * 320 }}>
          <i className={`red-lamp ${r % 2 ? 'l' : 'r'}`} />
          {r % 2 === 0 ? <i className="roulette l" /> : <i className="roulette r" />}
          <i className={`chips ${r % 2 ? 'r' : 'l'}`} />
          <i className={`smoke ${r % 2 ? 'l' : 'r'}`} />
        </div>
      ))}
    </div>
  );
}

/** Cenário do Mundo 4: salão de gala com lustres de cristal, piso de mármore e colunas douradas. */
function SalaoScene({ height }: { height: number }) {
  const rows = Math.floor((height - 260) / 330);
  return (
    <div className="salao-scene" aria-hidden>
      <i className="column l" />
      <i className="column r" />
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="salao-row" style={{ top: 200 + r * 330 }}>
          <i className={`crystal ${r % 2 ? 'l' : 'r'}`} />
          <i className={`mirror ${r % 2 ? 'r' : 'l'}`} />
        </div>
      ))}
      <div className="salao-sign" style={{ top: height - 70 }}>
        Grande Salão
      </div>
    </div>
  );
}

/** Cenário do Mundo 5: mesas flutuando num salão dourado, com estátuas de lendas do truco. */
function LendasScene({ height }: { height: number }) {
  const rows = Math.floor((height - 260) / 330);
  return (
    <div className="lendas-scene" aria-hidden>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="lendas-row" style={{ top: 200 + r * 330 }}>
          <i className={`statue ${r % 2 ? 'l' : 'r'}`} />
          <i className={`float-table ${r % 2 ? 'r' : 'l'}`} />
        </div>
      ))}
      <div className="lendas-sign" style={{ top: height - 70 }}>
        Mesa dos Lendários
      </div>
    </div>
  );
}

function BotecoScene({ height, sideAt, hidden }: { height: number; sideAt: (y: number) => 'l' | 'r'; hidden?: boolean }) {
  if (hidden) return null;
  const rows = Math.floor((height - 260) / 300);
  const signs = ['Cerveja gelada', 'Truco toda noite', 'Fiado só amanhã', 'Pastel'];
  return (
    <div className="boteco-scene" aria-hidden>
      <div className="neon">Boteco da Esquina</div>
      {[18, 50, 82].map((x) => (
        <i key={x} className="lamp" style={{ left: `${x}%` }} />
      ))}
      {Array.from({ length: rows }, (_, r) => {
        const top = 230 + r * 300;
        // decoração do lado oposto ao caminho naquela altura
        const left = sideAt(top + 60) === 'l';
        return (
          <div key={r} className="decor-row" style={{ top }}>
            <i className={`glow ${left ? 'l' : 'r'}`} />
            {r % 3 === 0 && <span className={`neon small ${left ? 'l' : 'r'}`}>{signs[(r / 3) % signs.length]}</span>}
            {r % 3 === 1 && (
              <div className={`shelf mini ${left ? 'l' : 'r'}`}>
                {Array.from({ length: 4 }, (_, i) => (
                  <i key={i} className={`bottle b${(i + r) % 3}`} />
                ))}
              </div>
            )}
            {r % 3 === 2 && <i className={`frame-pic ${left ? 'l' : 'r'}`} />}
          </div>
        );
      })}
      <div className="shelf">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} className={`bottle b${i % 3}`} />
        ))}
      </div>
    </div>
  );
}

export function LevelSheet({ level: l, save, locked, onClose, onPlay }: { level: JourneyLevel; save: SaveData; locked: boolean; onClose: () => void; onPlay: () => void }) {
  const st = levelStars(save, l.id);
  const boss = l.boss ? BOSSES[l.boss] : undefined;
  const players = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
  const reward = l.reward.item ? itemById(l.reward.item) : undefined;
  return (
    <Modal onClose={onClose} className="level-sheet">
      <div className="ls-head">
        <span className="ls-num">{l.id}</span>
        <div>
          <small>{boss ? 'CHEFÃO' : `Fase ${l.id}`}</small>
          <h2>{l.name}</h2>
        </div>
        <StarsRow got={st} size={18} />
      </div>
      <div className="ls-row">
        <span className="ls-table">
          <MiniTable players={players as 2 | 4 | 6} />
        </span>
        <div className="ls-facts">
          <span>
            <b>{l.mode}</b> · bots {LEVEL_LABEL[l.level]}
            {l.bossLevel && <> · time do chefão no {LEVEL_LABEL[l.bossLevel]}</>}
          </span>
          <span>
            {isSeries(l) ? (
              <>
                Melhor de 3 partidas de <b>{SERIES_TARGET}</b> pontos
              </>
            ) : (
              <>
                Até <b>{l.modifiers.find((m) => m.id === 'PARTIDA_CURTA')?.points ?? l.target}</b> pontos
              </>
            )}
          </span>
          {boss && (
            <span className="ls-boss">
              <Avatar id={boss.avatar} size={30} frame={boss.frame} /> <PlayerName name={boss.name} fx={boss.nameFx} />
            </span>
          )}
        </div>
      </div>
      {l.intro && <p className="ls-intro">{l.intro}</p>}
      <h3>Regras da fase</h3>
      {l.modifiers.length ? (
        <ul className="ls-mods">
          {l.modifiers.map((m) => (
            <li key={m.id}>
              <span className="mod-badge">
                {MOD_ICON[MODIFIERS[m.id].icon]}
                {MODIFIERS[m.id].label}
              </span>
              <small>{MODIFIERS[m.id].short(m)}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small muted">Truco Paulista normal.</p>
      )}
      <h3>Estrelas</h3>
      <ul className="ls-stars">
        {l.stars.map((g, i) => (
          <li key={i} className={st[i] ? 'got' : ''}>
            <Star size={16} weight="fill" />
            {starText(g)}
          </li>
        ))}
      </ul>
      <p className="small ls-reward">
        <CoinsIcon size={15} weight="duotone" /> 1ª vitória: <Coins n={l.reward.coins} animate={false} /> · cada estrela nova: +{STAR_COINS}
        {reward && (
          <>
            {' '}
            · prêmio exclusivo: <b>{reward.name}</b>
          </>
        )}
      </p>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          Fechar
        </button>
        <button className="btn primary shine" disabled={locked} onClick={onPlay}>
          {locked ? 'Vença a fase anterior' : st[0] ? 'Jogar de novo' : 'Jogar'}
        </button>
      </div>
    </Modal>
  );
}

/** Fim de fase: estrelas aparecendo uma a uma, moedas, prêmios exclusivos e próxima fase. */
export function JourneyEnd({ level: l, result, won, scores, series, coins, save, names = ['NÓS', 'ELES'], onNext, onRetry, onMap, onMenu, onEquip }: { series?: boolean; onMenu?: () => void; names?: [string, string]; level: JourneyLevel; result: JourneyResult; won: boolean; scores: [number, number]; coins: number; save: SaveData; onNext: () => void; onRetry: () => void; onMap: () => void; onEquip: (ids: string[]) => void }) {
  const items = result.items.map((id) => itemById(id)).filter((i): i is NonNullable<typeof i> => !!i);
  const [equipped, setEquipped] = useState(false);
  const boss = l.boss ? BOSSES[l.boss] : undefined;
  return (
    <div className={`screen end journey-end ${won ? 'won' : 'lost'} ${result.worldBoss ? 'world-boss' : ''}`}>
      <FloatingDecor />
      {won && <ChipRain count={result.worldBoss ? 44 : 18} />}
      {result.worldBoss && boss && (
        <div className="wb-scene">
          <div className="wb-rays" aria-hidden />
          <Avatar id={boss.avatar} size={74} className="wb-boss" />
          <b className="wb-title">Chefão do mundo derrotado!</b>
          <small>{boss.name}{boss.title ? `, ${boss.title}` : ''}, caiu. {worldOf(l.id)?.name} é seu!</small>
        </div>
      )}
      <small className="je-fase">
        Fase {l.id} · {l.name}
      </small>
      <div className="end-title">{won ? 'Fase vencida!' : 'Não foi dessa vez'}</div>
      <StarsRow got={result.stars} size={54} animate />
      <ul className="je-goals">
        {l.stars.map((g, i) => (
          <li key={i} className={result.stars[i] ? 'got' : ''} style={{ '--k': i } as CSSProperties}>
            <Star size={14} weight="fill" /> {starText(g)}
            {result.newStars[i] && <em>nova!</em>}
          </li>
        ))}
      </ul>
      {series && <div className="series-end">Placar da série (melhor de 3)</div>}
      <div className="end-score small-score">
        <div>
          <small>{names[0]}</small>
          <b>{scores[0]}</b>
        </div>
        <span>x</span>
        <div>
          <small>{names[1]}</small>
          <b>{scores[1]}</b>
        </div>
      </div>
      {result.coins > 0 ? (
        <p className="end-coins ok je-coins">
          +{result.coins} moedas · saldo <Coins n={coins} />
        </p>
      ) : (
        won && <p className="small muted">Sem estrelas novas desta vez: só estrelas novas dão moedas.</p>
      )}
      {result.chests.length > 0 && (
        <div className="je-chest">
          <ChestArt tier={result.chests[0]} size={54} />
          <span>
            <b>{CHEST_LABEL[result.chests[0]]}</b> ganho!
            <small className="block muted">Abra quando quiser no baú do topo do menu</small>
          </span>
        </div>
      )}
      {items.length > 0 && (
        <div className={`je-prizes ${result.worldBoss ? 'big' : ''}`}>
          <small className="je-prize-label">{items.length > 1 ? 'Prêmios exclusivos da Jornada' : 'Prêmio exclusivo da Jornada'}</small>
          <div className="je-prize-row">
            {items.map((it, k) => (
              <div key={it.id} className={`je-prize r-${it.rarity}`} style={{ '--k': k } as CSSProperties}>
                <ItemThumb it={it} save={save} />
                <b>{it.name}</b>
                <small className="muted">{RARITY[it.rarity].label}</small>
              </div>
            ))}
          </div>
          {items.some((i) => i.kind !== 'phrases') && (
            <button className="btn gold" disabled={equipped} onClick={() => { onEquip(items.map((i) => i.id)); setEquipped(true); }}>
              {equipped ? 'Equipado!' : 'Equipar agora'}
            </button>
          )}
        </div>
      )}
      <div className="end-actions">
        {won && result.next ? (
          <button className="btn big primary shine" onClick={onNext}>
            Próxima fase
          </button>
        ) : (
          <button className="btn big primary" onClick={onRetry}>
            {won ? 'Jogar de novo' : 'Tentar de novo'}
          </button>
        )}
        {won && result.next && (
          <button className="btn" onClick={onRetry}>
            Jogar de novo
          </button>
        )}
        <button className="btn big" onClick={onMap}>
          Mapa
        </button>
        {onMenu && (
          <button className="btn big" onClick={onMenu}>
            Menu
          </button>
        )}
      </div>
      {won && !result.next && <p className="small muted center">Novas fases chegam em breve!</p>}
    </div>
  );
}
