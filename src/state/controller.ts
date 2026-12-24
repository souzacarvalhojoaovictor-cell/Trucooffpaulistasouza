/**
 * Controlador da partida (camada de UI). Liga o motor, os bots (via worker),
 * a animação de distribuição, o anel de tempo, a votação do truco, o chat/sinais,
 * a leitura do jogador e as estatísticas.
 * Bots e UI só recebem PlayerView (engine.getViewFor).
 */
import { personaOf, revealChance, RevealMemory } from '../bots/reveal';
import { basicPlay, blindView, canMakeRound, isTop, bestSignals, botVote, openingSignals, quickStrength, readPlays, resignals, type BotDecision, type BotStyle, type Level } from '../bots/ai';
import { botClient } from '../bots/client';
import { PHRASE_BY_ID, PHRASES, phraseText } from '../bots/phrases';
import { sound } from '../audio/sound';
import { isManilha, isZap, strength, SUIT_SYMBOL, type Card } from '../engine/cards';
import { GameEngine } from '../engine/engine';
import { makeRng, pick, randomSeed, type Rng } from '../engine/rng';
import {
  teamOf,
  valueName,
  stepValue,
  type Action,
  type ChatEvent,
  type GameConfig,
  type LoggedEvent,
  type OpponentProfile,
  type PlayerView,
  type Seat,
  type SignalEvent,
  type SignalType,
  type TrucoVote,
  type Variant,
} from '../engine/types';
import { RemoteEngine } from '../online/remoteEngine';
import { botCosmetics, type BotLook, type LookTier } from './cosmetics';
import { itemById, shoutStructure } from './catalog';
import { drawBotNames, type Gender } from './names';
import type { Ghost } from './ghost';
import type { Rival } from './rivals';
import { BOSS_KITS, RIVAL_KITS, type BotKit } from './botKits';
import type { ModeKey, ModeStats, Settings } from './store';

export const HUMAN: Seat = 0;

export interface PlayerInfo {
  seat: Seat;
  name: string;
  /** Gênero do nome (o avatar sempre combina com ele). */
  gender?: Gender;
  avatar: string;
  human: boolean;
  team: 0 | 1;
  look: BotLook;
  /** Chefão da Jornada. */
  boss?: boolean;
  /** Rival fixo. */
  rival?: string;
  /** Duelo: bot imitando este amigo (nome dele). */
  ghost?: string;
  /** Duelo: pontos de Ranqueado do amigo (selo da divisão). */
  rankPoints?: number;
  /** Online: jogador de outro aparelho. */
  remote?: boolean;
  /** Online: caiu (bot joga por ele). */
  away?: boolean;
  /** Online: não volta mais (saiu ou passou dos 60 s). */
  gone?: boolean;
}

/** Online (pedido 54): o que o dono da sala publica para cada jogador remoto. */
export interface RemoteSnap {
  v: PlayerView;
  turn: { key: string; seat: Seat; start: number; duration: number } | null;
  /** Relógio do dono no momento da publicação (para converter os tempos). */
  now: number;
  thinking: Seat | null;
  hostAway: boolean;
  notice: string | null;
  away: Seat[];
  /** Há quanto tempo começou a distribuição desta mão (ms). */
  dealAge: number;
  /** Pedido 103: quanto falta da abertura da mesa (ms); as cartas só são dadas depois. */
  opening?: number;
}

export type RemoteMsg =
  | { t: 'act'; action: Action }
  | { t: 'vote'; vote: TrucoVote }
  | { t: 'chat'; id: string }
  | { t: 'signal'; type: SignalType }
  | { t: 'reveal' }
  | { t: 'quit' };

export interface OnlineSeat {
  seat: Seat;
  name: string;
  avatar: string;
  look: BotLook;
}

export type OnlineCfg =
  | { role: 'host'; remote: OnlineSeat[]; publish: (seat: Seat, snap: RemoteSnap) => void }
  | { role: 'client'; me: Seat; players: PlayerInfo[]; first: RemoteSnap; send: (m: RemoteMsg) => void };

type EngineLike = Pick<GameEngine, 'numPlayers' | 'phase' | 'handNo' | 'actor' | 'getViewFor' | 'initialHandOf' | 'signalsLeft' | 'startNextHand' | 'act' | 'vote' | 'chat' | 'signal' | 'revealHand'> & Partial<Pick<GameEngine, 'exportState' | 'importState'>>;

export interface Bubble {
  id: number;
  seat: Seat;
  text: string;
  kind: 'signal' | 'chat' | 'action';
  /** sinal: desenhado como mini carta */
  sig?: SignalType;
  /** quantas vezes esse sinal já foi mandado na mão (repetir = ter mais de uma) */
  sigCount?: number;
  until: number;
}

export interface Banner {
  id: number;
  value: number;
  text: string;
  seat: Seat;
  until: number;
  /** Grito de truco de quem pediu (pedido 61). */
  shout?: string;
}

export interface Hint {
  index: number | null;
  action: Action;
  reason: string;
}

export interface MatchSummary {
  won: boolean;
  /** Placar com o teto de 12 (regras, missões, duelos). */
  scores: [number, number];
  /** Pedido 84: placar real para mostrar (10 + 12 = 22 x 0). */
  realScores?: [number, number];
  highlights: string[];
  stats: Partial<ModeStats>;
  aborted: boolean;
  /** Partida encerrada por erro do jogo (pedido 67): aposta devolvida, não conta como derrota. */
  technical?: boolean;
  /** Contagens da partida usadas pelas missões. */
  events: MatchEvents;
  /** MELHOR_DE_3: placar da série [nós, eles] (só no resumo final da série). */
  series?: [number, number];
  /** Partida online; `technical` = encerrada por falha (aposta devolvida). */
  online?: { technical: boolean };
}

export interface MatchEvents {
  handsWon: number;
  /** Mãos ganhas valendo 3 ou mais. */
  trucadaWon: number;
  /** Maior valor de mão ganha. */
  bestHandWon: number;
  signals: number;
  /** Mãos valendo 12 vencidas (conquista mítica Rei do Doze). */
  doze12Won?: number;
  /** Pedido 73 (destaques): maior desvantagem no placar durante a partida. */
  maxDeficit?: number;
  /** Mão em que você ganhou uma rodada com o Zap e a última mão jogada. */
  zapHand?: number;
  lastHand?: number;
}

/** Animação de início de mão: embaralhar → distribuir (uma carta por vez) → vira. */
export interface DealAnim {
  handNo: number;
  start: number;
  shuffleMs: number;
  perCardMs: number;
  /** Cadeira que recebe cada carta, na ordem da distribuição. */
  order: Seat[];
  viraAt: number;
  end: number;
}

export interface TurnClock {
  key: string;
  seat: Seat;
  start: number;
  duration: number;
}

export interface UiState {
  view: PlayerView;
  players: PlayerInfo[];
  bubbles: Bubble[];
  banner: Banner | null;
  thinking: Seat | null;
  hint: Hint | null;
  holdRound: number | null;
  turn: TurnClock | null;
  deal: DealAnim | null;
  dealing: boolean;
  paused: boolean;
  showPartners: boolean;
  /** Janela para o botão "Mostrar a mão". */
  revealWindow: boolean;
  summary: MatchSummary | null;
  toast: { id: number; text: string } | null;
  /** Online: aviso fixo na mesa ("Fulano caiu, bot jogando por ele"). */
  notice: string | null;
  /** Online (convidado): o dono da sala sumiu; partida parada esperando. */
  waitingHost: boolean;
  /** Mesa parada há muito tempo: mostra o botão "Destravar partida" (pedido 67). */
  stuck?: boolean;
  online: boolean;
  /** Pedido 102/103: abertura da mesa antes da 1ª distribuição; hora (relógio local) em que termina. 0 = sem abertura. */
  openingEnd: number;
}

export interface MatchConfig {
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  playerName: string;
  playerAvatar: string;
  playerLook?: Partial<BotLook>;
  settings: Settings;
  humanProfile: OpponentProfile;
  presetDeck?: Card[];
  firstDealer?: Seat;
  seed?: number;
  /** Placar inicial (depuração). */
  initialScores?: [number, number];
  /** Tutorial: bots fáceis e sem zoeira. */
  tutorial?: boolean;
  /** Pula a animação de distribuição (testes). */
  fastDeal?: boolean;
  /** Jornada: pontos para vencer, regras da fase, tempo por jogada e chefão. */
  targetScore?: number;
  variant?: Variant;
  turnSeconds?: number;
  boss?: { id?: string; name: string; avatar: string; frame: string; nameFx: string; gender: Gender; taunt?: string; epic?: boolean; style?: BotStyle; kit?: BotKit };
  /** Pedido 211: evento ativo — bots comuns usam itens do evento. */
  eventPhase?: 'natal' | 'reveillon';
  /** Rival fixo na cadeira 1 (pedido 32.5). */
  rival?: Rival;
  /** Nível do time adversário quando há chefão (um degrau acima do mundo). */
  bossLevel?: Level;
  /** Visual dos bots (Mundo 5: 'lenda'), independente da força. */
  lookTier?: LookTier;
  /** Duelo da mesma mão (pedido 53): o adversário principal (cadeira 1) imita este amigo. */
  ghost?: Ghost;
  /** Modo online: dono da sala (roda o motor) ou convidado (espelho). */
  online?: OnlineCfg;
  /** Pedido 103: espera de abertura (ms) antes de dar as cartas da 1ª mão, decidida com os jogadores já sentados.
   *  No online só o dono da sala decide; os convidados seguem a espera que ele publica. */
  openingMs?: (players: PlayerInfo[]) => number;
  onAchievement?: (id: string) => void;
  onProfile?: (p: OpponentProfile) => void;
  onFinish?: (s: MatchSummary) => void;
}

/** Mão sinalizada em texto curto, na ordem: "3 · fraca · fraca"; 👎 sozinho = "nada forte". */
export function signalHandText(types: SignalType[]): string {
  const short: Record<SignalType, string> = { ouros: '♦ manilha', espadas: '♠ manilha', copas: '♥ manilha', zap: 'Zap', A: 'Ás', '2': '2', '3': '3', nada: 'fraca' };
  if (types.length && types.every((t) => t === 'nada')) return 'nada forte';
  const strong = types.filter((t) => t !== 'nada');
  return [...strong, ...types.filter((t) => t === 'nada')].map((t) => short[t]).join(' · ');
}

export const SIGNAL_LABEL: Record<SignalType, string> = {
  A: 'Tenho Ás',
  '2': 'Tenho 2',
  '3': 'Tenho 3',
  nada: 'Não tenho nada',
  ouros: `${SUIT_SYMBOL.o} Pica-fumo`,
  espadas: `${SUIT_SYMBOL.e} Espadilha`,
  copas: `${SUIT_SYMBOL.c} Copas`,
  zap: `${SUIT_SYMBOL.p} Tenho o Zap`,
};

