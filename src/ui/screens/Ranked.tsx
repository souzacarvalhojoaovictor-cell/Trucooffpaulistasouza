/**
 * Tela do Ranqueado (pedido 32.3): divisão e degrau, barra de PR, proteção, temporada,
 * prêmios por divisão e os três modos para jogar.
 */
import { Shield, Trophy, Lightning, CalendarBlank } from '@phosphor-icons/react';
import type { ModeKey, SaveData } from '../../state/store';
import { DIVISIONS, divisionIndex, divisionOf, LOSS_PR, rankedState, rankLabel, SEASON_LABEL, seasonEnds, STREAK_BONUS, tierProgress, WIN_PR, type RankedResult } from '../../state/ranked';
import { itemById } from '../../state/catalog';
import { CHEST_LABEL } from '../../state/chests';
import { RankBadge, TopBar } from '../common';
import { Header, LEVEL_LABEL } from '../App';
import { countdown } from './Shop';
import { ItemThumb } from './ItemPreview';
import { MiniTable } from './Select';

export function RankedScreen({ save, onBack, onPlay }: { save: SaveData; onBack: () => void; onPlay: (m: ModeKey) => void }) {
  const now = new Date();
  const r = rankedState(save, now);
  const d = divisionOf(r.points);
  const prog = tierProgress(r.points);
  const best = divisionIndex(r.best);
  return (
    <div className="screen ranked-screen">
      <TopBar save={save} />
      <Header title="Ranqueado" onBack={onBack} />
      <div className={`rk-hero rb-${d.id}`} style={{ ['--rk' as string]: d.color }}>
        <RankBadge points={r.points} size={86} />
        <div className="rk-info">
          <b className="rk-name">{rankLabel(r.points)}</b>
          <span className="rk-pr tabnum">{r.points} PR</span>
          {prog.max ? (
            <span className="rk-bar" aria-label={`${prog.cur} de ${prog.max} PR no degrau`}>
              <i style={{ width: `${(prog.cur / prog.max) * 100}%` }} />
            </span>
          ) : (
            <span className="rk-pr small">Topo do ranque</span>
          )}
          <small className="muted">
            {r.wins}V · {r.games - r.wins}D nesta temporada{r.streak > 1 ? ` · ${r.streak} vitórias seguidas` : ''}
          </small>
          {r.shield > 0 && (
            <small className="rk-shield">
              <Shield size={13} weight="fill" /> Proteção: mais {r.shield} {r.shield === 1 ? 'partida' : 'partidas'} sem cair de divisão
            </small>
          )}
        </div>
      </div>
      <p className="rk-rules small">
        <Lightning size={14} weight="fill" /> Vitória +{WIN_PR} PR (+{STREAK_BONUS} por vitória seguida, até +{STREAK_BONUS * 3}) · Derrota −{LOSS_PR} PR · Sem apostas de moedas · Bots no{' '}
        <b>{LEVEL_LABEL[d.level]}</b>
      </p>
      <div className="rk-modes">
        {(['1x1', '2x2', '3x3'] as ModeKey[]).map((m) => (
          <button key={m} className="btn rk-mode" onClick={() => onPlay(m)}>
            <MiniTable players={m === '1x1' ? 2 : m === '2x2' ? 4 : 6} />
            <b>{m}</b>
          </button>
        ))}
      </div>
      <h3 className="ev-sub">
        <span className="trail-title">
          Temporada · {SEASON_LABEL(r.season).split(' de ')[0]}
          <span className="trail-count">
            <CalendarBlank size={14} /> {countdown(seasonEnds(now), now)}
          </span>
        </span>
        <small>No fim do mês você ganha a moldura e o baú da maior divisão que alcançou. Depois, os pontos caem pela metade.</small>
      </h3>
      <ul className="rk-prizes">
        {DIVISIONS.map((dv, i) => {
          const it = itemById(dv.frame);
          return (
            <li key={dv.id} className={`${i <= best ? 'reached' : ''} ${i === divisionIndex(r.points) ? 'cur' : ''}`}>
              <RankBadge points={i === 5 ? 1500 : i * 300 + 200} size={26} />
              <b>{dv.name}</b>
              <span className="rk-prize-thumb">{it && <ItemThumb it={it} save={save} />}</span>
              <small>
                {it?.name} + {CHEST_LABEL[dv.chest]}
              </small>
              {i <= best && <Trophy size={16} weight="fill" className="gold-text" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Faixa do resultado ranqueado no fim da partida. */
export function RankedEndBanner({ result }: { result: RankedResult }) {
  const up = result.delta > 0;
  return (
    <div className={`rk-end ${up ? 'up' : 'down'} ${result.promoted ? 'promo' : ''}`}>
      <RankBadge points={result.after} size={48} />
      <div>
        <b className="tabnum">
          {up ? '+' : ''}
          {result.delta} PR {result.bonus > 0 && <small>(+{result.bonus} sequência)</small>}
        </b>
        <small>
          {result.promoted
            ? `Subiu para ${divisionOf(result.after).name}! Proteção de 3 partidas.`
            : result.demoted
              ? `Caiu para ${divisionOf(result.after).name}.`
              : result.shielded
                ? 'Protegido: você não caiu de divisão.'
                : `${rankLabel(result.after)} · ${result.after} PR`}
        </small>
      </div>
    </div>
  );
}
