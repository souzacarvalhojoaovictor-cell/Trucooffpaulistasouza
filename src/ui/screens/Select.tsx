/**
 * Telas de escolha antes da partida: modo, dificuldade e aposta.
 * Os cartões ocupam a altura disponível; fundo animado igual ao do menu.
 */
import { rankedState, rankLabel } from '../../state/ranked';
import { ArrowClockwise, Club, Diamond, Globe, Heart, LockSimple, MapTrifold, Robot, Spade, Cards, PokerChip, Medal } from '@phosphor-icons/react';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Level } from '../../bots/ai';
import { BETS, NORMAL_DAILY_CAP, NORMAL_REWARD, normalRemaining, type ModeKey, type SaveData } from '../../state/store';
import { Header, LEVEL_LABEL } from '../App';
import { Coins } from '../common';
import { ChipStack, FloatingDecor, Stars } from '../design';
import { RoomRulesPicker, rulesText } from './RoomRules';

const MODES: ModeKey[] = ['1x1', '2x2', '3x3'];
const MODE_DESC: Record<ModeKey, string> = {
  '1x1': 'Você contra um bot',
  '2x2': 'Você + 1 parceiro contra 2',
  '3x3': 'Você + 2 parceiros contra 3',
};

/** Lugares na mini mesa (0 = você, embaixo; times alternados em volta). */
const SEATS: Record<number, [number, number][]> = {
  2: [[50, 88], [50, 12]],
  4: [[50, 88], [88, 50], [50, 12], [12, 50]],
  6: [[50, 88], [87, 69], [87, 31], [50, 12], [13, 31], [13, 69]],
};