export const SHUFFLE_MS = 2200;
export const DEAL_MS = 2400;
export const VIRA_MS = 600;
/** depois da vira: todos olham a mão antes da primeira jogada */
export const LOOK_MS = 1500;
/** pausa depois de cada carta jogada */
/** Pedido 84: tempo mínimo de cada sinal na tela quando vários chegam seguidos. */
export const SIG_MIN_MS = 1500;
const AFTER_PLAY_MS = 500;
/** Duração da apresentação do chefão. */
export const BOSS_INTRO_MS = 2800;
/** Entrada do chefão final (fase 100): a mais longa e caprichada. */
export const EPIC_INTRO_MS = 5200;
/** demora sarcástica: no máximo ~1 vez a cada 2–3 partidas (contador salvo no aparelho) */
const SARC_KEY = 'truco-offline:sarcasmo';
// guarda quantas partidas faltam para liberar de novo (2 ou 3)
function sarcasmReady(): boolean {
  try { return Number(localStorage.getItem(SARC_KEY) ?? '0') <= 0; } catch { return false; }
}
function sarcasmUse(): void {
  try { localStorage.setItem(SARC_KEY, String(Math.random() < 0.5 ? 2 : 3)); } catch { /* sem armazenamento */ }
}
function sarcasmMatchStart(): void {
  try {
    const n = Number(localStorage.getItem(SARC_KEY) ?? '0');
    if (n > 0) localStorage.setItem(SARC_KEY, String(n - 1));
  } catch { /* sem armazenamento */ }
}
/** fim de rodada: destaque na carta vencedora antes de recolher */
const ROUND_END_MS = 1000;
/** fim da mão: rodada vencedora (1 s) + resultado e "Mostrar a mão" (~1,5 s) */
const HAND_END_MS = ROUND_END_MS + 1600;
const REVEAL_EXTRA_MS = 2300;
const revealMemory = new RevealMemory();

/** Pedido 175: o aviso de mesa parada só aparece depois de 8 s sem nenhuma mudança de estado. */
const STUCK_QUIET_MS = 8000;

export class MatchController {
  readonly engine: EngineLike;
  /** Cadeira de quem está neste aparelho (0 offline e no dono da sala). */
  readonly me: Seat;
  private readonly role: 'local' | 'host' | 'client';
  private notice: string | null = null;
  private waitingHost = false;
  private remoteSnap: RemoteSnap | null = null;
  private lastHandSeen = -1;
  readonly cfg: MatchConfig;
  readonly players: PlayerInfo[];
  private rng: Rng;
  private listeners = new Set<(s: UiState) => void>();
  private bubbles: Bubble[] = [];
  /** Pedido 84: quando o próximo sinal de cada cadeira pode aparecer (fila de sinais). */
  private sigQueueAt = new Map<Seat, number>();
  private banner: Banner | null = null;
  private thinking: Seat | null = null;
  private hint: Hint | null = null;
  private holdRound: number | null = null;
  private holdUntil = 0;
  /** Pedido 103: abertura da mesa em curso até esta hora (ninguém age; cartas ainda não dadas). */
  private openingUntil = 0;
  private deal: DealAnim | null = null;
  private turn: TurnClock | null = null;
  private paused = false;
  private showPartnersUntil = 0;
  private revealOpen = false;
  private summary: MatchSummary | null = null;
  private toast: { id: number; text: string } | null = null;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private turnTimers: ReturnType<typeof setTimeout>[] = [];
  private sarcUsed = false;
  private lastSeq = 0;
  private lastSignalT = 0;
  private lastChatT = 0;
  private botBusyKey: string | null = null;
  // vigia da mesa (pedido 67)
  private stuck = false;
  private watchdog: ReturnType<typeof setInterval> | null = null;
  private progressSig = '';
  private progressAt = Date.now();
  private resumeTried = false;
  private lastValid: ReturnType<GameEngine['exportState']> | null = null;
  private unstickAt = 0;
  private handTimer: ReturnType<typeof setTimeout> | null = null;
  private nextHandAt = 0;
  private disposed = false;
  private idc = 0;
  private lastZoeira = new Map<Seat, number>();
  private votedKey = new Set<string>();
  // estatísticas da partida
  private st: Partial<ModeStats> = { trucosAsked: 0, trucosAskedWon: 0, trucosAccepted: 0, trucosRan: 0, zapWins: 0, mao11Played: 0, mao11Won: 0 };
  private ev: MatchEvents = { handsWon: 0, trucadaWon: 0, bestHandWon: 0, signals: 0 };
  private handFlags = { humanAsked: false, humanInitial: [] as Card[], ferro: false, mao11Played: false, finalized: false };
  private profile: OpponentProfile;

  /** Última mão em que um bot mostrou as cartas (nunca em duas seguidas). */
  private lastRevealHand = -99;

  constructor(cfg: MatchConfig) {
    this.cfg = cfg;
    if (!cfg.tutorial) {
      sarcasmMatchStart();
      revealMemory.matchStart();
    }
    this.profile = { ...cfg.humanProfile };
    const seed = cfg.seed ?? randomSeed();
    this.rng = makeRng(seed ^ 0x9e3779b9);
    const n = cfg.mode === '1x1' ? 2 : cfg.mode === '2x2' ? 4 : 6;
    const on = cfg.online;
    this.role = on ? on.role : 'local';
    this.me = on?.role === 'client' ? on.me : HUMAN;
    if (on?.role === 'client') {
      // convidado: só espelha o que o dono publica para esta cadeira
      this.engine = new RemoteEngine(on.first.v);
      this.players = on.players.map((p) => ({ ...p }));
      this.remoteSnap = on.first;
      const v = on.first.v;
      // entra calado: o que já aconteceu antes não toca som nem conta estatística
      this.lastSeq = v.log.length ? v.log[v.log.length - 1].seq : 0;
      this.lastSignalT = Math.max(0, ...v.signals.map((x) => x.t));
      this.lastChatT = Math.max(0, ...v.chat.map((x) => x.t));
      return;
    }
    const conf: GameConfig = {
      numPlayers: n as 2 | 4 | 6,
      rules: cfg.settings.rules,
      humanSeat: HUMAN,
      presetDeck: cfg.presetDeck,
      firstDealer: cfg.firstDealer,
      initialScores: cfg.initialScores,
      targetScore: cfg.targetScore,
      variant: cfg.variant,
    };
    this.engine = new GameEngine(conf, seed);
    const names = drawBotNames(n - 1, this.rng, [cfg.playerName]);
    const used = new Set<string>([cfg.playerAvatar]);
    this.players = Array.from({ length: n }, (_, seat) => {
      if (seat === HUMAN) {
        return {
          seat,
          name: cfg.playerName,
          avatar: cfg.playerAvatar,
          human: true,
          team: 0,
          look: { avatar: cfg.playerAvatar, frame: 'frame:nenhuma', nameFx: 'name:padrao', kit: 'kit:classico', kitMap: null, ...cfg.playerLook },
        } as PlayerInfo;
      }
      // chefão: o primeiro adversário, com nome, avatar e moldura exclusivos
      if (cfg.boss && seat === 1) {
        const b = cfg.boss;
        const look: BotLook = { kit: 'kit:classico', kitMap: null, ...(b.kit ?? (b.id ? BOSS_KITS[b.id] : undefined)), avatar: b.avatar, frame: b.frame, nameFx: b.nameFx };
        return { seat, name: b.name, gender: b.gender, avatar: b.avatar, human: false, team: teamOf(seat), look, boss: true };
      }
      if (cfg.rival && seat === 1 && !cfg.boss) {
        const r = cfg.rival;
        used.add(r.avatar);
        const look: BotLook = { kit: 'kit:classico', kitMap: null, ...RIVAL_KITS[r.id], avatar: r.avatar, frame: r.frame, nameFx: r.nameFx };
        return { seat, name: r.name, gender: r.gender, avatar: r.avatar, human: false, team: teamOf(seat), look, rival: r.id };
      }
      // Mundo 5 (fases 81–100): bots com o visual "lendário" (a força é Mestre agressivo)
      const look = botCosmetics(cfg.stake, this.rng, used, names[seat - 1].gender, cfg.lookTier ?? (cfg.bossLevel && teamOf(seat) === 1 ? cfg.bossLevel : cfg.level), cfg.eventPhase);
      used.add(look.avatar);
      return { seat, name: names[seat - 1].name, gender: names[seat - 1].gender, avatar: look.avatar, human: false, team: teamOf(seat), look };
    });
    // fantasma do duelo: só troca a identidade (o sorteio dos outros bots e as cartas ficam iguais)
    const g = cfg.ghost;
    if (g && n > 1 && !cfg.boss) {
      this.players[1] = {
        seat: 1,
        name: g.name,
        avatar: g.avatar,
        human: false,
        team: teamOf(1),
        look: { avatar: g.avatar, av2: g.av2, frame: g.frame, nameFx: g.nameFx, kit: g.kit, kitMap: g.kitMap, back: g.back, title: g.title, table: g.table, team: g.team, exc: g.exc, shout: g.shout, signal: g.signal, front: g.front, suits: g.suits, board: g.board, phrases: g.phrases },
        ghost: g.name,
        rankPoints: g.rankPoints,
      };
    }
    // online: lugares de outros aparelhos
    if (on?.role === 'host') {
      for (const r of on.remote) {
        if (r.seat <= 0 || r.seat >= n) continue;
        this.players[r.seat] = { seat: r.seat, name: r.name, avatar: r.avatar, human: true, remote: true, team: teamOf(r.seat), look: r.look };
      }
    }
  }

  private get myTeam() {
    return teamOf(this.me);
  }
  /** Quem decide por esta cadeira é um bot (inclui jogador online que caiu). */
  private isBot(seat: Seat) {
    const p = this.players[seat];
    return !!p && (!p.human || (!!p.remote && !!p.away));
  }
  /** Jogador de outro aparelho, conectado. */
  private isRemoteHuman(seat: Seat) {
    const p = this.players[seat];
    return this.role === 'host' && !!p?.remote && !p.away;
  }
  private botsOf(team: number) {
    return this.players.filter((p) => p.team === team && this.isBot(p.seat));
  }

  /** Estilo próprio da cadeira (rival fixo ou fantasma do duelo). */
  private styleOf(seat: Seat) {
    // pedido 139: chefões com mania própria (Sem-Nome, Rei) jogam com o estilo deles
    if (seat === 1 && this.cfg.boss?.style) return this.cfg.boss.style;
    if (seat !== 1 || this.cfg.boss) return undefined;
    if (this.cfg.ghost) {
      const st = this.cfg.ghost.style;
      return { truco: st.truco, bluff: st.bluff, accept: st.accept };
    }
    return this.cfg.rival?.style;
  }

