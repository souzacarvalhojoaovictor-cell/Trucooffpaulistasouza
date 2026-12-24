/** "Meus baús" e a abertura animada (pedido 28). */
import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { sound } from '../../audio/sound';
import { itemById, RARITY, RARITY_ORDER, type ShopItem } from '../../state/catalog';
import { applyChestResult, CHEST_COINS, CHEST_COLOR, CHEST_LABEL, CHEST_ODDS, rollChest, type ChestResult, type OwnedChest } from '../../state/chests';
import type { SaveData } from '../../state/store';
import { equipItems } from '../../state/themes';
import { ChestArt } from '../chestArt';
import { Coins, TopBar } from '../common';
import { Header } from '../App';
import { FloatingDecor } from '../design';
import { ItemThumb } from './ItemPreview';

export function MyChests({ save, update }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void }) {
  const [open, setOpen] = useState<OwnedChest | null>(null);
  const [all, setAll] = useState<BulkItem[] | null>(null);
  const list = [...save.chests].sort((a, b) => RARITY_ORDER.indexOf(b.tier) - RARITY_ORDER.indexOf(a.tier));
  const openAll = () => {
    // sorteia em sequência (o item de um baú já conta como seu no seguinte) e grava tudo antes da animação
    let s = save;
    const out: BulkItem[] = [];
    for (const c of list) {
      const r = rollChest(c.tier, s.owned);
      s = applyChestResult(s, c.id, r);
      out.push({ chest: c, res: r });
    }
    update((cur) => out.reduce((acc, x) => applyChestResult(acc, x.chest.id, x.res), cur));
    sound.play('chips');
    setAll(out);
  };
  return (
    <div className="my-chests">
      {list.length > 1 && (
        <button className="btn gold big open-all" onClick={openAll}>
          Abrir todos ({list.length})
        </button>
      )}
      {list.length === 0 ? (
        <p className="muted center small">Nenhum baú guardado. Ganhe baús na Jornada (fases, chefões e marcos de estrelas) e nas missões semanais.</p>
      ) : (
        <div className="chest-grid">
          {list.map((c) => (
            <div key={c.id} role="button" tabIndex={0} className={`chest-slot t-${c.tier}`} style={{ ['--tier' as string]: CHEST_COLOR[c.tier] }} onClick={() => setOpen(c)} onKeyDown={(e) => e.key === 'Enter' && setOpen(c)}>
              <ChestArt tier={c.tier} size={96} glow={CHEST_COLOR[c.tier]} />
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
      {all && createPortal(<BulkOpener items={all} save={save} onClose={() => setAll(null)} />, document.body)}
    </div>
  );
}

type Stage = 'odds' | 'shake' | 'reveal';
interface BulkItem {
  chest: OwnedChest;
  res: ChestResult;
}

/** Item repetido: em preto e branco com o carimbo REPETIDO e as moedas que rendeu. */
export function RepeatedItem({ it, coins, save, small }: { it: ShopItem; coins: number; save: SaveData; small?: boolean }) {
  return (
    <div className={`cr-item repeated ${small ? 'small' : ''}`}>
      <span className="rep-thumb cr-thumb shelf-preview">
        <ItemThumb it={it} save={save} />
        <i className="rep-stamp">REPETIDO</i>
      </span>
      <b>{it.name}</b>
      <small className="rep-coins">Repetido: +{coins} moedas</small>
    </div>
  );
}

/** Pedido 94 (4b): o item é o centro da cena — o baú abre embaixo e o item sobe, grande, com o brilho atrás. Igual para novo e repetido. */
function RevealStage({ tier, color, it, repeated, save, rank = 0, reduced }: { tier: OwnedChest['tier']; color: string; it?: ShopItem; repeated?: boolean; save: SaveData; rank?: number; reduced?: boolean }) {
  return (
    <div className="cr-stage">
      <div className="chest-aura big" />
      {rank === 4 && !reduced && <div className="chest-burst" />}
      {!reduced && <div className="cr-light" aria-hidden />}
      <span className="cr-chest">
        <ChestArt tier={tier} size={78} open glow={color} />
      </span>
      {it && (
        <span className={`cr-rise r-${it.rarity}`}>
          <span className={`cr-big shelf-preview ${repeated ? 'rep' : ''}`}>
            <ItemThumb it={it} save={save} />
            {repeated && <i className="rep-stamp corner">REPETIDO</i>}
          </span>
        </span>
      )}
    </div>
  );
}

/** "Abrir todos": um baú depois do outro (dá para pular) e o resumo no fim. */
function BulkOpener({ items, save, onClose }: { items: BulkItem[]; save: SaveData; onClose: () => void }) {
  const [i, setI] = useState(0);
  const done = i >= items.length;
  useEffect(() => {
    if (done) return;
    const r = RARITY_ORDER.indexOf(items[i].res.rarity);
    sound.play((['coins', 'chips', 'epic', 'epic', 'legend'] as const)[r]);
    const t = window.setTimeout(() => setI((x) => x + 1), save.settings.reducedEffects ? 600 : 1300);
    return () => window.clearTimeout(t);
  }, [i, done, items, save.settings.reducedEffects]);
  const coins = items.reduce((a, x) => a + x.res.coins + x.res.repeatedCoins, 0);
  const news = items.filter((x) => x.res.item);
  const reps = items.filter((x) => x.res.repeated);
  const cur = items[Math.min(i, items.length - 1)];
  const curItem = itemById(cur.res.item ?? cur.res.repeated ?? '');
  return (
    <div className="modal-backdrop chest-backdrop">
      <div className="modal chest-modal bulk-open" style={{ ['--glow' as string]: CHEST_COLOR[cur.res.rarity] } as CSSProperties}>
        {!done ? (
          <div className="chest-reveal v94" key={i}>
            <small className="muted tabnum">
              Baú {i + 1} de {items.length}
            </small>
            <RevealStage tier={cur.chest.tier} color={CHEST_COLOR[cur.res.rarity]} it={curItem} repeated={!cur.res.item} save={save} reduced={save.settings.reducedEffects} />
            {curItem && (
              <div className="cr-caption">
                <b>{curItem.name}</b>
                {cur.res.item ? <small style={{ color: CHEST_COLOR[curItem.rarity] }}>{RARITY[curItem.rarity].label} · novo!</small> : <small className="rep-coins">Repetido: +{cur.res.repeatedCoins} moedas</small>}
              </div>
            )}
            <p className="end-coins ok">+{cur.res.coins} moedas do baú</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setI(items.length)}>
                Pular animação
              </button>
            </div>
          </div>
        ) : (
          <div className="bulk-summary">
            <h2>Resumo dos baús</h2>
            <p className="end-coins ok">
              {items.length} baús · +<Coins n={coins} /> moedas
            </p>
            {news.length > 0 && <h4>Itens novos ({news.length})</h4>}
            <ul className="bulk-list">
              {news.map((x) => {
                const it = itemById(x.res.item!)!;
                return (
                  <li key={x.chest.id} className={`r-${it.rarity}`}>
                    <ItemThumb it={it} save={save} />
                    <span>
                      <b>{it.name}</b>
                      <small style={{ color: CHEST_COLOR[it.rarity] }}>{RARITY[it.rarity].label}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
            {reps.length > 0 && <h4>Repetidos ({reps.length})</h4>}
            <ul className="bulk-list">
              {reps.map((x) => {
                const it = itemById(x.res.repeated!)!;
                return (
                  <li key={x.chest.id} className="rep">
                    <span className="rep-thumb">
                      <ItemThumb it={it} save={save} />
                      <i className="rep-stamp">REPETIDO</i>
                    </span>
                    <span>
                      <b>{it.name}</b>
                      <small>+{x.res.repeatedCoins} moedas</small>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="modal-actions">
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

function ChestOpener({ chest, save, update, onClose }: { chest: OwnedChest; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>('odds');
  const [res, setRes] = useState<ChestResult | null>(null);
  const [equipped, setEquipped] = useState(false);
  const reduced = save.settings.reducedEffects;
  const rank = res ? RARITY_ORDER.indexOf(res.rarity) : 0;

  const start = () => {
    // pedido 34: o resultado é gravado ANTES da animação (fechar no meio não reabre o baú)
    const r = rollChest(chest.tier, save.owned);
    update((s) => applyChestResult(s, chest.id, r));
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
          <div className="chest-reveal v94">
            {!reduced && rank >= 3 && <div className="cr-flash" aria-hidden />}
            <RevealStage tier={chest.tier} color={color} it={item ?? rep ?? undefined} repeated={!item} save={save} rank={rank} reduced={reduced} />
            {(item ?? rep) && (
              <div className="cr-caption">
                <b>{(item ?? rep)!.name}</b>
                {item ? <small style={{ color }}>{RARITY[item.rarity].label} · novo!</small> : <small className="rep-coins">Repetido</small>}
              </div>
            )}
            <p className="end-coins ok">
              +{res.coins} moedas do baú{res.repeatedCoins ? ` · +${res.repeatedCoins} do repetido` : ''}
            </p>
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

/** Pedido 84: tela própria de Baús (aberta pelo baú do topo do menu). */
export function ChestsScreen({ save, update, onBack }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void }) {
  return (
    <div className="screen missions chests-screen decor">
      <FloatingDecor />
      <TopBar save={save} />
      <Header title="Baús" onBack={onBack} />
      <section className="mission-sec grow">
        <MyChests save={save} update={update} />
      </section>
    </div>
  );
}
