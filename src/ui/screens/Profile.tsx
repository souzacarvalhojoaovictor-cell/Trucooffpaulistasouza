import { useState } from 'react';
import { ownedAvatars } from '../../state/catalog';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Avatar } from '../common';
import { FloatingDecor } from '../design';
import { AccountPanel } from './Account';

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
      <p className="muted">Avatar ({avatars.length} liberados — mais na loja)</p>
      <div className="avatar-grid">
        {avatars.map((a) => (
          <button key={a} className={`avatar-pick ${a === current ? 'on' : ''}`} onClick={() => setProfile({ avatar: a })} aria-label={`Avatar ${a}`}>
            <Avatar id={a} size={64} />
          </button>
        ))}
      </div>
    </div>
  );
}