  get numPlayers() {
    return this.engine.numPlayers;
  }

  start() {
    if (this.role === 'client') {
      this.applyRemote(this.remoteSnap!);
      return;
    }
    // entrada do chefão: apresentação na tela e provocação no chat antes da primeira jogada
    if (this.cfg.boss && !this.cfg.tutorial) {
      const ms = this.cfg.boss.epic ? EPIC_INTRO_MS : BOSS_INTRO_MS;
      this.holdUntil = Date.now() + ms;
      const taunt = this.cfg.boss.taunt;
      if (taunt) this.later(ms - 300, () => { this.engine.chat(1, taunt); this.processSocial(); this.emit(); });
    }
    // rival: cumprimento com a fala dele
    if (this.cfg.rival && !this.cfg.boss && !this.cfg.tutorial) this.rivalSay('hello', 900);
    if (!this.cfg.tutorial) this.watchdog = setInterval(() => this.watch(), 1000);
    // pedido 103: abertura da mesa ANTES da primeira distribuição (mesmo tempo para todos, decidido pelo dono)
    // pedido 119: com chefão a abertura conta a apresentação dele (openingMs já inclui esse tempo)
    const opening = this.cfg.tutorial ? 0 : Math.max(0, this.cfg.openingMs?.(this.players) ?? 0);
    if (opening > 0) {
      this.openingUntil = Date.now() + opening;
      this.later(opening, () => {
        this.openingUntil = 0;
        this.firstDeal();
      });
      this.emit();
      return;
    }
    this.firstDeal();
  }

  private firstDeal() {
    if (this.disposed || this.summary) return;
    this.onHandStart();
    this.processLog();
    this.pump();
  }

  // ------------------------------------------------------------- vigia (pedido 67)

  /** Registra um erro da partida (console + últimos 30 no aparelho, para diagnóstico). */
  private logError(what: string, err?: unknown) {
    const msg = `${new Date().toISOString()} ${what}${err ? `: ${err instanceof Error ? err.message : String(err)}` : ''}`;
    console.error('[partida]', msg, err ?? '');
    try {
      const k = 'truco-offline:errlog';
      const list = JSON.parse(localStorage.getItem(k) ?? '[]') as string[];
      list.push(msg);
      localStorage.setItem(k, JSON.stringify(list.slice(-30)));
    } catch {
      /* sem armazenamento */
    }
  }

  private progressKey(): string {
    try {
      return `${this.actorKey()}|${this.engine.phase}|${this.engine.handNo}`;
    } catch {
      return 'erro';
    }
  }

  private pulseSig = '';
  private pulseAt = 0;
  /** Assinatura larga do estado: tudo que mostra que a mesa está andando (inclui votos, falas e sinais). */
  private pulseKey(now: number): string {
    try {
      const v = this.engine.getViewFor(this.me);
      const last = v.log.length ? v.log[v.log.length - 1].seq : 0;
      const signals = v.signals.length;
      return `${last}|${v.log.length}|${v.chat.length}|${signals}|${this.thinking}|${this.turn?.key ?? ''}|${this.banner ? 1 : 0}|${this.deal && now < this.deal.end ? 1 : 0}`;
    } catch {
      return 'erro';
    }
  }
  /** Animação ou espera legítima em curso (distribuição, grito/abertura, fim de mão, voto do humano pendente). */
  private animating(now: number): boolean {
    if (this.deal && now < this.deal.end) return true;
    if (this.holdUntil > now || this.openingUntil > now) return true;
    try {
      const v = this.engine.getViewFor(this.me);
      if (v.legal.canVote) return true; // o bot que decide espera o voto do humano com o próprio limite
    } catch {
      /* segue */
    }
    return false;
  }

  /** Quanto tempo a mesa pode ficar parada sem ser travamento (vez do humano com tempo correndo). */
  private allowedIdle(now: number): number {
    const actor = this.engine.actor();
    let allowed = 10000;
    const humanTurn = actor !== null && (actor === this.me || this.isRemoteHuman(actor));
    if (humanTurn && this.turn) allowed = Math.max(allowed, this.turn.start + this.turn.duration + 4000 - this.progressAt);
    if (this.holdUntil > now) allowed = Math.max(allowed, this.holdUntil + 4000 - this.progressAt);
    if (this.openingUntil > now) allowed = Math.max(allowed, this.openingUntil + 6000 - this.progressAt);
    if (this.engine.phase === 'handEnd') allowed = Math.max(allowed, HAND_END_MS + 6000);
    return allowed;
  }

  /** Roda a cada 1 s: guarda o último estado válido e destrava a mesa se nada avançar por ~10 s. */
  watch(now = Date.now()) {
    if (this.disposed || this.summary || this.role === 'client') return;
    if (this.paused) {
      this.progressAt = now;
      return;
    }
    // pedido 175: qualquer mudança de estado (votos, falas, sinais, quem pensa, vez) e animações em curso
    // contam como mesa viva; o aviso só aparece com a mesa de fato parada
    const pulse = this.pulseKey(now);
    if (pulse !== this.pulseSig) {
      this.pulseSig = pulse;
      this.pulseAt = now;
      if (this.stuck) {
        this.stuck = false;
        this.emit();
      }
    }
    if (this.animating(now)) {
      this.pulseAt = now;
      this.progressAt = Math.max(this.progressAt, now - 1000);
    }
    const sig = this.progressKey();
    if (sig !== this.progressSig) {
      this.progressSig = sig;
      this.progressAt = now;
      this.resumeTried = false;
      this.unstickAt = 0;
      if (this.stuck) {
        this.stuck = false;
        this.emit();
      }
      try {
        this.lastValid = this.engine.exportState?.() ?? null;
      } catch (err) {
        this.logError('não deu para guardar o estado', err);
      }
      return;
    }
    // destravar não resolveu em 8 s: encerra sem perder a aposta
    if (this.unstickAt && now - this.unstickAt > 8000) {
      this.logError('destravar não resolveu: partida encerrada, aposta devolvida');
      this.finish(true, true);
      this.emit();
      return;
    }
    const idle = now - this.progressAt;
    if (idle < this.allowedIdle(now)) return;
    if (!this.resumeTried) {
      this.resumeTried = true;
      this.logError(`mesa parada há ${Math.round(idle / 1000)} s (${sig}); retomando o turno`);
      this.resumeTurn();
      return;
    }
    // aviso só com ≥ 8 s sem NENHUMA mudança (nem fala, voto, sinal ou animação) depois de já ter tentado retomar
    if (idle >= this.allowedIdle(now) + 5000 && now - this.pulseAt >= STUCK_QUIET_MS && !this.stuck) {
      this.stuck = true;
      this.logError('a mesa continuou parada: botão Destravar partida');
      this.emit();
    }
  }

  /** Solta tudo que pode estar segurando a vez e chama o fluxo de novo. */
  private resumeTurn() {
    this.clearTurnTimers();
    this.botBusyKey = null;
    this.thinking = null;
    this.turn = null;
    this.holdUntil = 0;
    if (this.deal && Date.now() >= this.deal.end) this.deal = null;
    if (this.engine.phase === 'handEnd' && this.handTimer) {
      clearTimeout(this.handTimer);
      this.handTimer = null;
      this.nextHandAt = 0;
    }
    try {
      this.pump();
    } catch (err) {
      this.logError('erro ao retomar o turno', err);
    }
    // vez de um bot: se ele não agir logo, a jogada básica entra por ele
    const actor = this.engine.actor();
    if (actor !== null && this.isBot(actor)) {
      const key = this.actorKey();
      this.later(1500, () => {
        if (this.actorKey() === key) this.forceBotAct(actor, key, 'retomada');
      });
    }
  }

  /** Botão "Destravar partida": volta ao último estado válido e continua. */
  unstick() {
    if (this.summary || this.role === 'client') return;
    this.unstickAt = Date.now();
    try {
      if (this.lastValid) {
        this.engine.importState?.(this.lastValid);
        const log = this.engine.getViewFor(this.me).log;
        this.lastSeq = log.length ? log[log.length - 1].seq : 0;
        this.banner = null;
      }
    } catch (err) {
      this.logError('não deu para restaurar o estado', err);
      this.finish(true, true);
      return;
    }
    this.resumeTried = true;
    this.resumeTurn();
    this.emit();
  }

  /** Jogada automática básica de um bot (a mesma regra do tempo esgotado do jogador). */
  private forceBotAct(seat: Seat, key: string, why: string) {
    if (this.disposed || this.paused || this.summary || this.actorKey() !== key) return;
    this.logError(`bot ${seat} sem jogar (${why}); jogada automática`);
    this.botBusyKey = null;
    this.thinking = null;
    if (this.deal && Date.now() < this.deal.end) this.deal = null;
    try {
      this.autoAct(seat);
    } catch (err) {
      this.logError('jogada automática falhou', err);
    }
    if (this.actorKey() !== key) return;
    try {
      this.engine.act(seat, fallbackAction(this.engine.getViewFor(seat)));
      this.clearTurnTimers();
      this.afterAction();
    } catch (err) {
      this.logError('jogada básica falhou', err);
    }
  }

  /** Prazo do bot: se o anel acabar sem ação, a jogada automática entra por ele. */
  private setupBotTimer(key: string, seat: Seat) {
    if (!this.turn) return;
    const end = this.turn.start + this.turn.duration + 600;
    this.turnTimers.push(
      setTimeout(() => {
        this.turnTimers = [];
        if (this.actorKey() === key) this.forceBotAct(seat, key, 'tempo esgotado');
      }, Math.max(0, end - Date.now())),
    );
  }

  /** Fala própria do rival (cadeira 1). */
  private rivalSay(kind: keyof Rival['lines'], delay = 0, prob = 1) {
    const r = this.cfg.rival;
    if (!r || this.cfg.boss || this.rng() > prob) return;
    const text = pick(r.lines[kind], this.rng);
    this.later(delay, () => {
      this.engine.chat(1, text);
      this.processSocial();
      this.emit();
    });
  }

  dispose() {
    this.disposed = true;
    if (this.watchdog) clearInterval(this.watchdog);
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    this.clearTurnTimers();
    if (this.handTimer) clearTimeout(this.handTimer);
    this.listeners.clear();
  }

  subscribe(fn: (s: UiState) => void): () => void {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => this.listeners.delete(fn);
  }

