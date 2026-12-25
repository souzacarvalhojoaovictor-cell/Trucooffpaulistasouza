import { myAvatarId } from '../avatar/v2/save';
import { showDecideForMe } from './decideRule';
import { lookGlowClass } from './mythicShowcase';
import { FitText } from './FitText';
import {
  ChatCircleText,
  Crown,
  Eye,
  EyeSlash,
  Flag,
  HandPointing,
  Lightbulb,
  SortAscending,
  Pause,
  MagicWand,
  ThumbsDown,
  ThumbsUp,
  TrendUp,
} from '@phosphor-icons/react';
import { rivalById } from '../state/rivals';
import { dailyChallenge, DAILY_ID } from '../state/daily';
import { eventPhase, isTrailLevel } from '../state/event';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PHRASES } from '../bots/phrases';
import { autoDecision, normalizeLevel } from '../bots/ai';
import { isManilha, isZap, manilhaRank, manilhaRanks, strength, type Card } from '../engine/cards';
import { sound } from '../audio/sound';
import { DEFAULT_LADDER, nextValue, teamOf, valueName, type OpponentProfile, type Seat, type SignalType, type TrucoVote } from '../engine/types';
import { isMythic, itemById, teamName } from '../state/catalog';
import { BOSS_INTRO_MS, EPIC_INTRO_MS, MatchController, SIGNAL_LABEL, type MatchSummary, type OnlineCfg, type PlayerInfo, type UiState } from '../state/controller';
import type { SaveData, Settings } from '../state/store';
import { isComplete, missionDef } from '../state/missions';
import type { GameSetup } from './App';
import { LEVEL_LABEL } from './App';
import { CardBack, CardView } from './CardView';
import { TeamSeal } from './fundadorArt';
import { DozeEdges, TrucoBanner } from './TrucoBanner';
import { Scoreboard } from './Scoreboard';
import { SignalChip, SignalGlyph, SignalIcon, SigExtras, signalFx, SignalMenuFx, signalTierCls } from './SignalIcon';
import { tableLayout } from './tableLayout';
import { SKY_INTRO_MS } from './fundadorSky';

import { styleText } from '../state/ghost';
import { ChipIcon } from './design';
import { Avatar, Modal, PlayerName, RankBadge, teamCls, TitleBadge } from './common';
import { rankedState } from '../state/ranked';
import { QuickSettings } from './screens/Settings';
import { tutorialDeck } from './screens/Tutorial';
import { ModifierBadges } from './screens/Journey';
import { TableFx } from './themeArt';
import { KitIcon } from './cardArt';
import { ManilhaFx, manilhaFxFor, ZapScene, type ManilhaFxDef, type ManilhaSuit } from './manilhaFx';
import { activeSetBonus } from '../state/themes';
import { BOSSES, isSeries, levelById, matchRules, starText, withDrawn, type ModifierId } from '../state/journey';
import { roomMatchRules } from '../state/roomRules';
import { RulesBadge } from './screens/RoomRules';
import { matchTable, matchEntrance, matchBoard, exclusivesOf, sideTeam, FUNDADOR_TABLE, DAMA_TABLE } from '../state/damaShared';
import { DAMA_INTRO_MS } from './damaBloom';

/** a constelação começa logo depois do carimbo do selo do Fundador */
/** pedidos 102–104: abertura da mesa antes da 1ª distribuição — atraso (ms) e duração por mesa da partida.
 *  Mesa da Primeira Dama: só a rosa (a entrada do Fundador não roda junto). */
// pedido 119: uma abertura espera a outra — chefão/fase (bossMs) → carimbo do Fundador → constelação/rosa → cartas.
// Com chefão a constelação/rosa é encurtada para o total não ficar longo.
const STAMP_MS = 3000;
const openingPlan = (table: string, entrance: string | null, bossMs = 0) => {
  const stamp = entrance === 'fundador' && table !== DAMA_TABLE ? STAMP_MS : 0;
  if (table === DAMA_TABLE) return { lead: bossMs + 200, ms: bossMs ? 3600 : DAMA_INTRO_MS };
  if (table === FUNDADOR_TABLE) return { lead: bossMs + (stamp || 300), ms: bossMs ? 2800 : SKY_INTRO_MS };
  // outras mesas: só com chefão o carimbo precisa esperar (e as cartas esperam o carimbo)
  return bossMs && stamp ? { lead: bossMs, ms: stamp - 400 } : null;
};
import { DamaPetalRain, FundadorEntrance, useMatchEntrance } from './damaPetals';

interface Props {
  setup: GameSetup;
  save: SaveData;
  onAchievement: (id: string) => void;
  onProfile: (p: OpponentProfile) => void;
  onSettings: (s: Settings) => void;
  onFinish: (s: MatchSummary) => void;
  onExit: () => void;
}


// 4 manilhas (♦ ♠ ♥ ♣), depois A, 2, 3 e o joinha para baixo
const SIGNALS: SignalType[] = ['ouros', 'espadas', 'copas', 'zap', 'A', '2', '3', 'nada'];
const VOTE_LABEL: Record<TrucoVote, string> = { run: 'Correr', accept: 'Aceitar', raise: 'Aumentar' };

function VoteIcon({ v, size = 16 }: { v: TrucoVote; size?: number }) {
  if (v === 'run') return <ThumbsDown size={size} weight="fill" />;
  if (v === 'raise') return <TrendUp size={size} weight="bold" />;
  return <ThumbsUp size={size} weight="fill" />;
}

