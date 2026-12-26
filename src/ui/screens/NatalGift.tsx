/**
 * Pedidos 272/273: abertura do presente de Natal (código da @nineiva e da conta de teste).
 * A tela escurece e neva; uma folha de papel vermelha sobe; os flocos caem e formam a mensagem frase por frase;
 * o trenó do Noel passa no céu deixando um rastro dourado; no fim, a lista do que entrou e o botão de fechar.
 * Toque na tela pula direto para o final.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { Coins } from '@phosphor-icons/react';
import { sound } from '../../audio/sound';
import { CATEGORIES, type ShopItem } from '../../state/catalog';
import type { ChestTier } from '../../state/chests';
import type { SaveData } from '../../state/store';
import { ChestArt } from '../chestArt';
import { OnTop } from '../common';
import { ItemThumb } from './ItemPreview';

export const NG_LINE0 = 1900; // primeira frase começa a se formar (ms)
export const NG_LINE_GAP = 1150; // intervalo entre frases
export const NG_DONE = 7800; // lista e botão aparecem
const CHEST_NAME: Record<string, string> = { comum: 'Baú Comum', incomum: 'Baú Incomum', raro: 'Baú Raro', epico: 'Baú Épico', lendario: 'Baú Lendário', mitico: 'Baú Mítico' };

/** Trenó com duas renas, no traço do jogo (contorno escuro, cores chapadas). */
function Sleigh() {
  const S = { stroke: '#1a0a0a', strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const deer = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M8 22 L4 10 M4 14 L0 12 M8 16 L12 8 M10 12 L14 11" fill="none" {...S} stroke="#7a4a1e" strokeWidth={2.2} />
      <ellipse cx="22" cy="34" rx="16" ry="8" fill="#a0632a" {...S} />
      <path d="M12 30 C8 24 8 20 10 18 L16 18 C18 22 18 26 16 30 Z" fill="#a0632a" {...S} />
      <circle cx="9" cy="19" r="2" fill="#d8202c" />
      <path d="M12 40 L8 52 M18 41 L20 52 M28 41 L26 52 M34 39 L40 50" fill="none" {...S} />
    </g>
  );
  return (
    <svg className="ng-sleigh-art" viewBox="0 0 250 64" aria-hidden>
      {deer(150)}
      {deer(196)}
      <path d="M86 40 C120 36 150 36 152 34 M86 44 C130 42 190 40 198 34" fill="none" stroke="#e8c45a" strokeWidth="1.8" />
      <path d="M26 30 L92 30 C96 30 98 34 96 38 L90 48 L30 48 C22 48 18 40 20 34 Z" fill="#c4161f" {...S} />
      <path d="M14 54 L96 54 C104 54 108 48 106 44" fill="none" stroke="#e8c45a" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M34 48 L30 54 M84 48 L86 54" fill="none" stroke="#e8c45a" strokeWidth="2.4" />
      <path d="M30 34 L92 34" stroke="#e8c45a" strokeWidth="2" />
      <circle cx="54" cy="22" r="9" fill="#c4161f" {...S} />
      <circle cx="62" cy="16" r="6" fill="#f2c9a8" {...S} />
      <path d="M57 18 C58 25 66 26 69 19 C66 21 61 21 57 18 Z" fill="#fff" {...S} strokeWidth={1.6} />
      <path d="M57 13 C58 6 66 4 70 10 L74 6" fill="#c4161f" {...S} />
      <circle cx="74" cy="6" r="2.4" fill="#fff" {...S} strokeWidth={1.4} />
      <rect x="36" y="14" width="12" height="14" rx="2" fill="#2a8a4a" {...S} />
      <path d="M42 14 L42 28 M36 21 L48 21" stroke="#e8c45a" strokeWidth="1.8" />
    </svg>
  );
}

