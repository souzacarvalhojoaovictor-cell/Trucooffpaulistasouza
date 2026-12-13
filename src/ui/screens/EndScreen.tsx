import { ACHIEVEMENTS } from '../../state/achievements';
import type { MatchSummary } from '../../state/controller';
import type { GameSetup, NormalInfo } from '../App';
import { LEVEL_LABEL } from '../App';
import { Snowflake, Trophy } from '@phosphor-icons/react';
import { evaluateStars, isEventLevel, levelById, starText } from '../../state/journey';
import { Coins } from '../common';
import { ChipRain } from '../design';
import { RuneRain, ThemeRain } from '../themeArt';
import { itemById, THEMES } from '../../state/catalog';
import { Biscoito, Fireworks } from './Event';
import { RankedEndBanner } from './Ranked';
import type { RankedResult } from '../../state/ranked';

export function EndScreen({ duelInfo, rivalRec, names = ['NÓS', 'ELES'], summary, setup, coinsDelta, unlocked, normal, trailStars, ranked, coins, setBonus, reveillon, onAgain, onMenu, onMissions }: { duelInfo?: { score: number; vs: string; status: string }; rivalRec?: { name: string; w: number; l: number }; reveillon?: boolean; ranked?: RankedResult; trailStars?: [boolean, boolean, boolean]; names?: [string, string]; setBonus?: string | null; summary: MatchSummary; setup: GameSetup; coinsDelta: number; unlocked: string[]; normal?: NormalInfo; coins: number; onAgain: () => void; onMenu: () => void; onMissions: () => void }) {
  const bonusTheme = setBonus ? THEMES.find((t) => t.id === setBonus) : undefined;
  const canAgain = setup.stake === null || coins >= setup.stake;
  return (
    <div className={`screen end ${summary.won ? 'won' : 'lost'}`}>
      {summary.won && (setBonus === 'viking' ? <RuneRain /> : bonusTheme ? <ThemeRain icons={bonusTheme.rain} glow={bonusTheme.glow} /> : <ChipRain />)}
      {summary.won && bonusTheme && (
        <div className={`set-win-banner ${bonusTheme.id}`} style={{ color: bonusTheme.glow, textShadow: `0 0 8px ${bonusTheme.glow}` }}>
          {bonusTheme.win}
        </div>
      )}
      {summary.won && reveillon && <Fireworks />}
      {rivalRec && (
        <div className="rival-end">
          Contra <b>{rivalRec.name}</b>: <span className="w">{rivalRec.w}</span> x <span className="l">{rivalRec.l}</span>
        </div>
      )}
      {unlocked.includes('evento:kit:natal') ? (
        <div className="ev-prize">
          <Snowflake size={16} weight="bold" /> Você derrotou o Noel do Zap! <b>Kit Natal do Zap</b> é seu.
        </div>
      ) : (
        unlocked
          .filter((u) => u.startsWith('evento:'))
          .map((u) => (
            <div key={u} className="ev-prize">
              <Snowflake size={16} weight="bold" /> Prêmio da fase: <b>{itemById(u.slice(7))?.name}</b> é seu.
            </div>
          ))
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
          <b>{summary.scores[0]}</b>
        </div>
        <span>x</span>
        <div>
          <small>{names[1]}</small>
          <b>{summary.scores[1]}</b>
        </div>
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
        <ul className="highlights">
          {summary.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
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
