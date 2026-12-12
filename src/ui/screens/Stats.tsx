import { LockSimple, Trophy } from '@phosphor-icons/react';
import { useState } from 'react';
import { ACHIEVEMENTS } from '../../state/achievements';
import { emptyStats, type ModeKey, type ModeStats, type SaveData } from '../../state/store';
import { Header } from '../App';

function sum(save: SaveData): ModeStats {
  const t = emptyStats();
  for (const m of Object.values(save.stats)) {
    for (const k of Object.keys(t) as (keyof ModeStats)[]) {
      if (k === 'bestStreak' || k === 'streak') t[k] = Math.max(t[k], m[k]);
      else t[k] += m[k];
    }
  }
  return t;
}

export function StatsScreen({ save, onBack }: { save: SaveData; onBack: () => void }) {
  const [tab, setTab] = useState<'total' | ModeKey>('total');
  const s = tab === 'total' ? sum(save) : save.stats[tab];
  const pct = s.games ? Math.round((s.wins / s.games) * 100) : 0;
  const rows: [string, string | number][] = [
    ['Partidas', s.games],
    ['Vitórias', s.wins],
    ['% de vitória', `${pct}%`],
    ['Maior sequência', s.bestStreak],
    ['Trucos pedidos', s.trucosAsked],
    ['…e mãos ganhas', s.trucosAskedWon],
    ['Trucos aceitos', s.trucosAccepted],
    ['Trucos corridos', s.trucosRan],
    ['Rodadas ganhas com Zap', s.zapWins],
    ['Mãos de 11 jogadas', s.mao11Played],
    ['Mãos de 11 vencidas', s.mao11Won],
    ['Saldo histórico (apostado)', s.coinsNet > 0 ? `+${s.coinsNet}` : s.coinsNet],
  ];
  return (
    <div className="screen">
      <Header title="Estatísticas" onBack={onBack} />
      <div className="tabs">
        {(['total', '1x1', '2x2', '3x3'] as const).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'total' ? 'Total' : t}
          </button>
        ))}
      </div>
      <table className="stats-table">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Conquistas</h3>
      <ul className="ach-list">
        {ACHIEVEMENTS.map((a) => {
          const got = !!save.achievements[a.id];
          return (
            <li key={a.id} className={got ? 'got' : ''}>
              <span className="ach-ico">{got ? <Trophy size={22} weight="duotone" /> : <LockSimple size={22} weight="duotone" />}</span>
              <span>
                <b>{a.name}</b>
                <small className="block muted">{a.desc}</small>
              </span>
              <span className="ach-rew">+{a.reward}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
