/** "Meus baús" e a abertura animada (pedido 28). */
import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { sound } from '../../audio/sound';
import { itemById, RARITY, RARITY_ORDER } from '../../state/catalog';
import { applyChestResult, CHEST_COINS, CHEST_COLOR, CHEST_LABEL, CHEST_ODDS, rollChest, type ChestResult, type OwnedChest } from '../../state/chests';
import type { SaveData } from '../../state/store';
import { equipItems } from '../../state/themes';
import { ChestArt } from '../chestArt';
import { Coins } from '../common';
import { ItemThumb } from './ItemPreview';

export function MyChests({ save, update }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void }) {
  const [open, setOpen] = useState<OwnedChest | null>(null);
  const list = [...save.chests].sort((a, b) => RARITY_ORDER.indexOf(b.tier) - RARITY_ORDER.indexOf(a.tier));
  return (
    <div className="my-chests">
      {list.length === 0 ? (
        <p className="muted center small">Nenhum baú guardado. Ganhe baús na Jornada (fases, chefões e marcos de estrelas) e nas missões semanais.</p>
      ) : (
        <div className="chest-grid">
          {list.map((c) => (
            <div key={c.id} role="button" tabIndex={0} className={`chest-slot t-${c.tier}`} style={{ ['--tier' as string]: CHEST_COLOR[c.tier] }} onClick={() => setOpen(c)} onKeyDown={(e) => e.key === 'Enter' && setOpen(c)}>
              <ChestArt tier={c.tier} size={70} />
              <b>{CHEST_LABEL[c.tier]}</b>
              <small className="muted">{c.from}</small>
              <button className="btn gold small chest-open-btn" onClick={(e) => { e.stopPropagation(); setOpen(c); }}>
                Abrir
              </button>
            </div>
          ))}
        </div>
      )}
      {open && createPortal(<ChestOpener chest={open} save={save} update={update} onClose={() => setOpen(null)} />, document.body)}
    </div>
  );
}

type Stage = 'odds' | 'shake' | 'reveal';

function ChestOpener({ chest, save, update, onClose }: { chest: OwnedChest; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>('odds');
  const [res, setRes] = useState<ChestResult | null>(null);
  const [equipped, setEquipped] = useState(false);
  const reduced = save.settings.reducedEffects;
  const rank = res ? RARITY_ORDER.indexOf(res.rarity) : 0;

  const start = () => {
    const r = rollChest(chest.tier, save.owned);
    setRes(r);
    setStage('shake');
  };

  useEffect(() => {
    if (stage !== 'shake' || !res) return;
    const total = reduced ? 500 : 1500 + rank * 350;
    const ticks: number[] = [];
    if (!reduced) for (let t = 0; t < total - 200; t += 380 - rank * 40) ticks.push(window.setTimeout(() => sound.play('tick'), t));
    const done = window.setTimeout(() => {
      setStage('reveal');
      update((s) => applyChestResult(s, chest.id, res));
      const sfx = ['coins', 'chips', 'epic', 'epic', 'legend'] as const;
      sound.play(sfx[rank]);
      if (rank >= 3) sound.play('coins');
      if (rank === 4 && !reduced) sound.play('thunder');
      sound.vibrate(rank >= 3 ? [60, 40, 120] : [40]);
    }, total);
    return () => {
      ticks.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, res, reduced, rank]);

  const item = res?.item ? itemById(res.item) : undefined;
  const rep = res?.repeated ? itemById(res.repeated) : undefined;
  const color = res ? CHEST_COLOR[res.rarity] : CHEST_COLOR[chest.tier];
  return (
    <div className="modal-backdrop chest-backdrop" onClick={() => stage !== 'shake' && onClose()}>
      <div className={`modal chest-modal stage-${stage} r${rank} ${reduced ? 'reduced' : ''}`} style={{ ['--glow' as string]: color } as CSSProperties} onClick={(e) => e.stopPropagation()}>
        {stage === 'odds' && (
          <>
            <ChestArt tier={chest.tier} size={110} />
            <h2>{CHEST_LABEL[chest.tier]}</h2>
            <small className="muted">{chest.from}</small>
            <table className="odds">
              <tbody>
                {RARITY_ORDER.map((r) => (
                  <tr key={r} className={CHEST_ODDS[chest.tier][r] ? '' : 'zero'}>
                    <td>
                      <i style={{ background: CHEST_COLOR[r] }} /> {RARITY[r].label}
                    </td>
                    <td className="tabnum">{CHEST_ODDS[chest.tier][r]}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small">
              + <Coins n={CHEST_COINS[chest.tier]} /> moedas · 1 item da loja
            </p>
            <div className="modal-actions">
              <button className="btn" onClick={onClose}>
                Depois
              </button>
              <button className="btn gold big" onClick={start}>
                Abrir
              </button>
            </div>
          </>
        )}
        {stage === 'shake' && (
          <div className="chest-stage">
            <div className="chest-aura" />
            <ChestArt tier={chest.tier} size={150} glow={color} className="shaking" />
          </div>
        )}
        {stage === 'reveal' && res && (
          <div className="chest-reveal">
            <div className="chest-aura big" />
            {rank === 4 && !reduced && <div className="chest-burst" />}
            <ChestArt tier={chest.tier} size={90} open glow={color} />
            {item ? (
              <div className={`cr-item r-${item.rarity}`}>
                <ItemThumb it={item} save={save} />
                <b>{item.name}</b>
                <small style={{ color }}>{RARITY[item.rarity].label} · novo!</small>
              </div>
            ) : (
              rep && (
                <div className="cr-item repeated">
                  <ItemThumb it={rep} save={save} />
                  <b>{rep.name}</b>
                  <small>
                    Repetido → +{res.repeatedCoins} moedas
                  </small>
                </div>
              )
            )}
            <p className="end-coins ok">+{res.coins + res.repeatedCoins} moedas</p>
            <div className="modal-actions">
              {item && item.kind !== 'phrases' && (
                <button className="btn gold" disabled={equipped} onClick={() => { update((s) => equipItems(s, [item.id])); setEquipped(true); }}>
                  {equipped ? 'Equipado!' : 'Equipar agora'}
                </button>
              )}
              <button className="btn primary" onClick={onClose}>
                Fechar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
