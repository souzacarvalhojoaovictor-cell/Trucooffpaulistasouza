import { CalendarBlank, CheckCircle, Clock, LockSimple, Sparkle, Trophy } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sound } from '../../audio/sound';
import { ACHIEVEMENTS, achievementProgress, claimAchievement, claimAllAchievements, claimableAchievements } from '../../state/achievements';
import { nextRotation } from '../../state/catalog';
import { claimAllMissions, claimMission, isComplete, missionDef } from '../../state/missions';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { TopBar } from '../common';
import { ChipIcon, FloatingDecor } from '../design';
import { countdown } from './Shop';
import { MyChests } from './Chests';
import { CHEST_COLOR, CHEST_LABEL } from '../../state/chests';

type Tab = 'daily' | 'weekly' | 'conquistas' | 'baus';
type Fly = { id: number; x: number; y: number; dx: number; dy: number };

export function MissionsScreen({ save, update, onBack, initialTab }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab ?? 'daily');
  const [flies, setFlies] = useState<Fly[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const flyId = useRef(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const dots: Record<Tab, number> = {
    daily: countReady(save, 'daily'),
    weekly: countReady(save, 'weekly'),
    conquistas: claimableAchievements(save).length,
    baus: save.chests.length,
  };

  /** Fichas voando do botão até o saldo; o saldo sobe quando elas chegam. */
  const claim = (key: string, el: HTMLElement, apply: (s: SaveData) => SaveData) => {
    if (busy) return;
    setBusy(key);
    const from = el.getBoundingClientRect();
    const pill = document.querySelector('.topbar .coins-pill')?.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    const tx = pill ? pill.left + 18 : window.innerWidth - 60;
    const ty = pill ? pill.top + pill.height / 2 : 24;
    const batch: Fly[] = Array.from({ length: 9 }, () => ({ id: ++flyId.current, x, y, dx: tx - x, dy: ty - y }));
    // pedido 34: grava o resgate NA HORA; as fichas voando são só enfeite
    update(apply);
    setFlies((f) => [...f, ...batch]);
    sound.play('coins');
    window.setTimeout(() => setBusy(null), 650);
    window.setTimeout(() => setFlies((f) => f.filter((p) => !batch.includes(p))), 1400);
  };

  return (
    <div className="screen missions decor">
      <FloatingDecor />
      <TopBar save={save} />
      <Header title="Missões" onBack={onBack} />
      <div className="tabs">
        {(
          [
            ['daily', 'Diárias'],
            ['weekly', 'Semanais'],
            ['conquistas', 'Conquistas'],
            ['baus', 'Baús'],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {label}
            {dots[t] > 0 && <span className="dot-new" aria-label={`${dots[t]} para resgatar`} />}
          </button>
        ))}
      </div>

      {tab === 'baus' ? (
        <section className="mission-sec grow">
          <MyChests save={save} update={update} />
        </section>
      ) : tab !== 'conquistas' ? (
        <section className="mission-sec grow">
          <div className="rot-head">
            <h3>
              {tab === 'daily' ? <Sparkle size={18} weight="duotone" /> : <CalendarBlank size={18} weight="duotone" />}{' '}
              {tab === 'daily' ? 'Missões do dia' : 'Missões da semana'}
            </h3>
            <span className="rot-timer">
              <Clock size={14} weight="bold" /> Novas em {countdown(nextRotation(tab === 'daily' ? 'dia' : 'semana', now), now)}
            </span>
          </div>
          {countReady(save, tab) > 0 && (
            <button className="btn gold claim-all" disabled={!!busy} onClick={(e) => claim('all-' + tab, e.currentTarget, (s) => claimAllMissions(s, tab).save)}>
              Resgatar tudo ({countReady(save, tab)})
            </button>
          )}
          <ul className="mission-list fill">
            {save.missions[tab].ids.map((id, i) => {
              const d = missionDef(id);
              if (!d) return null;
              const set = save.missions[tab];
              const have = Math.min(set.progress[i] ?? 0, d.target);
              const done = isComplete(set, i);
              const claimed = set.claimed[i];
              const key = `${tab}:${i}`;
              return (
                <li key={key} className={`mission ${claimed ? 'claimed' : done ? 'ready' : ''}`}>
                  <div className="mission-main">
                    <b>{d.text}</b>
                    {d.chest && <small className="mission-chest" style={{ ['--tier' as string]: CHEST_COLOR[d.chest] } as CSSProperties}>+ {CHEST_LABEL[d.chest]}</small>}
                    <div className="mission-prog">
                      <span className="coll-bar">
                        <i style={{ width: `${(have / d.target) * 100}%` }} />
                      </span>
                      <small className="tabnum">
                        {have}/{d.target}
                      </small>
                    </div>
                  </div>
                  <MissionAction
                    reward={d.reward}
                    claimed={claimed}
                    ready={done}
                    busy={busy === key}
                    onClaim={(el) => claim(key, el, (s) => claimMission(s, tab, i).save)}
                  />
                </li>
              );
            })}
          </ul>
          <p className="small muted center">Valem no Normal e no Apostado, a não ser que a missão diga o contrário.</p>
        </section>
      ) : (
        <section className="mission-sec">
          <div className="rot-head">
            <h3>
              <Trophy size={18} weight="duotone" /> Conquistas
            </h3>
            <span className="rot-timer">
              {ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length}/{ACHIEVEMENTS.length}
            </span>
          </div>
          {claimableAchievements(save).length > 0 && (
            <button className="btn gold claim-all" disabled={!!busy} onClick={(e) => claim('all-ach', e.currentTarget, (s) => claimAllAchievements(s).save)}>
              Resgatar tudo ({claimableAchievements(save).length})
            </button>
          )}
          <ul className="mission-list">
            {sortAch(save).map((a) => {
              const [have, target] = achievementProgress(a, save);
              const got = !!save.achievements[a.id];
              const claimed = !!save.achievementsClaimed[a.id];
              const key = `ach:${a.id}`;
              return (
                <li key={a.id} className={`mission ach ${claimed ? 'claimed' : got ? 'ready' : 'locked'}`}>
                  <span className="ach-seal" aria-hidden>
                    {got ? <Trophy size={22} weight="fill" /> : <LockSimple size={20} weight="duotone" />}
                  </span>
                  <div className="mission-main">
                    <b>{a.name}</b>
                    <small className="muted">{a.desc}</small>
                    {a.goal && target > 1 && (
                      <div className="mission-prog">
                        <span className="coll-bar">
                          <i style={{ width: `${(have / target) * 100}%` }} />
                        </span>
                        <small className="tabnum">
                          {have}/{target}
                        </small>
                      </div>
                    )}
                  </div>
                  <MissionAction
                    reward={a.reward}
                    claimed={claimed}
                    ready={got}
                    busy={busy === key}
                    onClaim={(el) => claim(key, el, (s) => claimAchievement(s, a.id).save)}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {flies.map((f, i) => (
        <span
          key={f.id}
          className="chip-fly"
          style={{ left: f.x, top: f.y, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, animationDelay: `${(i % 9) * 45}ms` } as CSSProperties}
        >
          <ChipIcon size={20} />
        </span>
      ))}
    </div>
  );
}

function MissionAction({ reward, claimed, ready, busy, onClaim }: { reward: number; claimed: boolean; ready: boolean; busy: boolean; onClaim: (el: HTMLElement) => void }) {
  if (claimed)
    return (
      <span className="mission-done">
        <CheckCircle size={18} weight="fill" /> Resgatado
      </span>
    );
  return (
    <div className="mission-side">
      <span className="mission-rew">
        <ChipIcon size={15} /> {reward}
      </span>
      <button className={`btn small ${ready ? 'gold shine' : ''}`} disabled={!ready || busy} onClick={(e) => onClaim(e.currentTarget)}>
        Resgatar
      </button>
    </div>
  );
}

function countReady(s: SaveData, which: 'daily' | 'weekly'): number {
  const set = s.missions[which];
  return set.ids.filter((_, i) => !set.claimed[i] && isComplete(set, i)).length;
}

/** Para resgatar primeiro, depois em andamento (mais perto do fim primeiro), depois resgatadas. */
function sortAch(s: SaveData) {
  const rank = (id: string) => (s.achievements[id] && !s.achievementsClaimed[id] ? 0 : s.achievements[id] ? 2 : 1);
  return ACHIEVEMENTS.map((a, i) => ({ a, i, r: rank(a.id), p: achievementProgress(a, s) }))
    .sort((x, y) => x.r - y.r || (x.r === 1 ? y.p[0] / y.p[1] - x.p[0] / x.p[1] : 0) || x.i - y.i)
    .map((x) => x.a);
}
