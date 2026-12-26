import { rollback as av2Rollback, av2Enabled, isTestAccount, setFlagUid } from '../avatar/v2/flag';
import { migrateAv2, restoreLegacyAvatars } from '../avatar/v2/save';
import { Av2Notice, AvatarV2Screen } from './screens/AvatarV2';
import { DAMA_ITEMS, teamName, type ShopItem } from '../state/catalog';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../audio/sound';
import type { Level } from '../bots/ai';
import { ACHIEVEMENTS, claimableAchievements, syncAchievements } from '../state/achievements';
import { applyMatch, claimableMissions, refreshMissions } from '../state/missions';
import { applyJourney, PLANNED_LEVELS, drawKingMods, hasKingDraw, worldOf, isSeries, levelById, seriesStep, totalStars, unlockedUpTo, type JourneyResult, type SeriesState } from '../state/journey';
import type { MatchSummary } from '../state/controller';
import {
  awardNormalWin,
  BETS,
  claimDaily,
  normalRemaining,
  dailyAvailable,
  placeBet,
  settleBet,
  type LastSetup,
  type ModeKey,
  type SaveData,
} from '../state/store';
import {
  ArrowLeft,
  Backpack,
  Cards,
  UsersThree,
  Globe,
  ShoppingBagOpen,
  Trophy,
} from '@phosphor-icons/react';
import { TopBar } from './common';
import { useSwipeBack } from './swipeBack';
import { NatalGiftPreview } from './screens/NatalGiftPreview';
import { MenuSide } from './MenuSide';
import { MenuTop } from './MenuTop';
import { localDate } from '../state/store';
import { markCollectionSeen, newItems } from '../state/collectionNew';
import { publishRanking, watchReceived } from '../social/social';
import { connectSocial } from '../social/socialDb';
import { StreakModal } from './screens/Streak';
import { autoOpenStreak, claimStreak, streakStatus, touchStreak } from '../state/loginStreak';
import { shareCardData, shareVictory } from './shareVictory';
import { FloatingDecor, Logo } from './design';
import { StyleGuide } from './screens/StyleGuide';
import { requestPersistentStorage, saveRepository } from '../state/repository';
import { fetchSummary, getSession, listGifts, mergeSaves, publishMine, saveDuelResult, sync as cloudSync } from '../state/cloud';
import { type Gift as Present } from '../state/presents';
import { claimPresent, deleteInbox, founderItems, inboxPresents, pendingPresents, replayPresents, type PendingPresent, type ReplayPresent } from '../state/founders';
import { GiftList, GiftReveal, type Reveal } from './screens/GiftBar';
import { FundadorSheet } from './screens/FundadorSheet';
import { DamaGift, damaNote, equipAll } from './screens/DamaGift';
import { AccountPanel } from './screens/Account';
import { RecoveryWatcher } from './screens/Recovery';
import { Credits } from './screens/Credits';
import { EndScreen } from './screens/EndScreen';
import { Onboarding } from './screens/Onboarding';
import { ProfileScreen } from './screens/Profile';
import { SettingsScreen } from './screens/Settings';
import { Inventory } from './screens/Inventory';
import { Shop } from './screens/Shop';
import { StatsScreen } from './screens/Stats';
import { RivalsScreen } from './screens/Rivals';
import { demoSummaries, FriendsScreen } from './screens/Friends';
import { CardGallery } from './screens/CardGallery';
import { BetSelect, DifficultySelect, ModeSelect, PlayChoice } from './screens/Select';
import { RankedScreen } from './screens/Ranked';
import { DUEL_COINS, duelResult, opponentOf, type Duel } from '../state/duel';
import { ghostFromSummary, type Ghost } from '../state/ghost';
import { applyRival, pickRival, rivalById, rivalRecord } from '../state/rivals';
import { applyRanked, rankedLevel, rankedState, settleSeason, type RankedResult } from '../state/ranked';
import { activeSetBonus, equipItems } from '../state/themes';
import { JourneyCredits, JourneyEnd, JourneyMap, ModifierBadges } from './screens/Journey';
import { ChestsScreen } from './screens/Chests';
import { MissionsScreen } from './screens/Missions';
import { EventScreen, EventSlide, LogoLights } from './screens/Event';
import { decorFor, HomeDecor, NewYearBanner } from './HomeDecor';
import { applyEventMatch, applyTrail, claimableEvent, EVENT_BOSS_ID, eventNews, eventPhase } from '../state/event';
import { NewsTicker } from './NewsTicker';
import { dismissInvite, shouldInvite } from '../state/accountInvite';
import { isEventLevel } from '../state/journey';
import { applyDaily, dailyChallenge, DAILY_ID, type DailyResult } from '../state/daily';
import { DailyEnd, DailySlide } from './screens/Daily';
import { TutorialIntro } from './screens/Tutorial';
import { Table } from './Table';
import { MythicUnlock } from './MythicUnlock';
import { mythicById, pendingMythicScenes } from '../state/mythic';
import { Lobby, onlineBlocked, onlineMe, OnlineHome, useInvites } from './screens/Online';
import { connectOnline, onlineConfigured } from '../online/db';
import { activeRoom, createRoom, joinRoom, RoomError, setActive, type RoomSession } from '../online/room';
import { onlineCoinsDelta, onlinePayout } from '../online/settle';
import { cleanMods } from '../state/roomRules';
import { rulesText } from './screens/RoomRules';

export type GameSetup = {
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  tutorial?: boolean;
  /** Pedido 173: regras da sala (partida normal offline contra bots). */
  mods?: string[];
  /** Fase da Jornada. */
  journey?: number;
  /** Desafio diário: data e semente das cartas (pedido 32.2). */
  daily?: string;
  seed?: number;
  /** Partida ranqueada (pedido 32.3). */
  ranked?: boolean;
  /** Rival fixo na mesa (pedido 32.5). */
  rival?: string;
  /** Duelo da mesma mão (pedido 32.7). */
  duel?: Duel;
  duelMe?: string;
  /** Duelo: o amigo aparece como "fantasma" na cadeira 1 (pedido 53). */
  ghost?: Ghost;
  /** Série MELHOR_DE_3 em andamento (fase da Jornada). */
  series?: SeriesState;
  /** Partida online (pedido 54.4): a sala já começou. */
  online?: RoomSession;
  key: number;
};

type Screen =
  | { id: 'onboarding' }
  | { id: 'menu' }
  | { id: 'play' }
  | { id: 'journey'; focus?: number }
  | { id: 'journeyEnd'; setup: GameSetup; summary: MatchSummary; result: JourneyResult }
  | { id: 'seriesNext'; setup: GameSetup; summary: MatchSummary }
  | { id: 'journeyCredits'; setup: GameSetup; summary: MatchSummary; result: JourneyResult }
  | { id: 'dailyEnd'; setup: GameSetup; summary: MatchSummary; result: DailyResult }
  | { id: 'mode'; apostado: boolean; online?: boolean }
  | { id: 'difficulty'; mode: ModeKey; online?: boolean }
  | { id: 'bet'; mode: ModeKey; online?: boolean }
  | { id: 'onlineHome'; apostado: boolean; mode: ModeKey }
  | { id: 'lobby'; session: RoomSession }
  | { id: 'game'; setup: GameSetup }
  | { id: 'end'; duelInfo?: { score: number; vs: string; status: string }; setup: GameSetup; summary: MatchSummary; coinsDelta: number; unlocked: string[]; normal?: NormalInfo; trailStars?: [boolean, boolean, boolean]; ranked?: RankedResult }
  | { id: 'ranked' }
  | { id: 'missions' }
  | { id: 'chests' }
  | { id: 'event' }
  | { id: 'shop'; focus?: string }
  | { id: 'inventory'; from: 'menu' | 'shop' }
  | { id: 'stats' }
  | { id: 'rivals' }
  | { id: 'friends' }
  | { id: 'tutorial' }
  | { id: 'profile' }
  | { id: 'avatar2' }
  | { id: 'settings' }
  | { id: 'credits' };