/** Anel de tempo: verde → amarelo → vermelho, piscando nos últimos 5 s. */
function TimeRing({ start, duration, size }: { start: number; duration: number; size: number }) {
  const [mount] = useState(() => Date.now());
  const delay = start - mount; // negativo se já começou (constante entre renders)
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const style = {
    ['--ring-c' as string]: `${c}`,
    ['--ring-dur' as string]: `${duration}ms`,
    ['--ring-delay' as string]: `${delay}ms`,
    ['--blink-delay' as string]: `${delay + duration - 5000}ms`,
  } as CSSProperties;
  return (
    <svg className="time-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style} aria-hidden>
      <circle className="ring-bg" cx={size / 2} cy={size / 2} r={r} />
      <circle className="ring-fg" cx={size / 2} cy={size / 2} r={r} strokeDasharray={c} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

/** Momento do impacto de cada cena do Zap (para a tremida da mesa). */
const ZAP_IMPACT_MS: Record<string, number> = { olimpo: 700, cofre: 1000, espacial: 780, pirata: 520, mitologia: 480, viking: 320, ninja: 1150, medieval: 560, mar: 400, bichos: 900, natal: 1100 };

const WIDE_Q = '(min-width: 900px) and (min-aspect-ratio: 1/1)';

export function Table({ setup, save, onAchievement, onProfile, onSettings, onFinish, onExit }: Props) {
  const [ui, setUi] = useState<UiState | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [cover, setCover] = useState(false);
  const [panel, setPanel] = useState<null | 'signal' | 'chat' | 'pause' | 'fold' | 'quit' | 'log'>(null);
  const [peek, setPeek] = useState<Seat | null>(null);
  const [peekMore, setPeekMore] = useState(false);
  const [pauseTab, setPauseTab] = useState<'goals' | 'quick'>('goals');
  // pedido 114: histórico de sinais — cada sinal fica ~5 s (some do mais antigo para o mais novo);
  // tocar no avatar mostra de novo os sinais da mão daquele jogador
  const sigSeen = useRef(new Map<string, number>());
  // atraso da animação fixado na 1ª vez que a bolinha aparece (mudar a cada render adiantaria o fade)
  const sigDelay = useRef(new Map<string, number>());
  const [sigReplay, setSigReplay] = useState<Partial<Record<Seat, number>>>({});
  const [, setSigTick] = useState(0);
  const sigActive = !!ui?.view.signals.some((x) => x.handNo === ui.view.handNo);
  useEffect(() => {
    // re-renderiza só enquanto a mão tem sinais, para tirar os que passaram de 5 s
    if (!sigActive) return;
    const t = window.setInterval(() => setSigTick((x) => x + 1), 500);
    return () => window.clearInterval(t);
  }, [sigActive]);
  const [coachSeen, setCoachSeen] = useState<Set<string>>(new Set());
  /** mão (handNo) que o jogador mandou ordenar */
  const [sortedHand, setSortedHand] = useState(-1);
  const handRef = useRef<HTMLDivElement | null>(null);
  // tamanho real do feltro (para o layout em pixels)
  const feltRef = useRef<HTMLDivElement | null>(null);
  const [feltSize, setFeltSize] = useState({ w: 360, h: 360 });
  useLayoutEffect(() => {
    const el = feltRef.current;
    if (!el) return;
    const read = () => setFeltSize((o) => (o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  });
  // pedido 41.3: balão de fala nunca passa da borda da tela; desloca para dentro
  useLayoutEffect(() => {
    const W = window.innerWidth;
    document.querySelectorAll<HTMLElement>('.table-screen .bubble-stack, .bubble-stack').forEach((el) => {
      el.style.translate = '';
      if (!el.firstElementChild) return;
      const r = el.getBoundingClientRect();
      const dx = r.left < 6 ? 6 - r.left : r.right > W - 6 ? W - 6 - r.right : 0;
      if (dx) el.style.translate = `${Math.round(dx)}px 0`;
    });
  });
  const flipRef = useRef<Map<string, number> | null>(null);
  // animação curta das cartas trocando de lugar (FLIP)
  useLayoutEffect(() => {
    const before = flipRef.current;
    if (!before || !handRef.current) return;
    flipRef.current = null;
    handRef.current.querySelectorAll<HTMLElement>('.hand-slot').forEach((el) => {
      const x0 = before.get(el.dataset.key ?? '');
      if (x0 === undefined) return;
      const dx = x0 - el.getBoundingClientRect().left;
      if (Math.abs(dx) < 1) return;
      el.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  });
  const ctrlRef = useRef<MatchController | null>(null);
  const dozeShout = useRef<string | undefined>(undefined);
  const dealMount = useRef<{ handNo: number; t: number }>({ handNo: -1, t: 0 });
  // pedido 167: momento (atraso desde a montagem) em que as cartas abertas viram, juntas, no fim da distribuição
  const openFlip = useRef<{ handNo: number; delay: number } | null>(null);
  const seenDeal = useRef(-1);
  const cbRef = useRef({ onAchievement, onProfile, onFinish });
  cbRef.current = { onAchievement, onProfile, onFinish };

  const jBase = setup.daily ? dailyChallenge(setup.daily).level : setup.journey ? levelById(setup.journey) : undefined;
  // fase 100: regras sorteadas pelo Rei para esta partida
  const jLevel = jBase ? withDrawn(jBase, setup.series?.mods) : undefined;
  const setBonus = activeSetBonus(save);
  const bossDef = jLevel?.boss ? BOSSES[jLevel.boss] : undefined;
  // pedido 173: regras da sala (online: do dono; offline normal: escolhidas antes da partida). Na Jornada nada muda.
  const roomMods = jLevel ? undefined : setup.online ? setup.online.meta.mods : setup.stake === null && !setup.tutorial ? setup.mods : undefined;
  // série MELHOR_DE_3: a apresentação do chefão só na 1ª partida
  const seriesWins = setup.series?.wins;
  const [bossIntro, setBossIntro] = useState(!!bossDef && (!seriesWins || !!bossDef.epic));
  const bossLeadMs = bossDef && (!seriesWins || bossDef.epic) ? (bossDef.epic ? EPIC_INTRO_MS : BOSS_INTRO_MS) : 0;
  useEffect(() => {
    if (!bossIntro) return;
    const t = window.setTimeout(() => setBossIntro(false), bossDef?.epic ? EPIC_INTRO_MS : BOSS_INTRO_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [connErr, setConnErr] = useState<string | null>(null);
  useEffect(() => {
    const kit = save.equipped.kit;
    // pedido 173: sala online normal com regras escolhidas pelo dono
    const rules = jLevel ? matchRules(jLevel) : roomMods?.length ? roomMatchRules(roomMods as ModifierId[]) : undefined;
    const boss = jLevel?.boss ? BOSSES[jLevel.boss] : undefined;
    const make = (online?: OnlineCfg) => new MatchController({
      mode: setup.mode,
      level: normalizeLevel(setup.level),
      // pedido 139: Mundo 5 = Mestre no modo agressivo (o mesmo das mesas de 500/1000)
      aggressive: setup.aggressive || !!jLevel?.aggressive,
      lookTier: jLevel && jLevel.id >= 81 && jLevel.id <= 100 ? 'lenda' : undefined,
      stake: setup.stake,
      playerName: save.profile?.name ?? 'Você',
      playerAvatar: save.profile?.avatar ?? 'av01',
      playerLook: { team: save.equipped.teamUs, exc: exclusivesOf(save.owned), frame: save.equipped.frame, nameFx: save.equipped.nameFx, title: save.equipped.title, shout: save.equipped.shout, signal: save.equipped.signal, table: save.equipped.table, back: save.equipped.back, front: save.equipped.front, suits: save.equipped.suits, kit, kitMap: save.kitMaps[kit] ?? null },
      settings: { ...save.settings, hints: save.settings.hints && setup.stake === null },
      humanProfile: save.humanProfile,
      seed: setup.seed,
      tutorial: setup.tutorial,
      presetDeck: setup.tutorial ? tutorialDeck() : undefined,
      firstDealer: setup.tutorial ? 3 : undefined,
      initialScores: debugScores() ?? rules?.initialScores,
      targetScore: rules?.targetScore,
      variant: rules?.variant,
      turnSeconds: rules?.turnSeconds,
      boss,
      eventPhase: ((ph) => (ph === 'fora' ? undefined : ph))(eventPhase()),
      bossLevel: jLevel?.bossLevel,
      rival: rivalById(setup.rival),
      ghost: setup.ghost,
      fastDeal: new URLSearchParams(location.search).has('fastdeal'),
      onAchievement: (id) => cbRef.current.onAchievement(id),
      onProfile: (p) => cbRef.current.onProfile(p),
      onFinish: (s) => cbRef.current.onFinish(s),
      online,
      // pedido 103: abertura da Noite da Fundação antes da 1ª distribuição (offline com efeitos reduzidos: pula)
      openingMs: (players) => {
        const looks = players.map((p) => p.look);
        const plan = openingPlan(matchTable(save.equipped.table, [...looks, { exc: exclusivesOf(save.owned) }]), matchEntrance(save.equipped.title, [...looks, { exc: exclusivesOf(save.owned) }]), bossLeadMs);
        if (!plan || (!online && save.settings.reducedEffects)) return 0;
        return plan.lead + plan.ms;
      },
    });
    let dead = false;
    let cleanup = () => {};
    const run = (ctrl: MatchController) => {
      ctrlRef.current = ctrl;
      if (location.search.includes('debug')) (window as unknown as { __truco: MatchController }).__truco = ctrl;
      const unsub = ctrl.subscribe(setUi);
      setup.online?.attach(ctrl);
      ctrl.start();
      cleanup = () => {
        unsub();
        ctrl.dispose();
        setup.online?.close();
      };
    };
    if (setup.online) {
      // online: espera a sala (dono na hora; convidado quando chega a primeira visão da mesa)
      setup.online
        .ready()
        .then((cfg) => {
          if (!dead) run(make(cfg));
        })
        .catch((e: unknown) => !dead && setConnErr(e instanceof Error ? e.message : 'Sem conexão com a sala.'));
    } else run(make());
    return () => {
      dead = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // configurações alteradas na pausa
  useEffect(() => {
    const c = ctrlRef.current;
    if (c) c.cfg.settings = { ...save.settings, rules: c.cfg.settings.rules, hints: save.settings.hints && setup.stake === null };
  }, [save.settings, setup.stake]);

  // pedido 102: abertura da Noite da Fundação (uma vez por partida): mesa livre enquanto a constelação se desenha
  const [skyIntro, setSkyIntro] = useState<'off' | 'run' | 'reveal'>('off');
  const [skyLead, setSkyLead] = useState(0);
  const skyStarted = useRef(false);
  const skyTimers = useRef<number[]>([]);
  useEffect(() => () => skyTimers.current.forEach((t) => clearTimeout(t)), []);

  // pausa o jogo enquanto o menu de pausa está aberto (e durante a abertura da mesa do Fundador)
  useEffect(() => {
    ctrlRef.current?.setPaused(panel === 'pause' || panel === 'quit');
  }, [panel]);

  useEffect(() => {
    setSelected(null);
  }, [ui?.view.currentRound, ui?.view.handNo, ui?.view.phase, ui?.view.hand.length]);

  useEffect(() => {
    if (ui && !ui.view.legal.canCover) setCover(false);
  }, [ui]);

  // pedido 79: a mesa Primeira Dama de quem estiver na partida aparece para todos (só durante a partida)
  const tableItem = itemById(matchTable(save.equipped.table, [...(ui?.players ?? []).map((p) => p.look), { exc: exclusivesOf(save.owned) }]));
  // pedido 82: entrada da partida — Primeira Dama (pétalas) > Fundador (selo)
  const entranceKind = matchEntrance(save.equipped.title, [...(ui?.players ?? []).map((p) => p.look), { exc: exclusivesOf(save.owned) }]);
  const matchFx = useMatchEntrance(entranceKind, bossLeadMs);
  // pedido 103: a abertura vem do controlador (no online, do dono da sala): as cartas só são dadas quando ela acaba
  const openingEnd = ui?.openingEnd ?? 0;
  useEffect(() => {
    if (skyStarted.current || !openingEnd) return;
    skyStarted.current = true;
    const now = Date.now();
    const plan = openingPlan(tableItem?.id ?? '', entranceKind, bossLeadMs) ?? { lead: 0, ms: 0 };
    // convidado que chegou no meio: a animação começa adiantada (atraso negativo)
    setSkyLead(plan.lead - (now - (openingEnd - plan.lead - plan.ms)));
    setSkyIntro('run');
    skyTimers.current.push(window.setTimeout(() => setSkyIntro('reveal'), Math.max(0, openingEnd - now)));
    skyTimers.current.push(window.setTimeout(() => setSkyIntro('off'), Math.max(0, openingEnd - now) + 800));
  }, [openingEnd, entranceKind]);
  const tableBg = tableItem?.css;
  const style = useMemo(() => ({ ['--table-bg' as string]: tableBg }) as CSSProperties, [tableBg]);

  const fxSeen = useRef(new Set<string>());
  const [feltShake, setFeltShake] = useState(0);
  const [zapFx, setZapFx] = useState<{ key: string; fx: ManilhaFxDef; x: number; y: number; card: ReactNode } | null>(null);
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  // pedido 32.8: tela larga (tablet deitado, computador) ganha painel lateral
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(WIDE_Q).matches);
  useEffect(() => {
    const mq = matchMedia(WIDE_Q);
    const h = () => setWide(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  // entrada mítica (pedido 55): moldura mítica faz o avatar entrar com cena de ~1,5 s no início da partida
  // (os hooks ficam antes do retorno antecipado; o relógio conta a partir de quando a mesa aparece)
  const [entrance, setEntrance] = useState(true);
  const ready = !!ui;
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setEntrance(false), 1700);
    return () => window.clearTimeout(t);
  }, [ready]);
  if (!ui)
    return setup.online ? (
      <div className="screen online-connecting">
        <p>{connErr ?? 'Conectando à sala…'}</p>
        {connErr && (
          <button className="btn primary" onClick={onExit}>
            Voltar ao menu
          </button>
        )}
      </div>
    ) : (
      <div className="screen" />
    );
  const ctrl = ctrlRef.current!;
  const { view, players } = ui;
  /** Pedido 116: todos os sinais da mão de um jogador do meu time (para a janela de truco). */
  const teamSigs = (seat: Seat) => {
    const hs = view.signals.filter((x) => x.seat === seat && x.handNo === view.handNo);
    return hs.length ? (
      <span className="tv-sigs" aria-label={`Sinais: ${hs.length}`}>
        {hs.map((x, i) => <SignalIcon key={i} type={x.type} size={14} />)}
      </span>
    ) : null;
  };
  const SIG_MS = 5000;
  const sigItems = (seat: Seat) => {
    const now = Date.now();
    const rp = sigReplay[seat] ?? 0;
    const hs = view.signals.filter((s) => s.seat === seat && s.handNo === view.handNo).slice(-6);
    return hs
      .map((s, i) => {
        const k = `${s.handNo}:${s.seat}:${s.t}`;
        if (!sigSeen.current.has(k)) sigSeen.current.set(k, now);
        const start = Math.max(sigSeen.current.get(k)!, rp ? rp + i * 350 : 0);
        return { s, key: `${k}:${rp}`, start, age: now - start };
      })
      .filter((x) => x.age < SIG_MS);
  };
  const replaySigs = (seat: Seat) => setSigReplay((r) => ({ ...r, [seat]: Date.now() }));
  /** Pedido 259: bolinha do sinal no estilo que AQUELE jogador equipou (o mesmo dos balões da mesa; bots com o deles). */
  const sigStyleCls = (seat: Seat) => {
    const id = players.find((pl) => pl.seat === seat)?.look?.signal;
    return `${signalFx(id)} ${signalFx(id)}-g ${signalTierCls(id)}`;
  };
  const sigIdOf = (seat: Seat) => players.find((pl) => pl.seat === seat)?.look?.signal;
  const sigHistory = (seat: Seat, cls: string) => {
    const items = sigItems(seat);
    return items.length > 0 ? (
      <span className={`sig-history ${cls}`} aria-label={`Sinais desta mão: ${items.length}`}>
        {items.map((x) => (
          <span key={x.key} className={`sig-h-item ${signalFx(players.find((pl) => pl.seat === seat)?.look?.signal)} ${signalFx(players.find((pl) => pl.seat === seat)?.look?.signal)}-g ${signalTierCls(players.find((pl) => pl.seat === seat)?.look?.signal)}`} style={{ animationDelay: `${sigDelay.current.get(x.key) ?? (sigDelay.current.set(x.key, -x.age), -x.age)}ms` } as CSSProperties}>
            <SignalGlyph type={x.s.type} />
            <SigExtras id={players.find((pl) => pl.seat === seat)?.look?.signal} />
          </span>
        ))}
      </span>
    ) : null;
  };
  const LADDER = view.variant?.trucoLadder ?? DEFAULT_LADDER;
  const n = view.numPlayers;
  // online: cada aparelho se vê embaixo; as caixas da mesa giram para a cadeira de quem está vendo
  const me: Seat = view.seat;
  // pedido 101: a madeira da Noite da Fundação é desenhada dentro do feltro (20px): o layout desconta essa faixa
  const lay0 = tableLayout(feltSize.w, feltSize.h, n, tableItem?.fx === 'tb-fundador' ? 20 : 0);
  const rot = <T,>(a: T[]) => a.map((_, s) => a[(s - me + n) % n]);
  const lay = me === 0 ? lay0 : { ...lay0, seats: rot(lay0.seats), side: rot(lay0.side), played: rot(lay0.played) };
  // centro de cada lugar em % do feltro (para as cartas voando na distribuição)
  const pos = lay.seats.map((b, s) =>
    s === me ? { x: 50, y: 104 } : { x: ((b.x + b.w / 2) / feltSize.w) * 100, y: ((b.y + lay.avatar / 2) / feltSize.h) * 100 },
  );
  const back = save.equipped.back;
  const front = save.equipped.front;
  const suits = save.equipped.suits;
  const highlight = save.settings.highlightManilhas;
  const reduced = save.settings.reducedEffects;
  const actor: Seat | null =
    view.phase === 'playing' ? view.currentSeat : view.phase === 'truco' ? view.truco.pending!.responder : view.phase === 'mao11' ? view.mao11Decider : null;
  const shownRoundIdx = ui.holdRound ?? view.currentRound;
  const shownRound = view.rounds[shownRoundIdx];
  const dealing = ui.dealing;
  const myTurn = view.legal.canPlay && !dealing && !ui.paused;
  const mySignals = view.signals.filter((s) => s.seat === me && s.handNo === view.handNo).map((s) => s.type);
  const sigMax = view.variant?.handSize ?? 3; // pedido 175: Mão de 4 → 4 sinais
  // frases recomendadas para o momento (topo do chat)
  const suggested = (() => {
    const ids: string[] = [];
    const lastEnd = [...view.log].reverse().find((l) => l.ev.type === 'handEnd' || l.ev.type === 'deal');
    const pend = view.truco.pending;
    if (pend && pend.byTeam !== view.team) ids.push('desce', 'vemPau', 'trucoEtruco');
    else if (lastEnd?.ev.type === 'handEnd' && lastEnd.ev.result.reason === 'run' && lastEnd.ev.result.winnerTeam === view.team) ids.push('medo', 'ladrao');
    else {
      const done = [...view.rounds].reverse().find((r) => r.result !== null && r.winnerSeat !== null);
      const win = done?.plays.find((p) => p.seat === done.winnerSeat);
      if (done && win?.card && view.vira && isZap(win.card, view.vira) && done.winnerSeat !== null && done.winnerSeat % 2 === view.team) ids.push('deZap', 'correNao');
      else if (done && done.winnerSeat !== null && done.winnerSeat % 2 !== view.team) ids.push('sorte', 'boa');
      if (n > 2 && myTurn) ids.push('faz', 'deixa');
      if (view.phase === 'gameOver') ids.unshift('gg');
    }
    return ids.slice(0, 3);
  })();
  const ownPhrases = PHRASES.filter((p) => !p.bot && (n > 2 || !p.team) && (!p.pack || save.owned.includes(`phrases:${p.pack}`)));
  const bubblesFor = (seat: Seat) => ui.bubbles.filter((b) => b.seat === seat);
  const lookOf = (p: PlayerInfo) => p.look;
  const enterCls = (frame?: string) => {
    const f = frame ? itemById(frame) : undefined;
    if (entrance && frame === 'frame:dama') return 'dama-entrance';
    if (entrance && frame === 'frame:fundador' && entranceKind !== 'dama') return 'fundador-entrance';
    return entrance && f && isMythic(f) ? 'myth-entrance' : '';
  };
  /** Pedido 70: pétalas e corações saindo do avatar por ~1,5 s ao entrar na mesa. */
  const damaBurst = (frame?: string) =>
    entrance && frame === 'frame:dama' ? (
      <i className="dama-burst" aria-hidden>
        {Array.from({ length: 18 }, (_, k) => (
          <b key={k} className={k % 2 ? 'petal' : 'heart'} style={{ ['--a' as string]: `${k * 20}deg`, ['--d' as string]: `${(k % 3) * 0.08}s` } as CSSProperties} />
        ))}
      </i>
    ) : null;
  /** Cada jogador tem o seu verso; o monte da mesa usa o verso fixo da casa. */
  const backOf = (seat: Seat) => (seat === me ? back : players[seat]?.look?.back ?? 'back:classico');
  const kitFor = (seat: Seat) => {
    const p = players[seat];
    return p.look.kit !== 'kit:classico' ? { kit: p.look.kit, map: p.look.kitMap } : undefined;
  };
  const myKit = kitFor(me);
  const ferroUp = !!view.ferroMine && view.ferroMine.length === view.hand.length && view.hand.length > 0;
  // pedido 110: a manilha com kit de outro jogador aparece como ele vê (o baralho e os naipes dele dão o fundo do kit)
  const kitLook = (seat: Seat) => (seat === me ? { front, suits } : { front: players[seat]?.look?.front ?? front, suits: players[seat]?.look?.suits ?? suits });
  // duelo: o time adversário usa a plaquinha do amigo (pedido 53)
  const theirTeam = setup.ghost && setup.ghost.team !== 'team:nos' ? setup.ghost.team : save.equipped.teamThem;
  /** Selo fixo do time junto ao avatar (não depende da moldura). */
  const teamBadge = (t: 'us' | 'them') => {
    const tid = t === 'us' ? save.equipped.teamUs : theirTeam;
    const cls = teamCls(tid);
    // pedido 185: Fundador e Primeira Dama têm selo de lacre próprio (coroa + borda dourada / ouro rosé)
    if (cls === 'team-fundador' || cls === 'team-dama')
      return (
        <span className={`team-badge seal ${t} ${cls}`} aria-hidden>
          <TeamSeal kind={cls === 'team-dama' ? 'dama' : 'fundador'} size={22} />
        </span>
      );
    return (
      <span className={`team-badge ${t} ${cls}`} aria-hidden>
        <KitIcon name={itemById(tid)?.icon ?? 'person'} size={11} color="#fff" />
      </span>
    );
  };
  const banner = ui.banner;
  const bannerOn = !!banner;
  const teach = !!setup.tutorial; // explicações só no tutorial e na mão guiada
  const shake = banner && !reduced ? `shake-${banner.value >= 12 ? 4 : banner.value >= 9 ? 3 : banner.value >= 6 ? 2 : 1}` : '';
  const doze = view.truco.value === 12 || view.truco.pending?.value === 12;
  if (banner && banner.value >= 12) dozeShout.current = banner.shout;
  // pedido 125: nome por LADO da mesa, o mesmo para todos (Casal 20 > Primeira Dama > Fundadores > nome equipado do lado)
  const sideLooks = (team: number) => players.filter((p) => teamOf(p.seat) === team).map((p) => (p.seat === me ? { team: save.equipped.teamUs, exc: exclusivesOf(save.owned) } : p.look));
  const sideName = (team: number, fbId: string, fbText: string): { name: string; cls: string } => {
    const st = sideTeam(sideLooks(team));
    if (st.special === 'casal') return { name: 'Casal 20', cls: 'team-dama' };
    if (st.special === 'dama') return { name: 'Primeira Dama', cls: 'team-dama' };
    if (st.special === 'fund') return { name: 'Fundadores', cls: 'team-fundador' };
    const id = (st.special === null ? st.team : null) ?? fbId;
    return { name: teamName(id, fbText), cls: teamCls(id) };
  };
  const usSide = sideName(view.team, save.equipped.teamUs, 'NÓS');
  const themSide = sideName(1 - view.team, setup.ghost ? theirTeam : save.equipped.teamThem, setup.ghost ? setup.ghost.name.toUpperCase().slice(0, 10) : 'ELES');
  const ourName = usSide.name;
  const theirName = themSide.name;

  // tempos da distribuição, fixos por mão (não mudam entre renders)
  const deal = ui.deal;
  if (deal && dealMount.current.handNo !== deal.handNo) dealMount.current = { handNo: deal.handNo, t: Date.now() };
  const dealDelay = (ms: number) => (deal ? deal.start + ms - dealMount.current.t : 0);
  const arrivalOf = (seat: Seat, c: number) => {
    if (!deal) return 0;
    const k = deal.order.findIndex((s, i) => s === seat && Math.floor(i / n) === c);
    return deal.shuffleMs + k * deal.perCardMs;
  };
  const showDealAnim = !!deal && dealing && deal.perCardMs > 0;
  if (deal && deal.perCardMs > 0 && deal.handNo === view.handNo && !reduced && openFlip.current?.handNo !== deal.handNo) {
    const endAt = deal.shuffleMs + (deal.order.length - 1) * deal.perCardMs + 380 + 450;
    if (Date.now() < deal.start + endAt) openFlip.current = { handNo: deal.handNo, delay: dealDelay(endAt) };
  }
  const flipDelay = openFlip.current && openFlip.current.handNo === view.handNo ? openFlip.current.delay : null;
  // a etiqueta "ABERTA" da minha mão só aparece depois que a mão foi dada (nunca antes da distribuição)
  if (deal && deal.handNo === view.handNo) seenDeal.current = view.handNo;
  const handDealt = seenDeal.current === view.handNo || view.rounds.some((r) => r.plays.length > 0);

  // ordenar: da mais fraca (esquerda) para a mais forte (direita), Zap na ponta; só muda a exibição
  // só depois da distribuição: reordenar no meio da animação de virar reinicia a animação
  const canSort = !dealing && view.hand.length > 1 && view.hand.every((c) => c);
  const sorted = canSort && (sortedHand === view.handNo || save.settings.autoSortHand);
  const handOrder = view.hand.map((_, i) => i);
  if (sorted) {
    const key = (c: Card) => strength(c, view.vira) * 10 + 'oecp'.indexOf(c.suit);
    handOrder.sort((a, b) => key(view.hand[a]!) - key(view.hand[b]!));
  }
  const sortHand = () => {
    if (!handRef.current || sorted) return;
    const m = new Map<string, number>();
    handRef.current.querySelectorAll<HTMLElement>('.hand-slot').forEach((el) => m.set(el.dataset.key ?? '', el.getBoundingClientRect().left));
    flipRef.current = m;
    setSortedHand(view.handNo);
  };

  const playCard = (i: number) => {
    if (!myTurn) return;
    if (selected !== i) {
      setSelected(i);
      return;
    }
    setSelected(null);
    ctrl.humanAct({ type: 'play', index: i, covered: cover && view.legal.canCover });
    setCover(false);
  };

  // pedido 32.8: atalhos de teclado (1–4 escolhem a carta, Enter joga, T truco, S sinal, C chat, Esc fecha)
  keyRef.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (e.ctrlKey || e.metaKey || e.altKey || (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'))) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (panel) setPanel(null);
      else setSelected(null);
      return;
    }
    if (panel) return;
    if (/^[1-4]$/.test(k)) {
      const i = handOrder[Number(k) - 1];
      if (i !== undefined && myTurn) {
        setSelected(i);
        e.preventDefault();
      }
    } else if (k === 'enter') {
      if (selected !== null && myTurn) {
        playCard(selected);
        e.preventDefault();
      }
    } else if (k === 't') {
      if (view.legal.canTruco && !dealing) ctrl.humanAct({ type: 'truco' });
    } else if (k === 's') {
      if (n > 2 && !view.variant?.noSignals) setPanel('signal');
    } else if (k === 'c') setPanel('chat');
  };

  // ---------------------------------------------------------- coach (tutorial)
  let coach: { id: string; text: string } | null = null;
  if (setup.tutorial && view.handNo === 1 && !dealing) {
    const partnerSig = view.signals.some((s) => s.seat !== me);
    const mySig = view.signals.some((s) => s.seat === me);
    const tips: { id: string; when: boolean; text: string }[] = [
      { id: 'start', when: view.currentRound === 0 && view.phase === 'playing', text: 'Esta é a sua mão. A vira é 7♦ (atravessada embaixo do monte), então as manilhas são as Damas (Q). Sua Q♣ é o Zap, a carta mais forte: veja o brilho dourado pulsando.' },
      { id: 'signal', when: partnerSig && !mySig && view.currentRound === 0, text: 'Seu parceiro mandou um sinal (balão ao lado do avatar). Só o seu time vê. Toque em Sinal e avise que você tem o Zap (♣).' },
      { id: 'play1', when: view.currentRound === 0 && myTurn && mySig, text: 'Para jogar, toque numa carta (ela sobe) e toque de novo para soltar na mesa. Dica: abra com o 3♥ e guarde o Zap.' },
      { id: 'truco', when: view.currentRound >= 1 && myTurn && view.legal.canTruco, text: 'Você tem o Zap guardado: hora de apertar TRUCO! Se aceitarem, a mão vale 3.' },
      { id: 'vote', when: view.legal.canVote || view.legal.mustRespond, text: 'Pediram truco! No time, cada um vota (Correr, Aceitar ou Aumentar) e quem joga em seguida decide. Só o seu time vê os votos.' },
      { id: 'cover', when: view.currentRound >= 1 && myTurn && view.legal.canCover && !view.legal.canTruco, text: 'Da 2ª rodada em diante dá para jogar uma carta coberta (botão Cobrir). Ela vale zero, mas esconde informação.' },
      { id: 'reveal', when: ui.revealWindow, text: 'Mão concluída! Você pode tocar em "Mostrar a mão" para exibir as cartas que sobraram. Os bots lembram disso para saber se você blefa.' },
    ];
    const t = tips.find((x) => x.when && !coachSeen.has(x.id));
    if (t) coach = { id: t.id, text: t.text };
  }

  const roundDots = [0, 1, 2].map((i) => {
    const r = view.rounds[i]?.result;
    const cls = r === undefined || r === null ? '' : r === 'tie' ? 'tie' : r === view.team ? 'won' : 'lost';
    return <i key={i} className={`dot ${cls}`} title={cls === 'won' ? 'ganhou' : cls === 'lost' ? 'perdeu' : cls === 'tie' ? 'empate' : 'a jogar'} />;
  });

  const seatName = (s: Seat) => players[s].name;
  /** Ranqueado: selo da divisão ao lado do nome (bots com pontuação parecida). */
  const rankPts = setup.ranked ? rankedState(save).points : null;
  const myVote = view.votes.find((v) => v.seat === me);
  /** "Deixa com [parceiro]": a decisão vai para a cabeça do bot parceiro (mesmas regras de bom senso). */
  const teamDecide = showDecideForMe(n);
  // pedido 150: o botão passa a decisão para o parceiro ("Deixa com Vanessa"); com 2 parceiros, "Deixa com o time"
  const mates = players.filter((p) => p.seat !== me && teamOf(p.seat) === view.team);
  const leaveTo = mates.length === 1 ? `Deixa com ${mates[0].name.split(' ')[0]}` : 'Deixa com o time';
  const decideForMe = () => {
    if (!teamDecide) return;
    const a = autoDecision(view);
    if (a.type === 'vote') ctrl.humanVote(a.vote);
    else ctrl.humanAct(a);
  };
  const pending = view.truco.pending;
  const weAreTrucoed = !!pending && pending.byTeam !== view.team;
  const voteChip = (seat: Seat) => {
    if (!weAreTrucoed) return null;
    const v = view.votes.find((x) => x.seat === seat);
    if (!v) return null;
    return (
      <span className={`vote-chip ${v.vote}`} title={`Votou ${VOTE_LABEL[v.vote]}`}>
        <VoteIcon v={v.vote} size={14} />
        {v.vote === 'raise' && pending ? valueName(nextValue(pending.value, LADDER) ?? 12, LADDER) : VOTE_LABEL[v.vote]}
      </span>
    );
  };
  const ringFor = (seat: Seat, size: number) =>
    ui.turn && ui.turn.seat === seat && !ui.paused && !dealing ? <TimeRing key={ui.turn.key} start={ui.turn.start} duration={ui.turn.duration} size={size} /> : null;
  const avatarSize = lay.avatar;
  // pedido 227: avatar v2 — o meu visual novo; dos outros, o visual novo que mandaram (ou o antigo convertido)
  const myAv = myAvatarId(save);
  const avOf = (p: { seat: number; avatar: string; look?: { av2?: string } }) => (p.seat === me ? myAv : (p.look?.av2 ?? p.avatar));

  return (
    <div
      className={`game n${n} ${skyIntro === 'run' ? 'sky-intro' : skyIntro === 'reveal' ? 'sky-reveal' : ''} ${wide ? 'wide' : ''} ${shake} ${reduced ? 'reduced' : ''} ${doze ? 'is-doze' : ''}`}
      style={style}
      data-phase={view.phase}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('.hand-slot')) setSelected(null);
      }}
    >
      {bossIntro && bossDef?.epic && (
        <div className="boss-entrance epic" aria-live="polite">
          <div className="be-rays" aria-hidden />
          <i className="be-spot l" aria-hidden />
          <i className="be-spot r" aria-hidden />
          <div className="be-sparks" aria-hidden>
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ ['--i' as string]: i } as CSSProperties} />
            ))}
          </div>
          <small className="be-kicker">Chefão final · Fase 100</small>
          <span className="be-crown" aria-hidden>
            <Crown size={54} weight="fill" />
          </span>
          <Avatar id={bossDef.avatar} size={132} frame={bossDef.frame} />
          <b className="be-name">{bossDef.name}</b>
          {bossDef.title && <span className="be-title">{bossDef.title}</span>}
          {setup.series?.mods && (
            <div className="be-draw">
              <small>
                Partida {(seriesWins?.[0] ?? 0) + (seriesWins?.[1] ?? 0) + 1} de 3 · o Rei sorteou:
              </small>
              <div className="mod-badges">
                <ModifierBadges mods={setup.series.mods} />
              </div>
            </div>
          )}
        </div>
      )}
      {bossIntro && bossDef && !bossDef.epic && (
        <div className="boss-entrance" aria-live="polite">
          <div className="be-rays" aria-hidden />
          <small className="be-kicker">{jLevel?.boss === 'noel' ? 'Chefão de Natal' : jLevel?.boss === 'champanhe' ? 'Réveillon · Contagem Regressiva' : jLevel && isTrailLevel(jLevel.id) ? `Trilha de Natal · ${jLevel.name}` : jLevel && jLevel.id % 20 === 0 ? 'Chefão do mundo' : 'Chefão'}</small>
          <Avatar id={bossDef.avatar} size={120} frame={bossDef.frame} />
          <b className="be-name">{bossDef.name}</b>
          {bossDef.title && <span className="be-title">{bossDef.title}</span>}
        </div>
      )}
      {/* placar */}
      {jLevel && (
        <div className="mod-strip" aria-label={`Fase ${jLevel.id}: ${jLevel.name}`}>
          <span className="mod-level" role="button" tabIndex={0} title="Ver os objetivos desta fase" onClick={() => setPanel('pause')}>{jLevel.id === DAILY_ID ? 'Desafio do dia' : jLevel.boss === 'noel' ? 'Evento de Natal' : jLevel.boss === 'champanhe' ? 'Réveillon' : isTrailLevel(jLevel.id) ? `Natal · ${jLevel.name}` : `Fase ${jLevel.id}`}</span>
          {jLevel && isSeries(jLevel) && (
            <span className="series-score" title="Placar da série (melhor de 3)">
              Série {seriesWins?.[0] ?? 0} x {seriesWins?.[1] ?? 0} · partida {(seriesWins?.[0] ?? 0) + (seriesWins?.[1] ?? 0) + 1}/3
            </span>
          )}
          <ModifierBadges mods={jLevel.modifiers} compact />
        </div>
      )}
      {/* pedido 173: regras da sala online (selo discreto; toque mostra as explicações) */}
      {!jLevel && roomMods?.length ? (
        <div className="mod-strip online-rules">
          <RulesBadge mods={roomMods} />
        </div>
      ) : null}
      <Scoreboard
        board={matchBoard(save.equipped.board, save.equipped.table, [...(ui?.players ?? []).map((p) => p.look), { exc: exclusivesOf(save.owned) }])}
        us={view.scores[view.team]}
        them={view.scores[1 - view.team]}
        usName={ourName}
        themName={theirName}
        usCls={usSide.cls}
        themCls={themSide.cls}
        won={!!ui.summary?.won}
        mid={
          <>
            <div className={`hand-value v${view.truco.value}`}>{view.truco.value === 1 ? 'Vale 1' : `Vale ${view.truco.value}`}</div>
            <div className="round-dots" aria-label="Rodadas">{roundDots}</div>
          </>
        }
      >
        <button className="btn icon pause-btn" aria-label="Pausa" onClick={() => setPanel('pause')}>
          <Pause size={20} weight="fill" />
        </button>
      </Scoreboard>

      {/* mesa */}
      <div ref={feltRef} className={`felt ${feltShake ? `mfx-shake-${feltShake}` : ''} ${tableItem?.fx ?? ''} ${lay.compact ? 'compact' : ''}`}>
        <div className="felt-light" aria-hidden />
        {/* pedido 119: meus sinais dentro do feltro, logo acima da borda de baixo (não cobrem moldura nem plaquinha) */}
        {sigHistory(me, 'sh-me')}
        {/* pedido 119: legenda discreta da ordem das manilhas (Configurações) */}
        {save.settings.showManilhaOrder && (
          <div className="manilha-order" aria-label="Ordem das manilhas: ouros, espadas, copas, zap">
            <span className="mo-s mo-d">♦</span><i>&lt;</i><span className="mo-s">♠</span><i>&lt;</i><span className="mo-s mo-h">♥</span><i>&lt;</i><span className="mo-s">♣</span>
          </div>
        )}
        <TableFx fx={tableItem?.fx} skyLead={skyIntro !== 'off' && !reduced ? skyLead : undefined} />
        {matchFx === 'dama' && tableItem?.fx !== 'tb-dama' && <DamaPetalRain />}
        {matchFx === 'fundador' && tableItem?.fx !== 'tb-dama' && <FundadorEntrance />}
        {players.map((p) => {
          if (p.seat === me) return null;
          const partner = p.team === view.team;
          const ph = ui.showPartners ? view.partnerHands.find((x) => x.seat === p.seat) : undefined;
          const rev = view.revealed.find((r) => r.seat === p.seat);
          const side = lay.side[p.seat];
          const box = lay.seats[p.seat];
          return (
            <div
              key={p.seat}
              className={`seat ${partner ? 'partner' : 'opp'} ${actor === p.seat ? 'turn' : ''} side-${side}`}
              style={{ left: box.x + box.w / 2, top: box.y, width: box.w }}
            >
              <button className={`seat-avatar ${enterCls(lookOf(p).frame)}`} onClick={() => { setPeek(peek === p.seat ? null : p.seat); replaySigs(p.seat); }} aria-label={`${p.name}${partner ? ', parceiro' : ', adversário'}`}>
                <Avatar id={avOf(p)} size={avatarSize} frame={lookOf(p).frame} team={partner ? 'us' : 'them'} className={lookGlowClass(lookOf(p), p.avatar)} />
                {damaBurst(lookOf(p).frame)}
                {ringFor(p.seat, avatarSize + 14)}
                {teamBadge(partner ? 'us' : 'them')}
                {p.ghost && (
                  <span className="ghost-badge" title={`Bot jogando no lugar de ${p.ghost}`} aria-hidden>
                    <KitIcon name="ghost" size={12} color="#fff" />
                  </span>
                )}
                {view.dealer === p.seat && <span className="dealer-chip" title="Pé (quem deu as cartas)">Pé</span>}
                {ui.thinking === p.seat && <span className="thinking">…</span>}
              </button>
              <span className={`team-plate ${partner ? 'us' : 'them'}`} style={nameStyle(p.name, box.w)}>
                <PlayerName name={shortName(p.name, Math.floor(box.w / 7.5))} fx={lookOf(p).nameFx} />
                {p.rankPoints !== undefined ? <RankBadge points={p.rankPoints} size={14} /> : rankPts !== null && <RankBadge points={Math.max(0, rankPts + ((p.seat * 37) % 90) - 45)} size={14} />}
              </span>
              {lookOf(p).title && <span className="seat-title"><TitleBadge id={lookOf(p).title} small /></span>}
              <div className={`mini-hand ${ph ? '' : 'fanned'}`} aria-label={`${view.handSizes[p.seat]} cartas`}>
                {ph
                  ? ph.cards.map((c, i) => <CardView key={i} card={c} vira={view.vira} highlight={highlight} front={front} suits={suits} className="mini face" />)
                  : (() => {
                      // pedido 162: a carta aberta fica separada e inteira, na frente das fechadas (lado do centro da mesa)
                      const open = view.openCards?.[p.seat] ?? null;
                      const closed = view.handSizes[p.seat] - (open ? 1 : 0);
                      return (
                        <>
                          {Array.from({ length: Math.max(0, closed) }, (_, i) => (
                            <CardBack
                              key={`${view.handNo}-${i}`}
                              back={backOf(p.seat)}
                              className={`mini fan ${showDealAnim ? 'deal-arrive' : ''}`}
                              style={{ ['--fan' as string]: `${(i - (closed - 1) / 2) * 14}deg`, ...(showDealAnim ? { animationDelay: `${dealDelay(arrivalOf(p.seat, i) + 380)}ms` } : {}) } as CSSProperties}
                            />
                          ))}
                          {open && (
                            // pedido 167: chega fechada e vira (mesma virada do "Mostrar a mão") quando todos receberam; efeitos reduzidos: já aberta
                            <span className={`open-out ${flipDelay !== null ? 'oflip' : ''}`} key={`open-${view.handNo}`} style={flipDelay !== null ? ({ ['--open-at' as string]: `${flipDelay}ms`, ['--arr' as string]: `${dealDelay(arrivalOf(p.seat, view.handSizes[p.seat] - 1) + 380)}ms` } as CSSProperties) : undefined}>
                              {flipDelay !== null ? (
                                <span className="rc-inner">
                                  <span className="rc-back"><CardBack back={backOf(p.seat)} className="mini" /></span>
                                  <span className="rc-front"><CardView card={open} vira={view.vira} highlight={highlight} front={front} suits={suits} className="mini face open-card" label="Carta aberta" /></span>
                                </span>
                              ) : (
                                <CardView card={open} vira={view.vira} highlight={highlight} front={front} suits={suits} className="mini face open-card" label="Carta aberta" />
                              )}
                              <i className="open-eye" aria-hidden><Eye size={9} weight="bold" /></i>
                            </span>
                          )}
                        </>
                      );
                    })()}
              </div>
              {voteChip(p.seat)}
              {/* pedido 114: cresce para o lado livre (em cima: à direita; laterais: acima) */}
              {sigHistory(p.seat, `sh-${side}`)}
              <div className="bubble-stack">
                {bubblesFor(p.seat).filter((b) => !b.sig).map((b) => (
                  <div key={b.id} className={`bubble ${b.kind}`}>
                    {b.sig ? (
                      <>
                        <Eye size={13} weight="bold" className="sig-eye" />
                        <SignalChip type={b.sig} size={30} count={b.sigCount} />
                      </>
                    ) : (
                      b.text
                    )}
                  </div>
                ))}
              </div>
              {rev && (
                <div className="revealed-row">
                  {rev.cards.map((c, i) => (
                    <CardView key={i} card={c} vira={view.vira} highlight={highlight} front={front} suits={suits} kit={kitFor(p.seat)} still className="mini face" />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* pedido 258: quadro do jogador por cima de tudo (cartas, avatares, animações), com a mesa escurecida atrás */}
        {peek !== null && (() => {
          const p = players.find((x) => x.seat === peek);
          if (!p || p.seat === me) return null;
          const partner = p.team === view.team;
          const showSigs = partner && n > 2;
          const mine = view.signals.filter((x) => x.seat === p.seat);
          const counts = mine.reduce<Record<string, number>>((m, x) => ({ ...m, [x.type]: (m[x.type] ?? 0) + 1 }), {});
          const details = (
            <>
              {p.ghost && (
                <span className="ghost-note small">
                  <KitIcon name="ghost" size={13} /> Bot jogando no lugar de <b>{p.ghost}</b>
                  {setup.ghost && <em className="muted">Estilo: {styleText(setup.ghost.style)}</em>}
                </span>
              )}
              {p.rankPoints !== undefined && (
                <span className="small ghost-rank">
                  Ranqueado <RankBadge points={p.rankPoints} size={16} />
                </span>
              )}
              <span className="small">Moldura: {itemById(p.look.frame)?.name ?? 'Nenhuma'}</span>
              <span className="small">Nome: {itemById(p.look.nameFx)?.name ?? 'Padrão'}</span>
              <span className="small">Kit: {itemById(p.look.kit)?.name ?? 'Clássico'}</span>
              {p.look.team && <span className="small">Time: {itemById(p.look.team)?.name ?? p.look.team}</span>}
              {p.look.title && <span className="small">Título: {itemById(p.look.title)?.name ?? p.look.title}</span>}
            </>
          );
          return (
            <Modal onClose={() => { setPeek(null); setPeekMore(false); }} className="peek-sheet">
              <div className="peek-head">
                <Avatar id={avOf(p)} size={64} frame={p.look.frame} />
                <div className="peek-id">
                  <PlayerName name={p.name} fx={p.look.nameFx} />
                  <TitleBadge id={p.look.title} small />
                  <span className="muted small">{partner ? 'Parceiro' : 'Adversário'}</span>
                </div>
              </div>
              {showSigs && (
                <section className="peek-sigs" aria-label="Sinais nesta mão">
                  <b>Sinais nesta mão</b>
                  {view.variant?.noSignals ? (
                    <p className="peek-nosig">Parceiro mudo: sem sinais nesta partida</p>
                  ) : mine.length === 0 ? (
                    <p className="peek-nosig">Nenhum sinal nesta mão</p>
                  ) : (
                    <ul>
                      {Object.entries(counts).map(([t, c]) => (
                        <li key={t}>
                          <span className="sig-ball">
                            <span className={`sig-h-item sig-still ${sigStyleCls(p.seat)}`}>
                              <SignalGlyph type={t as SignalType} />
                              <SigExtras id={sigIdOf(p.seat)} />
                            </span>
                          </span>
                          <span>{SIGNAL_LABEL[t as SignalType].replace(/^[♦♠♥♣] /, '')}{c > 1 ? <em> ×{c}</em> : null}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
              {showSigs ? (
                <>
                  <button type="button" className="btn ghost small peek-more" aria-expanded={peekMore} onClick={() => setPeekMore((v) => !v)}>
                    {peekMore ? 'Ver menos' : 'Ver mais'}
                  </button>
                  {peekMore && <div className="peek-details">{details}</div>}
                </>
              ) : (
                <div className="peek-details">{details}</div>
              )}
              <button type="button" className="btn primary wide" onClick={() => { setPeek(null); setPeekMore(false); }}>Fechar</button>
            </Modal>
          );
        })()}

        {/* centro: monte + vira atravessada embaixo */}
        <div className="center-pile" style={{ left: lay.deck.x, top: lay.deck.y, transform: `scale(${lay.deckScale})` }}>
          <div className="deck">
            {view.viraHidden && (
              <CardBack key={`viraH-${view.handNo}`} back="mesa" className={`vira vira-hidden ${showDealAnim ? 'vira-in' : ''}`} />
            )}
            {!view.vira.rule?.none && <CardView
              key={`vira-${view.handNo}-${view.variant?.rotatingVira ? view.currentRound : 0}`}
              card={view.vira}
              front={front}
              suits={suits}
              className={`vira ${showDealAnim || (view.variant?.rotatingVira && view.currentRound > 0) || view.variant?.hiddenVira ? 'vira-in' : ''}`}
              style={showDealAnim ? ({ animationDelay: `${dealDelay(deal!.viraAt - deal!.start)}ms` } as CSSProperties) : undefined}
              label={`Vira: ${view.vira.rank}`}
            />}
            {view.vira.rule?.second && (
              <CardView
                key={`vira2-${view.handNo}`}
                card={{ rank: view.vira.rule.second.rank, suit: view.vira.rule.second.suit }}
                front={front}
                suits={suits}
                className={`vira vira2 ${showDealAnim ? 'vira-in' : ''}`}
                // pedido 179: embaralha, distribui, vira a 1ª e só depois a 2ª (mesmo flip)
                style={showDealAnim ? ({ animationDelay: `${dealDelay(deal!.viraAt - deal!.start) + 550}ms` } as CSSProperties) : undefined}
                label={`Segunda vira: ${view.vira.rule.second.rank}`}
              />
            )}
            <div
              key={`pile-${view.handNo}`}
              className={`pile ${showDealAnim ? 'riffle' : ''}`}
              style={showDealAnim ? ({ ['--d' as string]: `${dealDelay(0)}ms` } as CSSProperties) : undefined}
            >
              <CardBack back="mesa" className="pile-a" />
              <CardBack back="mesa" className="pile-b" />
            </div>
          </div>
          <div
            key={`ml-${view.handNo}-${view.variant?.rotatingVira ? view.currentRound : 0}`}
            className={`manilha-label ${showDealAnim ? 'vira-label-in' : ''}`}
            style={showDealAnim ? ({ animationDelay: `${dealDelay(deal!.viraAt - deal!.start + 300)}ms` } as CSSProperties) : undefined}
          >
            {view.viraHidden ? <>Vira escondida: a manilha aparece no fim da 1ª rodada</> : manilhaText(view.vira)}
          </div>
        </div>

        {/* cartas voando na distribuição */}
        {showDealAnim &&
          deal!.order.map((seat, k) => {
            const pp = pos[seat];
            return (
              <div
                key={`fly-${deal!.handNo}-${k}`}
                className="flying"
                style={
                  {
                    ['--tx' as string]: `${pp.x}%`,
                    ['--ty' as string]: `${Math.min(pp.y, 98)}%`,
                    animationDelay: `${dealDelay(deal!.shuffleMs + k * deal!.perCardMs)}ms`,
                  } as CSSProperties
                }
              >
                <CardBack back="mesa" light />
              </div>
            );
          })}

        {/* cartas jogadas */}
        {shownRound?.plays.map((pl, i) => {
          const pp = pos[pl.seat];
          const { x, y } = lay.played[pl.seat];
          const winner = shownRound.winnerSeat === pl.seat;
          const fxKey = `${view.handNo}-${shownRoundIdx}-${pl.seat}`;
          const mfx =
            !pl.covered && view.vira && pl.card && isManilha(pl.card, view.vira)
              ? manilhaFxFor(kitFor(pl.seat)?.kit, isZap(pl.card, view.vira), (pl.card.suit === 'p' ? 'o' : pl.card.suit) as ManilhaSuit)
              : null;
          const cardNode = pl.covered || pl.hidden || !pl.card ? <CardBack back={backOf(pl.seat)} /> : <CardView card={pl.card} vira={view.vira} highlight={highlight} {...(kitFor(pl.seat) && view.vira && isManilha(pl.card, view.vira) ? kitLook(pl.seat) : { front, suits })} kit={kitFor(pl.seat)} />;
          if (mfx && !fxSeen.current.has(fxKey)) {
            fxSeen.current.add(fxKey);
            queueMicrotask(() => {
              sound.play(mfx.sound);
              if (mfx.scene) {
                // Zap: cena exclusiva na mesa inteira
                setZapFx({ key: fxKey, fx: mfx, x, y, card: cardNode });
                window.setTimeout(() => setZapFx((z) => (z?.key === fxKey ? null : z)), (reduced ? 0.9 : mfx.dur) * 1000 + 150);
                if (!reduced && mfx.shake) {
                  const at = ZAP_IMPACT_MS[mfx.scene] ?? 150;
                  window.setTimeout(() => setFeltShake(mfx.shake + 1), at);
                  window.setTimeout(() => setFeltShake(0), at + 900);
                }
              } else if (!reduced && mfx.shake) {
                setFeltShake(1);
                window.setTimeout(() => setFeltShake(0), 600);
              }
            });
          }
          return (
            <div
              key={`${view.handNo}-${shownRoundIdx}-${pl.seat}`}
              className={`played ${mfx ? (mfx.scene ? `zap-hit zap-${mfx.scene}` : 'mfx-hit') : ''} ${winner ? 'winner' : ''} ${shownRound.result !== null && !winner ? 'faded' : ''}`}
              style={{
                left: x,
                top: y,
                width: lay.cardW,
                // pedido 75: enquanto a animação da manilha roda, a carta fica por cima de avatares e placar
                zIndex: mfx ? 72 + i : 66 + i, // pedido 145: nunca por baixo das mãos (cadeira com balão fica em 64)
                ['--from-x' as string]: `${(pp.x / 100) * feltSize.w - x}px`,
                ['--from-y' as string]: `${(pp.y / 100) * feltSize.h - y}px`,
              }}
            >
              {cardNode}
              {mfx && !mfx.scene && <ManilhaFx fx={mfx} reduced={reduced} />}
            </div>
          );
        })}

        {/* "Mostrar a mão": as cartas viram em cima da mesa, visíveis para todos */}
        {view.revealed.map((r) => {
          const { x, y } = lay.played[r.seat];
          return (
            <div key={`rv-${view.handNo}-${r.seat}`} className="reveal-spread" style={{ left: x, top: y, ['--w' as string]: `${lay.cardW}px` } as CSSProperties}>
              {r.cards.map((c, k) => (
                <div key={k} className="reveal-card" style={{ ['--k' as string]: k, ['--n' as string]: r.cards.length } as CSSProperties}>
                  <div className="rc-inner">
                    <div className="rc-back">
                      <CardBack back={backOf(r.seat)} />
                    </div>
                    <div className="rc-front">
                      <CardView card={c} vira={view.vira} highlight={highlight} front={front} suits={suits} kit={kitFor(r.seat)} still />
                    </div>
                  </div>
                </div>
              ))}
              <small className="reveal-name">{seatName(r.seat)}</small>
            </div>
          );
        })}

        {zapFx && <ZapScene key={zapFx.key} fx={zapFx.fx} x={zapFx.x} y={zapFx.y} reduced={reduced} card={zapFx.card} />}

        {/* mão mostrada pelo jogador */}

      </div>

      {/* você */}
      <div className="me-area">
        <div className="status-line">
          <div className={`me-tag ${actor === me ? 'turn' : ''}`}>
            <span className={`me-avatar ${enterCls(save.equipped.frame)}`} onClick={() => replaySigs(me)}>
              <Avatar id={myAv} size={40} frame={save.equipped.frame} team="us" className={`${setBonus ? `set-bonus set-${setBonus.id}` : ''} ${lookGlowClass(save.equipped, players[me].avatar)}`} />
              {damaBurst(save.equipped.frame)}
              {ringFor(me, 54)}
              {teamBadge('us')}
              {/* pedido 101: "Pé" encaixado no avatar (não solto no fim da plaquinha) */}
              {view.dealer === me && <span className="dealer-chip">Pé</span>}
            </span>
            <span className="team-plate us">
              <FitText min={7} className="plate-name"><PlayerName name={players[me].name} fx={save.equipped.nameFx} /></FitText>
              {rankPts !== null && <RankBadge points={rankPts} size={16} />}
              <TitleBadge id={save.equipped.title} small />
            </span>
            {voteChip(me)}
            <div className="bubble-stack mine">
              {bubblesFor(me).filter((b) => !b.sig).map((b) => (
                <div key={b.id} className={`bubble ${b.kind}`}>
                  {b.sig ? <SignalChip type={b.sig} size={26} count={b.sigCount} /> : b.text}
                </div>
              ))}
            </div>
          </div>
          {/* pedido 148: "Ordenar" e "Mostrar a mão" dividem o mesmo lugar, à direita da plaquinha (nunca os dois juntos) */}
          {ui.revealWindow ? (
            !bannerOn && (
              <button className="btn reveal-btn" onClick={() => ctrl.revealHand()}>
                <Eye size={16} weight="bold" /> Mostrar a mão
              </button>
            )
          ) : (
            canSort && !save.settings.autoSortHand && (
              <button className="btn sort-btn" disabled={sorted} onClick={sortHand} aria-label="Ordenar">
                <SortAscending size={16} weight="bold" /> Ordenar
              </button>
            )
          )}
          {/* avisos ficam nesta faixa, fora da mesa, para não cobrir as cartas jogadas */}
          {ui.notice ? (
            <span key={ui.notice} className="table-toast online-notice">
              <FitText min={10}>{ui.notice}</FitText>
            </span>
          ) : ui.toast ? (
            <span key={ui.toast.id} className="table-toast">
              <FitText min={10}>{ui.toast.text}</FitText>
            </span>
          ) : view.ferro && !dealing ? (
            <span className="ferro-tag">MÃO DE FERRO</span>
          ) : null}
          {setup.stake !== null && !ui.toast && !ui.revealWindow && (
            <span className="stake-chip" title={`Aposta de ${setup.stake} moedas, nível ${LEVEL_LABEL[setup.level]}`}>
              <ChipIcon size={14} /> {setup.stake} · {LEVEL_LABEL[setup.level]}
            </span>
          )}
          {ui.hint && myTurn ? (
            <span className="hint-text">
              <Lightbulb size={16} weight="fill" /> {ui.hint.reason}
            </span>
          ) : teach && myTurn ? (
            <span className="your-turn">{selected !== null ? 'Toque de novo para jogar' : 'Sua vez: toque numa carta'}</span>
          ) : null}
        </div>
        <div ref={handRef} className={`hand ${(view.variant?.handSize ?? 3) > 3 || view.hand.length > 3 ? "four" : ""} ${myTurn ? 'active' : ''} ${cover ? 'covering' : ''} ${ferroUp ? 'ferro-up' : ''}`}>
          {handOrder.map((i) => {
            // pedido 182: fim de mão às cegas → as cartas que sobraram viram para cima ali mesmo (só você vê)
            const c = ferroUp ? view.ferroMine![i] : view.hand[i];
            const arrive = showDealAnim ? dealDelay(arrivalOf(me, i) + 380) : 0;
            return (
              <div
                key={`${view.handNo}-${c ? c.rank + c.suit : 'x' + i}`}
                data-key={`${view.handNo}-${c ? c.rank + c.suit : 'x' + i}`}
                className={`hand-slot ${selected === i ? 'is-selected' : ''} ${showDealAnim ? 'deal-flip' : ''} ${ferroUp ? 'ferro-flip' : ''} ${c && handDealt && view.openCards?.[me] && c.rank === view.openCards[me]!.rank && c.suit === view.openCards[me]!.suit ? 'open-card' : ''}`}
                style={{ ['--i' as string]: handOrder.indexOf(i), ['--n' as string]: view.hand.length, ['--arrive' as string]: `${arrive}ms`, ['--open-at' as string]: `${flipDelay ?? 0}ms` } as CSSProperties}
              >
                {c && handDealt && view.openCards?.[me] && c.rank === view.openCards[me]!.rank && c.suit === view.openCards[me]!.suit && (
                  <i key={`ot-${flipDelay ?? 'x'}`} className={`open-tag ${flipDelay !== null ? 'late' : ''}`} aria-hidden>ABERTA</i>
                )}
                {ui.hint?.index === i && myTurn && <HandPointing className="hint-arrow" size={22} weight="fill" />}
                <CardView
                  card={c}
                  vira={view.vira}
                  highlight={highlight}
                  back={back}
                  front={front}
                  suits={suits}
                  kit={myKit}
                  onClick={() => playCard(i)}
                  disabled={!myTurn}
                  selected={selected === i}
                  label={c ? undefined : 'Carta às cegas'}
                />
              </div>
            );
          })}
        </div>
        <div className="actions">
          <button
            className={`btn truco-btn ${view.legal.canTruco && !dealing ? '' : 'off'}`}
            disabled={!view.legal.canTruco || dealing}
            onClick={() => ctrl.humanAct({ type: 'truco' })}
          >
            {valueName(view.legal.trucoValue ?? (view.truco.lastRaiseTeam === null ? LADDER[1] : nextValue(view.truco.value, LADDER) ?? 12), LADDER)}
          </button>
          {n > 2 && !view.variant?.noSignals && (
            <button className="btn act" onClick={() => setPanel('signal')} aria-label="Sinal">
              <Eye size={22} weight="duotone" />
              <small>Sinal</small>
            </button>
          )}
          <button className="btn act" onClick={() => setPanel('chat')} aria-label="Chat">
            <ChatCircleText size={22} weight="duotone" />
            <small>Chat</small>
          </button>
          {view.rules.cartaCoberta && (
            <button className={`btn act ${cover ? 'on' : ''}`} disabled={!view.legal.canCover || dealing} aria-pressed={cover} aria-label="Cobrir" onClick={() => setCover(!cover)}>
              <EyeSlash size={22} weight="duotone" />
              <small>Cobrir</small>
            </button>
          )}
          <button className="btn act" disabled={!view.legal.canFold || dealing} aria-label="Correr" onClick={() => setPanel('fold')}>
            <Flag size={22} weight="duotone" />
            <small>Correr</small>
          </button>
        </div>
      </div>

      {wide && (
        <aside className="side-panel" aria-label="Placar e chat">
          <div className="sp-score">
            <div className="us">
              <small className={usSide.cls}>{ourName}</small>
              <b>{view.scores[view.team]}</b>
            </div>
            <span>x</span>
            <div className="them">
              <small className={themSide.cls}>{theirName}</small>
              <b>{view.scores[1 - view.team]}</b>
            </div>
          </div>
          <div className="sp-info">
            <span>{view.truco.value === 1 ? 'Vale 1' : `Vale ${view.truco.value}`}</span>
            <span>Mão {view.handNo}</span>
            <span>{n === 2 ? '1x1' : n === 4 ? '2x2' : '3x3'}</span>
          </div>
          <h4>Chat</h4>
          <ul className="chat-log sp-chat">
            {view.chat.length === 0 && <li className="muted">Nada ainda.</li>}
            {view.chat
              .slice(-14)
              .reverse()
              .map((c) => (
                <li key={c.t}>
                  <b>{seatName(c.seat)}:</b> {PHRASES.find((p) => p.id === c.phrase)?.text ?? c.phrase}
                </li>
              ))}
          </ul>
          <button className="btn" onClick={() => setPanel('chat')}>
            <ChatCircleText size={20} weight="duotone" /> Mandar mensagem
          </button>
          <div className="sp-keys" aria-label="Atalhos">
            <span><kbd>1</kbd>–<kbd>{view.hand.length > 3 ? 4 : 3}</kbd> carta</span>
            <span><kbd>Enter</kbd> jogar</span>
            <span><kbd>T</kbd> truco</span>
            {n > 2 && <span><kbd>S</kbd> sinal</span>}
            <span><kbd>C</kbd> chat</span>
            <span><kbd>Esc</kbd> fechar</span>
          </div>
        </aside>
      )}

      {/* voto do humano quando quem decide é um bot do time */}
      {view.legal.canVote && teamDecide && pending && !ui.paused && !bannerOn && (
        <div className="vote-panel" role="dialog" aria-label="Votação do truco">
          <div className="vote-title">
            {seatName(pending.bySeat)} pediu <b className="gold-text">{valueName(pending.value, LADDER)}!</b>
          </div>
          {ui.turn && <TimeBar start={ui.turn.start} duration={ui.turn.duration} key={ui.turn.key} />}
          <div className="vote-sub small">
            <b>Vote!</b> Quem decide é {seatName(pending.responder)}.{' '}
            {myVote ? (
              <span className="vote-done">
                Seu voto: {myVote.vote === 'raise' ? valueName(nextValue(pending.value, LADDER) ?? 12, LADDER) : VOTE_LABEL[myVote.vote]} ✓ · aguardando a decisão…
              </span>
            ) : (
              <span className="muted">Seu voto só o seu time vê.</span>
            )}
          </div>
          <div className="vote-buttons">
            {(['run', 'accept', 'raise'] as TrucoVote[]).map((v) =>
              (v === 'raise' && nextValue(pending.value, LADDER) === null) || (v === 'run' && view.variant?.noRun) ? null : (
                <button key={v} className={`btn vote ${v} ${myVote?.vote === v ? 'on' : ''}`} onClick={() => ctrl.humanVote(v)}>
                  <VoteIcon v={v} size={18} />
                  {v === 'raise' ? valueName(nextValue(pending.value, LADDER)!, LADDER) : VOTE_LABEL[v]}
                </button>
              ),
            )}
            <button className="btn vote auto" onClick={decideForMe}>
              <MagicWand size={18} weight="duotone" />
              {leaveTo}
            </button>
          </div>
        </div>
      )}

      {/* resposta de truco (o humano decide pelo time) */}
      {view.legal.mustRespond && pending && !ui.paused && !bannerOn && (
        <Modal inline className="truco-modal">
          <div className="truco-ask">
            <Avatar id={avOf(players[pending.bySeat])} size={56} frame={players[pending.bySeat].look.frame} />
            <h2>
              {seatName(pending.bySeat)} pediu <span className="gold-text">{valueName(pending.value, LADDER)}!</span>
            </h2>
            {teach && (
              <p className="muted">
                Aceitar: a mão vale {pending.value}. Correr: eles ganham {view.truco.value}.
              </p>
            )}
            {ui.turn && <TimeBar start={ui.turn.start} duration={ui.turn.duration} key={ui.turn.key} />}
            {/* pedido 116: sinais do(s) parceiro(s) nesta mão, junto com o voto (os meus não aparecem aqui) */}
            {n > 2 && (
              <div className="team-votes">
                <b className="small">Votos do seu time</b>
                {players
                  .filter((p) => p.team === view.team && p.seat !== me)
                  .map((p) => {
                    const v = view.votes.find((x) => x.seat === p.seat);
                    return (
                      <span key={p.seat} className="team-vote-row">
                        <Avatar id={avOf(p)} size={24} />
                        {shortName(p.name, 14)}
                        {teamSigs(p.seat)}:{' '}
                        {v ? (
                          <span className={`vote-chip inline ${v.vote}`}>
                            <VoteIcon v={v.vote} size={13} /> {v.vote === 'raise' ? valueName(nextValue(pending.value, LADDER) ?? 12, LADDER) : VOTE_LABEL[v.vote]}
                          </span>
                        ) : (
                          <span className="muted">pensando…</span>
                        )}
                      </span>
                    );
                  })}
              </div>
            )}
            {ui.hint && (
              <div className="hint-text">
                <Lightbulb size={16} weight="fill" /> {ui.hint.reason}
              </div>
            )}
          </div>
          <div className="modal-actions three">
            {view.legal.canRun && (
              <button className="btn big danger" onClick={() => ctrl.humanAct({ type: 'run' })}>
                Correr
              </button>
            )}
            <button className="btn big primary" onClick={() => ctrl.humanAct({ type: 'accept' })}>
              Aceitar
            </button>
            {view.legal.canRaise && (
              <button className="btn big gold" onClick={() => ctrl.humanAct({ type: 'raise' })}>
                {valueName(view.legal.raiseValue!, LADDER)}!
              </button>
            )}
          </div>
          {/* pedido 54: no 1x1 não há votação nem "Decide você" */}
          {teamDecide && (
            <button className="btn decide-auto" onClick={decideForMe}>
              <MagicWand size={18} weight="duotone" /> {leaveTo}
            </button>
          )}
        </Modal>
      )}

      {/* mão de 11 */}
      {view.legal.mao11Decision && !dealing && !ui.paused && (
        <Modal inline className="mao11-modal">
          <h2>Mão de 11!</h2>
          {teach && <p className="muted">Jogar vale 3 pontos (sem truco). Correr dá 1 ponto ao adversário.</p>}
          {ui.turn && <TimeBar start={ui.turn.start} duration={ui.turn.duration} key={ui.turn.key} />}
          <div className="mao11-hands">
            <div>
              <small>Você</small>
              <div className="mini-hand-row">
                {view.hand.map((c, i) => (
                  <CardView key={i} card={c} vira={view.vira} highlight={highlight} front={front} suits={suits} kit={myKit} still className="small-card" />
                ))}
              </div>
            </div>
            {view.partnerHands.map((ph) => (
              <div key={ph.seat}>
                <small>{seatName(ph.seat)}</small>
                <div className="mini-hand-row">
                  {ph.cards.map((c, i) => (
                    <CardView key={i} card={c} vira={view.vira} highlight={highlight} front={front} suits={suits} className="small-card" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="small">
            {view.viraHidden ? 'Vira escondida até o fim da 1ª rodada' : view.vira.rule?.none ? 'Sem vira e sem manilha' : <>Vira: {view.vira.rank} · {manilhaText(view.vira)}</>}
          </p>
          {ui.hint && (
            <div className="hint-text">
              <Lightbulb size={16} weight="fill" /> {ui.hint.reason}
            </div>
          )}
          <div className="modal-actions">
            <button className="btn big danger" onClick={() => ctrl.humanAct({ type: 'mao11', play: false })}>
              Correr
            </button>
            <button className="btn big primary" onClick={() => ctrl.humanAct({ type: 'mao11', play: true })}>
              Jogar
            </button>
          </div>
          {/* "Decide você" só na mão de 11 em equipe */}
          {teamDecide && (
            <div className="modal-actions">
              <button className="btn decide-auto" onClick={decideForMe}>
                <MagicWand size={18} weight="duotone" /> {leaveTo}
              </button>
            </div>
          )}
        </Modal>
      )}

      {/* painéis */}
      {panel === 'signal' && (
        <Modal onClose={() => setPanel(null)} className={`sheet ${signalFx(save.equipped.signal) !== 'sgs-classico' ? `sg-styled ${signalFx(save.equipped.signal)}-g ${signalTierCls(save.equipped.signal)}` : ''}`}>
          <SignalMenuFx id={save.equipped.signal} />
          <h3>Sinal para o parceiro</h3>
          <p className="small muted sig-left">
            Repita o sinal para dizer quantas tem (2× A = dois Ases). Restam <b>{sigMax - mySignals.length}</b> de {sigMax} nesta mão.
          </p>
          {teach && <p className="small muted">Só o seu time vê. Os adversários não sabem nem que você sinalizou.</p>}
          <div className="signal-grid">
            {SIGNALS.map((s) => (
              <button
                key={s}
                className={`signal-btn ${s === 'zap' ? 'zap' : ''}`}
                disabled={mySignals.length >= sigMax}
                onClick={() => {
                  // o painel fica aberto para repetir o sinal (quantidade); fecha sozinho no 3º
                  ctrl.sendSignal(s);
                  if (mySignals.length + 1 >= sigMax) setPanel(null);
                }}
              >
                <SignalIcon type={s} size={52} />
                {mySignals.filter((x) => x === s).length > 0 && <b className="sig-sent">×{mySignals.filter((x) => x === s).length}</b>}
                <small>{s === 'nada' ? (mySignals.some((x) => x !== 'nada') ? 'Carta fraca' : 'Nada forte / fraca') : SIGNAL_LABEL[s].replace(/^[♦♠♥♣] /, '').replace('Tenho o Zap', 'Zap')}</small>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {panel === 'chat' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Chat da mesa</h3>
          {teach && <p className="small muted">Todos veem, inclusive os adversários.</p>}
          {suggested.length > 0 && (
            <div className="chat-suggest">
              <small className="muted">Recomendadas agora</small>
              <div className="chat-list">
                {suggested
                  .map((id) => ownPhrases.find((p) => p.id === id))
                  .filter((p): p is (typeof ownPhrases)[number] => !!p)
                  .map((p) => (
                    <button key={p.id} className={`chip ${p.kind} suggest`} onClick={() => { ctrl.sendChat(p.id); setPanel(null); }}>
                      {p.text}
                    </button>
                  ))}
              </div>
            </div>
          )}
          <div className="chat-list">
            {ownPhrases.map((p) => (
              <button
                key={p.id}
                className={`chip ${p.kind}`}
                onClick={() => {
                  ctrl.sendChat(p.id);
                  setPanel(null);
                }}
              >
                {p.text}
              </button>
            ))}
          </div>
          <button className="btn small link" onClick={() => setPanel('log')}>
            Ver histórico
          </button>
        </Modal>
      )}
      {panel === 'log' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Histórico do chat</h3>
          <ul className="chat-log">
            {view.chat.length === 0 && <li className="muted">Nada ainda.</li>}
            {view.chat
              .slice(-30)
              .reverse()
              .map((c) => (
                <li key={c.t}>
                  <b>{seatName(c.seat)}:</b> {PHRASES.find((p) => p.id === c.phrase)?.text ?? c.phrase}
                </li>
              ))}
          </ul>
        </Modal>
      )}
      {panel === 'fold' && (
        <Modal onClose={() => setPanel(null)}>
          <h3>Ir ao baralho?</h3>
          {teach && (
            <p>
              Seu time desiste desta mão e o adversário ganha {view.truco.value} {view.truco.value === 1 ? 'ponto' : 'pontos'}.
            </p>
          )}
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setPanel(null)}>
              Cancelar
            </button>
            <button
              className="btn danger"
              onClick={() => {
                ctrl.humanAct({ type: 'fold' });
                setPanel(null);
              }}
            >
              Correr
            </button>
          </div>
        </Modal>
      )}
      {panel === 'pause' && (
        <Modal onClose={() => setPanel(null)} className="sheet pause-sheet">
          <h3>Pausa</h3>
          {setup.online && <p className="small muted">A mesa continua andando enquanto a pausa está aberta.</p>}
          {/* pedido 124: duas abas; Sair/Voltar fixos no rodapé */}
          <div className="pause-tabs" role="tablist">
            <button role="tab" aria-selected={pauseTab === 'goals'} className={pauseTab === 'goals' ? 'on' : ''} onClick={() => setPauseTab('goals')}>Objetivos</button>
            <button role="tab" aria-selected={pauseTab === 'quick'} className={pauseTab === 'quick' ? 'on' : ''} onClick={() => setPauseTab('quick')}>Ajustes rápidos</button>
          </div>
          <div className="pause-body">
            {pauseTab === 'goals' ? (
              <>
              {jLevel && (
                <div className="pause-goals">
                  <b>{jLevel.id === DAILY_ID ? 'Objetivos do desafio do dia' : isTrailLevel(jLevel.id) ? 'Biscoitos desta fase' : jLevel.boss === 'champanhe' ? 'Objetivos (cada um libera uma peça de Ano Novo)' : 'Estrelas desta fase'}</b>
                  <ul>
                    {jLevel.stars.map((g, k) => (
                      <li key={k}>
                        <span className="pg-n">{k + 1}</span> {starText(g)}
                        {jLevel.id === DAILY_ID && k > 0 && <em className="muted"> +150 pts</em>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <PauseMissions save={save} />
              </>
            ) : (
              <QuickSettings settings={save.settings} onChange={onSettings} />
            )}
          </div>
          <div className="modal-actions pause-foot">
            <button className="btn danger" onClick={() => setPanel('quit')}>
              Sair da partida
            </button>
            <button className="btn primary" onClick={() => setPanel(null)}>
              Voltar ao jogo
            </button>
          </div>
        </Modal>
      )}
      {panel === 'quit' && (
        <Modal onClose={() => setPanel(null)}>
          <h3>Sair da partida?</h3>
          {setup.stake !== null ? (
            <p>
              Abandonar uma partida apostada conta como <b>derrota</b> (−{setup.stake} moedas).
              {setup.online && setup.online.isHost && ' Você é o dono da sala: a partida acaba para todos.'}
            </p>
          ) : setup.online ? (
            <p>Sair conta como derrota.{setup.online.isHost ? ' Você é o dono da sala: a partida acaba para todos.' : ' Um bot assume o seu lugar.'}</p>
          ) : (
            <p>O progresso desta partida será perdido.</p>
          )}
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setPanel(null)}>
              Continuar jogando
            </button>
            <button
              className="btn danger"
              onClick={() => {
                setPanel(null);
                if (setup.stake !== null || setup.tutorial || setup.online) ctrl.quit();
                else onExit();
              }}
            >
              Sair
            </button>
          </div>
        </Modal>
      )}
      {coach && !panel && !view.legal.mustRespond && (
        <div className="coach" role="status">
          <p>{coach.text}</p>
          <button className="btn small primary" onClick={() => setCoachSeen(new Set([...coachSeen, coach!.id]))}>
            Entendi
          </button>
        </div>
      )}
      {banner && (
        <TrucoBanner
          key={banner.id}
          value={banner.value}
          text={banner.text}
          who={seatName(banner.seat)}
          ours={players[banner.seat].team === view.team}
          reduced={reduced}
          shout={banner.shout}
        />
      )}
      {doze && !reduced && <DozeEdges shout={dozeShout.current} />}
      {ui.stuck && !ui.summary && (
        <div className="online-wait unstick" role="alert">
          <div className="online-wait-box">
            <b>A mesa parou de responder</b>
            <span>Toque para voltar ao último lance válido e continuar.</span>
            <button className="btn primary" onClick={() => ctrlRef.current?.unstick()}>
              Destravar partida
            </button>
          </div>
        </div>
      )}
      {ui.waitingHost && !ui.summary && (
        <div className="online-wait" role="status">
          <div className="online-wait-box">
            <b>Aguardando o dono da sala…</b>
            <span>A conexão dele caiu. Se não voltar em 1 minuto, a partida é encerrada{setup.stake !== null ? ' e a aposta devolvida' : ''}.</span>
          </div>
        </div>
      )}
      {ui.summary && !ui.summary.aborted && <div className={`final-flash ${ui.summary.won ? 'won' : 'lost'}`}>{ui.summary.won ? 'VITÓRIA!' : 'DERROTA'}</div>}
    </div>
  );
}

/** Barra de tempo (mesma contagem do anel) para os modais. */
function TimeBar({ start, duration }: { start: number; duration: number }) {
  const [mount] = useState(() => Date.now());
  return (
    <div className="timebar" aria-label="Tempo">
      <i style={{ ['--bar-dur' as string]: `${duration}ms`, ['--bar-delay' as string]: `${start - mount}ms` } as CSSProperties} />
    </div>
  );
}

/** Depuração: ?debug&scores=11,5 começa a partida com esse placar. */
/** Rótulo da manilha conforme a regra da fase. */
function manilhaText(vira: Card) {
  const base = manilhaBase(vira);
  return vira.rule?.inverted ? <>{base} · comuns invertidas (4 é a maior)</> : base;
}

function manilhaBase(vira: Card) {
  const r = vira.rule;
  if (r?.none) return <>Sem manilha</>;
  if (r?.allZap) return <>Manilha: <b>{manilhaRank(vira)}</b> · todas Zap</>;
  if (r?.fixed) return <>Manilha fixa: <b>{manilhaRank(vira)}</b></>;
  if (r?.second) {
    const ms = manilhaRanks(vira);
    return ms.length > 1 ? (
      <>
        Manilhas: <b>{ms[1]}</b> &gt; <b>{ms[0]}</b>
      </>
    ) : (
      <>Manilha: <b>{ms[0]}</b></>
    );
  }
  return <>Manilha: <b>{manilhaRank(vira)}</b></>;
}

function debugScores(): [number, number] | undefined {
  const q = new URLSearchParams(location.search);
  if (!q.has('debug') || !q.get('scores')) return undefined;
  const [a, b] = q.get('scores')!.split(',').map(Number);
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : undefined;
}

export type { Card };

/** Nome que cabe: inteiro, ou primeiro nome + inicial ("Breno B."), ou primeiro nome. */
export function shortName(name: string, max: number): string {
  if (name.length <= max) return name;
  const parts = name.split(/\s+/);
  if (parts.length > 1) {
    const withInitial = `${parts[0]} ${parts[1][0]}.`;
    if (withInitial.length <= max) return withInitial;
    return parts[0];
  }
  return name;
}

/** Fonte um pouco menor quando o nome é longo para o espaço (sem reticências). */
function nameStyle(name: string, boxW: number): CSSProperties | undefined {
  const shown = shortName(name, Math.floor(boxW / 7.5));
  const fit = boxW / (shown.length * 7.5);
  return fit < 1 ? { fontSize: `${Math.max(0.72, fit)}em` } : undefined;
}

/** Missões do dia e da semana, para consultar na pausa (o progresso conta ao fim da partida). */
function PauseMissions({ save }: { save: SaveData }) {
  const groups = (['daily', 'weekly'] as const).map((k) => ({ k, set: save.missions?.[k] })).filter((g) => g.set && g.set.ids.length);
  if (!groups.length) return null;
  return (
    <div className="pause-goals pause-missions">
      {groups.map(({ k, set }) => (
        <div key={k}>
          <b>{k === 'daily' ? 'Missões do dia' : 'Missões da semana'}</b>
          <ul>
            {set!.ids.map((id, i) => {
              const d = missionDef(id);
              if (!d) return null;
              const done = isComplete(set!, i);
              const have = Math.min(set!.progress[i] ?? 0, d.target);
              return (
                <li key={id} className={done ? 'done' : ''}>
                  <span className="pg-n">{done ? '✓' : i + 1}</span> {d.text}
                  <em className="muted tabnum"> {done ? (set!.claimed[i] ? 'resgatada' : 'pronta') : `${have}/${d.target}`}</em>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <small className="muted">O progresso conta ao fim da partida.</small>
    </div>
  );
}
