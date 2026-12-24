import { useState, type CSSProperties } from 'react';
import { ProfileTabs } from '../common';
import { emptyStats, type ModeKey, type ModeStats, type SaveData } from '../../state/store';
import { Header } from '../App';
import { FloatingDecor } from '../design';
import { Sword, CaretRight } from '@phosphor-icons/react';
import { RIVALS, rivalsBeaten } from '../../state/rivals';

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

export function StatsScreen({ save, onBack, onRivals, onProfile }: { save: SaveData; onBack: () => void; onRivals: () => void; onProfile?: () => void }) {
  const [tab, setTab] = useState<'total' | ModeKey>('total');
  const s = tab === 'total' ? sum(save) : save.stats[tab];
  const pct = s.games ? Math.round((s.wins / s.games) * 100) : 0;
  const rows: [string, string | number][] = [
    ['Maior sequência', s.bestStreak],
    ...(tab === 'total' && save.bestLavada ? ([['Maior lavada', `${save.bestLavada[0]} x ${save.bestLavada[1]}`]] as [string, string][]) : []),
    ['Trucos pedidos', s.trucosAsked],
    ['…e mãos ganhas', s.trucosAskedWon],
    ['Trucos aceitos', s.trucosAccepted],
    ['Trucos corridos', s.trucosRan],
    ['Rodadas ganhas com Zap', s.zapWins],
    ['Mãos de 11 jogadas', s.mao11Played],
    ['Mãos de 11 vencidas', s.mao11Won],
    ['Vitórias no Apostado', s.apostadoWins],
    ['Saldo histórico (apostado)', s.coinsNet > 0 ? `+${s.coinsNet}` : s.coinsNet],
  ];
  return (
    <div className="screen decor stats-screen">
      <FloatingDecor />
      <Header title={onProfile ? 'Perfil' : 'Estatísticas'} onBack={onBack} />
      {onProfile && <ProfileTabs on="stats" onProfile={onProfile} onStats={() => {}} />}
      <div className="tabs">
        {(['total', '1x1', '2x2', '3x3'] as const).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'total' ? 'Total' : t}
          </button>
        ))}
      </div>
      <div className="stats-hero">
        <div>
          <b>{s.games}</b>
          <small>partidas</small>
        </div>
        <div>
          <b>{s.wins}</b>
          <small>vitórias</small>
        </div>
        <div>
          <b>{pct}%</b>
          <small>de vitória</small>
          <span className="pct-bar">
            <i style={{ width: `${pct}%` } as CSSProperties} />
          </span>
        </div>
      </div>
      <table className="stats-table">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td>{v}</td>
            </tr>
          ))}
          {/* pedido 73: Rivais como uma linha normal da lista (toque abre a lista de rivais) */}
          <tr className="stats-link-row" onClick={onRivals} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onRivals()}>
            <td>
              <span className="rivals-link">
                <Sword size={16} weight="duotone" /> Rivais vencidos
              </span>
            </td>
            <td>
              {rivalsBeaten(save)}/{RIVALS.length} <CaretRight size={13} weight="bold" />
            </td>
          </tr>
        </tbody>
      </table>
      <p className="small muted center">As conquistas agora ficam na aba Missões.</p>
    </div>
  );
}
