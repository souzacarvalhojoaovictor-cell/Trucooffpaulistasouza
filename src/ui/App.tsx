import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../audio/sound';
import type { Level } from '../bots/ai';
import { ACHIEVEMENTS, claimableAchievements, syncAchievements } from '../state/achievements';
import { applyMatch, claimableMissions, refreshMissions } from '../state/missions';
import type { MatchSummary } from '../state/controller';
import {
  awardNormalWin,
  BETS,
  claimDaily,
  normalRemaining,
  NORMAL_DAILY_CAP,
  NORMAL_REWARD,
  dailyAvailable,
  placeBet,
  settleBet,
  type ModeKey,
  type SaveData,
} from '../state/store';
import {
  ArrowLeft,
  Backpack,
  ChartBar,
  Club,
  Diamond,
  GearSix,
  Gift,
  GraduationCap,
  Heart,
  Robot,
  ShoppingBagOpen,
  Trophy,
  Spade,
  UserCircle,
  Users,
  UsersThree,
} from '@phosphor-icons/react';
import { Coins, TopBar } from './common';
import { ChipStack, FloatingDecor, Logo, Stars } from './design';
import { StyleGuide } from './screens/StyleGuide';
import { saveRepository } from '../state/repository';
import { Credits } from './screens/Credits';
import { EndScreen } from './screens/EndScreen';
import { Onboarding } from './screens/Onboarding';
import { ProfileScreen } from './screens/Profile';
import { SettingsScreen } from './screens/Settings';
import { Inventory } from './screens/Inventory';
import { Shop } from './screens/Shop';
import { StatsScreen } from './screens/Stats';
import { MissionsScreen } from './screens/Missions';
import { TutorialIntro } from './screens/Tutorial';
import { Table } from './Table';

export type GameSetup = {
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  tutorial?: boolean;
  key: number;
};

type Screen =
  | { id: 'onboarding' }
  | { id: 'menu' }
  | { id: 'mode'; apostado: boolean }
  | { id: 'difficulty'; mode: ModeKey }
  | { id: 'bet'; mode: ModeKey }
  | { id: 'game'; setup: GameSetup }
  | { id: 'end'; setup: GameSetup; summary: MatchSummary; coinsDelta: number; unlocked: string[]; normal?: NormalInfo }
  | { id: 'missions' }
  | { id: 'shop' }
  | { id: 'inventory'; from: 'menu' | 'shop' }
  | { id: 'stats' }
  | { id: 'tutorial' }
  | { id: 'profile' }
  | { id: 'settings' }
  | { id: 'credits' };

/** Moedas do modo Normal nesta partida e quanto ainda dá para ganhar hoje. */
export type NormalInfo = { gained: number; remaining: number; capped: boolean };

export const LEVEL_LABEL: Record<Level, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', mestre: 'Mestre' };

