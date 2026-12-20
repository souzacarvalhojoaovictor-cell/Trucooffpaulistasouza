/** Desafio diário (pedido 32.2): card (menu e JOGAR), fim do desafio com pontuação e ranking do dia. */
import { FitText } from '../FitText';
import { useEffect, useState } from 'react';
import { CalendarCheck, Crown, Fire } from '@phosphor-icons/react';
import { currentStreak, dailyChallenge, dailyDone, DAILY_TIERS, STREAK_CHEST_EVERY, type DailyResult } from '../../state/daily';
import { MODIFIERS, starText, type JourneyLevel } from '../../state/journey';
import type { SaveData } from '../../state/store';
import { localDate } from '../../state/store';
import { CHEST_LABEL } from '../../state/chests';
import { cloudConfigured, dailyRanking, getSession, type RankRow } from '../../state/cloud';
import { Avatar, Coins } from '../common';
import { countdown } from './Shop';
import { LEVEL_LABEL } from '../App';

export function DailyCard({ save, onPlay, compact }: { save: SaveData; onPlay: () => void; compact?: boolean }) {
  const c = dailyChallenge();
  const done = dailyDone(save);
  const streak = currentStreak(save);
  const tomorrow = new Date();
  tomorrow.setHours(24, 0, 0, 0);
  return (
    <button className={`daily-card ${done ? 'done' : ''} ${compact ? 'compact' : ''}`} onClick={onPlay}>
      <span className="dc-icon">
        <CalendarCheck size={28} weight="duotone" />
      </span>
      <span className="dc-body">
        <b>Desafio do dia {done && <small className="dc-done">· feito: {save.daily?.score} pts</small>}</b>
        <small>
          {c.level.mode} · {LEVEL_LABEL[c.level.level]} · {c.level.modifiers.map((m) => MODIFIERS[m.id].label).join(' + ')}
        </small>
        {/* pedido 45: objetivos do desafio visíveis antes de jogar */}
        <span className="dc-goals">
          {c.level.stars.map((g, k) => (
            <small key={k}>
              <b className="pg-n">{k + 1}</b> {starText(g)}
              {k > 0 && <em> +150 pts</em>}
            </small>
          ))}
        </span>
        <small className="muted">
          {streak > 0 && (
            <>
              <Fire size={12} weight="fill" /> {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'} ·{' '}
            </>
          )}
          novo em {countdown(tomorrow)}
        </small>
      </span>
      <span className="dc-go">{done ? 'Treinar' : 'Jogar'}</span>
    </button>
  );
}

/** Slide do Desafio do dia no carrossel de "Como você quer jogar?" (pedido 65). */
export function DailySlide({ save, onPlay }: { save: SaveData; onPlay: () => void }) {
  const c = dailyChallenge();
  const done = dailyDone(save);
  const tomorrow = new Date();
  tomorrow.setHours(24, 0, 0, 0);
  return (
    <div className={`hl-card hl-daily ${done ? 'done' : ''}`}>
      <span className="hl-art" aria-hidden>
        <CalendarCheck className="mode-ic" size={46} weight="duotone" />
      </span>
      <span className="hl-body">
        <small className="hl-kicker">DESAFIO DO DIA</small>
        <b>
          {c.level.mode} · {LEVEL_LABEL[c.level.level]}
        </b>
        <small className="hl-rules">
          <FitText min={9}>{c.level.modifiers.map((m) => MODIFIERS[m.id].label).join(' + ')}</FitText>
        </small>
        <small className="hl-goals">
          {c.level.stars.map((g, k) => (
            <span key={k}>
              <b className="pg-n">{k + 1}</b> <FitText min={9}>{starText(g)}</FitText>
            </span>
          ))}
        </small>
        <small className="muted">novo em {countdown(tomorrow)}</small>
      </span>
      <button className={`btn small ${done ? '' : 'primary shine'} hl-go`} onClick={onPlay}>
        {done ? (
          <>
            Feito: {save.daily?.score} pts
            <em>Treinar</em>
          </>
        ) : (
          'Jogar'
        )}
      </button>
    </div>
  );
}

/** Ranking do dia entre as contas (lido dos saves na nuvem). */
export function DailyRanking({ date = localDate() }: { date?: string }) {
  const [rows, setRows] = useState<RankRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const me = getSession()?.username;
  useEffect(() => {
    if (!cloudConfigured()) {
      setErr('O ranking aparece com a conta conectada (Perfil → Conta).');
      return;
    }
    dailyRanking(date)
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, [date]);
  if (err) return <p className="small muted center">{err}</p>;
  if (!rows) return <p className="small muted center">Carregando ranking…</p>;
  if (!rows.length) return <p className="small muted center">Ninguém jogou o desafio de hoje ainda.</p>;
  return (
    <ol className="rank-list">
      {rows.map((r, i) => (
        <li key={r.username} className={r.username === me ? 'me' : ''}>
          <span className="rk-pos tabnum">{i === 0 ? <Crown size={18} weight="fill" color="#ffd76a" /> : `${i + 1}º`}</span>
          <Avatar id={r.avatar} size={34} frame={r.frame} />
          <span className="rk-name">{r.name}</span>
          <b className="tabnum">{r.score}</b>
        </li>
      ))}
    </ol>
  );
}

export function DailyEnd({ level, result, won, scores, coins, names, onRetry, onMenu }: { level: JourneyLevel; result: DailyResult; won: boolean; scores: [number, number]; coins: number; names: [string, string]; onRetry: () => void; onMenu: () => void }) {
  const [tab, setTab] = useState<'pontos' | 'ranking'>('pontos');
  return (
    <div className={`screen daily-end ${won ? 'won' : 'lost'}`}>
      <div className="end-title">{won ? 'Vitória!' : 'Derrota'}</div>
      <p className="muted center">
        {level.name} · {names[0]} {scores[0]} x {scores[1]} {names[1]}
      </p>
      <div className="daily-score">
        <small>{result.official ? 'Tentativa oficial' : 'Treino (não vale pontos)'}</small>
        <b className="tabnum">{result.score.total}</b>
        <span>pontos · faixa {result.tier}</span>
      </div>
      <div className="tabs">
        <button className={tab === 'pontos' ? 'on' : ''} onClick={() => setTab('pontos')}>
          Pontos
        </button>
        <button className={tab === 'ranking' ? 'on' : ''} onClick={() => setTab('ranking')}>
          Ranking do dia
        </button>
      </div>
      {tab === 'pontos' ? (
        <>
          <ul className="score-parts">
            {result.score.parts.map((p) => (
              <li key={p.label}>
                <span>{p.label}</span>
                <b className="tabnum">+{p.pts}</b>
              </li>
            ))}
          </ul>
          {result.official ? (
            <div className="daily-prize">
              <p>
                Prêmio: +<Coins n={result.coins} /> moedas{result.chests.map((c) => ` · ${CHEST_LABEL[c]}`).join('')}
              </p>
              <p className="small">
                <Fire size={14} weight="fill" /> {result.streak} {result.streak === 1 ? 'dia seguido' : 'dias seguidos'}
                {result.streak % STREAK_CHEST_EVERY === 0 ? ' · Baú Épico da sequência!' : ` · faltam ${STREAK_CHEST_EVERY - (result.streak % STREAK_CHEST_EVERY)} para o Baú Épico`}
              </p>
              <p className="small muted">Saldo: {coins} moedas</p>
            </div>
          ) : (
            <p className="small muted center">A tentativa oficial de hoje já foi. Amanhã tem desafio novo!</p>
          )}
          <p className="small muted center">Faixas: {DAILY_TIERS.filter((t) => t.chest).map((t) => `${t.label} ${t.min}+ (${CHEST_LABEL[t.chest!]})`).join(' · ')}</p>
        </>
      ) : (
        <DailyRanking />
      )}
      <div className="end-actions">
        <button className="btn" onClick={onRetry}>
          Treinar de novo
        </button>
        <button className="btn primary" onClick={onMenu}>
          Menu
        </button>
      </div>
    </div>
  );
}
