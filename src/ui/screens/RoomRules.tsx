import { useState } from 'react';
import { Info, Lock } from '@phosphor-icons/react';
import type { ModifierId } from '../../state/journey';
import { clashWith, MAX_ROOM_MODS, modInfo, modLabel, ROOM_MODS } from '../../state/roomRules';
import { Modal } from '../common';

/** Pedido 173: escolha das regras da sala (só o dono). Cinza = desativado; amarelo = ativo; vermelho = bloqueado. */
export function RoomRulesPicker({ value, onChange, onClose }: { value: string[]; onChange: (mods: string[]) => void; onClose: () => void }) {
  // pedido 174: estado local (resposta na hora, mesmo quando a sala online ainda vai sincronizar)
  const [active, setActive] = useState<ModifierId[]>(() => value as ModifierId[]);
  const set = (next: ModifierId[]) => {
    setActive(next);
    onChange(next);
  };
  const [note, setNote] = useState<string | null>(null);
  const [info, setInfo] = useState<ModifierId | null>(null);
  const tap = (id: ModifierId) => {
    setInfo(null);
    if (active.includes(id)) return set(active.filter((x) => x !== id));
    const c = clashWith(id, active);
    if (c) return setNote(`Esse modificador não pode ser usado junto com ${modLabel(c)}.`);
    if (active.length >= MAX_ROOM_MODS) return setNote(`Dá para ativar até ${MAX_ROOM_MODS} regras.`);
    setNote(null);
    set([...active, id]);
  };
  return (
    <Modal onClose={onClose} className="sheet room-rules">
      <h3>Regras da sala</h3>
      <p className="small muted">Até {MAX_ROOM_MODS} regras da Jornada. Todos veem antes de começar.</p>
      <div className="rr-grid">
        {ROOM_MODS.map(({ id }) => {
          const on = active.includes(id);
          const blocked = !on && !!clashWith(id, active);
          return (
            <div key={id} className="rr-row">
              {/* o botão inteiro (texto incluído) liga/desliga; nada dentro dele recebe o toque */}
              <button type="button" className={`rr-btn ${on ? 'on' : blocked ? 'blocked' : ''}`} onClick={() => tap(id)} aria-pressed={on} aria-disabled={blocked}>
                {blocked && <Lock size={12} weight="bold" aria-hidden />}
                <span>{modLabel(id)}</span>
              </button>
              {/* "i" fora do botão, área própria de 44x44: só abre a explicação */}
              <button type="button" className={`rr-i ${info === id ? 'open' : ''}`} aria-label={`O que é ${modLabel(id)}`} onClick={() => setInfo(info === id ? null : id)}>
                <Info size={18} weight="bold" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
      {info && <p className="rr-info"><b>{modLabel(info)}:</b> {modInfo(info)}</p>}
      {note && <p className="rr-note">{note}</p>}
      <div className="modal-actions">
        {active.length > 0 && <button className="btn secondary" onClick={() => set([])}>Limpar</button>}
        <button className="btn primary" onClick={onClose}>Pronto</button>
      </div>
    </Modal>
  );
}

/** Lista curta das regras ativas (convite, lobby). */
export const rulesText = (mods?: string[]) => (mods?.length ? (mods as ModifierId[]).map(modLabel).join(' · ') : '');

/** Selo discreto das regras ativas; tocar mostra as explicações. */
export function RulesBadge({ mods, className = '' }: { mods?: string[]; className?: string }) {
  const [open, setOpen] = useState(false);
  if (!mods?.length) return null;
  return (
    <>
      <button className={`rules-badge ${className}`} onClick={() => setOpen(true)} aria-label="Regras da sala">
        <Info size={12} weight="bold" aria-hidden /> {mods.length === 1 ? modLabel(mods[0] as ModifierId) : `${mods.length} regras`}
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)} className="sheet room-rules">
          <h3>Regras desta sala</h3>
          {(mods as ModifierId[]).map((id) => (
            <p key={id} className="rr-info"><b>{modLabel(id)}:</b> {modInfo(id)}</p>
          ))}
          <div className="modal-actions"><button className="btn primary" onClick={() => setOpen(false)}>Fechar</button></div>
        </Modal>
      )}
    </>
  );
}