export function App() {
  const [save, setSave] = useState<SaveData>(() => saveRepository.load());
  const [screen, setScreen] = useState<Screen>(() => (save.profile ? { id: 'menu' } : { id: 'onboarding' }));
  const [toast, setToast] = useState<string | null>(null);

  const update = useCallback((fn: (s: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = fn(prev);
      saveRepository.save(next);
      return next;
    });
  }, []);

  useEffect(() => {
    sound.configure(save.settings);
  }, [save.settings]);

  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(null), 2600);
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  const unlockedRef = useRef<string[]>([]);

  const onAchievement = useCallback(
    (id: string) => {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (!a || saveRef.current.achievements[id] || unlockedRef.current.includes(id)) return;
      unlockedRef.current.push(id);
      update((s) => (s.achievements[id] ? s : { ...s, achievements: { ...s.achievements, [id]: new Date().toISOString() } }));
      flash(`Conquista: ${a.name}! Resgate +${a.reward} em Missões`);
      sound.play('coins');
    },
    [update],
  );

  // missões do período atual e conquistas de marco (vitórias, coleção…) sempre em dia
  useEffect(() => {
    const fresh = syncAchievements(refreshMissions(save)).save;
    if (fresh !== save) update(() => fresh);
  }, [save, update]);
  // troca de dia com o app aberto
  useEffect(() => {
    const id = window.setInterval(() => update((s) => refreshMissions(s)), 60_000);
    return () => window.clearInterval(id);
  }, [update]);

  const startGame = (setup: Omit<GameSetup, 'key'>) => {
    if (setup.stake !== null) {
      const placed = placeBet(save, setup.stake);
      if (!placed) {
        flash('Saldo insuficiente');
        return;
      }
      update(() => placed);
    }
    unlockedRef.current = [];
    setScreen({ id: 'game', setup: { ...setup, key: Date.now() } });
  };

  const finishGame = (setup: GameSetup, summary: MatchSummary) => {
    if (setup.tutorial) {
      update((s) => ({ ...s, tutorialDone: true }));
      setScreen({ id: 'menu' });
      return;
    }
    let coinsDelta = setup.stake !== null ? (summary.won ? setup.stake : -setup.stake) : 0;
    let normal: NormalInfo | undefined;
    if (setup.stake === null) {
      const cur = saveRef.current;
      const before = normalRemaining(cur);
      const gained = summary.won ? awardNormalWin(cur, setup.level).gained : 0;
      coinsDelta = gained;
      normal = { gained, remaining: before - gained, capped: before - gained <= 0 };
      if (summary.won && before > 0 && before - gained <= 0) flash('Limite diário do modo Normal atingido');
    }
    update((s) => {
      let next = { ...s };
      if (setup.stake !== null) {
        next = settleBet(next, setup.stake, summary.won);
      } else if (summary.won) {
        next = awardNormalWin(next, setup.level).save;
      }
      const st = { ...next.stats[setup.mode] };
      st.games += 1;
      if (summary.won) {
        st.wins += 1;
        st.streak += 1;
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        if (setup.level === 'mestre') st.mestreWins += 1;
        if (setup.stake !== null) st.apostadoWins += 1;
      } else st.streak = 0;
      for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) {
        st[k] += summary.stats[k] ?? 0;
      }
      if (setup.stake !== null) st.coinsNet += coinsDelta;
      next.stats = { ...next.stats, [setup.mode]: st };
      next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: setup.stake, summary });
      // conquistas de marco (vitórias, primeira em cada modo…)
      const sync = syncAchievements(next);
      for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
      return sync.save;
    });
    window.setTimeout(() => {
      setScreen({ id: 'end', setup, summary, coinsDelta, unlocked: unlockedRef.current.slice(), normal });
    }, summary.aborted ? 0 : 1800);
  };

  const daily = dailyAvailable(save);
  const toClaim = claimableMissions(save) + claimableAchievements(save).length;

  const body = useMemo(() => {
    if (import.meta.env.DEV && location.pathname.includes('/dev/estilo')) return <StyleGuide save={save} />;
    switch (screen.id) {
      case 'onboarding':
        return (
          <Onboarding
            onDone={(name, avatar, wantsTutorial) => {
              update((s) => claimDaily({ ...s, profile: { name, avatar, createdAt: new Date().toISOString() } }));
              sound.play('coins');
              setScreen(wantsTutorial ? { id: 'tutorial' } : { id: 'menu' });
            }}
          />
        );
      case 'menu':
        return (
          <div className="screen menu">
            <FloatingDecor />
            <TopBar save={save} />
            {daily && (
              <button
                className="daily-banner"
                onClick={() => {
                  update((s) => claimDaily(s));
                  sound.play('coins');
                  flash('+100 moedas! Volte amanhã para mais.');
                }}
              >
                <Gift size={20} weight="duotone" /> Moedas diárias disponíveis! <b>Resgatar +100</b>
              </button>
            )}
            <div className="menu-panel">
              <Logo />
              <div className="menu-buttons">
                <button className="btn big primary shine" onClick={() => setScreen({ id: 'mode', apostado: false })}>
                  JOGAR
                </button>
                <button className="btn big gold" onClick={() => setScreen({ id: 'mode', apostado: true })}>
                  APOSTADO
                </button>
                <div className="menu-grid">
                  <button className="btn wide missions-btn" onClick={() => setScreen({ id: 'missions' })}>
                    <Trophy size={24} weight="duotone" /> MISSÕES
                    {toClaim > 0 && <span className="dot-new" aria-label={`${toClaim} recompensas para resgatar`} />}
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'shop' })}>
                    <ShoppingBagOpen size={24} weight="duotone" /> Loja
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'inventory', from: 'menu' })}>
                    <Backpack size={24} weight="duotone" /> Inventário
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'stats' })}>
                    <ChartBar size={24} weight="duotone" /> Estatísticas
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'tutorial' })}>
                    <GraduationCap size={24} weight="duotone" /> Tutorial
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'profile' })}>
                    <UserCircle size={24} weight="duotone" /> Perfil
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'settings' })} aria-label="Configurações">
                    <GearSix size={24} weight="duotone" /> Configurações
                  </button>
                </div>
                <div className="menu-foot">
                  <button className="btn link" onClick={() => setScreen({ id: 'credits' })}>
                    Créditos
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'mode':
        return (
          <div className="screen">
            <Header title={screen.apostado ? 'Apostado: escolha o modo' : 'Escolha o modo'} onBack={() => setScreen({ id: 'menu' })} />
            <div className="choice-list">
              {(['1x1', '2x2', '3x3'] as ModeKey[]).map((m) => (
                <button
                  key={m}
                  className="btn big choice"
                  onClick={() => setScreen(screen.apostado ? { id: 'bet', mode: m } : { id: 'difficulty', mode: m })}
                >
                  <span className="choice-ico">
                    {m === '1x1' ? <Robot size={30} weight="duotone" /> : m === '2x2' ? <Users size={30} weight="duotone" /> : <UsersThree size={30} weight="duotone" />}
                  </span>
                  <b>{m}</b>
                  <span className="desc">{m === '1x1' ? 'Você contra um bot' : m === '2x2' ? 'Você + 1 parceiro contra 2' : 'Você + 2 parceiros contra 3'}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 'difficulty':
        return (
          <div className="screen">
            <Header title={`${screen.mode} · Dificuldade`} onBack={() => setScreen({ id: 'mode', apostado: false })} />
            <p className={`center small normal-cap ${normalRemaining(save) ? 'muted' : 'off'}`}>
              {normalRemaining(save)
                ? <>Vitória no Normal dá moedas · hoje ainda dá para ganhar <b>{normalRemaining(save)}</b> de {NORMAL_DAILY_CAP}</>
                : 'Limite diário do modo Normal atingido · volte amanhã para ganhar mais'}
            </p>
            <div className="choice-list">
              {(['facil', 'medio', 'dificil', 'mestre'] as Level[]).map((l, i) => (
                <button
                  key={l}
                  className={`btn big choice ${save.lastDifficulty === l ? 'last' : ''}`}
                  onClick={() => {
                    update((s) => ({ ...s, lastDifficulty: l }));
                    startGame({ mode: screen.mode, level: l, aggressive: false, stake: null });
                  }}
                >
                  <span className="choice-ico">
                    {[<Diamond key="o" size={28} weight="fill" color="#e05a6a" />, <Spade key="e" size={28} weight="fill" />, <Heart key="c" size={28} weight="fill" color="#e05a6a" />, <Club key="p" size={28} weight="fill" />][i]}
                  </span>
                  <b>{LEVEL_LABEL[l]}</b>
                  <span className="desc">
                    <span className="lvl-prize">+{NORMAL_REWARD[l]} por vitória · </span>
                    {l === 'facil' && 'Bots distraídos, erram bastante'}
                    {l === 'medio' && 'Jogo razoável, blefe raro'}
                    {l === 'dificil' && 'Simulam a mão e desconfiam de blefe'}
                    {l === 'mestre' && 'Calculam tudo e leem seu estilo'}
                  </span>
                  <span className="side">
                    <Stars n={i + 1} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      case 'bet':
        return (
          <div className="screen">
            <Header title={`${screen.mode} · Aposta`} onBack={() => setScreen({ id: 'mode', apostado: true })} />
            <p className="center muted">
              Saldo: <Coins n={save.coins} pill />
            </p>
            <div className="choice-list">
              {BETS.map((b) => (
                <button
                  key={b.stake}
                  className="btn big choice"
                  disabled={save.coins < b.stake}
                  onClick={() => startGame({ mode: screen.mode, level: b.level, aggressive: b.aggressive, stake: b.stake })}
                >
                  <span className="choice-ico">
                    <ChipStack stake={b.stake} />
                  </span>
                  <b>
                    <Coins n={b.stake} animate={false} />
                  </b>
                  <span className="desc">
                    Bots {LEVEL_LABEL[b.level]}
                    {b.aggressive ? ' (agressivos)' : ''} · ganha +{b.stake} / perde −{b.stake}
                  </span>
                  <span className="side">
                    <Stars n={b.level === 'medio' ? 2 : b.level === 'dificil' ? 3 : 4} />
                  </span>
                </button>
              ))}
            </div>
            {save.coins < 5 && <p className="center muted">Sem moedas? Volte amanhã para pegar mais 100.</p>}
            <p className="center small muted">Abandonar uma partida apostada conta como derrota.</p>
          </div>
        );
      case 'game':
        return (
          <Table
            key={screen.setup.key}
            setup={screen.setup}
            save={save}
            onAchievement={onAchievement}
            onProfile={(p) => update((s) => ({ ...s, humanProfile: p }))}
            onSettings={(st) => update((s) => ({ ...s, settings: st }))}
            onFinish={(summary) => finishGame(screen.setup, summary)}
            onExit={() => setScreen({ id: 'menu' })}
          />
        );
      case 'end':
        return (
          <EndScreen
            summary={screen.summary}
            setup={screen.setup}
            coinsDelta={screen.coinsDelta}
            unlocked={screen.unlocked}
            normal={screen.normal}
            coins={save.coins}
            onMissions={() => setScreen({ id: 'missions' })}
            onAgain={() => startGame({ ...screen.setup })}
            onMenu={() => setScreen({ id: 'menu' })}
          />
        );
      case 'shop':
        return <Shop save={save} update={update} onBack={() => setScreen({ id: 'menu' })} onInventory={() => setScreen({ id: 'inventory', from: 'shop' })} flash={flash} />;
      case 'inventory': {
        const from = screen.from;
        return <Inventory save={save} update={update} onBack={() => setScreen(from === 'shop' ? { id: 'shop' } : { id: 'menu' })} flash={flash} />;
      }
      case 'missions':
        return <MissionsScreen save={save} update={update} onBack={() => setScreen({ id: 'menu' })} />;
      case 'stats':
        return <StatsScreen save={save} onBack={() => setScreen({ id: 'menu' })} />;
      case 'tutorial':
        return (
          <TutorialIntro
            onBack={() => setScreen({ id: 'menu' })}
            onPractice={() => startGame({ mode: '2x2', level: 'facil', aggressive: false, stake: null, tutorial: true })}
          />
        );
      case 'profile':
        return <ProfileScreen save={save} update={update} onBack={() => setScreen({ id: 'menu' })} />;
      case 'settings':
        return <SettingsScreen save={save} update={update} onBack={() => setScreen({ id: 'menu' })} flash={flash} onReset={() => setScreen({ id: 'onboarding' })} />;
      case 'credits':
        return <Credits onBack={() => setScreen({ id: 'menu' })} />;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, save, daily, toClaim]);

  return (
    <div className={`app ${save.settings.reducedEffects ? 'reduced-fx' : ''}`}>
      {body}
      {toast && <div className="app-toast">{toast}</div>}
    </div>
  );
}

export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="header">
      <button className="btn icon" onClick={onBack} aria-label="Voltar">
        <ArrowLeft size={22} weight="bold" />
      </button>
      <h2>{title}</h2>
      <span style={{ width: 44 }} />
    </header>
  );
}
