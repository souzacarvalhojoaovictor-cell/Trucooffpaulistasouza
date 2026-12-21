/** Cena de desbloqueio mítico (pedido 55): mais forte que a do baú lendário. */
import { useEffect } from 'react';
import { sound } from '../audio/sound';
import { itemById } from '../state/catalog';
import { mythicById } from '../state/mythic';
import type { SaveData } from '../state/store';
import { OnTop, TitleBadge } from './common';
import { ItemThumb } from './screens/ItemPreview';

const SPARKS = Array.from({ length: 24 }, (_, i) => i);

export function MythicUnlock({ id, save, onClose, onEquip }: { id: string; save: SaveData; onClose: () => void; onEquip: () => void }) {
  const m = mythicById(id);
  useEffect(() => {
    sound.play('cannon');
    const t = window.setTimeout(() => sound.play('coins'), 900);
    return () => window.clearTimeout(t);
  }, [id]);
  if (!m) return null;
  const items = m.items.filter((i) => !i.startsWith('title:'));
  const title = m.items.find((i) => i.startsWith('title:'));
  return (
    <OnTop>
    <div className="myth-unlock" role="dialog" aria-label={`Mítico desbloqueado: ${m.name}`}>
      <div className="mu-rays" />
      <div className="mu-prism" />
      <i className="mu-burst" />
      <i className="mu-burst d2" />
      <i className="mu-burst d3" />
      {SPARKS.map((i) => (
        <i key={i} className="mu-spark" style={{ ['--a' as string]: `${i * 15}deg`, animationDelay: `${(i % 4) * 0.12}s` }} />
      ))}
      <div className="mu-body">
        <div className="mu-kicker">{m.source === 'jornada' ? 'RECOMPENSA DA JORNADA' : 'CONQUISTA MÍTICA'}</div>
        <h2 className="mu-title">{m.name}</h2>
        <p className="mu-desc">{m.desc}</p>
        <div className="mu-items">
          {items.map((iid, i) => {
            const it = itemById(iid);
            return it ? (
              <div key={iid} className="mu-item" style={{ ['--i' as string]: i }}>
                <div className="shelf-item r-mitico is-animated" style={{ ['--rar' as string]: '#ff3b5c' }}>
                  <ItemThumb it={it} save={save} />
                  <small>{it.name}</small>
                </div>
              </div>
            ) : null;
          })}
        </div>
        {title && (
          <div className="mu-title-row">
            <small className="muted">Título</small>
            <TitleBadge id={title} />
          </div>
        )}
        {m.source === 'conquista' && <p className="mu-desc small">+{m.reward} moedas para resgatar em Conquistas</p>}
        <div className="mu-actions">
          <button className="btn gold" onClick={onEquip}>
            Usar agora
          </button>
          <button className="btn ghost" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
    </OnTop>
  );
}
