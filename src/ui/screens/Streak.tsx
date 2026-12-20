/** v1.27 (3.2): tela simples da sequência de 7 dias. */
import { CheckCircle } from '@phosphor-icons/react';
import { STREAK_REWARDS, type StreakStatus } from '../../state/loginStreak';
import { ChestArt } from '../chestArt';
import { Coins, Modal } from '../common';

export function StreakModal({ st, onClaim, onClose }: { st: StreakStatus; onClaim: () => void; onClose: () => void }) {
  return (
    <Modal onClose={onClose} className="streak-modal">
      <h2>Dias seguidos</h2>
      <p className="small muted center">Abra o jogo todo dia. Perdeu um dia, a sequência recomeça.</p>
      <div className="streak-days">
        {STREAK_REWARDS.map((r, i) => {
          const d = i + 1;
          const done = d <= st.claimedDays;
          const today = d === st.day && st.available;
          return (
            <div key={d} className={`sd ${done ? 'done' : ''} ${today ? 'today' : ''} ${r.chest ? 'big' : ''}`}>
              <small>Dia {d}</small>
              {r.chest ? <ChestArt tier="epico" size={44} /> : <Coins n={r.coins} animate={false} />}
              {done && <CheckCircle className="sd-ok" size={20} weight="fill" />}
            </div>
          );
        })}
      </div>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          Depois
        </button>
        <button className="btn gold big" disabled={!st.available} onClick={onClaim}>
          Resgatar Dia {st.day}
        </button>
      </div>
    </Modal>
  );
}