  private later(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (!this.disposed) fn();
    }, Math.max(0, ms));
    this.timers.add(t);
  }

  private get turnMs() {
    return (this.cfg.turnSeconds ?? (this.cfg.settings.turnTimer || 12)) * 1000;
  }

  snapshot(): UiState {
    const now = Date.now();
    this.bubbles = this.bubbles.filter((b) => b.until > now);
    if (this.banner && this.banner.until < now) this.banner = null;
    const view = this.engine.getViewFor(this.me);
    return {
      view,
      players: this.players,
      bubbles: this.bubbles.slice(),
      banner: this.banner,
      thinking: this.thinking,
      hint: this.hint,
      holdRound: this.holdRound,
      turn: this.turn,
      deal: this.deal,
      dealing: !!this.deal && now < this.deal.end,
      paused: this.paused,
      showPartners: now < this.showPartnersUntil,
      revealWindow: this.revealOpen && view.legal.canReveal,
      summary: this.summary,
      toast: this.toast,
      notice: this.notice,
      waitingHost: this.waitingHost,
      stuck: this.stuck,
      online: this.role !== 'local',
      openingEnd: this.openingUntil > Date.now() ? this.openingUntil : 0,
    };
  }

  private emit() {
    if (this.disposed) return;
    const s = this.snapshot();
    for (const l of this.listeners) l(s);
    if (this.role === 'host') this.publishRemote();
  }

  private bubble(seat: Seat, text: string, kind: Bubble['kind'], ms = 3000, sig?: SignalType, sigCount?: number) {
    this.bubbles = this.bubbles.filter((b) => !(b.seat === seat && b.kind === kind));
    this.bubbles = this.bubbles.filter((b) => !(sig && b.seat === seat && b.sig === sig));
    this.bubbles.push({ id: ++this.idc, seat, text, kind, sig, sigCount, until: Date.now() + ms });
    this.later(ms + 50, () => this.emit());
  }

  private showToast(text: string, ms = 2600) {
    const id = ++this.idc;
    this.toast = { id, text };
    this.later(ms, () => {
      if (this.toast?.id === id) {
        this.toast = null;
        this.emit();
      }
    });
  }

  // ------------------------------------------------------------- pausa

  setPaused(p: boolean) {
    // online: o menu de pausa não para a mesa dos outros
    if (this.role !== 'local') return;
    this.setPausedInternal(p);
  }

  private setPausedInternal(p: boolean) {
    if (this.paused === p || this.summary) return;
    this.paused = p;
    if (p) {
      this.clearTurnTimers();
      this.turn = null;
      this.thinking = null;
      this.botBusyKey = null;
    } else {
      // online: o anel recomeça do zero ao voltar
      if (this.role === 'host' && this.turn) this.turn = { ...this.turn, start: Date.now() };
      this.pump();
    }
    this.emit();
  }

  // ------------------------------------------------------------- fluxo

  private actorKey(): string {
    // votos e mãos mostradas não trocam a vez (nem reiniciam o anel)
    const v = this.engine.getViewFor(this.me);
    let seq = 0;
    for (let i = v.log.length - 1; i >= 0; i--) {
      const t = v.log[i].ev.type;
      if (t !== 'vote' && t !== 'reveal') {
        seq = v.log[i].seq;
        break;
      }
    }
    return `${v.handNo}:${seq}:${this.engine.phase}:${this.engine.actor()}`;
  }

  private pump() {
    if (this.disposed) return;
    if (this.role !== 'client' && this.openingUntil > Date.now()) {
      this.emit();
      return;
    }
    if (this.role === 'client') {
      this.emit();
      return;
    }
    this.emit();
    if (this.paused) return;
    const e = this.engine;
    if (e.phase === 'gameOver') {
      this.finalizeHand();
      this.finish(false);
      return;
    }
    if (e.phase === 'handEnd') {
      this.scheduleNextHand();
      return;
    }
    const now = Date.now();
    if (now < this.holdUntil) {
      this.later(this.holdUntil - now + 10, () => this.pump());
      return;
    }
    const actor = e.actor();
    if (actor === null) return;
    const key = this.actorKey();
    if (!this.turn || this.turn.key !== key) {
      this.clearTurnTimers();
      this.turn = { key, seat: actor, start: now, duration: this.turnMs };
      this.emit();
      if (e.phase === 'truco') this.startVoting();
    }
    if (actor === this.me) {
      this.prepareHumanTurn(key);
      return;
    }
    if (this.isRemoteHuman(actor)) {
      // jogador de outro aparelho: o dono controla o tempo e joga por ele se esgotar
      if (this.turnTimers.length === 0) this.setupHumanTimer(key, actor);
      return;
    }
    if (this.turnTimers.length === 0 && !this.cfg.tutorial) this.setupBotTimer(key, actor);
    if (this.botBusyKey === key) return;
    this.botBusyKey = key;
    void this.botTurn(actor, key);
  }

  private scheduleNextHand() {
    if (this.handTimer) return;
    this.clearTurnTimers();
    this.turn = null;
    this.revealOpen = true;
    this.nextHandAt = Date.now() + HAND_END_MS;
    this.botReveals();
    const tick = () => {
      this.handTimer = null;
      if (this.disposed) return;
      if (this.paused) {
        this.handTimer = setTimeout(tick, 400);
        return;
      }
      const left = this.nextHandAt - Date.now();
      if (left > 0) {
        this.handTimer = setTimeout(tick, left);
        return;
      }
      this.revealOpen = false;
      this.finalizeHand();
      this.holdRound = null;
      this.engine.startNextHand();
      this.onHandStart();
      this.processLog();
      this.pump();
    };
    this.handTimer = setTimeout(tick, HAND_END_MS);
    this.emit();
  }

  private sleep(ms: number) {
    return new Promise<void>((r) => this.later(ms, r));
  }

  private stillValid(key: string) {
    return !this.disposed && !this.paused && this.actorKey() === key;
  }

  /** Vez do bot com proteção: erro na decisão → registra e faz a jogada automática básica. */
  private async botTurn(seat: Seat, key: string) {
    try {
      await this.botTurnInner(seat, key);
    } catch (err) {
      this.logError(`erro na vez do bot ${seat}`, err);
      if (this.botBusyKey === key) this.botBusyKey = null;
      this.thinking = null;
      this.forceBotAct(seat, key, 'erro');
    }
  }

  private async botTurnInner(seat: Seat, key: string) {
    const t0 = this.turn?.start ?? Date.now();
    const e = this.engine;
    // quem decide o truco espera os votos do time (o humano tem até perto do fim do anel)
    if (e.phase === 'truco') {
      const humanVoter = this.players.some((p) => p.human && !this.isBot(p.seat) && this.engine.getViewFor(p.seat).legal.canVote);
      const limit = t0 + Math.min(this.turnMs - 2500, humanVoter ? this.turnMs - 2500 : 4300);
      while (Date.now() < limit) {
        await this.sleep(200);
        if (!this.stillValid(key)) return this.releaseBot(key);
        const votes = this.engine.getViewFor(seat).votes;
        const need = this.teamVoters(teamOf(seat), seat);
        if (need.every((s) => votes.some((v) => v.seat === s))) break;
      }
    }
    const view = this.engine.getViewFor(seat);
    let d: BotDecision;
    try {
      d = await botClient.decide({
        view,
        params: { level: this.cfg.bossLevel && teamOf(seat) === 1 ? this.cfg.bossLevel : this.cfg.level, aggressive: this.cfg.aggressive, style: this.styleOf(seat) },
        seed: Math.floor(this.rng() * 2 ** 31),
        profile: this.profile,
        humanSeat: this.me,
      });
    } catch (err) {
      this.logError(`decisão do bot ${seat} falhou`, err);
      d = { action: fallbackAction(view), reason: '' };
    }
    if (!this.stillValid(key)) return this.releaseBot(key);
    // ritmo: rápido no óbvio, mais lento no difícil, demora sarcástica de vez em quando
    let delay = this.thinkDelay(d.think ?? 'normal');
    const r = this.rng();
    // pedir truco: pensa pelo menos 1,5 s; responder (aceitar, correr, aumentar, mão de 11): 2–4 s
    if (d.action.type === 'truco') delay = Math.max(delay, 1500 + r * 1300);
    else if (view.phase === 'truco' || d.action.type === 'mao11') delay = 2000 + r * 2000;
    let sarcastic = false;
    if (
      d.action.type === 'play' &&
      (d.p ?? 0) >= 0.97 &&
      !this.sarcUsed &&
      (view.truco.value >= 6 || (view.scores[0] >= 9 && view.scores[1] >= 9)) &&
      sarcasmReady() &&
      players0Opp(seat) &&
      (isTop(this.cfg.level) || this.cfg.level === 'dificil') &&
      this.rng() < (isTop(this.cfg.level) ? 0.35 : 0.2) &&
      !this.cfg.tutorial
    ) {
      sarcastic = true;
      this.sarcUsed = true;
      sarcasmUse();
      delay = this.turnMs - 1400;
    }
    delay = Math.min(delay, this.turnMs - 1000);
    const waitStart = Math.max(0, 350 - (Date.now() - t0));
    await this.sleep(waitStart);
    if (!this.stillValid(key)) return this.releaseBot(key);
    this.thinking = seat;
    this.emit();
    await this.sleep(Math.max(0, t0 + delay - Date.now()));
    if (!this.stillValid(key)) return this.releaseBot(key);
    this.thinking = null;
    if (sarcastic) this.botChat(seat, pick(['medo', 'deZap', 'trucoEtruco'], this.rng), true);
    for (const c of d.chat ?? []) this.botChat(seat, c, true);
    try {
      this.engine.act(seat, d.action);
    } catch (err) {
      this.logError(`jogada inválida do bot ${seat} (${JSON.stringify(d.action)})`, err);
      try {
        this.engine.act(seat, fallbackAction(this.engine.getViewFor(seat)));
      } catch (err2) {
        this.logError('jogada básica do bot também falhou', err2);
      }
    }
    this.botBusyKey = null;
    this.afterAction();

    const myTeam = this.myTeam;
    function players0Opp(s: Seat) {
      return teamOf(s) !== myTeam;
    }
  }

  private releaseBot(key: string) {
    if (this.botBusyKey === key) this.botBusyKey = null;
    this.thinking = null;
    if (!this.disposed && !this.paused) this.pump();
  }

  private thinkDelay(t: 'quick' | 'normal' | 'hard'): number {
    const r = this.rng();
    // jogada óbvia 0,8–1,5 s; normal 1,2–3 s; decisão difícil 2,5–5 s
    if (t === 'quick') return 800 + r * 700;
    if (t === 'hard') return 2500 + r * 2500;
    return 1200 + r * 1800;
  }

  private teamVoters(team: 0 | 1, responder: Seat): Seat[] {
    const out: Seat[] = [];
    for (let s = 0; s < this.numPlayers; s++) if (teamOf(s) === team && s !== responder) out.push(s);
    return out;
  }

  /** Bots do time trucado votam (com honestidade) logo que o pedido aparece. */
  private startVoting() {
    const v = this.engine.getViewFor(this.me);
    const pend = v.truco.pending;
    if (!pend || this.numPlayers === 2) return;
    const team = (1 - pend.byTeam) as 0 | 1;
    const vkey = `${v.handNo}:${pend.value}:${pend.bySeat}`;
    for (const seat of this.teamVoters(team, pend.responder)) {
      if (!this.isBot(seat)) continue;
      const k = `${vkey}:${seat}`;
      if (this.votedKey.has(k)) continue;
      this.votedKey.add(k);
      this.later(700 + this.rng() * 800, () => {
        const bv = this.engine.getViewFor(seat);
        if (!this.isBot(seat) || !bv.legal.canVote || bv.truco.pending?.value !== pend.value) return;
        this.engine.vote(seat, botVote(bv));
        this.processLog();
        this.emit();
      });
    }
  }

  private afterAction() {
    this.processLog();
    this.pump();
  }

  private onHandStart(skipAnim = false) {
    const v = this.engine.getViewFor(this.me);
    this.lastHandSeen = v.handNo;
    this.hint = null;
    this.handFlags = {
      humanAsked: false,
      humanInitial: this.engine.initialHandOf(this.me),
      ferro: v.ferro,
      mao11Played: false,
      finalized: false,
    };
    const n = this.numPlayers;
    const now = Date.now();
    const order: Seat[] = [];
    for (let c = 0; c < 3; c++) for (let i = 1; i <= n; i++) order.push((v.dealer + i) % n);
    const fast = this.cfg.fastDeal || skipAnim;
    const shuffleMs = fast ? 0 : SHUFFLE_MS;
    const perCardMs = fast ? 0 : DEAL_MS / order.length;
    const viraAt = now + shuffleMs + perCardMs * order.length;
    const two = !!v.vira.rule?.second; // pedido 179: a 2ª vira vira depois da 1ª
    const end = viraAt + (fast ? 0 : VIRA_MS + LOOK_MS + (two ? 550 : 0));
    this.deal = { handNo: v.handNo, start: now, shuffleMs, perCardMs, order, viraAt, end };
    this.holdUntil = end;
    if (!fast) {
      sound.play('shuffle');
      this.later(shuffleMs * 0.5, () => sound.play('shuffle'));
      order.forEach((_, k) => this.later(shuffleMs + k * perCardMs, () => sound.play('deal')));
      this.later(viraAt - now, () => sound.play('card'));
      if (two) this.later(viraAt - now + 550, () => sound.play('card'));
      // kit lendário: som próprio quando a manilha chega na mão
      if (this.legendKit(this.me) && v.hand.some((c) => c && isManilha(c, v.vira))) this.later(viraAt - now + 350, () => sound.play('legend'));
    }
    this.later(end - now + 20, () => {
      this.emit();
      if (v.ferro) this.showToast('MÃO DE FERRO! Todos jogam às cegas');
      else if (v.mao11Team !== null)
        this.showToast(v.mao11Team === v.team ? 'Mão de 11! Decida: jogar ou correr' : 'Mão de 11 dos adversários');
      if (v.mao11Team === v.team && v.partnerHands.length) this.showPartnersUntil = Date.now() + 6000;
    });
    // bots sinalizam ao parceiro depois de ver as cartas
    if (n > 2 && !v.ferro && this.role !== 'client') {
      for (const p of this.players) {
        if (!this.isBot(p.seat)) continue;
        let sigs = openingSignals(this.engine.getViewFor(p.seat), this.cfg.level, this.rng);
        // fantasma: sinaliza tanto quanto o amigo costuma sinalizar
        if (p.ghost && this.cfg.ghost && this.rng() > this.cfg.ghost.style.signals) sigs = [];
        sigs.forEach((sig, i) => {
          this.later(end - now + 500 + i * 500 + this.rng() * 800, () => {
            if (this.engine.handNo !== v.handNo || this.engine.phase === 'handEnd') return;
            if (this.engine.signalsLeft(p.seat) <= 0 || !this.isBot(p.seat)) return;
            this.engine.signal(p.seat, sig);
            this.processSocial();
            this.emit();
          });
        });
      }
    }
  }

  // ------------------------------------------------------------- humano

  private prepareHumanTurn(key: string) {
    const v = this.engine.getViewFor(this.me);
    if (this.turnTimers.length === 0) this.setupHumanTimer(key);
    if (this.cfg.settings.hints && this.cfg.stake === null && !v.ferro && !this.hint) void this.computeHint(key);
  }

  private clearTurnTimers() {
    for (const t of this.turnTimers) clearTimeout(t);
    this.turnTimers = [];
  }

  private setupHumanTimer(key: string, seat: Seat = this.me) {
    if (this.cfg.tutorial || !this.turn) return;
    const end = this.turn.start + this.turn.duration;
    const now = Date.now();
    if (seat === this.me)
      for (let s = 5; s >= 1; s--) {
        const at = end - s * 1000;
        if (at > now) this.turnTimers.push(setTimeout(() => sound.play('tick'), at - now));
      }
    // convidado: quem joga no tempo esgotado é o dono da sala
    if (this.role === 'client') return;
    this.turnTimers.push(
      setTimeout(() => {
        this.turnTimers = [];
        if (!this.stillValid(key)) return;
        this.autoAct(seat);
      }, Math.max(0, end - now)),
    );
  }

  /**
   * Tempo esgotado: jogada básica certa (parceiro vencendo → a mais fraca; carta que vence → a menor
   * que vence; nenhuma → a mais fraca). No truco: segue o voto do parceiro; sem voto, aceita com mão forte.
   */
  private autoAct(seat: Seat = this.me) {
    const v = this.engine.getViewFor(seat);
    const mine = seat === this.me;
    const act = (a: Action) => (mine ? this.humanAct(a) : this.actAs(seat, a));
    if (v.legal.mustRespond) {
      const count: Record<TrucoVote, number> = { run: 0, accept: 0, raise: 0 };
      for (const vt of v.votes) if (vt.seat !== seat) count[vt.vote]++;
      let choice: TrucoVote;
      if (count.run + count.accept + count.raise > 0) {
        choice = count.accept + count.raise > count.run ? (count.raise > count.accept && v.legal.canRaise ? 'raise' : 'accept') : 'run';
      } else choice = quickStrength(v) >= 0.55 ? 'accept' : 'run';
      if (choice === 'run' && !v.legal.canRun) choice = 'accept';
      if (mine) this.showToast('Tempo esgotado');
      act({ type: choice });
    } else if (v.legal.mao11Decision) {
      if (mine) this.showToast('Tempo esgotado');
      act({ type: 'mao11', play: quickStrength(v) >= 0.6 });
    } else if (v.legal.canPlay) {
      if (mine) this.showToast('Tempo esgotado: jogada automática');
      act({ type: 'play', index: basicPlay(blindView(v)) });
    }
  }

  /** Jogada por outra cadeira humana (dono da sala aplicando a ação de um convidado). */
  private actAs(seat: Seat, action: Action) {
    if (this.disposed || this.paused || this.engine.actor() !== seat) return;
    if (this.deal && Date.now() < this.deal.end) return;
    try {
      this.engine.act(seat, action);
    } catch {
      return;
    }
    this.clearTurnTimers();
    if (action.type === 'play') this.holdUntil = 0;
    this.afterAction();
  }

  private async computeHint(key: string) {
    const v = this.engine.getViewFor(this.me);
    const d = await botClient.decide({ view: v, params: { level: 'dificil' }, seed: 12345 });
    if (!this.stillValid(key)) return;
    let reason = d.reason;
    if (d.action.type === 'truco') reason = `Peça ${valueName(v.legal.trucoValue ?? 3, v.variant.trucoLadder)}! ${d.reason}`.replace(/: peça (truco|aumento)$/, '');
    if (d.action.type === 'accept') reason = `Aceite: ${reason}`;
    if (d.action.type === 'run') reason = `Corra: ${reason}`;
    if (d.action.type === 'raise') reason = `Aumente! ${reason}`;
    if (d.action.type === 'mao11') reason = d.action.play ? 'Jogue a mão de 11' : 'Melhor correr desta mão de 11';
    this.hint = { index: d.action.type === 'play' ? d.action.index : null, action: d.action, reason };
    this.emit();
  }

  humanAct(action: Action) {
    if (this.disposed || this.paused || this.openingUntil > Date.now() || this.engine.actor() !== this.me) return;
    if (this.deal && Date.now() < this.deal.end) return;
    if (this.role === 'client') {
      this.send({ t: 'act', action });
      this.clearTurnTimers();
      this.hint = null;
      this.emit();
      return;
    }
    try {
      this.engine.act(this.me, action);
    } catch {
      return;
    }
    this.clearTurnTimers();
    this.hint = null;
    if (action.type === 'play') this.holdUntil = 0;
    this.afterAction();
  }

  /** Voto do humano no truco (quando quem decide é um bot do time). */
  humanVote(vote: TrucoVote) {
    if (this.openingUntil > Date.now()) return;
    const v = this.engine.getViewFor(this.me);
    if (!v.legal.canVote) return;
    if (this.role === 'client') {
      this.send({ t: 'vote', vote });
      sound.play('click');
      return;
    }
    try {
      this.engine.vote(this.me, vote);
    } catch {
      return;
    }
    sound.play('click');
    this.processLog();
    this.emit();
  }

  /** Bots mostram a mão às vezes (zoeira): depois de um blefe que fez o adversário correr, ou com manilha guardada. */
  private botReveals() {
    if (this.cfg.tutorial) return;
    const log = this.engine.getViewFor(this.me).log;
    const end = [...log].reverse().find((l) => l.ev.type === 'handEnd')?.ev;
    if (!end || end.type !== 'handEnd') return;
    const res = end.result as { winnerTeam?: number; reason?: string };
    for (const p of this.players) {
      if (!this.isBot(p.seat) || res.winnerTeam !== p.team) continue;
      const v = this.engine.getViewFor(p.seat);
      if (!v.legal.canReveal) continue;
      // pedido 35: raro — 1 a cada 3 partidas por bot, nunca em mãos seguidas, chance baixa
      if (!revealMemory.canReveal(p.name) || this.lastRevealHand === v.handNo - 1) continue;
      const left = v.hand.filter((c): c is Card => !!c);
      const strong = left.some((c) => isManilha(c, v.vira) || c.rank === '3');
      const bluff = res.reason === 'run' && !strong;
      if (!bluff && !strong) continue;
      const lvl = this.cfg.bossLevel && p.team === 1 ? this.cfg.bossLevel : this.cfg.level;
      if (this.rng() >= revealChance(bluff ? 'bluff' : 'strong', personaOf(p.name), lvl)) continue;
      this.engine.revealHand(p.seat);
      revealMemory.used(p.name);
      this.lastRevealHand = v.handNo;
      this.bubble(p.seat, bluff ? 'Era blefe!' : 'Olha o que eu tinha', 'action', REVEAL_EXTRA_MS);
      this.nextHandAt = Math.max(this.nextHandAt, Date.now() + REVEAL_EXTRA_MS);
      break; // no máximo um por mão
    }
  }

  /** "Mostrar a mão" no fim da mão: cartas que sobraram ficam públicas. */
  revealHand() {
    const v = this.engine.getViewFor(this.me);
    if (!v.legal.canReveal || !this.revealOpen) return;
    if (this.role === 'client') {
      this.send({ t: 'reveal' });
      sound.play('card');
      return;
    }
    this.engine.revealHand(this.me);
    this.bubble(this.me, 'Olha o que eu tinha', 'action', REVEAL_EXTRA_MS);
    sound.play('card');
    this.nextHandAt = Math.max(this.nextHandAt, Date.now() + REVEAL_EXTRA_MS);
    this.processLog();
    this.emit();
  }

  sendSignal(type: SignalType) {
    if (this.numPlayers === 2 || this.engine.signalsLeft(this.me) <= 0) return;
    if (this.role === 'client') {
      this.send({ t: 'signal', type });
      this.ev.signals++;
      sound.play('signal');
      return;
    }
    this.engine.signal(this.me, type);
    this.ev.signals++;
    sound.play('signal');
    this.processSocial();
    this.emit();
  }

  sendChat(id: string) {
    if (this.role === 'client') {
      this.send({ t: 'chat', id });
      sound.play('chat');
      return;
    }
    this.chatFrom(this.me, id);
    sound.play('chat');
  }

  /** Mensagem de um humano (deste aparelho ou de um convidado): bots do time e adversários reagem. */
  private chatFrom(from: Seat, id: string) {
    this.engine.chat(from, id);
    this.processSocial();
    this.emit();
    const v = this.engine.getViewFor(from);
    const partners = this.botsOf(teamOf(from));
    if (id === 'tem' && partners.length) {
      for (const p of partners) {
        if (this.cfg.level === 'facil' && this.rng() < 0.4) continue;
        this.later(800 + this.rng() * 600, () => {
          if (this.engine.handNo !== v.handNo) return;
          if (!this.isBot(p.seat)) return;
          for (const sig of bestSignals(this.engine.getViewFor(p.seat))) if (this.engine.signalsLeft(p.seat) > 0) this.engine.signal(p.seat, sig);
          this.processSocial();
          this.emit();
        });
      }
    }
    this.reactToHuman(id, from);
  }

  /** Chat em tempo real: no máximo uma resposta de bot por mensagem, em 0,5–2 s. */
  private reactToHuman(id: string, from: Seat = this.me) {
    if (this.cfg.tutorial) return;
    const hand = this.engine.handNo;
    const partners = this.botsOf(teamOf(from)).filter((p) => p.seat !== from);
    const opp = this.botsOf(1 - teamOf(from));
    const strongOf = (seat: Seat) => quickStrength(this.engine.getViewFor(seat)) > 0.5;
    let who: Seat | undefined;
    let reply: string | undefined;
    const partner = partners.length ? pick(partners, this.rng).seat : undefined;
    const enemy = opp.length ? pick(opp, this.rng).seat : partner;
    if (enemy === undefined) return;
    const provoca = ['medo', 'desceAi', 'vemPau', 'trucoEtruco', 'ladrao', 'correNao'];
    const ph = PHRASE_BY_ID[id];
    switch (id) {
      case 'eufaco':
      case 'deixa':
        if (partner !== undefined && this.rng() < 0.5) { who = partner; reply = 'rVai'; }
        else { who = enemy; reply = strongOf(enemy) ? 'rDesceEntao' : 'rVeremos'; }
        break;
      case 'faz': {
        // responde quem ainda joga nesta rodada; "Não dá" só se nenhuma carta vencer a mesa
        const v0 = this.engine.getViewFor(from);
        const played = new Set(v0.rounds[v0.rounds.length - 1]?.plays.map((p) => p.seat) ?? []);
        const yet = partners.filter((p) => !played.has(p.seat));
        const p2 = yet.length ? pick(yet, this.rng).seat : partner;
        if (p2 !== undefined) { who = p2; reply = canMakeRound(this.engine.getViewFor(p2)) ? 'eufaco' : 'naoDa'; }
        break;
      }
      case 'pedeTruco':
        if (partner !== undefined) { who = partner; reply = strongOf(partner) ? 'rFechou' : 'naoDa'; }
        break;
      case 'naoPede': case 'maior': case 'baixo': case 'aceita': case 'corre':
        if (partner !== undefined) { who = partner; reply = 'rFechou'; }
        break;
      case 'nada':
        if (partner !== undefined) { who = partner; reply = strongOf(partner) ? 'rConfio' : 'foiMal'; }
        else { who = enemy; reply = 'rHaha'; }
        break;
      case 'foiMal':
        if (partner !== undefined) { who = partner; reply = 'rTranquilo'; }
        break;
      case 'boa':
        who = partner ?? enemy; reply = 'rValeu';
        break;
      case 'gg':
        who = enemy; reply = 'gg';
        break;
      case 'sorte':
        who = enemy; reply = 'rSorteNao';
        break;
      case 'tem':
        break; // o parceiro responde com sinais
      default:
        if (provoca.includes(id) || ph?.kind === 'zoeira') {
          who = enemy;
          reply = strongOf(enemy) ? pick(['desce', 'podePedir', 'vemPau', 'rDesceEntao'], this.rng) : pick(['correNao', 'sorte', 'trucoEtruco', 'rCalma', 'rHaha'], this.rng);
        }
    }
    if (who === undefined || !reply) return;
    const seat = who;
    const text = reply;
    this.later(500 + this.rng() * 1500, () => {
      if (this.engine.handNo !== hand && !['gg', 'rValeu'].includes(text)) return;
      this.botChat(seat, text, true);
    });
  }

  /** Reação de um adversário quando você pede truco/seis/nove/doze. */
  private reactToHumanTruco(value: number, from: Seat = this.me) {
    if (this.cfg.tutorial || this.rng() > 0.65) return;
    const opp = this.botsOf(1 - teamOf(from));
    if (!opp.length) return;
    const seat = pick(opp, this.rng).seat;
    const strong = quickStrength(this.engine.getViewFor(seat)) > 0.55;
    const reply = strong ? pick(value >= 9 ? ['vemPau', 'rDesceEntao'] : ['vemPau', 'podePedir', 'rTremeu'], this.rng) : pick(['rBlefe', 'rCalma', 'rPensa'], this.rng);
    this.later(500 + this.rng() * 1500, () => this.botChat(seat, reply, true));
  }

  /** Abandonar a partida (no Apostado conta como derrota). */
  quit() {
    if (this.role === 'client') this.send({ t: 'quit' });
    this.finish(true);
  }

  // ------------------------------------------------------------- chat dos bots

  /** Pedido 208: o fantasma troca metade das falas por frases dos pacotes que o amigo tem (mesmo tipo de frase).
   *  Pedido 211: vale também para chefões, rivais e bots com frases de evento.
   *  Escolha fixa pela mão e pela fala (sem usar o sorteio da partida, para o duelo continuar igual dos dois lados). */
  private ghostPhrase(seat: Seat, id: string): string {
    const look = this.players[seat]?.look;
    const packs = look?.phrases?.map((p) => p.replace('phrases:', ''));
    const base = PHRASE_BY_ID[id];
    if (!packs?.length || !base || base.bot) return id;
    const n = this.players.length;
    const opts = PHRASES.filter((p) => p.pack && packs.includes(p.pack) && p.kind === base.kind && (n > 2 || !p.team));
    if (!opts.length) return id;
    let h = this.engine.handNo * 31;
    for (const ch of id) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    return h % 2 === 0 ? opts[h % opts.length].id : id;
  }

  private botChat(seat: Seat, id: string, force = false, prob = 1) {
    // nunca fala por um humano; no convidado quem faz os bots falarem é o dono
    if (this.role === 'client' || !this.isBot(seat)) return;
    if (this.cfg.tutorial && !['naoDa'].includes(id)) return;
    const now = Date.now();
    const zoeira = !['naoDa', 'aceita', 'corre'].includes(id);
    if (zoeira && !force) {
      const last = this.lastZoeira.get(seat) ?? 0;
      if (now - last < 20000) return;
      const lvlBoost = isTop(this.cfg.level) ? 1 : this.cfg.level === 'dificil' ? 0.8 : 0.6;
      if (this.rng() > prob * lvlBoost) return;
    }
    if (zoeira) this.lastZoeira.set(seat, now);
    id = this.ghostPhrase(seat, id);
    this.engine.chat(seat, id);
    this.processSocial();
    this.emit();
  }

  private processSocial() {
    const v = this.engine.getViewFor(this.me);
    const newSig: SignalEvent[] = v.signals.filter((s) => s.t > this.lastSignalT);
    const newChat: ChatEvent[] = v.chat.filter((c) => c.t > this.lastChatT);
    for (const s of newSig) {
      this.lastSignalT = Math.max(this.lastSignalT, s.t);
      const count = v.signals.filter((x) => x.seat === s.seat && x.type === s.type && x.handNo === s.handNo && x.t <= s.t).length;
      const combo = s.type === 'nada' && v.signals.some((x) => x.seat === s.seat && x.handNo === s.handNo && x.type !== 'nada');
      // pedido 84: sinais em fila — cada um fica pelo menos SIG_MIN_MS na tela antes do próximo
      const label = combo ? 'Carta fraca' : SIGNAL_LABEL[s.type];
      const show = () => {
        if (s.seat !== this.me) {
          this.bubble(s.seat, label, 'signal', 3000, s.type, count);
          sound.play('signal');
        } else this.bubble(s.seat, label, 'signal', 1800, s.type, count);
      };
      const now = Date.now();
      const at = Math.max(now, this.sigQueueAt.get(s.seat) ?? 0);
      this.sigQueueAt.set(s.seat, at + SIG_MIN_MS);
      if (at <= now) show();
      else
        this.later(at - now, () => {
          show();
          this.emit();
        });
    }
    for (const c of newChat) {
      this.lastChatT = Math.max(this.lastChatT, c.t);
      this.bubble(c.seat, phraseText(c.phrase), 'chat', 3200);
      if (c.seat !== this.me) sound.play('chat');
    }
  }

  // ------------------------------------------------------------- eventos

  /** Pedido 176: a vira apareceu ou mudou → bots parceiros podem sinalizar de novo com a informação nova. */
  private viraSig = '';
  private checkViraChange(v: PlayerView) {
    if (this.numPlayers === 2 || v.ferro || this.role === 'client' || v.variant?.noSignals) return;
    if (!v.variant?.hiddenVira && !v.variant?.rotatingVira) return;
    const sig = `${v.handNo}|${v.viraHidden ? 'x' : `${v.vira.rank}${v.vira.suit}`}`;
    const prev = this.viraSig;
    this.viraSig = sig;
    if (!prev || prev === sig || !prev.startsWith(`${v.handNo}|`) || v.viraHidden || v.phase === 'handEnd') return;
    const hand = v.handNo;
    for (const p of this.players) {
      if (!this.isBot(p.seat)) continue;
      if (this.cfg.level === 'facil' && this.rng() < 0.5) continue;
      this.later(700 + this.rng() * 900, () => {
        if (this.engine.handNo !== hand || this.engine.phase === 'handEnd' || !this.isBot(p.seat)) return;
        for (const sg of resignals(this.engine.getViewFor(p.seat))) if (this.engine.signalsLeft(p.seat) > 0) this.engine.signal(p.seat, sg);
        this.processSocial();
        this.emit();
      });
    }
  }

  private processLog() {
    const v = this.engine.getViewFor(this.me);
    this.checkViraChange(v);
    const fresh = v.log.filter((l) => l.seq > this.lastSeq);
    for (const le of fresh) {
      this.lastSeq = le.seq;
      this.onEvent(le, v);
    }
    this.processSocial();
  }

  private onEvent(le: LoggedEvent, v: PlayerView) {
    const ev = le.ev;
    const s = this.st as Required<typeof this.st>;
    switch (ev.type) {
      case 'play':
        sound.play('card');
        if (ev.card && isManilha(ev.card, v.vira) && this.legendKit(ev.seat)) sound.play('legend');
        this.holdUntil = Math.max(this.holdUntil, Date.now() + AFTER_PLAY_MS);
        break;
      case 'truco':
      case 'raise': {
        if (ev.seat === 1 && this.cfg.rival) this.rivalSay('truco', 400, 0.5);
        const word = valueName(ev.value, v.variant.trucoLadder);
        // pedido 84: a animação/som seguem o pedido (TRUCO, SEIS…), não o valor da fase
        const step = stepValue(ev.value, v.variant.trucoLadder);
        // a animação toca primeiro, sozinha; só depois corre o tempo e aparece a resposta
        const reduced = this.cfg.settings.reducedEffects;
        const shout = this.players[ev.seat]?.look?.shout ?? 'shout:classico';
        // pedido 82: Fundador e Primeira Dama têm coreografia mais longa
        const extra = reduced ? 0 : { padrao: 0, fundador: 250, dama: 450 }[shoutStructure(itemById(shout))];
        const dur = (reduced ? 1000 : step >= 12 ? 2500 : step >= 9 ? 2100 : step >= 6 ? 1900 : 1500) + extra;
        this.banner = { id: ++this.idc, value: step, text: `${word}!`, seat: ev.seat, until: Date.now() + dur, shout };
        this.holdUntil = Math.max(this.holdUntil, Date.now() + dur);
        sound.shout(word, step, itemById(shout)?.sfx);
        const vib = step >= 12 ? [0, 1350, 80, 60, 80, 60, 300] : step >= 9 ? [200, 80, 300] : step >= 6 ? [120, 60, 120] : [0, 340, 70];
        sound.vibrate(vib);
        if (ev.seat === this.me) {
          s.trucosAsked++;
          this.handFlags.humanAsked = true;
          this.profile.trucoCalls++;
        }
        if (this.players[ev.seat]?.human && !this.isBot(ev.seat)) this.reactToHumanTruco(step, ev.seat);
        if (teamOf(ev.seat) !== this.myTeam) this.profile.trucoFaced++;
        this.later(dur + 50, () => this.emit());
        break;
      }
      case 'vote':
        break;
      case 'accept':
        this.bubble(ev.seat, ev.value === 3 ? 'Desce!' : 'Aceito!', 'action', 1800);
        if (ev.seat === this.me) s.trucosAccepted++;
        else if (teamOf(ev.seat) !== this.myTeam && this.lastChatFromHuman(['medo', 'desceAi'])) this.botChat(ev.seat, 'desce', false, 0.9);
        break;
      case 'run':
        this.bubble(ev.seat, 'Corri!', 'action', 1800);
        if (teamOf(ev.seat) === this.myTeam) {
          if (ev.seat === this.me) s.trucosRan++;
          this.profile.runs++;
          const opp = this.botsOf(1 - this.myTeam);
          if (opp.length) this.later(600, () => this.botChat(pick(opp, this.rng).seat, pick(['correNao', 'medo', 'ladrao'], this.rng), false, 0.5));
        }
        break;
      case 'fold':
        this.bubble(ev.seat, 'Fui ao baralho', 'action', 1800);
        break;
      case 'reveal':
        if (ev.seat !== this.me) this.bubble(ev.seat, 'Olha o que eu tinha', 'action', REVEAL_EXTRA_MS);
        break;
      case 'mao11Decision':
        this.bubble(ev.seat, ev.play ? 'Vamos jogar!' : 'Corremos', 'action', 2000);
        if (ev.team === this.myTeam && ev.play) {
          s.mao11Played++;
          this.handFlags.mao11Played = true;
        }
        break;
      case 'roundEnd': {
        this.holdRound = ev.round;
        this.holdUntil = Math.max(this.holdUntil, Date.now() + ROUND_END_MS);
        this.later(ROUND_END_MS + 20, () => {
          if (this.holdRound === ev.round && this.engine.phase !== 'handEnd') this.holdRound = null;
          this.emit();
        });
        if (ev.result === 'tie') sound.play('click');
        else sound.play(ev.result === this.myTeam ? 'roundWin' : 'roundLose');
        const r = v.rounds[ev.round];
        const humanPlay = r?.plays.find((p) => p.seat === this.me);
        if (ev.winnerSeat === this.me && humanPlay?.card && isZap(humanPlay.card, v.vira)) {
          s.zapWins++;
          this.ev.zapHand = v.handNo;
          if (ev.round === 2) this.unlock('zapHora');
        }
        if (ev.winnerSeat !== null && ev.winnerSeat !== this.me) {
          const bp = r?.plays.find((p) => p.seat === ev.winnerSeat);
          if (bp?.card && isZap(bp.card, v.vira)) this.botChat(ev.winnerSeat, 'deZap', false, 0.5);
        }
        break;
      }
      case 'handEnd': {
        const res = ev.result;
        const humanWon = res.winnerTeam === this.myTeam;
        this.holdRound = v.rounds.length - 1;
        let text = '';
        // pedido 145: quem correu/foi ao baralho não ganha aviso (o placar já mostra)
        if (res.winnerTeam === null) text = 'Empate! Ninguém pontua';
        else if (res.reason !== 'run' && res.reason !== 'mao11run' && res.reason !== 'fold')
          text = `${humanWon ? 'Ganhamos' : 'Perdemos'} a mão: ${humanWon ? '+' : ''}${res.points} ${humanWon ? 'pra nós' : 'pra eles'}`;
        if (text) this.showToast(text);
        this.ev.lastHand = v.handNo;
        {
          const sc = this.engine.getViewFor(this.me).scores;
          this.ev.maxDeficit = Math.max(this.ev.maxDeficit ?? 0, sc[1 - this.myTeam] - sc[this.myTeam]);
        }
        if (this.handFlags.humanAsked && humanWon) s.trucosAskedWon++;
        if (humanWon) {
          this.ev.handsWon++;
          if (res.points >= 3) this.ev.trucadaWon++;
          this.ev.bestHandWon = Math.max(this.ev.bestHandWon, res.points);
          if (res.points === 12) this.ev.doze12Won = (this.ev.doze12Won ?? 0) + 1;
        }
        if (humanWon && res.reason === 'rounds' && v.truco.value >= 3) {
          const weak = !this.handFlags.humanInitial.some((c) => isManilha(c, v.vira) || c.rank === '3');
          if (weak) this.unlock('blefe');
        }
        if (humanWon && res.points === 12) this.unlock('doze');
        if (humanWon && this.handFlags.ferro) this.unlock('sobrevivente');
        if (humanWon && this.handFlags.mao11Played) s.mao11Won++;
        if (res.winnerTeam !== null && res.winnerTeam !== this.myTeam && v.truco.value >= 3 && res.reason === 'rounds') {
          const opp = this.botsOf(1 - this.myTeam);
          if (opp.length) this.botChat(pick(opp, this.rng).seat, pick(['trucoEtruco', 'sorte', 'vemPau'], this.rng), false, 0.4);
        }
        break;
      }
      default:
        break;
    }
  }

  /**
   * Fecha a leitura do jogador na mão: só usa informação PÚBLICA
   * (cartas jogadas abertas + mão mostrada). Alimenta o histórico de blefes.
   */
  private finalizeHand() {
    if (this.handFlags.finalized) return;
    this.handFlags.finalized = true;
    const v = this.engine.getViewFor(this.me);
    const known: Card[] = [];
    for (const r of v.rounds) for (const p of r.plays) if (p.seat === this.me && p.card) known.push(p.card);
    const rev = v.revealed.find((r) => r.seat === this.me);
    if (rev) known.push(...rev.cards);
    const complete = known.length === 3;
    const m = (c: Card) => isManilha(c, v.vira);
    const pr = this.profile;
    pr.hands++;
    if (this.numPlayers > 2 && !v.variant?.noSignals) {
      pr.sigHands = (pr.sigHands ?? 0) + 1;
      pr.sigSent = (pr.sigSent ?? 0) + v.signals.filter((x) => x.seat === this.me && x.handNo === v.handNo).length;
    }
    if (complete) {
      const strong = known.some((c) => m(c) || c.rank === '3');
      if (this.handFlags.humanAsked) {
        pr.knownCalls++;
        if (!strong) pr.weakTrucoCalls++;
      }
      const said = v.chat.filter((c) => c.seat === this.me && c.handNo === v.handNo).map((c) => c.phrase);
      if (said.includes('nada')) {
        pr.chatClaims++;
        if (strong) pr.chatLies++;
      }
      // leitura do descarte: queimou alto e depois mostrou carta mais fraca = blefe pelo descarte
      const rest = new Map<number, Card[]>([[this.me, rev ? rev.cards : []]]);
      for (const r of readPlays(v, rest)) {
        if (r.seat !== this.me || r.kind !== 'above') continue;
        pr.burnObs = (pr.burnObs ?? 0) + 1;
        if (r.contradicted) pr.burnBluffs = (pr.burnBluffs ?? 0) + 1;
      }
      if (said.includes('deixa') || said.includes('eufaco')) {
        pr.chatClaims++;
        if (!known.some((c) => m(c) || c.rank === '3' || c.rank === '2')) pr.chatLies++;
      }
    }
    this.cfg.onProfile?.({ ...pr });
  }

  private lastChatFromHuman(ids: string[]): boolean {
    const v = this.engine.getViewFor(this.me);
    const mine = v.chat.filter((c) => c.seat === this.me && c.handNo === v.handNo);
    return mine.length > 0 && ids.includes(mine[mine.length - 1].phrase);
  }

  private legendKit(seat: number): boolean {
    const kit = this.players[seat]?.look?.kit;
    return !!kit && itemById(kit)?.rarity === 'lendario';
  }

  private unlock(id: string) {
    if (this.cfg.tutorial) return;
    this.cfg.onAchievement?.(id);
  }

  // ------------------------------------------------------------- online (pedido 54)

  private send(m: RemoteMsg) {
    const on = this.cfg.online;
    if (on?.role === 'client') on.send(m);
  }

  /** Dono da sala: publica para cada convidado só a visão da cadeira dele. */
  private publishRemote() {
    const on = this.cfg.online;
    if (on?.role !== 'host') return;
    const now = Date.now();
    const away = this.players.filter((p) => p.remote && p.away).map((p) => p.seat);
    for (const p of this.players) {
      if (!p.remote || p.gone) continue;
      const v = this.engine.getViewFor(p.seat);
      const snap: RemoteSnap = {
        v: { ...v, log: v.log.slice(-40) },
        turn: this.turn ? { key: this.turn.key, seat: this.turn.seat, start: this.turn.start, duration: this.turn.duration } : null,
        now,
        thinking: this.thinking,
        hostAway: this.paused,
        notice: this.notice,
        away,
        dealAge: this.deal ? now - this.deal.start : 99999,
        opening: this.openingUntil > now ? this.openingUntil - now : 0,
      };
      on.publish(p.seat, snap);
    }
  }

  /** Dono da sala: mensagem de um convidado. */
  remoteMsg(seat: Seat, m: RemoteMsg) {
    if (this.role !== 'host' || this.disposed || this.summary) return;
    const p = this.players[seat];
    if (!p?.remote || p.gone) return;
    // pedido 103: durante a abertura da mesa ninguém joga nem pede truco
    if (this.openingUntil > Date.now() && (m.t === 'act' || m.t === 'vote')) return;
    switch (m.t) {
      case 'act':
        if (p.away) return;
        this.actAs(seat, m.action);
        break;
      case 'vote': {
        if (!this.engine.getViewFor(seat).legal.canVote) return;
        try {
          this.engine.vote(seat, m.vote);
        } catch {
          return;
        }
        this.processLog();
        this.emit();
        break;
      }
      case 'chat':
        if (typeof m.id === 'string' && PHRASE_BY_ID[m.id]) this.chatFrom(seat, m.id);
        break;
      case 'signal':
        if (this.numPlayers === 2 || this.engine.signalsLeft(seat) <= 0) return;
        try {
          this.engine.signal(seat, m.type);
        } catch {
          return;
        }
        this.processSocial();
        this.emit();
        break;
      case 'reveal': {
        if (!this.revealOpen || !this.engine.getViewFor(seat).legal.canReveal) return;
        this.engine.revealHand(seat);
        this.nextHandAt = Math.max(this.nextHandAt, Date.now() + REVEAL_EXTRA_MS);
        this.processLog();
        this.emit();
        break;
      }
      case 'quit':
        this.setRemoteAway(seat, true, true);
        break;
    }
  }

  /** Dono da sala: um convidado caiu (bot joga por ele) ou voltou. `gone` = não volta mais. */
  setRemoteAway(seat: Seat, away: boolean, gone = false) {
    const p = this.players[seat];
    if (this.role !== 'host' || !p?.remote || p.gone || this.summary) return;
    if (p.away === away && !gone) return;
    p.away = away || gone;
    if (gone) p.gone = true;
    const out = this.players.filter((x) => x.remote && x.away);
    this.notice = out.length ? `${out.map((x) => x.name).join(', ')} ${out.length > 1 ? 'caíram' : 'caiu'}, bot jogando por ${out.length > 1 ? 'eles' : 'ele'}` : null;
    if (!away && !gone) this.showToast(`${p.name} voltou`);
    if (gone && !away) this.showToast(`${p.name} saiu da partida`);
    if (p.away && this.engine.actor() === seat) {
      // a vez era dele: o bot assume na hora
      this.clearTurnTimers();
      this.botBusyKey = null;
      this.turn = null;
    }
    this.pump();
  }

  /** Dono da sala minimizou/voltou: a mesa fica parada esperando. */
  setHostAway(away: boolean) {
    if (this.role !== 'host') return;
    this.setPausedInternal(away);
  }

  /** Convidado: o dono sumiu (sem sinal de vida). */
  setWaitingHost(w: boolean) {
    if (this.role !== 'client' || this.waitingHost === w) return;
    this.waitingHost = w;
    this.emit();
  }

  /** Convidado: nova visão publicada pelo dono. */
  applyRemote(snap: RemoteSnap) {
    if (this.role !== 'client' || this.disposed || this.summary) return;
    const re = this.engine as unknown as RemoteEngine;
    const first = this.lastHandSeen < 0;
    if (!first && snap.v.handNo !== re.view.handNo) {
      // fecha a mão anterior com a visão antiga
      this.finalizeHand();
      this.revealOpen = false;
      this.holdRound = null;
    }
    re.setView(snap.v);
    this.remoteSnap = snap;
    // pedido 103: abertura da mesa do dono — as cartas ainda não foram dadas; espera junto com ele
    if (first && (snap.opening ?? 0) > 0) {
      this.openingUntil = Date.now() + snap.opening!;
      this.notice = snap.notice;
      this.waitingHost = snap.hostAway;
      this.emit();
      return;
    }
    this.openingUntil = 0;
    for (const p of this.players) if (p.remote !== undefined || p.human) p.away = snap.away.includes(p.seat);
    this.notice = snap.notice;
    this.waitingHost = snap.hostAway;
    if (first || snap.v.handNo !== this.lastHandSeen) {
      this.onHandStart(first && snap.dealAge > SHUFFLE_MS + DEAL_MS);
    }
    this.processLog();
    if (snap.v.phase === 'handEnd') this.revealOpen = true;
    this.thinking = snap.thinking;
    const t = snap.turn;
    if (!t) {
      if (this.turn) this.clearTurnTimers();
      this.turn = null;
    } else if (!this.turn || this.turn.key !== t.key) {
      this.clearTurnTimers();
      this.turn = { key: t.key, seat: t.seat, start: Date.now() - (snap.now - t.start), duration: t.duration };
      if (t.seat === this.me && snap.v.phase !== 'handEnd') this.prepareHumanTurn(t.key);
    }
    if (snap.v.phase === 'gameOver') {
      this.finalizeHand();
      this.finish(false);
      return;
    }
    this.emit();
  }

  /** Convidado: a sala acabou sem resultado (dono caiu de vez): fim técnico, aposta devolvida. */
  endTechnical() {
    if (this.summary) return;
    this.finish(true, true);
  }

  private finish(aborted: boolean, technical = false) {
    if (this.summary) return;
    this.stuck = false;
    if (this.watchdog) clearInterval(this.watchdog);
    this.clearTurnTimers();
    this.turn = null;
    const v = this.engine.getViewFor(this.me);
    const won = !aborted && v.winnerTeam === this.myTeam;
    // placar sempre [nós, eles]
    const scores: [number, number] = this.myTeam === 0 ? v.scores : [v.scores[1], v.scores[0]];
    const rs = v.realScores ?? v.scores;
    const realScores: [number, number] = this.myTeam === 0 ? [rs[0], rs[1]] : [rs[1], rs[0]];
    const s = this.st as Required<typeof this.st>;
    const highlights: string[] = [];
    // pedido 73: destaques da partida primeiro
    if (won && (this.ev.maxDeficit ?? 0) >= 4) highlights.push(`Virada! Vocês chegaram a perder por ${this.ev.maxDeficit}`);
    if (won && this.ev.zapHand !== undefined && this.ev.zapHand === this.ev.lastHand) highlights.push('Zap na última mão');
    if (this.ev.bestHandWon >= 3) highlights.push(`Maior mão ganha: valendo ${this.ev.bestHandWon}`);
    if (s.trucosAsked) highlights.push(`Você trucou ${s.trucosAsked} ${s.trucosAsked === 1 ? 'vez' : 'vezes'} e ganhou ${s.trucosAskedWon}`);
    if (s.trucosAccepted) highlights.push(`Aceitou ${s.trucosAccepted} truco${s.trucosAccepted > 1 ? 's' : ''}`);
    if (s.trucosRan) highlights.push(`Correu ${s.trucosRan} ${s.trucosRan === 1 ? 'vez' : 'vezes'}`);
    if (s.zapWins) highlights.push(`Ganhou ${s.zapWins} rodada${s.zapWins > 1 ? 's' : ''} com o Zap`);
    if (s.mao11Played) highlights.push(`Mãos de 11: jogou ${s.mao11Played}, venceu ${s.mao11Won}`);
    this.summary = { won, scores, realScores, highlights, stats: { ...this.st }, aborted, events: { ...this.ev }, ...(technical ? { technical: true } : {}), ...(this.role !== 'local' ? { online: { technical } } : {}) };
    if (!aborted) {
      sound.play(won ? 'win' : 'lose');
      sound.vibrate(won ? [80, 60, 80] : 200);
      const winners = this.players.filter((p) => this.isBot(p.seat) && p.team === v.winnerTeam);
      if (this.cfg.rival && !this.cfg.boss) this.rivalSay(teamOf(1) === v.winnerTeam ? 'win' : 'lose', 300);
      else if (winners.length && !this.cfg.tutorial) this.botChat(winners[0].seat, 'gg', true);
    }
    this.cfg.onProfile?.({ ...this.profile });
    this.cfg.onFinish?.(this.summary);
    this.emit();
  }
}

function fallbackAction(v: PlayerView): Action {
  if (v.legal.mustRespond) return { type: 'accept' };
  if (v.legal.mao11Decision) return { type: 'mao11', play: true };
  return { type: 'play', index: 0 };
}

export function lowestIndex(v: PlayerView): number {
  let idx = 0;
  let best = Infinity;
  v.hand.forEach((c, i) => {
    if (!c) return;
    const s = strength(c, v.vira);
    if (s < best) {
      best = s;
      idx = i;
    }
  });
  return idx;
}
