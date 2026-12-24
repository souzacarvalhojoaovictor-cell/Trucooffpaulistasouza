/**
 * Tela do Ranqueado (pedido 32.3): divisão e degrau, barra de PR, proteção, temporada,
 * prêmios por divisão e os três modos para jogar.
 */
import { FitText } from '../FitText';
import { Shield, Trophy, CalendarBlank } from '@phosphor-icons/react';
import type { ModeKey, SaveData } from '../../state/store';
import { DIVISIONS, divisionIndex, divisionOf, LOSS_PR, rankedState, rankLabel, SEASON_LABEL, seasonEnds, STREAK_BONUS, tierProgress, WIN_PR, type RankedResult } from '../../state/ranked';
import { itemById } from '../../state/catalog';
import { CHEST_LABEL } from '../../state/chests';
import { RankBadge, TopBar } from '../common';
import { Header, LEVEL_LABEL } from '../App';
import { countdown } from './Shop';
import { ItemThumb } from './ItemPreview';
import { MiniTable } from './Select';
import { RankedRanking } from './SocialTabs';
import { socialConfigured } from '../../social/socialDb';

export function RankedScreen({ save, onBack, onPlay, meName = '', flash = () => undefined }: { save: SaveData; onBack: () => void; onPlay: (m: ModeKey) => void; meName?: string; flash?: (t: string) => void }) {
  const now = new Date();
  const r = rankedState(save, now);
  const d = divisionOf(r.points);
  const prog = tierProgress(r.points);
  const best = divisionIndex(r.best);
  return (
    <div className="screen ranked-screen">
      <TopBar save={save} />
      <Header title="Ranqueado" onBack={onBack} />
      {(() => {
        // pedido 73: recompensa da temporada em destaque no topo
        const dv = DIVISIONS[best];
        const it = itemById(dv.frame);
        return (
          <div className="rk-season-prize" style={{ ['--rk' as string]: dv.color }}>
            <span className="rk-prize-thumb big">{it && <ItemThumb it={it} save={save} />}</span>
            <span className="rk-sp-text">
              <small className="rk-sp-kicker">
                Prêmio da temporada · <CalendarBlank size={12} /> {countdown(seasonEnds(now), now)}
              </small>
              <FitText className="rk-sp-name" min={11}>{it?.name ?? dv.name}</FitText>
              <small>+ {CHEST_LABEL[dv.chest]}</small>
            </span>
          </div>
        );
      })()}
      <div className={`rk-hero rb-${d.id}`} style={{ ['--rk' as string]: d.color }}>
        <RankBadge points={r.points} size={72} />
        <div className="rk-info">
          <FitText className="rk-name" min={14}>{rankLabel(r.points)}</FitText>
          <span className="rk-pr tabnum">{r.points} PR</span>
          {prog.max ? (
            <span className="rk-bar" aria-label={`${prog.cur} de ${prog.max} PR no degrau`}>
              <i style={{ width: `${(prog.cur / prog.max) * 100}%` }} />
            </span>
          ) : (
            <span className="rk-pr small">Topo do ranque</span>
          )}
          <span className="rk-wl tabnum">
            {r.wins}V · {r.games - r.wins}D{r.streak > 1 ? ` · ${r.streak} seguidas` : ''}
          </span>
          {r.shield > 0 && (
            <span className="rk-shield">
              <Shield size={13} weight="fill" /> Proteção: {r.shield}
            </span>
          )}
        </div>
      </div>
      <div className="rk-modes">
        {(['1x1', '2x2', '3x3'] as ModeKey[]).map((m) => (
          <button key={m} className="btn rk-mode" onClick={() => onPlay(m)}>
            <MiniTable players={m === '1x1' ? 2 : m === '2x2' ? 4 : 6} />
            <b>{m}</b>
          </button>
        ))}
      </div>
      {socialConfigured() && <RankedRanking save={save} meName={meName} flash={flash} />}
      <details className="rk-more">
        <summary>Ver mais: regras e prêmios</summary>
        <ul className="rk-rule-list">
          <li>Vitória +{WIN_PR} PR (+{STREAK_BONUS} por vitória seguida, até +{STREAK_BONUS * 3}).</li>
          <li>Derrota −{LOSS_PR} PR. Sem apostas de moedas.</li>
          <li>Bots no {LEVEL_LABEL[d.level]} nesta divisão.</li>
          <li>Ao subir de divisão: 3 partidas sem poder cair.</li>
          <li>Fim do mês ({SEASON_LABEL(r.season).split(' de ')[0]}): moldura e baú da maior divisão alcançada; depois os pontos caem pela metade.</li>
        </ul>
        <ul className="rk-prizes">
          {DIVISIONS.map((dv, i) => {
            const it = itemById(dv.frame);
            return (
              <li key={dv.id} className={`${i <= best ? 'reached' : ''} ${i === divisionIndex(r.points) ? 'cur' : ''}`}>
                <RankBadge points={i === 5 ? 1500 : i * 300 + 200} size={26} />
                <b>{dv.name}</b>
                <span className="rk-prize-thumb">{it && <ItemThumb it={it} save={save} />}</span>
                <small>
                  <FitText min={9}>
                    {it?.name} + {CHEST_LABEL[dv.chest]}
                  </FitText>
                </small>
                {i <= best && <Trophy size={16} weight="fill" className="gold-text" />}
              </li>
            );
          })}
        </ul>
      </details>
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