/** Moedas do modo Normal nesta partida e quanto ainda dá para ganhar hoje. */
export type NormalInfo = { gained: number; remaining: number; capped: boolean };

// 'lenda' só para dados antigos (histórico/salas de versões anteriores): hoje é Mestre
export const LEVEL_LABEL = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', mestre: 'Mestre', lenda: 'Mestre' } as Record<Level, string>;

export function App() {
  const [save, setSave] = useState<SaveData>(() => saveRepository.load());
  const teamNames: [string, string] = [teamName(save.equipped.teamUs, 'NÓS'), teamName(save.equipped.teamThem, 'ELES')];
  const [screen, setScreen] = useState<Screen>(() => (save.profile ? { id: 'menu' } : { id: 'onboarding' }));
  const [toast, setToast] = useState<string | null>(null);
  // pedido 194: aviso do baú no topo, perto do baú (não cobre os botões)
  const [chestTip, setChestTip] = useState<{ top: number; x: number } | null>(null);

  // pedido 227: interruptor do avatar v2 (por conta); desligado = nada roda no save
  setFlagUid(getSession()?.uid);
  const av2On = av2Enabled();
  const update = useCallback((fn: (s: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = fn(prev);
      saveRepository.save(next);
      return next;
    });
  }, []);

  // pedido 227: migração (ida) e conversão de avatares novos em personagem + itens — só com o interruptor ligado
  useEffect(() => {
    if (!save.profile) return;
    // pedido 256: volta geral — quem tem o avatar novo volta para o antigo (o interruptor desliga o av2 para todos)
    if (av2Rollback()) {
      if (save.av2) update((s) => (s.av2 ? restoreLegacyAvatars(s) : s));
      return;
    }
    if (!av2On) return;
    const next = migrateAv2(save);
    if (next !== save) update(() => next);
  }, [av2On, save, update]);

  // ---- conta: sincroniza ao abrir, ao voltar a conexão, ao sair do app e após mudanças (com atraso)
  const syncing = useRef(false);
  const saveRef = useRef(save);
  saveRef.current = save;
  // pedido 169: convite para criar conta — aparece nesta abertura e só volta depois de 3 dias
  const [invite, setInvite] = useState(() => {
    const on = shouldInvite(save, !!getSession());
    if (on) dismissInvite();
    return on;
  });
  const retryTimer = useRef<number | undefined>(undefined);
  const retryWait = useRef(60_000);
  const syncNowRef = useRef<() => Promise<void>>(async () => undefined);
  const syncNow = useCallback(async () => {
    if (syncing.current || !getSession() || !navigator.onLine) return;
    syncing.current = true;
    const snapshot = saveRef.current;
    try {
      const merged = await cloudSync(snapshot);
      void import('../social/devStats').then(({ markSeen }) => markSeen(getSession()?.username));
      setSave((cur) => {
        // o que mudou aqui durante a sincronização não se perde
        const next = cur === snapshot ? merged : mergeSaves(snapshot, cur, merged);
        saveRepository.save(next);
        return next;
      });
      retryWait.current = 60_000;
    } catch (e) {
      if (e instanceof Error && /Sessão/.test(e.message)) setToast(e.message);
      // pedido 231: gravação recusada (regras, rede) — o progresso local fica intacto e tenta de novo sozinho (1, 2, 4… até 10 min)
      window.clearTimeout(retryTimer.current);
      retryTimer.current = window.setTimeout(() => void syncNowRef.current(), retryWait.current);
      retryWait.current = Math.min(retryWait.current * 2, 600_000);
    } finally {
      syncing.current = false;
    }
  }, []);
  syncNowRef.current = syncNow;
  useEffect(() => {
    requestPersistentStorage();
    void syncNow();
    const on = () => void syncNow();
    const vis = () => document.visibilityState === 'hidden' && void syncNow();
    window.addEventListener('online', on);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.removeEventListener('online', on);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [syncNow]);
  useEffect(() => {
    const t = window.setTimeout(() => void syncNow(), 6000);
    return () => window.clearTimeout(t);
  }, [save.coins, save.owned.length, save.stats, save.journey, syncNow]);
  // pedido 198: perfil público regravado ao abrir e sempre que muda o equipado, a coleção ou o título (sem esperar a sincronização inteira)
  const pubKey = JSON.stringify([save.equipped, save.owned.length, save.profile?.name, save.profile?.avatar, Object.keys(save.achievements ?? {}).length]);
  useEffect(() => {
    if (!getSession() || !navigator.onLine) return;
    const t = window.setTimeout(() => void publishMine(saveRef.current), 2500);
    return () => window.clearTimeout(t);
  }, [pubKey]);

  useEffect(() => {
    sound.configure(save.settings);
    sound.setPlayInSilent(save.settings.playInSilent);
  }, [save.settings]);

  useEffect(() => {
    // desbloqueia no primeiro toque e segue tentando até o contexto estar rodando
    const unlock = () => {
      if (sound.unlock()) {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('touchend', unlock);
      }
    };
    const back = () => {
      if (document.visibilityState === 'visible') {
        sound.resume();
        window.addEventListener('pointerdown', unlock);
        window.addEventListener('touchend', unlock);
      }
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchend', unlock);
    document.addEventListener('visibilitychange', back);
    window.addEventListener('pageshow', back);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchend', unlock);
      document.removeEventListener('visibilitychange', back);
      window.removeEventListener('pageshow', back);
    };
  }, []);

  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(null), 2600);
  };
  // pedido 84: ganhou baú → aviso curto apontando para o baú do topo
  const chestCount = useRef(save.chests.length);
  useEffect(() => {
    const n = save.chests.length;
    if (n > chestCount.current && screen.id !== 'chests') {
      window.setTimeout(() => {
        const el = document.querySelector('.mt-chests') as HTMLElement | null;
        const r = el?.getBoundingClientRect();
        setChestTip(r && r.width ? { top: r.bottom + 10, x: r.left + r.width / 2 } : { top: 86, x: window.innerWidth / 2 });
        window.setTimeout(() => setChestTip(null), 3600);
      }, 900);
    }
    chestCount.current = n;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save.chests.length]);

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
    if (fresh !== save) update((s) => (s === save ? fresh : syncAchievements(refreshMissions(s)).save));
  }, [save, update]);
  // ranqueado: fim de temporada entrega o prêmio da maior divisão (uma vez só)
  useEffect(() => {
    const r = settleSeason(save);
    if (r.save === save) return;
    update((s) => settleSeason(s).save);
    if (r.prize) flash(`Temporada encerrada: ${r.prize.division.name}! Moldura e baú na sua Coleção.`);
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
    if (!setup.tutorial && !isEventLevel(setup.journey) && !setup.daily && !setup.ranked && !setup.duel) {
      const last: LastSetup = {
        kind: setup.journey ? 'jornada' : setup.stake !== null ? 'apostado' : 'normal',
        mode: setup.mode,
        level: setup.level,
        aggressive: setup.aggressive,
        stake: setup.stake,
        journey: setup.journey,
        ...(setup.mods?.length && setup.stake === null && !setup.journey ? { mods: [...setup.mods] } : {}),
      };
      update((s) => ({ ...s, lastMode: setup.journey ? s.lastMode : setup.mode, lastStake: setup.stake ?? s.lastStake, lastSetup: last }));
    }
    const rival = !setup.tutorial && !setup.journey && !setup.daily && !setup.duel ? pickRival()?.id : undefined;
    setScreen({ id: 'game', setup: { ...setup, rival, key: Date.now() } });
  };

  /** Duelo: busca o resumo público do amigo para o fantasma; sem internet, joga sem ele. */
  const startDuel = async (d: Duel, me: string) => {
    const vs = opponentOf(d, me);
    let ghost: Ghost | undefined;
    try {
      const demo = import.meta.env.DEV && location.search.includes('amigosdemo');
      const sum = demo ? demoSummaries().find((x) => x.username === vs) ?? null : await fetchSummary(vs);
      if (sum) ghost = ghostFromSummary(sum);
    } catch {
      /* sem internet: usa só o nome */
    }
    // sem o resumo público, o fantasma aparece pelo menos com o nome do amigo
    if (!ghost) {
      flash(`Perfil de @${vs} não carregou: fantasma só com o nome`);
      ghost = ghostFromSummary({ username: vs, name: vs, avatar: 'av01', frame: 'frame:nenhuma', nameFx: 'name:padrao', rankPoints: 0 });
    }
    startGame({ mode: d.mode, level: d.level, aggressive: false, stake: null, seed: d.seed, duel: d, duelMe: me, ghost });
  };

  const startDaily = () => {
    const c = dailyChallenge();
    startGame({ mode: c.level.mode, level: c.level.level, aggressive: false, stake: null, journey: DAILY_ID, daily: c.date, seed: c.seed });
  };

  const startRanked = (mode: ModeKey) => {
    const r = rankedState(saveRef.current);
    startGame({ mode, level: rankedLevel(r.points), aggressive: false, stake: null, ranked: true });
  };

  const startJourney = (id: number) => {
    const l = levelById(id);
    if (!l) return;
    // fase 100: o Rei sorteia 2 regras do Mundo 5 para cada partida da série
    startGame({ mode: l.mode, level: l.level, aggressive: false, stake: null, journey: id, series: hasKingDraw(l) ? { wins: [0, 0], mods: drawKingMods() } : undefined });
  };
  // ------------------------------------------------------------------ online (pedido 54.4)
  const [onlineBusy, setOnlineBusy] = useState(false);
  const onlineErr = (e: unknown) => flash(e instanceof RoomError ? e.message : 'Sem conexão com o servidor. Tente de novo.');
  // pedido 173: regras escolhidas antes de criar a sala normal
  const [roomMods, setRoomMods] = useState<string[]>([]);
  const createOnline = async (o: { mode: ModeKey; level: Level; aggressive: boolean; stake: number | null }, invite?: string) => {
    if (onlineBusy) return;
    setOnlineBusy(true);
    try {
      const db = await connectOnline();
      const ses = await createRoom(db, onlineMe(saveRef.current), { ...o, kind: o.stake !== null ? 'apostado' : 'normal', mods: o.stake === null && !invite ? roomMods : [] });
      if (invite) await ses.invite(invite).catch(() => flash(`Não deu para convidar @${invite}; mande o código`));
      setScreen({ id: 'lobby', session: ses });
    } catch (e) {
      onlineErr(e);
    } finally {
      setOnlineBusy(false);
    }
  };
  /** A sala começou: debita a aposta (não de novo ao voltar para a partida) e abre a mesa. */
  const startOnline = (ses: RoomSession, resumed = false) => {
    const m = ses.meta;
    const stake = m.kind === 'apostado' ? m.stake : null;
    if (stake !== null && !resumed) {
      const placed = placeBet(saveRef.current, stake);
      update((s) => placed ?? { ...s, coins: Math.max(0, s.coins - stake) });
    }
    unlockedRef.current = [];
    setScreen({ id: 'game', setup: { mode: m.mode, level: m.level, aggressive: m.aggressive, stake, online: ses, key: Date.now() } });
  };
  const resumeOnline = async () => {
    const a = activeRoom();
    if (!a || onlineBusy) return;
    setOnlineBusy(true);
    try {
      const db = await connectOnline();
      startOnline(await joinRoom(db, onlineMe(saveRef.current), a.code), true);
    } catch (e) {
      setActive(null);
      onlineErr(e);
      setScreen({ id: 'menu' });
    } finally {
      setOnlineBusy(false);
    }
  };
  const joinInvite = async (code: string) => {
    if (onlineBusy) return;
    setOnlineBusy(true);
    try {
      const db = await connectOnline();
      setScreen({ id: 'lobby', session: await joinRoom(db, onlineMe(saveRef.current), code) });
    } catch (e) {
      onlineErr(e);
    } finally {
      setOnlineBusy(false);
    }
  };
  const [playOnline, setPlayOnline] = useState(false);

  // depuração (só no ambiente de desenvolvimento): iniciar partidas direto pelos testes de navegador
  if (import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('debug'))
    (window as unknown as { __start: unknown }).__start = { startGame, startJourney, startDaily, startRanked, startDuel, levelById, DAILY_ID };


  const finishGame = (setup: GameSetup, summary: MatchSummary) => {
    if (setup.online) {
      finishOnline(setup, summary);
      return;
    }
    if (summary.technical) {
      // pedido 67: erro do jogo nunca conta como derrota; a aposta volta inteira
      const stake = setup.stake;
      if (stake !== null && stake > 0) update((s) => ({ ...s, coins: s.coins + stake }));
      flash(stake ? `A partida travou por erro do jogo: aposta de ${stake} devolvida` : 'A partida travou por erro do jogo e foi encerrada');
      setScreen({ id: 'menu' });
      return;
    }
    if (setup.tutorial) {
      update((s) => ({ ...s, tutorialDone: true }));
      setScreen({ id: 'menu' });
      return;
    }
    if (setup.duel) {
      // duelo: conta nas estatísticas; o resultado vai para o arquivo do duelo na nuvem
      const duel = setup.duel;
      const me = setup.duelMe ?? getSession()?.username ?? '';
      const res = duelResult(summary);
      update((s) => {
        let next = { ...s };
        const st = { ...next.stats[setup.mode] };
        st.games += 1;
        if (summary.won) {
          st.wins += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
        } else st.streak = 0;
        for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
        next.stats = { ...next.stats, [setup.mode]: st };
        next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        const sync = syncAchievements(next);
        for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
        return sync.save;
      });
      const vs = opponentOf(duel, me);
      const other = duel.results[vs];
      const status = !other ? `Resultado quando @${vs} jogar as mesmas cartas.` : res.score > other.score ? `Você venceu (${res.score} x ${other.score})! +${DUEL_COINS} moedas em Amigos.` : res.score < other.score ? `@${vs} venceu (${other.score} x ${res.score}).` : `Empate (${res.score} x ${other.score}).`;
      saveDuelResult(duel, me, res).catch(() => flash('Não deu para enviar o duelo agora'));
      window.setTimeout(() => setScreen({ id: 'end', setup, summary, coinsDelta: 0, unlocked: unlockedRef.current.slice(), duelInfo: { score: res.score, vs, status } }), summary.aborted ? 0 : 1800);
      return;
    }
    if (setup.ranked) {
      // ranqueado: pontos de ranque, sem moedas; conta para estatísticas e missões
      const result = applyRanked(saveRef.current, summary).result;
      // pedido 74: publica no ranking global (se ativado); as regras do banco conferem a variação
      {
        const rs = applyRanked(saveRef.current, summary).save;
        const r = rankedState(rs);
        const sv = saveRef.current;
        void connectSocial()
          .then((db) => db && getSession() && publishRanking(db, { name: getSession()!.username, avatar: sv.profile?.avatar ?? 'av01', frame: sv.equipped.frame, title: sv.equipped.title }, { points: r.points, wins: r.wins }))
          .catch(() => {});
      }
      update((s) => {
        let next = applyRanked(s, summary).save;
        next = applyRival(next, setup.rival, summary.won && !summary.aborted);
        const st = { ...next.stats[setup.mode] };
        st.games += 1;
        if (summary.won) {
          st.wins += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
        } else st.streak = 0;
        for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
        next.stats = { ...next.stats, [setup.mode]: st };
        next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        next = applyEventMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        const sync = syncAchievements(next);
        for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
        return sync.save;
      });
      window.setTimeout(() => setScreen({ id: 'end', setup, summary, coinsDelta: 0, unlocked: unlockedRef.current.slice(), ranked: result }), summary.aborted ? 0 : 1800);
      return;
    }
    if (setup.daily) {
      // desafio diário: a 1ª tentativa do dia vale; as outras são treino
      const lvl = dailyChallenge(setup.daily).level;
      const result = applyDaily(saveRef.current, setup.daily, lvl, summary).result;
      update((s) => {
        let next = applyDaily(s, setup.daily!, lvl, summary).save;
        const st = { ...next.stats[setup.mode] };
        st.games += 1;
        if (summary.won) {
          st.wins += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
        } else st.streak = 0;
        for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
        next.stats = { ...next.stats, [setup.mode]: st };
        next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        next = applyEventMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        return syncAchievements(next).save;
      });
      window.setTimeout(() => setScreen({ id: 'dailyEnd', setup, summary, result }), summary.aborted ? 0 : 1800);
      return;
    }
    if (isEventLevel(setup.journey)) {
      // Chefão de Natal: fora da Jornada (sem estrelas); a vitória entrega o kit do evento
      const isBoss = setup.journey === EVENT_BOSS_ID;
      const tl = levelById(setup.journey!)!;
      const trail = applyTrail(saveRef.current, tl, summary);
      update((s) => {
        let next = applyTrail(s, tl, summary).save;
        const st = { ...next.stats[setup.mode] };
        st.games += 1;
        if (summary.won) {
          st.wins += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
        } else st.streak = 0;
        for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
        next.stats = { ...next.stats, [setup.mode]: st };
        next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        next = applyEventMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary, eventBoss: isBoss });
        const sync = syncAchievements(next);
        for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
        return sync.save;
      });
      // pedido 48: o prêmio da fase fica para resgatar na trilha
      if (trail.prizeReady) unlockedRef.current.push('evento:premio');
      window.setTimeout(() => {
        setScreen({ id: 'end', setup, summary, coinsDelta: 0, unlocked: unlockedRef.current.slice(), trailStars: trail.newStars });
      }, summary.aborted ? 0 : 1800);
      return;
    }
    const jl = setup.journey ? levelById(setup.journey) : undefined;
    if (jl) {
      // MELHOR_DE_3: cada partida conta nas estatísticas; a fase (estrelas e prêmio) só no fim da série
      const step = isSeries(jl) ? seriesStep(setup.series, summary) : undefined;
      if (step && !step.done) {
        update((s) => {
          let next = { ...s };
          const st = { ...next.stats[setup.mode] };
          st.games += 1;
          if (summary.won) {
            st.wins += 1;
            st.streak += 1;
            st.bestStreak = Math.max(st.bestStreak, st.streak);
          } else st.streak = 0;
          for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
          next.stats = { ...next.stats, [setup.mode]: st };
          next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
          const sync = syncAchievements(next);
          for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
          return sync.save;
        });
        const nextMods = hasKingDraw(jl) ? drawKingMods() : undefined;
        window.setTimeout(() => setScreen({ id: 'seriesNext', setup: { ...setup, series: { ...step.state, mods: nextMods } }, summary }), 1800);
        return;
      }
      const jsum = step ? step.summary : summary;
      // Jornada: estrelas, moedas da fase e prêmio; conta para estatísticas e missões
      const result = applyJourney(saveRef.current, jl, jsum).result;
      update((s) => {
        let next = applyJourney(s, jl, jsum).save;
        const st = { ...next.stats[setup.mode] };
        st.games += 1;
        if (summary.won) {
          st.wins += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
        } else st.streak = 0;
        for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) st[k] += summary.stats[k] ?? 0;
        next.stats = { ...next.stats, [setup.mode]: st };
        next = applyMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary, journey: { won: jsum.won, newStars: result.newStars.filter(Boolean).length, boss: !!jl.boss, series: jsum.series, world: worldOf(jl.id)?.id, reachedNew: unlockedUpTo(s) >= 41 } });
        next = applyEventMatch(next, { mode: setup.mode, level: setup.level, stake: null, summary });
        const sync = syncAchievements(next);
        for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
        return sync.save;
      });
      // venceu a fase 100 pela primeira vez: cena final com créditos antes do resultado
      const finale = result.firstWin && jl.id === PLANNED_LEVELS;
      window.setTimeout(() => setScreen({ id: finale ? 'journeyCredits' : 'journeyEnd', setup, summary: jsum, result }), summary.aborted ? 0 : 1800);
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
      let next = applyRival({ ...s }, setup.rival, summary.won && !summary.aborted);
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
      next = applyEventMatch(next, { mode: setup.mode, level: setup.level, stake: setup.stake, summary });
      // conquistas de marco (vitórias, primeira em cada modo…)
      const sync = syncAchievements(next);
      for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
      return sync.save;
    });
    window.setTimeout(() => {
      setScreen({ id: 'end', setup, summary, coinsDelta, unlocked: unlockedRef.current.slice(), normal });
    }, summary.aborted ? 0 : 1800);
  };

  /** Online: aposta devolvida em falha técnica; abandonar = perder. Conta para estatísticas e missões. */
  const finishOnline = (setup: GameSetup, summary: MatchSummary) => {
    const technical = !!summary.online?.technical;
    const stake = setup.stake;
    let coinsDelta = stake !== null ? onlineCoinsDelta(stake, summary) : 0;
    let normal: NormalInfo | undefined;
    if (stake === null && !technical) {
      const cur = saveRef.current;
      const before = normalRemaining(cur);
      const gained = summary.won && !summary.aborted ? awardNormalWin(cur, setup.level).gained : 0;
      coinsDelta = gained;
      normal = { gained, remaining: before - gained, capped: before - gained <= 0 };
    }
    if (!technical) onAchievement('online-1');
    update((s) => {
      let next: SaveData = { ...s };
      if (stake !== null) next = { ...next, coins: next.coins + onlinePayout(stake, summary) };
      else if (summary.won && !summary.aborted && !technical) next = awardNormalWin(next, setup.level).save;
      if (technical) return next;
      const st = { ...next.stats[setup.mode] };
      st.games += 1;
      if (summary.won) {
        st.wins += 1;
        st.streak += 1;
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        if (stake !== null) st.apostadoWins += 1;
      } else st.streak = 0;
      for (const k of ['trucosAsked', 'trucosAskedWon', 'trucosAccepted', 'trucosRan', 'zapWins', 'mao11Played', 'mao11Won'] as const) {
        st[k] += summary.stats[k] ?? 0;
      }
      if (stake !== null) st.coinsNet += coinsDelta;
      next.stats = { ...next.stats, [setup.mode]: st };
      next = applyMatch(next, { mode: setup.mode, level: setup.level, stake, summary });
      const sync = syncAchievements(next);
      for (const id of sync.unlocked) if (!unlockedRef.current.includes(id)) unlockedRef.current.push(id);
      return sync.save;
    });
    if (technical) flash(stake !== null ? 'A partida caiu: aposta devolvida' : 'A partida foi encerrada');
    window.setTimeout(() => {
      setScreen({ id: 'end', setup, summary, coinsDelta, unlocked: unlockedRef.current.slice(), normal });
    }, summary.aborted ? 0 : 1800);
  };

  // presentes recebidos (pedido 32.9): lidos ao voltar para o menu
  const [gifts, setGifts] = useState<Present[]>([]);
  const onMenu = screen.id === 'menu';
  // online: convite recebido e partida em andamento (Voltar para a partida)
  const invites = useInvites(onMenu && onlineConfigured() && !onlineBlocked(), onlineConfigured() ? onlineMe(save).user : null);
  const resumeCode = onMenu && onlineConfigured() ? activeRoom()?.code ?? null : null;

  useEffect(() => {
    if (!onMenu) return;
    const demo = import.meta.env.DEV && location.search.includes('amigosdemo');
    const me = demo ? 'joana' : getSession()?.username;
    if (!me) return;
    let alive = true;
    (demo ? Promise.resolve<Present[]>([{ id: 'g1', from: 'maria.s', to: 'joana', kind: 'coins', amount: 100, created: '' }, { id: 'g2', from: 'ze_truco', to: 'joana', kind: 'chest', amount: 1, created: '' }]) : listGifts(me))
      .then((g) => alive && setGifts(g))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [onMenu]);
  const giftMe = import.meta.env.DEV && location.search.includes('amigosdemo') ? 'joana' : getSession()?.username ?? '';
  // pedido 82: fila única de presentes (Kit Fundador, amigos…) mostrada pela barra do menu
  const presents = pendingPresents(save, giftMe, gifts);
  const replays = replayPresents(save, giftMe);
  const inbox = inboxPresents(save, giftMe, gifts);
  const claimedInbox = inbox.length - presents.length;
  const [damaReplay, setDamaReplay] = useState(false);
  const replay = (r: ReplayPresent) => {
    setGiftListOpen(false);
    sound.play('legend');
    if (r.key === 'kit') setReveal({ title: 'Kit Fundador', sub: 'Obrigado por estar aqui desde a versão beta.', kit: true, items: founderItems(giftMe).filter((i) => saveRef.current.owned.includes(i.id)), coins: 0, chests: 0 });
    else setDamaReplay(true);
  };
  const giftsWaiting = presents.filter((p) => p.source === 'amigo');
  const [giftListOpen, setGiftListOpen] = useState(false);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const openPresent = (p: PendingPresent) => {
    const r = claimPresent(saveRef.current, giftMe, p);
    update((s) => claimPresent(s, giftMe, p).save);
    sound.play(p.source === 'kit' ? 'legend' : 'coins');
    setReveal({ title: p.title, sub: p.source === 'kit' ? 'Obrigado por estar aqui desde a versão beta.' : p.sub, kit: p.source === 'kit', items: r.items, coins: r.coins, chests: r.chests });
  };
  // pedido 94: resgate de vários de uma vez (uma revelação só, somando tudo)
  const openPresents = (ps: PendingPresent[]) => {
    if (ps.length === 1) return openPresent(ps[0]);
    let cur = saveRef.current;
    const items: ShopItem[] = [];
    let coins = 0;
    let chests = 0;
    for (const p of ps) {
      const r = claimPresent(cur, giftMe, p);
      cur = r.save;
      items.push(...r.items);
      coins += r.coins;
      chests += r.chests;
    }
    update((s) => ps.reduce((acc, p) => claimPresent(acc, giftMe, p).save, s));
    const kit = ps.some((p) => p.source === 'kit');
    sound.play(kit ? 'legend' : 'coins');
    setReveal({ title: `${ps.length} presentes`, sub: kit ? 'Obrigado por estar aqui desde a versão beta.' : 'Tudo resgatado!', kit, items, coins, chests });
  };
  const daily = dailyAvailable(save);
  // v1.27 (3.2): sequência de dias — aparece sozinha 1x por dia ao abrir (no menu)
  const streak = streakStatus(save);
  // pedido 75: a janela abre sozinha só na 1ª abertura do dia; o selo 🔥 reabre para ver
  const [streakHidden, setStreakHidden] = useState(() => {
    try {
      return !autoOpenStreak({ get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) });
    } catch {
      return false;
    }
  });
  const [streakView, setStreakView] = useState(false);
  // pedido 75: abrir a Coleção marca os itens novos como vistos (some a bolinha)
  useEffect(() => {
    if (screen.id === 'inventory') update((s) => markCollectionSeen(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen.id]);
  // pedido 74: número de pedidos de amizade recebidos (badge no botão Amigos)
  const [friendReqs, setFriendReqs] = useState(0);
  useEffect(() => {
    let un = () => {};
    let alive = true;
    void connectSocial().then((db) => {
      if (db && alive) un = watchReceived(db, (l) => setFriendReqs(l.length));
    });
    return () => {
      alive = false;
      un();
    };
  }, []);
  useEffect(() => {
    update((s) => touchStreak(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toClaim = claimableMissions(save) + claimableAchievements(save).length;
  const evPhase = eventPhase();

  const body = useMemo(() => {
    if (import.meta.env.DEV && location.pathname.includes('/dev/estilo')) return <StyleGuide save={save} />;
    // pedido 227: conta de teste — sem loja, sem Ranqueado e sem amigos/duelos (fora do online público)
    if (isTestAccount() && (screen.id === 'shop' || screen.id === 'ranked' || screen.id === 'friends'))
      return (
        <div className="screen decor">
          <Header title="Conta de teste" onBack={() => setScreen({ id: 'menu' })} />
          <p className="muted center" style={{ marginTop: 24 }}>
            Esta é a conta de teste: loja, Ranqueado e amigos ficam fechados. Para jogar online, use uma sala privada com código.
          </p>
        </div>
      );
    if (import.meta.env.DEV && location.pathname.includes('/dev/fundador')) return <FundadorSheet save={save} />;
    if (import.meta.env.DEV && location.pathname.includes('/dev/cartas')) return <CardGallery />;
    switch (screen.id) {
      case 'onboarding':
        return (
          <Onboarding
            accountSlot={
                <AccountPanel
                  save={save}
                  flash={flash}
                  syncNow={syncNow}
                  onSynced={(s) => {
                    update(() => s);
                    if (s.profile) setScreen({ id: 'menu' });
                  }}
                />
            }
            onDone={(name, avatar, wantsTutorial) => {
              update((s) => claimDaily({ ...s, profile: { name, avatar, createdAt: new Date().toISOString() }, owned: Array.from(new Set([...s.owned, `avatar:${avatar}`])) }));
              sound.play('coins');
              setScreen(wantsTutorial ? { id: 'tutorial' } : { id: 'menu' });
            }}
          />
        );
      case 'menu': {
        const decor = decorFor(evPhase, new Date());
        // folha de comparação: ?decor=lite mostra só neve caindo + boneco
        const decorLite = typeof location !== 'undefined' && location.search.includes('decor=lite');
        return (
          <div className={`screen menu menu-clean ${evPhase !== 'fora' ? `ev-${evPhase}` : ''} ${decor === 'natal' && !decorLite ? 'decor-natal-full' : ''} ${decor === 'natal' ? 'decor-natal decor-fest' : ''} ${decor === 'anonovo' || decor === 'feliz' ? `decor-ny decor-fest ${decorLite ? '' : 'decor-ny-full'}` : ''}`}>
            <FloatingDecor />
            {/* pedido 135: decoração por evento (sem evento: home limpa) */}
            {decor && <HomeDecor kind={decor} lite={decorLite} />}
            <MenuTop
              save={save}
              streakDay={!streak.available && save.loginStreak?.last === localDate() ? save.loginStreak!.day : null}
              onProfile={() => setScreen({ id: 'profile' })}
              onStreak={() => setStreakView(true)}
              onSettings={() => setScreen({ id: 'settings' })}
              onChests={() => setScreen({ id: 'chests' })}
              // pedido 128: moedas diárias = "+100" pulsando na pílula; presentes = ícone com aviso na barra de cima
              dailyReady={daily}
              onDaily={() => {
                update((s) => claimDaily(s));
                sound.play('coins');
                flash('+100 moedas! Volte amanhã para mais.');
              }}
              gifts={presents.length}
              onGifts={() => (presents.length === 1 && replays.length + claimedInbox === 0 ? openPresent(presents[0]) : setGiftListOpen(true))}
            />
            {resumeCode && (
              <button className="daily-banner online-banner" disabled={onlineBusy} onClick={() => void resumeOnline()}>
                <Globe size={20} weight="duotone" /> Partida online em andamento (sala {resumeCode}) <b>Voltar para a partida</b>
              </button>
            )}
            {invites.slice(0, 1).map((i) => (
              <button key={i.code} className="daily-banner online-banner" disabled={onlineBusy} onClick={() => void joinInvite(i.code)}>
                <Globe size={20} weight="duotone" /> {i.fromName} te chamou para jogar {i.mode} online <b>Entrar</b>
              </button>
            ))}
            {damaReplay && (
              <DamaGift
                items={DAMA_ITEMS.filter((i) => save.owned.includes(i.id))}
                message={damaNote()}
                save={save}
                onEquipAll={() => { update((s) => equipAll(s, DAMA_ITEMS.filter((i) => s.owned.includes(i.id)))); setDamaReplay(false); }}
                onClose={() => setDamaReplay(false)}
              />
            )}
            {giftListOpen && (
              <GiftList
                replays={replays}
                onReplay={replay}
                list={inbox}
                onClaim={(ps) => {
                  openPresents(ps);
                  setGiftListOpen(false);
                }}
                onDelete={(ps) => update((s) => deleteInbox(s, ps))}
                onClose={() => setGiftListOpen(false)}
              />
            )}
            {reveal && (
              <GiftReveal
                r={reveal}
                save={save}
                onEquipAll={reveal.kit ? () => { update((s) => equipAll(s, reveal.items)); setReveal(null); flash('Kit equipado!'); } : undefined}
                onClose={() => setReveal(null)}
              />
            )}
            {/* pedido 123: letreiro de notícias (evento atual/próximo); some sem eventos; tocar abre o evento */}
            <NewsTicker items={eventNews()} badge={claimableEvent(save) > 0} reduced={save.settings.reducedEffects} onOpen={() => setScreen({ id: 'event' })} />
            {/* pedido 227: aviso "Mudanças" (uma vez, só para quem foi migrado) */}
            {av2On && save.av2?.notice === 1 && <Av2Notice onClose={() => update((s) => (s.av2 ? { ...s, av2: { ...s.av2, notice: 0 } } : s))} />}
            {/* pedido 169: convite discreto para criar conta (sem conta, no máx. a cada 3 dias) */}
            {invite && (
              <div className="acct-invite">
                <button className="ai-main" onClick={() => { dismissInvite(); setInvite(false); setScreen({ id: 'profile' }); }}>
                  <b>Crie sua conta e ganhe um baú</b>
                  <small>Seu progresso fica salvo e dá para jogar em outros aparelhos.</small>
                </button>
                <button className="ai-x" aria-label="Agora não" onClick={() => { dismissInvite(); setInvite(false); }}>✕</button>
              </div>
            )}
            <div className="menu-panel">
              {/* pedido 127: varal de ponta a ponta (fora do logo, que é escalado) */}
              {/* pedido 192: varal de luzes só no Natal (até 25/12); depois, faixa do Ano Novo */}
              {(decor === 'anonovo' || decor === 'feliz') && <NewYearBanner kind={decor} />}
              {decor === 'natal' && <LogoLights phase="natal" />}
              {/* pedido 193: no Ano Novo, o varal fica de luzes douradas */}
              {(decor === 'anonovo' || decor === 'feliz') && <LogoLights phase="reveillon" />}
              <div className="logo-wrap">
                <Logo />
              </div>
              <div className="menu-buttons">
                <button className="btn big primary shine play-main" onClick={() => setScreen({ id: 'play' })}>
                  <Cards size={34} weight="duotone" />
                  JOGAR
                </button>
                <div className="menu-row4">
                  <button className="btn" onClick={() => setScreen({ id: 'missions' })}>
                    <Trophy size={24} weight="duotone" /> Missões
                    {save.chests.length > 0 ? (
                      <span className="chest-count" aria-label={`${save.chests.length} baús para abrir`}>{save.chests.length}</span>
                    ) : (
                      toClaim > 0 && <span className="dot-new" aria-label={`${toClaim} recompensas para resgatar`} />
                    )}
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'shop' })}>
                    <ShoppingBagOpen size={24} weight="duotone" /> Loja
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'inventory', from: 'menu' })}>
                    <Backpack size={24} weight="duotone" /> Coleção
                    {newItems(save).length > 0 && <span className="dot-new" aria-label="Itens novos na Coleção" />}
                  </button>
                  <button className="btn" onClick={() => setScreen({ id: 'friends' })}>
                    <UsersThree size={24} weight="duotone" /> Amigos
                    {friendReqs > 0 ? (
                      <span className="chest-count" aria-label={`${friendReqs} pedidos de amizade`}>{friendReqs}</span>
                    ) : (
                      giftsWaiting.length > 0 && <span className="dot-new" aria-label="Presentes para resgatar" />
                    )}
                  </button>
                </div>
              </div>
            </div>
            {save.profile && ((streak.available && !streakHidden) || streakView) && (
              <StreakModal
                st={streak}
                onClose={() => {
                  setStreakHidden(true);
                  setStreakView(false);
                }}
                onClaim={() => {
                  const r = claimStreak(saveRef.current);
                  if (r.coins || r.chest) {
                    update((s) => claimStreak(s).save);
                    sound.play('coins');
                    flash(r.chest ? 'Dia 7: Baú Épico! Toque no baú lá em cima para abrir.' : `Dia ${r.day}: +${r.coins} moedas!`);
                  }
                  setStreakHidden(true);
                  setStreakView(false);
                }}
              />
            )}
            <MenuSide
              save={save}
              slides={[
                ...(evPhase !== 'fora' ? [<EventSlide key="ev" save={save} phase={evPhase} pending={claimableEvent(save) > 0} onOpen={() => setScreen({ id: 'event' })} />] : []),
                <DailySlide key="daily" save={save} onPlay={startDaily} />,
              ]}
              onProfile={() => setScreen({ id: 'profile' })}
              onMissions={() => setScreen({ id: 'missions' })}
            />
          </div>
        );
      }
      case 'play': {
        const last = save.lastSetup;
        const lastLevel = last?.kind === 'jornada' && last.journey ? levelById(last.journey) : undefined;
        const canRepeat = !!last && (last.kind !== 'apostado' || save.coins >= (last.stake ?? 0)) && (last.kind !== 'jornada' || !!lastLevel);
        const repeatLabel = !last
          ? ''
          : last.kind === 'jornada'
            ? `Jornada · Fase ${last.journey} · ${lastLevel?.name ?? ''}`
            : last.kind === 'apostado'
              ? `Apostado · ${last.mode} · aposta ${last.stake}`
              : `Normal · ${last.mode} · ${LEVEL_LABEL[last.level]}${last.mods?.length ? ` · ${rulesText(cleanMods(last.mods))}` : ''}`;
        return (
          <PlayChoice
            save={save}
            slides={[
              ...(evPhase !== 'fora' ? [<EventSlide key="ev" save={save} phase={evPhase} pending={claimableEvent(save) > 0} onOpen={() => setScreen({ id: 'event' })} />] : []),
              <DailySlide key="daily" save={save} onPlay={startDaily} />,
            ]}
            journeyLine={`Fase ${unlockedUpTo(save)} · ${totalStars(save)}★`}
            onBack={() => setScreen({ id: 'menu' })}
            onJourney={() => setScreen({ id: 'journey' })}
            onNormal={() => setScreen({ id: 'mode', apostado: false })}
            onApostado={() => setScreen({ id: 'mode', apostado: true })}
            onRanked={() => setScreen({ id: 'ranked' })}
            repeatLabel={repeatLabel}
            onRepeat={
              canRepeat
                ? () =>
                    last!.kind === 'jornada'
                      ? startJourney(last!.journey!)
                      : startGame({ mode: last!.mode, level: last!.level, aggressive: last!.aggressive, stake: last!.stake, mods: last!.kind === 'normal' && last!.mods?.length ? cleanMods(last!.mods) : undefined })
                : null
            }
          />
        );
      }
      case 'journey':
        return <JourneyMap save={save} update={update} flash={flash} focus={screen.focus} onBack={() => setScreen({ id: 'play' })} onPlay={startJourney} />;
      case 'seriesNext': {
        const w = screen.setup.series?.wins ?? [0, 0];
        const l = levelById(screen.setup.journey!)!;
        return (
          <div className="screen series-screen">
            <TopBar save={save} />
            <div className="series-next">
              <small className="muted">Fase {l.id} · Melhor de 3</small>
              <h2>{screen.summary.won ? 'Você venceu a partida!' : 'Eles venceram a partida'}</h2>
              <div className="sn-score">
                {w[0]} x {w[1]}
              </div>
              <p className="muted">Série · partida {w[0] + w[1] + 1} de 3. Vence a fase quem ganhar 2 partidas.</p>
              {screen.setup.series?.mods && (
                <div className="king-draw">
                  <small>O Rei sorteou para a próxima partida:</small>
                  <div className="mod-badges">
                    <ModifierBadges mods={screen.setup.series.mods} />
                  </div>
                </div>
              )}
              <button className="btn big primary" onClick={() => setScreen({ id: 'game', setup: { ...screen.setup, key: Date.now() } })}>
                Próxima partida
              </button>
              <button
                className="btn"
                onClick={() => setScreen({ id: 'journey', focus: l.id })}
              >
                Desistir da série
              </button>
            </div>
          </div>
        );
      }
      case 'journeyCredits':
        return <JourneyCredits save={save} onContinue={() => setScreen({ id: 'journeyEnd', setup: screen.setup, summary: screen.summary, result: screen.result })} />;
      case 'journeyEnd': {
        const l = levelById(screen.setup.journey!)!;
        return (
          <JourneyEnd
            level={l}
            result={screen.result}
            won={screen.summary.won}
            scores={screen.summary.series ?? screen.summary.scores}
            series={!!screen.summary.series}
            coins={save.coins}
            save={save}
            onEquip={(ids) => update((s) => equipItems(s, ids))}
            names={teamNames}
            onNext={() => startJourney(screen.result.next!)}
            onRetry={() => startJourney(l.id)}
            onMap={() => setScreen({ id: 'journey' })}
            onMenu={() => setScreen({ id: 'menu' })}
          />
        );
      }
      case 'mode':
        return (
          <ModeSelect
            save={save}
            apostado={screen.apostado}
            onBack={() => setScreen({ id: 'play' })}
            where={{ online: playOnline && !onlineBlocked(), setOnline: setPlayOnline, blocked: onlineBlocked() }}
            onPick={(m) =>
              setScreen(playOnline && !onlineBlocked() ? { id: 'onlineHome', apostado: screen.apostado, mode: m } : screen.apostado ? { id: 'bet', mode: m } : { id: 'difficulty', mode: m })
            }
          />
        );
      case 'difficulty':
        return (
          <DifficultySelect
            save={save}
            mode={screen.mode}
            online={screen.online}
            onBack={() => setScreen(screen.online ? { id: 'onlineHome', apostado: false, mode: screen.mode } : { id: 'mode', apostado: false })}
            onPick={(l) => {
              update((s) => ({ ...s, lastDifficulty: l }));
              if (screen.online) void createOnline({ mode: screen.mode, level: l, aggressive: false, stake: null });
              else startGame({ mode: screen.mode, level: l, aggressive: false, stake: null, mods: roomMods.length ? roomMods : undefined });
            }}
            mods={screen.online ? undefined : roomMods}
            onMods={screen.online ? undefined : setRoomMods}
          />
        );
      case 'bet':
        return (
          <BetSelect
            save={save}
            mode={screen.mode}
            online={screen.online}
            onBack={() => setScreen(screen.online ? { id: 'onlineHome', apostado: true, mode: screen.mode } : { id: 'mode', apostado: true })}
            onPick={(stake) => {
              const b = BETS.find((x) => x.stake === stake)!;
              if (screen.online) void createOnline({ mode: screen.mode, level: b.level, aggressive: b.aggressive, stake });
              else startGame({ mode: screen.mode, level: b.level, aggressive: b.aggressive, stake });
            }}
          />
        );
      case 'onlineHome':
        return (
          <OnlineHome
            save={save}
            apostado={screen.apostado}
            mode={screen.mode}
            onBack={() => setScreen({ id: 'mode', apostado: screen.apostado })}
            onCreate={() => setScreen(screen.apostado ? { id: 'bet', mode: screen.mode, online: true } : { id: 'difficulty', mode: screen.mode, online: true })}
            onJoined={(ses) => setScreen({ id: 'lobby', session: ses })}
            mods={roomMods}
            onMods={setRoomMods}
          />
        );
      case 'lobby':
        return <Lobby session={screen.session} save={save} flash={flash} onLeave={() => setScreen({ id: 'menu' })} onStart={(ses) => startOnline(ses)} />;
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
            save={save}
            summary={screen.summary}
            setup={screen.setup}
            coinsDelta={screen.coinsDelta}
            unlocked={screen.unlocked}
            normal={screen.normal}
            trailStars={screen.trailStars}
            ranked={screen.ranked}
            duelInfo={screen.duelInfo}
            rivalRec={(() => {
              const r = rivalById(screen.setup.rival);
              return r ? { name: r.name, ...rivalRecord(save, r.id) } : undefined;
            })()}
            coins={save.coins}
            setBonus={activeSetBonus(save)?.id ?? null}
            names={teamNames}
            onMissions={() => setScreen({ id: 'missions' })}
            onShare={() => {
              void shareVictory(shareCardData(save, screen.summary, screen.setup, teamNames)).then((r) => r === 'downloaded' && flash('Imagem da vitória salva!'));
            }}
            reveillon={evPhase === 'reveillon'}
            onAgain={() => (screen.setup.online ? setScreen({ id: 'mode', apostado: screen.setup.stake !== null }) : screen.setup.duel ? setScreen({ id: 'friends' }) : screen.setup.ranked ? startRanked(screen.setup.mode) : startGame({ ...screen.setup }))}
            onMenu={() => setScreen({ id: 'menu' })}
          />
        );
      case 'shop':
        return <Shop save={save} update={update} onBack={() => setScreen({ id: 'menu' })} onInventory={() => setScreen({ id: 'inventory', from: 'shop' })} focus={screen.focus} flash={flash} />;
      case 'inventory': {
        const from = screen.from;
        return <Inventory save={save} update={update} onBack={() => setScreen(from === 'shop' ? { id: 'shop' } : { id: 'menu' })} onShop={(focus) => setScreen({ id: 'shop', focus })} onJourney={(focus) => setScreen({ id: 'journey', focus })} flash={flash} />;
      }
      case 'ranked':
        return <RankedScreen save={save} onBack={() => setScreen({ id: 'play' })} onPlay={startRanked} meName={getSession()?.username ?? ''} flash={flash} />;
      case 'dailyEnd':
        return (
          <DailyEnd
            level={dailyChallenge(screen.setup.daily).level}
            result={screen.result}
            won={screen.summary.won}
            scores={screen.summary.scores}
            coins={save.coins}
            names={teamNames}
            onRetry={() => startGame({ ...screen.setup })}
            onMenu={() => setScreen({ id: 'menu' })}
          />
        );
      case 'event':
        return <EventScreen save={save} update={update} flash={flash} onBack={() => setScreen({ id: 'menu' })} onPlay={(id) => startJourney(id)} />;
      case 'chests':
        return <ChestsScreen save={save} update={update} onBack={() => setScreen({ id: 'menu' })} />;
      case 'missions':
        return <MissionsScreen save={save} update={update} onBack={() => setScreen({ id: 'menu' })} />;
      case 'friends':
        return <FriendsScreen save={save} update={update} flash={flash} onDuel={(d, me) => void startDuel(d, me)} onLive={onlineBlocked() ? undefined : (friend) => void createOnline({ mode: '1x1', level: 'medio', aggressive: false, stake: null }, friend)} onBack={() => setScreen({ id: 'menu' })} onSettings={() => setScreen({ id: 'settings' })} />;
      case 'rivals':
        return <RivalsScreen save={save} onBack={() => setScreen({ id: 'stats' })} />;
      case 'stats':
        return <StatsScreen save={save} onBack={() => setScreen({ id: 'menu' })} onRivals={() => setScreen({ id: 'rivals' })} onProfile={() => setScreen({ id: 'profile' })} />;
      case 'tutorial':
        return (
          <TutorialIntro
            onBack={() => setScreen({ id: 'settings' })}
            onPractice={() => startGame({ mode: '2x2', level: 'facil', aggressive: false, stake: null, tutorial: true })}
          />
        );
      case 'avatar2':
        return <AvatarV2Screen save={save} update={update} onBack={() => setScreen({ id: 'profile' })} />;
      case 'profile':
        return (
          <>
            <ProfileScreen onAvatar2={av2On && save.av2 ? () => setScreen({ id: 'avatar2' }) : undefined} save={save} update={update} onBack={() => setScreen({ id: 'menu' })} syncNow={syncNow} flash={flash} onStats={() => setScreen({ id: 'stats' })} onGiftHistory={replays.length + claimedInbox > 0 ? () => setGiftListOpen(true) : undefined} />
            {giftListOpen && (
              <GiftList
                replays={replays}
                onReplay={(r) => { setScreen({ id: 'menu' }); replay(r); }}
                list={inbox}
                onClaim={(ps) => {
                  openPresents(ps);
                  setGiftListOpen(false);
                }}
                onDelete={(ps) => update((s) => deleteInbox(s, ps))}
                onClose={() => setGiftListOpen(false)}
              />
            )}
          </>
        );
      case 'settings':
        return (
          <>
            <SettingsScreen onGiftHistory={replays.length + claimedInbox > 0 ? () => setGiftListOpen(true) : undefined} save={save} update={update} onBack={() => setScreen({ id: 'menu' })} flash={flash} onReset={() => setScreen({ id: 'onboarding' })} syncNow={syncNow} onCredits={() => setScreen({ id: 'credits' })} onTutorial={() => setScreen({ id: 'tutorial' })} />
            {giftListOpen && (
              <GiftList
                replays={replays}
                onReplay={(r) => { setScreen({ id: 'menu' }); replay(r); }}
                list={inbox}
                onClaim={(ps) => {
                  openPresents(ps);
                  setGiftListOpen(false);
                }}
                onDelete={(ps) => update((s) => deleteInbox(s, ps))}
                onClose={() => setGiftListOpen(false)}
              />
            )}
          </>
        );
      case 'credits':
        return <Credits onBack={() => setScreen({ id: 'menu' })} />;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, save, roomMods, invite, av2On, daily, toClaim, gifts, giftMe, playOnline, onlineBusy, invites, resumeCode, streakHidden, streakView, friendReqs, reveal, giftListOpen, damaReplay]);

  // cena de desbloqueio mítico: nunca no meio da partida
  const mythScene = screen.id === 'game' || screen.id === 'lobby' || screen.id === 'onboarding' || screen.id === 'tutorial' ? null : (pendingMythicScenes(save)[0] ?? null);

  return (
    <div className={`app ${save.settings.reducedEffects ? 'reduced-fx' : ''}`}>
      {body}
      {mythScene && (
        <MythicUnlock
          id={mythScene}
          save={save}
          onClose={() => update((s) => ({ ...s, mythicSeen: [...(s.mythicSeen ?? []), mythScene] }))}
          onEquip={() => {
            const ids = mythicById(mythScene)?.items ?? [];
            update((s) => ({ ...equipItems(s, ids), mythicSeen: [...(s.mythicSeen ?? []), mythScene] }));
            flash('Itens míticos equipados.');
          }}
        />
      )}
      <RecoveryWatcher flash={flash} />
      {import.meta.env.DEV && location.search.includes('natalgift') && <NatalGiftPreview save={save} />}
      {toast && <div className={`app-toast ${screen.id === 'menu' ? 'at-top' : ''}`}>{toast}</div>}
      {chestTip && (
        <div className="chest-tip" role="status" style={{ top: chestTip.top, ['--ax' as string]: `${chestTip.x}px` } as React.CSSProperties}>
          Baú guardado. Toque no baú para abrir.
        </div>
      )}
    </div>
  );
}

export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  // pedido 270: arrastar da borda esquerda chama este mesmo onBack (só no app instalado)
  const ref = useRef<HTMLElement>(null);
  useSwipeBack(onBack, ref);
  return (
    <header className="header" ref={ref}>
      <button className="btn icon" onClick={onBack} aria-label="Voltar">
        <ArrowLeft size={22} weight="bold" />
      </button>
      <h2>{title}</h2>
      <span style={{ width: 44 }} />
    </header>
  );
}
