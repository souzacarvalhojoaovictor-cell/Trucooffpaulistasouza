import { OnTop } from '../common';
/**
 * Pedido 70: abertura do presente "Primeira Dama".
 * A tela escurece, pétalas caem, o envelope com selo de coração abre, a carta sobe com a mensagem
 * e os itens aparecem um a um. "Equipar tudo" veste o kit inteiro de uma vez.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { sound } from '../../audio/sound';
import { CATEGORIES, type ShopItem } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { ItemThumb } from './ItemPreview';

const NOTE_KEY = 'truco-offline:dama-bilhete';
/** Hotfix v1.32.1: o bilhete fica só neste aparelho, para o "Ver de novo". */
export function damaNote(): string {
  try {
    return localStorage.getItem(NOTE_KEY) || 'Para a Primeira Dama do Truco, com carinho.';
  } catch {
    return 'Para a Primeira Dama do Truco, com carinho.';
  }
}
export function keepDamaNote(msg: string) {
  try {
    if (msg) localStorage.setItem(NOTE_KEY, msg);
  } catch {
    /* sem armazenamento: tudo bem */
  }
}

/** Veste todos os itens do kit (o time vai para o seu lado; as frases já ficam liberadas). */
export function equipAll(s: SaveData, items: ShopItem[]): SaveData {
  const e = { ...s.equipped } as unknown as Record<string, string>;
  let profile = s.profile;
  for (const it of items) {
    if (it.kind === 'avatar') profile = profile ? { ...profile, avatar: it.avatar! } : profile;
    else if (it.kind === 'name') e.nameFx = it.id;
    else if (it.kind === 'team') e.teamUs = it.id;
    else if (it.kind !== 'phrases') e[it.kind] = it.id;
  }
  return { ...s, profile, equipped: e as unknown as SaveData['equipped'] };
}

export function DamaGift({ items, message, save, onEquipAll, onClose }: { items: ShopItem[]; message: string; save: SaveData; onEquipAll: () => void; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(true), 1600);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!open) return;
    sound.play('legend');
    const t = window.setTimeout(() => setDone(true), 2600 + items.length * 260);
    return () => window.clearTimeout(t);
  }, [open, items.length]);
  const label = (it: ShopItem) => CATEGORIES.find((c) => c.kind === it.kind)?.label ?? (it.kind === 'title' ? 'Título' : '');
  return (
    <OnTop>
    <div className={`dama-gift ${open ? 'open' : ''}`} role="dialog" aria-label="Presente Primeira Dama">
      <div className="dg-rain" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => (
          <b key={i} className={i % 3 ? 'petal' : 'heart'} style={{ left: `${(i * 37 + 7) % 100}%`, animationDelay: `${-(i * 0.73) % 6}s`, animationDuration: `${5 + (i % 5)}s`, ['--s' as string]: `${0.7 + (i % 4) * 0.18}` } as CSSProperties} />
        ))}
      </div>
      <div className="dg-stage">
        <button className="dg-envelope" onClick={() => setOpen(true)} aria-label="Abrir envelope">
          <span className="dg-env-back" />
          <span className="dg-letter">
            <span className="dg-letter-title">Primeira Dama</span>
            <span className="dg-letter-text">{message}</span>
          </span>
          <span className="dg-env-front" />
          <span className="dg-env-flap" />
          <span className="dg-seal">♥</span>
        </button>
        {!open && <p className="dg-hint">Toque no envelope</p>}
        {open && (
          <div className="dg-items">
            {items.map((it, i) => (
              <div key={it.id} className="dg-item" style={{ ['--k' as string]: i } as CSSProperties}>
                <span className="shelf-preview">
                  <ItemThumb it={it} save={save} />
                </span>
                <small>{label(it)}</small>
                <b>{it.name}</b>
              </div>
            ))}
          </div>
        )}
        {open && (
          <div className={`dg-actions ${done ? 'show' : ''}`}>
            <button className="btn dg-equip" onClick={onEquipAll}>
              Equipar tudo
            </button>
            <button className="btn secondary" onClick={onClose}>
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
    </OnTop>
  );
}
