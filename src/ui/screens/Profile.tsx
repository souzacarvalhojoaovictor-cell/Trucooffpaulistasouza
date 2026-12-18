import { useState } from 'react';
import { ownedAvatars } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Avatar, RankBadge, TitleBadge } from '../common';
import { rankedState, rankLabel } from '../../state/ranked';
import { FloatingDecor } from '../design';
import { AccountPanel } from './Account';
import { LegendBadge } from './Journey';
import { isLegend } from '../../state/journey';

export function ProfileScreen({ save, update, onBack, syncNow, flash }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; syncNow: () => Promise<void>; flash: (t: string) => void }) {
  const [name, setName] = useState(save.profile?.name ?? '');
  const avatars = ownedAvatars(save.owned);
  const current = save.profile?.avatar ?? avatars[0];
  const setProfile = (patch: Partial<NonNullable<SaveData['profile']>>) =>
    update((s) => ({ ...s, profile: { ...(s.profile ?? { name: '', avatar: avatars[0], createdAt: new Date().toISOString() }), ...patch } }));
  return (
    <div className="screen decor profile-screen">
      <FloatingDecor />
      <Header title="Perfil" onBack={onBack} />
      <div className="center">
        <Avatar id={current} size={112} frame={save.equipped.frame} />
      </div>
      {save.equipped.title !== 'title:nenhum' && (
        <div className="profile-title">
          <TitleBadge id={save.equipped.title} />
        </div>
      )}
      {isLegend(save) && (
        <div className="center">
          <LegendBadge />
        </div>
      )}
      {save.ranked && (
        <div className="center prof-rank">
          <RankBadge points={rankedState(save).points} size={26} showLabel /> <span className="muted small">· {rankedState(save).points} PR · melhor da temporada: {rankLabel(rankedState(save).best)}</span>
        </div>
      )}
      <AccountPanel save={save} onSynced={(s) => update(() => s)} syncNow={syncNow} flash={flash} />
      <label className="field">
        <span>Nome</span>
        <input
          value={name}
          maxLength={12}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && setProfile({ name: name.trim() })}
        />
      </label>
      <p className="muted center">Para trocar de avatar, vá ao Inventário ({avatars.length} {avatars.length === 1 ? 'liberado' : 'liberados'}).</p>
    </div>
  );
}
