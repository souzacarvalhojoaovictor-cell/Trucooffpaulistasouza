import { myAvatarId } from '../avatar/v2/save';
/** v1.27 (2.6): coluna de conteúdo do menu em tela larga (tablet deitado / PC). No celular fica oculta. */
import type { ReactNode } from 'react';
import { missionDef } from '../state/missions';
import type { SaveData } from '../state/store';
import { Avatar, Coins, TitleBadge } from './common';
import { mythicGlowClass } from './mythicShowcase';

export function MenuSide({ save, slides, onProfile, onMissions }: { save: SaveData; slides: ReactNode[]; onProfile: () => void; onMissions: () => void }) {
  const eq = save.equipped;
  const daily = save.missions?.daily;
  const rows = (daily?.ids ?? []).map((id, i) => {
    const d = missionDef(id);
    return d ? { id, text: d.text, p: Math.min(d.target, daily!.progress[i] ?? 0), t: d.target, done: daily!.claimed[i] } : null;
  });
  const glow = mythicGlowClass(Object.values(eq).filter((v): v is string => typeof v === 'string'));
  return (
    <aside className="menu-side" aria-label="Resumo">
      <button className="ms-profile" onClick={onProfile}>
        <Avatar id={myAvatarId(save)} frame={eq.frame} size={64} className={glow} />
        <span className="ms-who">
          <b>{save.profile?.name || 'Você'}</b>
          {eq.title && eq.title !== 'title:nenhum' && <TitleBadge id={eq.title} small />}
          <Coins n={save.coins} />
        </span>
      </button>
      <div className="ms-slides">{slides}</div>
      <button className="ms-missions" onClick={onMissions}>
        <b>Missões do dia</b>
        {rows.map(
          (r) =>
            r && (
              <span key={r.id} className={`ms-m ${r.done ? 'done' : ''}`}>
                <span className="ms-mt">{r.text}</span>
                <span className="ms-bar">
                  <i style={{ width: `${(100 * r.p) / r.t}%` }} />
                </span>
                <small>
                  {r.p}/{r.t}
                </small>
              </span>
            ),
        )}
      </button>
    </aside>
  );
}
