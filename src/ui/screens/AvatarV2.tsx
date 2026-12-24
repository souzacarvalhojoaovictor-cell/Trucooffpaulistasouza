/** Pedido 227: tela do avatar novo — personagem + itens por encaixe (cabeça, rosto, roupa), com prévia ao vivo. */
import { useEffect, useState } from 'react';
import { Header } from '../App';
import { FloatingDecor } from '../design';
import { Avatar, Modal } from '../common';
import { RARITY, RARITY_RANK, type Rarity } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { CHARS, ITEMS, EXCLUSIVE_ITEMS, charById, v2ItemById, type ItemDef } from '../../avatar/v2/catalog';
import { encodeLook, equipItem, setLook } from '../../avatar/v2/save';
import type { Slot } from '../../avatar/v2/compose';

type Tab = 'char' | Slot;
const TABS: [Tab, string][] = [
  ['char', 'Personagem'],
  ['head', 'Cabeça'],
  ['face', 'Rosto'],
  ['outfit', 'Roupa'],
];
const LADDER: Rarity[] = ['comum', 'incomum', 'raro', 'epico', 'lendario', 'mitico'];

export function AvatarV2Screen({ save, update, onBack }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>('char');
  const av = save.av2;
  if (!av) return null;
  const eq = av.eq;
  const frame = save.equipped.frame;
  const ownedChars = CHARS.filter((c) => av.chars.includes(c.id));
  const slotItems = (slot: Slot) =>
    ITEMS.filter((i) => i.slot === slot && av.items.includes(i.id)).sort((a, b) => RARITY_RANK[a.rarity] - RARITY_RANK[b.rarity] || a.name.localeCompare(b.name));
  // contador sem os exclusivos de quem não tem (Fundador / Primeira Dama ficam invisíveis)
  const slotTotal = (slot: Slot) => ITEMS.filter((i) => i.slot === slot && (!EXCLUSIVE_ITEMS.has(i.id) || av.items.includes(i.id))).length;
  const wear = (slot: Slot, id: string | null) => update((s) => equipItem(s, slot, id));
  const cur = charById(eq.char);
  return (
    <div className="screen decor av2-screen">
      <FloatingDecor />
      <Header title="Avatar" onBack={onBack} />
      <div className="av2-hero">
        <Avatar id={encodeLook(eq)} size={150} frame={frame} />
        <div className="av2-hero-info">
          <b>{cur?.name ?? ''}</b>
          {(['head', 'face', 'outfit'] as Slot[]).map((s) => {
            const it = v2ItemById(eq[s]);
            return (
              <span key={s} className="av2-worn">
                <small>{TABS.find((t) => t[0] === s)![1]}</small>
                {it ? <em style={{ color: RARITY[it.rarity].color }}>{it.name}</em> : <em className="muted">nada</em>}
              </span>
            );
          })}
        </div>
      </div>
      <div className="tabs av2-tabs">
        {TABS.map(([t, l]) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'char' ? (
        <>
          <p className="muted center small">Personagens não têm raridade. Os itens servem em qualquer um.</p>
          <div className="av2-grid">
            {ownedChars.map((c) => (
              <button key={c.id} className={`av2-card ${eq.char === c.id ? 'on' : ''}`} onClick={() => update((s) => setLook(s, { ...eq, char: c.id }))}>
                <Avatar id={encodeLook({ char: c.id })} size={64} />
                <b>{c.name}</b>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="av2-ladder" aria-label="Escada de raridade">
            {LADDER.map((r, i) => (
              <span key={r} style={{ color: RARITY[r].color }}>
                {i > 0 && <i>›</i>}
                {RARITY[r].label}
              </span>
            ))}
          </div>
          <p className="muted center small">
            {slotItems(tab).length} de {slotTotal(tab)} itens de {TABS.find((t) => t[0] === tab)![1].toLowerCase()}
          </p>
          <div className="av2-grid">
            <button className={`av2-card ${!eq[tab] ? 'on' : ''}`} onClick={() => wear(tab, null)}>
              <Avatar id={encodeLook({ ...eq, [tab]: null })} size={64} />
              <b>Nenhum</b>
            </button>
            {slotItems(tab).map((it: ItemDef) => (
              <button
                key={it.id}
                className={`av2-card ${eq[tab] === it.id ? 'on' : ''}`}
                style={{ borderColor: RARITY[it.rarity].color }}
                onClick={() => wear(tab, eq[tab] === it.id ? null : it.id)}
              >
                <Avatar id={encodeLook({ ...eq, [tab]: it.id })} size={64} />
                <b>{it.name}</b>
                <small style={{ color: RARITY[it.rarity].color }}>{RARITY[it.rarity].label}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Pedido 227: aviso "Mudanças" — uma vez só, para quem foi migrado. "Entendi" libera depois de 3 segundos. */
export const AV2_NOTICE_TITLE = 'Mudanças nos avatares';
export const AV2_NOTICE_TEXT = [
  'Os avatares agora são formados por um personagem e itens.',
  'Ninguém perdeu nada: cada avatar seu virou um personagem com os itens dele, e o seu visual continua o mesmo.',
  'Os itens ficam separados por cabeça, rosto e roupa, e cada um pode ser usado em qualquer personagem.',
  'A raridade agora é dos itens. Os personagens não têm raridade.',
  'Novos itens saem jogando: na loja, nos baús, na Jornada, nos eventos e nas conquistas.',
];
export function Av2Notice({ onClose }: { onClose: () => void }) {
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <Modal className="av2-notice">
      <h2>{AV2_NOTICE_TITLE}</h2>
      <ul>
        {AV2_NOTICE_TEXT.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <button className="btn primary wide" disabled={left > 0} onClick={onClose}>
        {left > 0 ? `Entendi (${left})` : 'Entendi'}
      </button>
    </Modal>
  );
}

