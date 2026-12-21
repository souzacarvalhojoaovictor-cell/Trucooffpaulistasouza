import { ACHIEVEMENTS } from '../../state/achievements';
import type { MatchSummary } from '../../state/controller';
import type { GameSetup, NormalInfo } from '../App';
import { LEVEL_LABEL } from '../App';
import { Gift, Trophy, ShareNetwork } from '@phosphor-icons/react';
import { useState } from 'react';
import type { SaveData } from '../../state/store';
import { missionsMoved } from '../../state/missions';
import { evaluateStars, isEventLevel, levelById, starText } from '../../state/journey';
import { Coins } from '../common';
import { isLavada } from '../shareVictory';
import { ChipRain } from '../design';
import { RuneRain, ThemeRain } from '../themeArt';
import { THEMES } from '../../state/catalog';
import { Biscoito, Fireworks } from './Event';
import { RankedEndBanner } from './Ranked';
import type { RankedResult } from '../../state/ranked';

export function EndScreen({ save, onShare, duelInfo, rivalRec, names = ['NÓS', 'ELES'], summary, setup, coinsDelta, unlocked, normal, trailStars, ranked, coins, setBonus, reveillon, onAgain, onMenu, onMissions }: { save?: SaveData; onShare?: () => void; duelInfo?: { score: number; vs: string; status: string }; rivalRec?: { name: string; w: number; l: number }; reveillon?: boolean; ranked?: RankedResult; trailStars?: [boolean, boolean, boolean]; names?: [string, string]; setBonus?: string | null; summary: MatchSummary; setup: GameSetup; coinsDelta: number; unlocked: string[]; normal?: NormalInfo; coins: number; onAgain: () => void; onMenu: () => void; onMissions: () => void }) {
  const bonusTheme = setBonus ? THEMES.find((t) => t.id === setBonus) : undefined;
  const canAgain = setup.stake === null || coins >= setup.stake;
  // pedido 73: tudo entra em sequência, rápido; um toque pula a animação
  const [skip, setSkip] = useState(false);
  const moved = save ? missionsMoved(save, { mode: setup.mode, level: setup.level, stake: setup.stake, summary }) : [];
  return (
    <div className={`screen end end-seq ${skip ? 'skip' : ''} ${summary.won ? 'won' : 'lost'}`} onPointerDown={() => setSkip(true)}>
      {summary.won && (setBonus === 'viking' ? <RuneRain /> : bonusTheme ? <ThemeRain icons={bonusTheme.rain} glow={bonusTheme.glow} /> : <ChipRain />)}
      {summary.won && bonusTheme && (
        <div className={`set-win-banner ${bonusTheme.id}`} style={{ color: bonusTheme.glow, textShadow: `0 0 8px ${bonusTheme.glow}` }}>
          {bonusTheme.win}
        </div>
      )}
      {summary.won && reveillon && <Fireworks />}
      {rivalRec && (
        <div className="rival-end">
          Você <span className="w">{rivalRec.w}</span> x <span className="l">{rivalRec.l}</span> <b>{rivalRec.name}</b>
        </div>
      )}
      {unlocked.includes('evento:premio') && (
        <div className="ev-prize">
          <Gift size={16} weight="duotone" /> Prêmio da fase liberado! Resgate na <b>Trilha de Natal</b>.
        </div>
      )}
      {setup.journey && isEventLevel(setup.journey) && (() => {
        const l = levelById(setup.journey)!;
        const got = evaluateStars(l, summary);
        return (
          <div className="trail-end">
            <small>Trilha de Natal · {l.name}</small>
            <div className="te-stars">
              {got.map((g, i) => (
                <span key={i} className={`te-star ${g ? 'on' : ''} ${trailStars?.[i] ? 'new' : ''}`} title={starText(l.stars[i])}>
                  <Biscoito size={40} on={g} />
                </span>
              ))}
            </div>
            <ul className="te-goals">
              {l.stars.map((g, i) => (
                <li key={i} className={got[i] ? 'ok' : ''}>
                  {starText(g)}
                  {trailStars?.[i] && <b> · biscoito novo!</b>}
                </li>
              ))}
            </ul>
          </div>
        );
      })()}
      {ranked && <RankedEndBanner result={ranked} />}
      {duelInfo && (
        <div className="duel-end">
          <small>Duelo contra @{duelInfo.vs}</small>
          <b>{duelInfo.score} pontos</b>
          <span>{duelInfo.status}</span>
        </div>
      )}
      <div className="end-title">{summary.won ? 'Vitória!' : summary.aborted ? 'Partida abandonada' : 'Derrota'}</div>
      <div className="end-score">
        <div>
          <small>{names[0]}</small>
          <b>{(summary.realScores ?? summary.scores)[0]}</b>
        </div>
        <span>x</span>
        <div>
          <small>{names[1]}</small>
          <b>{(summary.realScores ?? summary.scores)[1]}</b>
        </div>
        {isLavada(summary) && <i className="lavada-stamp">Lavada!</i>}
      </div>
      <p className="muted">
        {setup.mode} · {LEVEL_LABEL[setup.level]}
        {setup.aggressive ? ' agressivo' : ''}
        {setup.stake !== null ? ` · aposta ${setup.stake}` : ''}
      </p>
      {setup.stake !== null && (
        <p className={`end-coins ${coinsDelta >= 0 ? 'ok' : 'bad'}`}>
          {coinsDelta >= 0 ? '+' : ''}
          {coinsDelta} moedas · saldo <Coins n={coins} />
        </p>
      )}
      {normal && (
        <div className="end-normal">
          {normal.gained > 0 && (
            <p className="end-coins ok">
              +{normal.gained} moedas · saldo <Coins n={coins} />
            </p>
          )}
          <p className={`small ${normal.capped ? 'cap-hit' : 'muted'}`}>
            {normal.capped ? 'Limite diário do modo Normal atingido · amanhã tem mais' : `Hoje ainda dá para ganhar ${normal.remaining} moedas no Normal`}
          </p>
        </div>
      )}
      {summary.highlights.length > 0 && (
        <div className="end-block">
          <b className="end-block-title">Destaques da partida</b>
          <ul className="highlights">
            {summary.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      )}
      {moved.length > 0 && (
        <div className="end-block end-missions">
          <b className="end-block-title">Missões</b>
          {moved.map((m) => (
            <div key={m.id} className={`em-row ${m.after >= m.target ? 'done' : ''}`}>
              <span className="em-text">{m.text}</span>
              <span className="em-bar">
                <i className="em-before" style={{ width: `${(m.before / m.target) * 100}%` }} />
                <i className="em-after" style={{ width: `${(m.after / m.target) * 100}%` }} />
              </span>
              <small className="tabnum">
                {m.after}/{m.target}
              </small>
            </div>
          ))}
        </div>
      )}
      {unlocked.some((id) => !id.startsWith('evento:')) && (
        <ul className="highlights">
          {unlocked.filter((id) => !id.startsWith('evento:')).map((id) => {
            const a = ACHIEVEMENTS.find((x) => x.id === id)!;
            return (
              <li key={id}>
                <Trophy size={16} weight="duotone" /> {a.name} (+{a.reward})
              </li>
            );
          })}
          <li>
            <button className="btn link" onClick={onMissions}>
              Resgatar em Missões
            </button>
          </li>
        </ul>
      )}
      <div className="end-actions">
        {onShare && summary.won && !summary.aborted && (
          <button className="btn big gold share-btn" onClick={onShare}>
            <ShareNetwork size={20} weight="bold" /> Compartilhar
          </button>
        )}
        <button className="btn big primary" disabled={!canAgain} onClick={onAgain}>
          {duelInfo ? 'Ver duelos' : 'Jogar de novo'}
        </button>
        <button className="btn big" onClick={onMenu}>
          Menu
        </button>
      </div>
    </div>
  );
}