/** Mesa vista de cima: você em destaque, parceiros na cor do time, adversários na deles. */
export function MiniTable({ players }: { players: 2 | 4 | 6 }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 100" className="mini-table" aria-hidden>
      <defs>
        <radialGradient id={`mt-felt${uid}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#1f7a4d" />
          <stop offset="1" stopColor="#0b3a26" />
        </radialGradient>
      </defs>
      <rect x="14" y="16" width="72" height="68" rx="20" fill="#4a2511" />
      <rect x="18" y="20" width="64" height="60" rx="17" fill={`url(#mt-felt${uid})`} stroke="rgba(243,217,139,.55)" strokeWidth="0.8" />
      <g>
        {[-7, 0, 7].map((dx, i) => (
          <rect key={i} x={45 + dx} y={44 + Math.abs(dx) * 0.2} width="9" height="13" rx="1.6" fill="#f5ebd7" stroke="#8a6a25" strokeWidth="0.5" transform={`rotate(${dx * 2.2} ${49.5 + dx} 50)`} />
        ))}
      </g>
      {SEATS[players].map(([x, y], i) => {
        const me = i === 0;
        const us = i % 2 === 0;
        return (
          <g key={i} className={me ? 'mt-me' : ''}>
            {me && <circle cx={x} cy={y} r="11.5" fill="none" stroke="#f3d98b" strokeWidth="2" className="mt-ring" />}
            <circle cx={x} cy={y} r={me ? 8.5 : 7.5} fill={us ? 'var(--us)' : 'var(--them)'} stroke="#0d0f0c" strokeWidth="1.2" />
            <circle cx={x} cy={y - 2.2} r={me ? 2.8 : 2.4} fill="rgba(255,255,255,.9)" />
            <path d={`M${x - (me ? 4.6 : 4)} ${y + 4.8} a${me ? 4.6 : 4} ${me ? 3.8 : 3.4} 0 0 1 ${me ? 9.2 : 8} 0`} fill="rgba(255,255,255,.9)" />
          </g>
        );
      })}
    </svg>
  );
}

function SelectShell({ title, onBack, top, bottom, children, grid }: { title: string; onBack: () => void; top?: ReactNode; bottom?: ReactNode; children: ReactNode; grid?: boolean }) {
  return (
    <div className="screen select menu">
      <FloatingDecor />
      <Header title={title} onBack={onBack} />
      {top}
      <div className={`choice-list fill ${grid ? 'grid2' : ''} n${Array.isArray(children) ? children.length : 1}`}>{children}</div>
      {bottom && <div className="select-bottom">{bottom}</div>}
    </div>
  );
}

function LastBadge({ text = 'Último jogado' }: { text?: string }) {
  return <span className="last-badge">{text}</span>;
}

/** Offline (bots, como sempre) ou Online (sala com amigos). */
export type WhereInfo = { online: boolean; setOnline: (on: boolean) => void; blocked: string | null };

export function ModeSelect({ save, apostado, onBack, onPick, where }: { save: SaveData; apostado: boolean; onBack: () => void; onPick: (m: ModeKey) => void; where?: WhereInfo }) {
  return (
    <SelectShell
      title={apostado ? 'Apostado: escolha o modo' : 'Escolha o modo'}
      onBack={onBack}
      top={
        where && (
          <div className="where-wrap">
            <div className="seg where-seg" role="tablist">
              <button role="tab" aria-selected={!where.online} className={`btn ${!where.online ? 'on' : ''}`} onClick={() => where.setOnline(false)}>
                <Robot size={18} weight="fill" /> OFFLINE
              </button>
              <button role="tab" aria-selected={where.online} className={`btn ${where.online ? 'on' : ''}`} disabled={!!where.blocked} onClick={() => where.setOnline(true)}>
                <Globe size={18} weight="fill" /> ONLINE
              </button>
            </div>
            <p className="small muted center where-note">{where.blocked ?? (where.online ? 'Sala com amigos; lugares vazios viram bots' : 'Você contra os bots, sem internet')}</p>
          </div>
        )
      }
    >
      {MODES.map((m) => {
        const st = save.stats[m];
        const pct = st.games ? Math.round((st.wins / st.games) * 100) : 0;
        const last = save.lastMode === m;
        return (
          <button key={m} className={`btn big choice rich ${last ? 'last' : ''}`} onClick={() => onPick(m)}>
            <span className="choice-art">
              <MiniTable players={m === '1x1' ? 2 : m === '2x2' ? 4 : 6} />
            </span>
            <b>{m}</b>
            <span className="desc">{MODE_DESC[m]}</span>
            <span className="choice-stat">
              {st.games
                ? `${st.wins} ${st.wins === 1 ? 'vitória' : 'vitórias'} · ${pct}%`
                : 'Nenhuma partida ainda'}
              {apostado && st.apostadoWins > 0 && ` · ${st.apostadoWins} no Apostado`}
            </span>
            {last && <LastBadge />}
          </button>
        );
      })}
    </SelectShell>
  );
}

const LEVEL_ICON = [
  <Diamond key="o" size={30} weight="fill" color="#e05a6a" />,
  <Spade key="e" size={30} weight="fill" />,
  <Heart key="c" size={30} weight="fill" color="#e05a6a" />,
  <Club key="p" size={30} weight="fill" />,
];
const LEVEL_DESC: Record<Level, string> = {
  facil: 'Bots distraídos, erram bastante',
  medio: 'Jogo razoável, blefe raro',
  dificil: 'Simulam a mão e desconfiam de blefe',
  mestre: 'Calculam tudo e leem seu estilo',
};

export function DifficultySelect({ save, mode, onBack, onPick, online, mods = [], onMods }: { save: SaveData; mode: ModeKey; onBack: () => void; onPick: (l: Level) => void; online?: boolean; mods?: string[]; onMods?: (m: string[]) => void }) {
  const left = normalRemaining(save);
  const [rulesOpen, setRulesOpen] = useState(false);
  return (
    <SelectShell
      title={online ? `Sala ${mode} · Nível dos bots` : `${mode} · Dificuldade`}
      onBack={onBack}
      top={
        <p className={`center small normal-cap ${left ? 'muted' : 'off'}`}>
          {left ? (
            <>
              Vitória no Normal dá moedas · hoje ainda dá para ganhar <b>{left}</b> de {NORMAL_DAILY_CAP}
            </>
          ) : (
            'Limite diário do modo Normal atingido · volte amanhã para ganhar mais'
          )}
        </p>
      }
      bottom={
        onMods ? (
          <>
            {/* pedido 173: as mesmas regras da sala online, na partida normal contra bots */}
            <button className={`btn online-rules-btn ${mods.length ? 'gold' : ''}`} onClick={() => setRulesOpen(true)}>
              Regras da sala{mods.length ? ` (${mods.length}): ${rulesText(mods)}` : ': nenhuma'}
            </button>
            {rulesOpen && <RoomRulesPicker value={mods} onChange={onMods} onClose={() => setRulesOpen(false)} />}
          </>
        ) : undefined
      }
    >
      {(['facil', 'medio', 'dificil', 'mestre'] as Level[]).map((l, i) => {
        const last = save.lastDifficulty === l && save.lastMode !== null;
        return (
          <button key={l} className={`btn big choice rich ${last ? 'last' : ''}`} onClick={() => onPick(l)}>
            <span className="choice-art suit-art">{LEVEL_ICON[i]}</span>
            <b>{LEVEL_LABEL[l]}</b>
            <span className="desc">{LEVEL_DESC[l]}</span>
            <span className="choice-stat">
              <span className="lvl-prize">+{NORMAL_REWARD[l]} por vitória</span>
              <Stars n={i + 1} />
            </span>
            {last && <LastBadge />}
          </button>
        );
      })}
    </SelectShell>
  );
}

export function BetSelect({ save, mode, onBack, onPick, online }: { save: SaveData; mode: ModeKey; onBack: () => void; onPick: (stake: number) => void; online?: boolean }) {
  return (
    <SelectShell
      title={online ? `Sala ${mode} · Aposta` : `${mode} · Aposta`}
      onBack={onBack}
      grid
      top={
        <p className="center muted bet-balance">
          Saldo: <Coins n={save.coins} pill />
        </p>
      }
    >
      {BETS.map((b, i) => {
        const last = save.lastStake === b.stake;
        const locked = save.coins < b.stake;
        return (
          <button
            key={b.stake}
            className={`btn choice bet-card ${last ? 'last' : ''} ${locked ? 'locked' : ''} ${b.stake >= 250 ? 'high' : ''}`}
            disabled={locked}
            onClick={() => onPick(b.stake)}
            style={{ '--i': i } as CSSProperties}
            aria-label={`Aposta de ${b.stake}${locked ? ', saldo insuficiente' : ''}`}
          >
            <span className="bet-art">
              <ChipStack stake={b.stake} />
            </span>
            <span className="bet-info">
              <b className="bet-value">
                <Coins n={b.stake} animate={false} />
              </b>
              <span className="bet-level">
                {LEVEL_LABEL[b.level]}
                {b.aggressive ? ' agressivo' : ''}
              </span>
              <Stars n={b.level === 'medio' ? 2 : b.level === 'dificil' ? 3 : 4} />
            </span>
            {locked && (
              <span className="bet-lock">
                <LockSimple size={14} weight="fill" /> Faltam {b.stake - save.coins}
              </span>
            )}
            {last && <LastBadge text="Última" />}
          </button>
        );
      })}
      <p className="center small muted bet-foot">
        {save.coins < 5 ? 'Sem moedas? Volte amanhã para pegar mais 100. ' : ''}Vitória paga o valor apostado; abandonar conta como derrota.
      </p>
    </SelectShell>
  );
}

/** Carrossel de destaques (pedido 65): Evento e Desafio do dia; troca a cada ~5 s até a pessoa tocar. */
function HighlightCarousel({ slides }: { slides: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const n = slides.length;
  useEffect(() => {
    if (!auto || n < 2) return;
    const t = window.setTimeout(() => {
      const next = (i + 1) % n;
      const el = ref.current;
      if (el) el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      setI(next);
    }, 5000);
    return () => window.clearTimeout(t);
  }, [i, auto, n]);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const k = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (k !== i) setI(k);
  };
  return (
    <div className="hl-carousel">
      <div className="hl-track" ref={ref} onScroll={onScroll} onPointerDown={() => setAuto(false)} onTouchStart={() => setAuto(false)}>
        {slides.map((s, k) => (
          <div className="hl-slide" key={k}>
            {s}
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="hl-dots" role="tablist">
          {slides.map((_, k) => (
            <button
              key={k}
              role="tab"
              aria-selected={k === i}
              aria-label={`Destaque ${k + 1}`}
              className={k === i ? 'on' : ''}
              onClick={() => {
                setAuto(false);
                setI(k);
                ref.current?.scrollTo({ left: k * ref.current.clientWidth, behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** "Como você quer jogar?" (pedido 65): tudo numa tela, sem rolar. */
export function PlayChoice({
  save,
  journeyLine,
  onBack,
  onJourney,
  onNormal,
  onApostado,
  onRanked,
  onRepeat,
  repeatLabel,
  slides,
  dots = {},
}: {
  slides: ReactNode[];
  dots?: { journey?: boolean; normal?: boolean; apostado?: boolean; ranked?: boolean };
  save: SaveData;
  journeyLine: string;
  onBack: () => void;
  onJourney: () => void;
  onNormal: () => void;
  onApostado: () => void;
  onRanked: () => void;
  onRepeat: (() => void) | null;
  repeatLabel: string;
}) {
  const rs = rankedState(save);
  const card = (cls: string, art: ReactNode, name: string, line: ReactNode, onClick: () => void, dot?: boolean) => (
    <button className={`btn mode-tile ${cls}`} onClick={onClick}>
      {dot && <span className="dot-new" aria-label="Novidade" />}
      <span className="mt-art">{art}</span>
      <b>{name}</b>
      <small className="mt-line">{line}</small>
    </button>
  );
  return (
    <div className="screen select menu play-choice">
      <FloatingDecor />
      <Header title="Como você quer jogar?" onBack={onBack} />
      {onRepeat && (
        <button className="repeat-pill" onClick={onRepeat}>
          <ArrowClockwise size={14} weight="bold" /> Repetir: <b>{repeatLabel}</b>
        </button>
      )}
      <HighlightCarousel slides={slides} />
      <div className="mode-grid">
        {card('journey-card', <MapTrifold className="mode-ic" size={46} weight="duotone" />, 'JORNADA', journeyLine, onJourney, dots.journey)}
        {card('normal-card', <Cards className="mode-ic" size={46} weight="duotone" />, 'NORMAL', `até ${NORMAL_DAILY_CAP} moedas/dia`, onNormal, dots.normal)}
        {card(
          'bet-card',
          <PokerChip className="mode-ic" size={46} weight="duotone" />,
          'APOSTADO',
          <>
            Saldo <Coins n={save.coins} animate={false} />
          </>,
          onApostado,
          dots.apostado,
        )}
        {card('ranked-card', <Medal className="mode-ic" size={46} weight="duotone" />, 'RANQUEADO', `${rankLabel(rs.points)} · ${rs.points} PR`, onRanked, dots.ranked)}
      </div>
    </div>
  );
}