export function NatalGift({ message, items, coins, chests, save, onClose }: { message: string; items: ShopItem[]; coins: number; chests: ChestTier[]; save: SaveData; onClose: () => void }) {
  const [skip, setSkip] = useState(false);
  const [done, setDone] = useState(false);
  const lines = message.split('\n').filter(Boolean);
  useEffect(() => {
    const ts = [window.setTimeout(() => sound.play('legend'), NG_LINE0 + (lines.length - 1) * NG_LINE_GAP + 900), window.setTimeout(() => setDone(true), NG_DONE)];
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [lines.length]);
  const finish = () => {
    if (!skip) setSkip(true);
    setDone(true);
  };
  const label = (it: ShopItem) => CATEGORIES.find((c) => c.kind === it.kind)?.label ?? (it.kind === 'title' ? 'Título' : it.kind === 'kit' ? 'Kit' : '');
  return (
    <OnTop>
      <div className={`natal-gift ${skip ? 'skip' : ''} ${done ? 'done' : ''}`} role="dialog" aria-label="Presente de Natal" onClick={done ? undefined : finish}>
        <div className="ng-snow" aria-hidden>
          {Array.from({ length: 34 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 31 + 5) % 100}%`, animationDelay: `${-((i * 0.61) % 7)}s`, animationDuration: `${6 + (i % 5)}s`, ['--s' as string]: `${0.5 + (i % 4) * 0.22}` } as CSSProperties} />
          ))}
        </div>
        <div className="ng-sleigh" aria-hidden>
          <span className="ng-trail" />
          <Sleigh />
        </div>
        <div className="ng-stage">
          <div className="ng-paper">
            <div className="ng-text">
              {lines.map((l, i) => {
                const d = NG_LINE0 + i * NG_LINE_GAP;
                return (
                  <p key={i} className={`ng-line ${i === 0 ? 'ng-title' : i === lines.length - 1 ? 'ng-sign' : ''}`} style={{ ['--d' as string]: `${d}ms` } as CSSProperties}>
                    <span className="ng-flakes" aria-hidden>
                      {Array.from({ length: 16 }, (_, k) => (
                        <i key={k} style={{ left: `${(k * 6.3 + (i * 11) % 7) % 100}%`, top: `${(k * 37) % 80}%`, ['--k' as string]: k, ['--sx' as string]: `${((k * 53) % 120) - 60}px` } as CSSProperties} />
                      ))}
                    </span>
                    <span className="ng-words">{l}</span>
                  </p>
                );
              })}
            </div>
          </div>
          {done && (
            <div className="ng-list">
              <small className="ng-list-title">Presentes que entraram na sua conta</small>
              <div className="ng-items">
                {items.map((it, i) => (
                  <div key={it.id} className="ng-item" style={{ ['--k' as string]: i } as CSSProperties}>
                    <span className="shelf-preview">
                      <ItemThumb it={it} save={save} />
                    </span>
                    <small>{label(it)}</small>
                    <b>{it.name}</b>
                  </div>
                ))}
                {chests.map((c, i) => (
                  <div key={`c${i}`} className="ng-item" style={{ ['--k' as string]: items.length + i } as CSSProperties}>
                    <span className="shelf-preview">
                      <ChestArt tier={c} size={44} />
                    </span>
                    <small>Baú</small>
                    <b>{CHEST_NAME[c] ?? 'Baú'}</b>
                  </div>
                ))}
                {coins > 0 && (
                  <div className="ng-item" style={{ ['--k' as string]: items.length + chests.length } as CSSProperties}>
                    <span className="shelf-preview">
                      <Coins size={38} weight="duotone" color="#f2c14e" />
                    </span>
                    <small>Moedas</small>
                    <b>+{coins}</b>
                  </div>
                )}
              </div>
              <button className="btn primary ng-close" onClick={onClose}>
                Fechar
              </button>
            </div>
          )}
        </div>
        {!done && <p className="ng-hint">Toque para pular</p>}
      </div>
    </OnTop>
  );
}
