/** v1.27 (3.2) / pedido 75: janela dos dias seguidos — abre sozinha 1x por dia; o selo 🔥 reabre só para ver. */
import { CheckCircle, X } from '@phosphor-icons/react';
import { createPortal } from 'react-dom';
import { STREAK_REWARDS, type StreakStatus } from '../../state/loginStreak';
import { CHEST_COLOR } from '../../state/chests';
import { ChestArt } from '../chestArt';
import { Coins } from '../common';

export function StreakModal({ st, onClaim, onClose }: { st: StreakStatus; onClaim: () => void; onClose: () => void }) {
  return createPortal(
    <div className="modal-backdrop streak-backdrop" onClick={onClose}>
      <div className="streak-card" role="dialog" aria-modal="true" aria-label="Dias seguidos" onClick={(e) => e.stopPropagation()}>
        <button className="streak-x" onClick={onClose} aria-label="Fechar">
          <X size={20} weight="bold" />
        </button>
        <h2>Dias seguidos</h2>
        <p className="small muted center">Abra o jogo todo dia. Perdeu um dia, recomeça.</p>
        <div className="streak-days">
          {STREAK_REWARDS.map((r, i) => {
            const d = i + 1;
            const done = d <= st.claimedDays;
            const today = d === st.day && st.available;
            return (
              <div key={d} className={`sd ${done ? 'done' : ''} ${today ? 'today' : ''} ${r.chest ? 'big' : ''}`} style={r.chest ? { ['--tier' as string]: CHEST_COLOR.epico } : undefined}>
                <small>Dia {d}</small>
                {r.chest ? <ChestArt tier="epico" size={40} glow={CHEST_COLOR.epico} /> : <Coins n={r.coins} animate={false} />}
                {done && <CheckCircle className="sd-ok" size={18} weight="fill" />}
              </div>
            );
          })}
        </div>
        {st.available ? (
          <button className="btn gold big streak-claim" onClick={onClaim}>
            Resgatar
          </button>
        ) : (
          <p className="small center streak-next">Volte amanhã para o Dia {(st.day % 7) + 1}.</p>
        )}
      </div>
    </div>,
    document.body,
  );
}
