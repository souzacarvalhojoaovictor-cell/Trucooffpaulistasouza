/**
 * Controlador da partida (camada de UI). Liga o motor, os bots (via worker),
 * os tempos de animação, o chat/sinais e as estatísticas.
 * Bots e UI só recebem PlayerView (engine.getViewFor).
 */
import { bestSignals, openingSignals, quickStrength, suggestResponse, type BotDecision, type Level } from '../bots/ai';
import { botClient } from '../bots/client';
import { phraseText } from '../bots/phrases';
import { sound } from '../audio/sound';
import { isManilha, isZap, strength, SUIT_SYMBOL, type Card } from '../engine/cards';
import { GameEngine } from '../engine/engine';
import { makeRng, pick, randomSeed, type Rng } from '../engine/rng';
import {
  teamOf,
  valueName,
  type Action,
  type ChatEvent,
  type GameConfig,
  type LoggedEvent,
  type OpponentProfile,
  type PlayerView,
  type Seat,
  type SignalEvent,
  type SignalType,
} from '../engine/types';
import { AVATARS } from './catalog';
import { drawBotNames } from './names';
import type { ModeKey, ModeStats, Settings } from './store';

export const HUMAN: Seat = 0;

export interface PlayerInfo {
  seat: Seat;
  name: string;
  avatar: string;
  human: boolean;
  team: 0 | 1;
}

export interface Bubble {
  id: number;
  seat: Seat;
  text: string;
  kind: 'signal' | 'chat' | 'action';
  until: number;
}

export interface Banner {
  id: number;
  text: string;
  seat: Seat;
  until: number;
}

export interface Hint {
  index: number | null;
  action: Action;
  reason: string;
}

export interface MatchSummary {
  won: boolean;
  scores: [number, number];
  highlights: string[];
  stats: Partial<ModeStats>;
  aborted: boolean;
}

export interface UiState {
  view: PlayerView;
  players: PlayerInfo[];
  bubbles: Bubble[];
  banner: Banner | null;
  thinking: Seat | null;
  hint: Hint | null;
  holdRound: number | null;
  deadline: number | null;
  showPartners: boolean;
  summary: MatchSummary | null;
  toast: { id: number; text: string } | null;
}

export interface MatchConfig {
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  playerName: string;
  playerAvatar: string;
  settings: Settings;
  humanProfile: OpponentProfile;
  presetDeck?: Card[];
  firstDealer?: Seat;
  seed?: number;
  /** Placar inicial (depuração). */
  initialScores?: [number, number];
  /** Tutorial: bots fáceis e sem zoeira. */
  tutorial?: boolean;
  onAchievement?: (id: string) => void;
  onProfile?: (p: OpponentProfile) => void;
  onFinish?: (s: MatchSummary) => void;
}

const SPEED = { lenta: 1.6, normal: 1, rapida: 0.5 } as const;

export const SIGNAL_LABEL: Record<SignalType, string> = {
  A: 'Tenho Ás',
  '2': 'Tenho 2',
  '3': 'Tenho 3',
  nada: '👎 Não tenho nada',
  ouros: `${SUIT_SYMBOL.o} Pica-fumo`,
  espadas: `${SUIT_SYMBOL.e} Espadilha`,
  copas: `${SUIT_SYMBOL.c} Copas`,
  zap: `${SUIT_SYMBOL.p} Tenho o Zap`,
};

export class MatchController {
  readonly engine: GameEngine;
  readonly cfg: MatchConfig;
  readonly players: PlayerInfo[];
  private rng: Rng;
  private listeners = new Set<(s: UiState) => void>();
  private bubbles: Bubble[] = [];
  private banner: Banner | null = null;
  private thinking: Seat | null = null;
  private hint: Hint | null = null;
  private holdRound: number | null = null;
  private holdUntil = 0;
  private deadline: number | null = null;
  private showPartnersUntil = 0;
  private summary: MatchSummary | null = null;
  private toast: { id: number; text: string } | null = null;
  private timers = new Set<number>();
  private lastSeq = 0;
  private lastSignalT = 0;
  private lastChatT = 0;
  private botBusy = false;
  private handTimerSet = false;
  private disposed = false;
  private idc = 0;
  private lastZoeira = new Map<Seat, number>();
  private hintToken = '';
  private turnTimer: number | null = null;
  // estatísticas da partida
  private st: Partial<ModeStats> = { trucosAsked: 0, trucosAskedWon: 0, trucosAccepted: 0, trucosRan: 0, zapWins: 0, mao11Played: 0, mao11Won: 0 };
  private handFlags = { humanAsked: false, humanInitial: [] as Card[], ferro: false, mao11Played: false };
  private profile: OpponentProfile;

  constructor(cfg: MatchConfig) {
    this.cfg = cfg;
    this.profile = { ...cfg.humanProfile };
    const seed = cfg.seed ?? randomSeed();
    this.rng = makeRng(seed ^ 0x9e3779b9);
    const n = cfg.mode === '1x1' ? 2 : cfg.mode === '2x2' ? 4 : 6;
    const conf: GameConfig = {
      numPlayers: n as 2 | 4 | 6,
      rules: cfg.settings.rules,
      humanSeat: HUMAN,
      presetDeck: cfg.presetDeck,
      firstDealer: cfg.firstDealer,
      initialScores: cfg.initialScores,
    };
    this.engine = new GameEngine(conf, seed);
    const names = drawBotNames(n - 1, this.rng, [cfg.playerName]);
    const avatars = AVATARS.filter((a) => a !== cfg.playerAvatar).sort(() => this.rng() - 0.5);
    this.players = Array.from({ length: n }, (_, seat) => ({
      seat,
      name: seat === HUMAN ? cfg.playerName : names[seat - 1],
      avatar: seat === HUMAN ? cfg.playerAvatar : avatars[seat - 1],
      human: seat === HUMAN,
      team: teamOf(seat),
    }));
  }

  get numPlayers() {
    return this.engine.numPlayers;
  }

  start() {
    sound.play('shuffle');
    this.onHandStart();
    this.processLog();
    this.pump();
  }

  dispose() {
    this.disposed = true;
    for (const t of this.timers) window.clearTimeout(t);
    this.timers.clear();
    if (this.turnTimer) window.clearTimeout(this.turnTimer);
    this.listeners.clear();
  }

  subscribe(fn: (s: UiState) => void): () => void {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => this.listeners.delete(fn);
  }

  private later(ms: number, fn: () => void) {
    const t = window.setTimeout(() => {
      this.timers.delete(t);
      if (!this.disposed) fn();
    }, ms);
    this.timers.add(t);
  }

  private speed(ms: number) {
    return ms * SPEED[this.cfg.settings.botSpeed];
  }

  snapshot(): UiState {
    const now = Date.now();
    this.bubbles = this.bubbles.filter((b) => b.until > now);
    if (this.banner && this.banner.until < now) this.banner = null;
    return {
      view: this.engine.getViewFor(HUMAN),
      players: this.players,
      bubbles: this.bubbles.slice(),
      banner: this.banner,
      thinking: this.thinking,
      hint: this.hint,
      holdRound: this.holdRound,
      deadline: this.deadline,
      showPartners: now < this.showPartnersUntil,
      summary: this.summary,
      toast: this.toast,
    };
  }

  private emit() {
    if (this.disposed) return;
    const s = this.snapshot();
    for (const l of this.listeners) l(s);
  }

  private bubble(seat: Seat, text: string, kind: Bubble['kind'], ms = 3000) {
    this.bubbles = this.bubbles.filter((b) => !(b.seat === seat && b.kind === kind));
    this.bubbles.push({ id: ++this.idc, seat, text, kind, until: Date.now() + ms });
    this.later(ms + 50, () => this.emit());
  }

  private showToast(text: string) {
    const id = ++this.idc;
    this.toast = { id, text };
    this.later(2600, () => {
      if (this.toast?.id === id) {
        this.toast = null;
        this.emit();
      }
    });
  }

  // ------------------------------------------------------------- fluxo

  private pump() {
    if (this.disposed) return;
    this.emit();
    const e = this.engine;
    if (e.phase === 'gameOver') {
      this.finish(false);
      return;
    }
    if (e.phase === 'handEnd') {
      if (this.handTimerSet) return;
      this.handTimerSet = true;
      this.clearTurnTimer();
      this.later(this.speed(2300) + 600, () => {
        this.handTimerSet = false;
        this.holdRound = null;
        e.startNextHand();
        sound.play('shuffle');
        this.onHandStart();
        this.processLog();
        this.pump();
      });
      return;
    }
    const actor = e.actor();
    if (actor === null) return;
    if (actor === HUMAN) {
      this.prepareHumanTurn();
      return;
    }
    if (this.botBusy) return;
    this.botBusy = true;
    const isResponse = e.phase === 'truco' || e.phase === 'mao11';
    let delay = isResponse ? 800 + this.rng() * 1200 : 600 + this.rng() * 1200;
    if (isResponse && this.cfg.level !== 'facil' && this.rng() < 0.3) delay += 900; // suspense
    const wait = Math.max(0, this.holdUntil - Date.now());
    this.later(Math.max(wait, this.speed(delay * 0.35)), () => {
      this.thinking = actor;
      this.emit();
      this.later(this.speed(delay * 0.65), () => void this.botAct(actor));
    });
  }

  private stateToken(): string {
    const v = this.engine.getViewFor(HUMAN);
    return `${v.handNo}:${v.log.length ? v.log[v.log.length - 1].seq : 0}:${this.engine.actor()}`;
  }

  private async botAct(seat: Seat) {
    const token = this.stateToken();
    const view = this.engine.getViewFor(seat);
    let d: BotDecision;
    try {
      d = await botClient.decide({
        view,
        params: { level: this.cfg.level, aggressive: this.cfg.aggressive },
        seed: Math.floor(this.rng() * 2 ** 31),
        profile: this.profile,
        humanSeat: HUMAN,
      });
    } catch {
      d = { action: { type: view.legal.mustRespond ? 'accept' : view.legal.mao11Decision ? 'mao11' : 'play', index: 0, play: true } as Action, reason: '' };
    }
    if (this.disposed) return;
    this.thinking = null;
    this.botBusy = false;
    if (this.stateToken() !== token) {
      this.pump();
      return;
    }
    for (const c of d.chat ?? []) this.botChat(seat, c, true);
    try {
      this.engine.act(seat, d.action);
    } catch {
      // fallback seguro
      const v = this.engine.getViewFor(seat);
      if (v.legal.canPlay) this.engine.act(seat, { type: 'play', index: 0 });
      else if (v.legal.mustRespond) this.engine.act(seat, { type: 'accept' });
      else if (v.legal.mao11Decision) this.engine.act(seat, { type: 'mao11', play: true });
    }
    this.afterAction();
  }

  private afterAction() {
    this.processLog();
    this.pump();
  }

  private onHandStart() {
    const v = this.engine.getViewFor(HUMAN);
    this.hint = null;
    this.handFlags = {
      humanAsked: false,
      humanInitial: this.engine.initialHandOf(HUMAN),
      ferro: v.ferro,
      mao11Played: false,
    };
    sound.play('deal');
    if (v.mao11Team === v.team && v.partnerHands.length) this.showPartnersUntil = Date.now() + 6000;
    if (v.ferro) this.showToast('MÃO DE FERRO! Todos jogam às cegas');
    else if (v.mao11Team !== null) this.showToast(v.mao11Team === v.team ? 'Mão de 11! Decida: jogar ou correr' : 'Mão de 11 dos adversários');
    // bots sinalizam ao parceiro no começo da mão
    if (this.numPlayers > 2 && !v.ferro) {
      for (const p of this.players) {
        if (p.human) continue;
        const sigs = openingSignals(this.engine.getViewFor(p.seat), this.cfg.level, this.rng);
        sigs.forEach((sig, i) => {
          this.later(this.speed(900 + i * 500 + this.rng() * 700), () => {
            if (this.engine.handNo !== v.handNo) return;
            this.engine.signal(p.seat, sig);
            this.processSocial();
            this.emit();
          });
        });
      }
    }
  }

  // ------------------------------------------------------------- humano

  private prepareHumanTurn() {
    const v = this.engine.getViewFor(HUMAN);
    // parceiro sugere resposta ao truco
    if (v.legal.mustRespond && this.numPlayers > 2) {
      const partners = this.players.filter((p) => !p.human && p.team === 0);
      const sug = partners[Math.floor(this.rng() * partners.length)];
      if (sug && (this.cfg.level !== 'facil' || this.rng() < 0.5)) {
        const key = `sug:${v.handNo}:${v.truco.pending?.value}`;
        if (this.hintToken !== key) {
          this.hintToken = key;
          this.later(this.speed(700), () => {
            const pv = this.engine.getViewFor(sug.seat);
            this.engine.chat(sug.seat, suggestResponse(pv));
            this.processSocial();
            this.emit();
          });
        }
      }
    }
    this.setupTurnTimer();
    if (this.cfg.settings.hints && this.cfg.stake === null && !v.ferro) void this.computeHint();
  }

  private clearTurnTimer() {
    if (this.turnTimer) window.clearTimeout(this.turnTimer);
    this.turnTimer = null;
    this.deadline = null;
  }

  private setupTurnTimer() {
    const secs = this.cfg.settings.turnTimer;
    if (!secs || this.cfg.tutorial) return;
    if (this.turnTimer) return;
    const token = this.stateToken();
    this.deadline = Date.now() + secs * 1000;
    this.turnTimer = window.setTimeout(() => {
      this.turnTimer = null;
      this.deadline = null;
      if (this.disposed || this.stateToken() !== token) return;
      const v = this.engine.getViewFor(HUMAN);
      if (v.legal.mustRespond) this.humanAct({ type: 'run' });
      else if (v.legal.mao11Decision) this.humanAct({ type: 'mao11', play: false });
      else if (v.legal.canPlay) {
        const idx = this.hint?.index ?? lowestIndex(v);
        this.humanAct({ type: 'play', index: idx });
      }
    }, secs * 1000);
  }

  private async computeHint() {
    const token = this.stateToken();
    const v = this.engine.getViewFor(HUMAN);
    const d = await botClient.decide({ view: v, params: { level: 'dificil' }, seed: 12345 });
    if (this.disposed || this.stateToken() !== token) return;
    let reason = d.reason;
    if (d.action.type === 'truco') reason = `Peça ${valueName(v.legal.trucoValue ?? 3)}! ${d.reason}`.replace(/: peça (truco|aumento)$/, '');
    if (d.action.type === 'accept') reason = `Aceite: ${reason}`;
    if (d.action.type === 'run') reason = `Corra: ${reason}`;
    if (d.action.type === 'raise') reason = `Aumente! ${reason}`;
    if (d.action.type === 'mao11') reason = d.action.play ? 'Jogue a mão de 11' : 'Melhor correr desta mão de 11';
    this.hint = { index: d.action.type === 'play' ? d.action.index : null, action: d.action, reason };
    this.emit();
  }

  humanAct(action: Action) {
    if (this.disposed || this.engine.actor() !== HUMAN) return;
    try {
      this.engine.act(HUMAN, action);
    } catch {
      return;
    }
    this.clearTurnTimer();
    this.hint = null;
    if (action.type === 'play') this.holdUntil = 0;
    this.afterAction();
  }

  sendSignal(type: SignalType) {
    if (this.numPlayers === 2) return;
    this.engine.signal(HUMAN, type);
    sound.play('signal');
    this.processSocial();
    this.emit();
  }

  sendChat(id: string) {
    this.engine.chat(HUMAN, id);
    sound.play('chat');
    this.processSocial();
    this.emit();
    const v = this.engine.getViewFor(HUMAN);
    const partners = this.players.filter((p) => !p.human && p.team === 0);
    if (id === 'tem' && partners.length) {
      for (const p of partners) {
        if (this.cfg.level === 'facil' && this.rng() < 0.4) continue;
        this.later(this.speed(800 + this.rng() * 600), () => {
          if (this.engine.handNo !== v.handNo) return;
          for (const sig of bestSignals(this.engine.getViewFor(p.seat))) this.engine.signal(p.seat, sig);
          this.processSocial();
          this.emit();
        });
      }
    }
    // provocações recebem resposta dos adversários
    if (['medo', 'desceAi', 'vemPau', 'trucoEtruco', 'ladrao'].includes(id)) {
      const opp = this.players.filter((p) => p.team === 1);
      const who = pick(opp, this.rng);
      const strong = quickStrength(this.engine.getViewFor(who.seat)) > 0.5;
      const reply = strong ? pick(['desce', 'podePedir', 'vemPau'], this.rng) : pick(['correNao', 'sorte', 'trucoEtruco'], this.rng);
      this.later(this.speed(900), () => this.botChat(who.seat, reply, false, 0.8));
    }
  }

  /** Abandonar a partida (no Apostado conta como derrota). */
  quit() {
    this.finish(true);
  }

  // ------------------------------------------------------------- chat dos bots

  private botChat(seat: Seat, id: string, force = false, prob = 1) {
    if (this.cfg.tutorial && !force) return;
    const now = Date.now();
    const zoeira = !['naoDa', 'aceita', 'corre'].includes(id);
    if (zoeira && !force) {
      const last = this.lastZoeira.get(seat) ?? 0;
      if (now - last < 20000) return;
      const lvlBoost = this.cfg.level === 'mestre' ? 1 : this.cfg.level === 'dificil' ? 0.8 : 0.6;
      if (this.rng() > prob * lvlBoost) return;
      this.lastZoeira.set(seat, now);
    }
    this.engine.chat(seat, id);
    this.processSocial();
    this.emit();
  }

  private processSocial() {
    const v = this.engine.getViewFor(HUMAN);
    const newSig: SignalEvent[] = v.signals.filter((s) => s.t > this.lastSignalT);
    const newChat: ChatEvent[] = v.chat.filter((c) => c.t > this.lastChatT);
    for (const s of newSig) {
      this.lastSignalT = Math.max(this.lastSignalT, s.t);
      if (s.seat !== HUMAN) {
        this.bubble(s.seat, SIGNAL_LABEL[s.type], 'signal');
        sound.play('signal');
      } else this.bubble(s.seat, SIGNAL_LABEL[s.type], 'signal', 1800);
    }
    for (const c of newChat) {
      this.lastChatT = Math.max(this.lastChatT, c.t);
      this.bubble(c.seat, phraseText(c.phrase), 'chat', 3200);
      if (c.seat !== HUMAN) sound.play('chat');
    }
  }

  // ------------------------------------------------------------- eventos

  private processLog() {
    const v = this.engine.getViewFor(HUMAN);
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
        break;
      case 'truco':
      case 'raise': {
        const word = valueName(ev.value);
        this.banner = { id: ++this.idc, text: `${word}!`, seat: ev.seat, until: Date.now() + 1600 };
        sound.shout(word);
        sound.vibrate(120);
        if (ev.seat === HUMAN) {
          s.trucosAsked++;
          this.handFlags.humanAsked = true;
          this.profile.trucoCalls++;
        }
        if (v.truco.pending?.responder === HUMAN) this.profile.trucoFaced++;
        this.later(1700, () => this.emit());
        break;
      }
      case 'accept':
        this.bubble(ev.seat, ev.value === 3 ? 'Desce!' : 'Aceito!', 'action', 1800);
        if (ev.seat === HUMAN) s.trucosAccepted++;
        else if (teamOf(ev.seat) === 1 && this.lastChatFromHuman(['medo', 'desceAi'])) this.botChat(ev.seat, 'desce', false, 0.9);
        break;
      case 'run':
        this.bubble(ev.seat, 'Corri!', 'action', 1800);
        if (ev.seat === HUMAN) {
          s.trucosRan++;
          this.profile.runs++;
        } else if (teamOf(ev.seat) === 1) {
          // adversário correu do humano
        } else {
          const opp = this.players.find((p) => p.team === 1 && p.seat === v.truco.pending?.bySeat);
          if (opp) this.botChat(opp.seat, pick(['correNao', 'medo'], this.rng), false, 0.5);
        }
        if (ev.seat === HUMAN) {
          const opp = this.players.filter((p) => p.team === 1);
          this.later(600, () => this.botChat(pick(opp, this.rng).seat, pick(['correNao', 'medo', 'ladrao'], this.rng), false, 0.5));
        }
        break;
      case 'fold':
        this.bubble(ev.seat, 'Fui ao baralho', 'action', 1800);
        break;
      case 'mao11Decision':
        this.bubble(ev.seat, ev.play ? 'Vamos jogar!' : 'Corremos', 'action', 2000);
        if (ev.team === 0 && ev.play) {
          s.mao11Played++;
          this.handFlags.mao11Played = true;
        }
        break;
      case 'roundEnd': {
        this.holdRound = ev.round;
        this.holdUntil = Date.now() + this.speed(1300);
        this.later(this.speed(1300) + 20, () => {
          if (this.holdRound === ev.round && this.engine.phase !== 'handEnd') this.holdRound = null;
          this.emit();
        });
        if (ev.result === 'tie') sound.play('click');
        else sound.play(ev.result === 0 ? 'roundWin' : 'roundLose');
        // Zap na hora certa: humano vence a 3ª rodada com o Zap
        const r = v.rounds[ev.round];
        const humanPlay = r?.plays.find((p) => p.seat === HUMAN);
        if (ev.winnerSeat === HUMAN && humanPlay?.card && isZap(humanPlay.card, v.vira)) {
          s.zapWins++;
          if (ev.round === 2) this.unlock('zapHora');
        }
        // bot comemora o zap
        if (ev.winnerSeat !== null && ev.winnerSeat !== HUMAN) {
          const bp = r?.plays.find((p) => p.seat === ev.winnerSeat);
          if (bp?.card && isZap(bp.card, v.vira)) this.botChat(ev.winnerSeat, 'deZap', false, 0.5);
        }
        break;
      }
      case 'handEnd': {
        const res = ev.result;
        const humanWon = res.winnerTeam === 0;
        this.holdRound = v.rounds.length - 1;
        let text: string;
        if (res.winnerTeam === null) text = 'Empate! Ninguém pontua';
        else if (res.reason === 'run' || res.reason === 'mao11run' || res.reason === 'fold')
          text = `${humanWon ? 'Nós' : 'Eles'} +${res.points} (${res.reason === 'fold' ? 'foram ao baralho' : 'correram'})`;
        else text = `${humanWon ? 'Ganhamos' : 'Perdemos'} a mão: ${humanWon ? '+' : ''}${res.points} ${humanWon ? 'pra nós' : 'pra eles'}`;
        this.showToast(text);
        if (this.handFlags.humanAsked && humanWon) s.trucosAskedWon++;
        if (this.handFlags.humanAsked) {
          const weak = !this.handFlags.humanInitial.some((c) => isManilha(c, v.vira) || c.rank === '3');
          if (weak) this.profile.weakTrucoCalls++;
        }
        if (humanWon && res.reason === 'rounds' && v.truco.value >= 3) {
          const weak = !this.handFlags.humanInitial.some((c) => isManilha(c, v.vira) || c.rank === '3');
          if (weak) this.unlock('blefe');
        }
        if (humanWon && res.points === 12) this.unlock('doze');
        if (humanWon && this.handFlags.ferro) this.unlock('sobrevivente');
        if (humanWon && this.handFlags.mao11Played) s.mao11Won++;
        if (res.winnerTeam === 1 && v.truco.value >= 3 && res.reason === 'rounds') {
          const opp = this.players.filter((p) => p.team === 1);
          this.botChat(pick(opp, this.rng).seat, pick(['trucoEtruco', 'sorte', 'vemPau'], this.rng), false, 0.4);
        }
        this.cfg.onProfile?.({ ...this.profile });
        break;
      }
      case 'gameOver':
        break;
      default:
        break;
    }
  }

  private lastChatFromHuman(ids: string[]): boolean {
    const v = this.engine.getViewFor(HUMAN);
    const mine = v.chat.filter((c) => c.seat === HUMAN && c.handNo === v.handNo);
    return mine.length > 0 && ids.includes(mine[mine.length - 1].phrase);
  }

  private unlock(id: string) {
    if (this.cfg.tutorial) return;
    this.cfg.onAchievement?.(id);
  }

  private finish(aborted: boolean) {
    if (this.summary) return;
    this.clearTurnTimer();
    const v = this.engine.getViewFor(HUMAN);
    const won = !aborted && v.winnerTeam === 0;
    const s = this.st as Required<typeof this.st>;
    const highlights: string[] = [];
    if (s.trucosAsked) highlights.push(`Você trucou ${s.trucosAsked} ${s.trucosAsked === 1 ? 'vez' : 'vezes'} e ganhou ${s.trucosAskedWon}`);
    if (s.trucosAccepted) highlights.push(`Aceitou ${s.trucosAccepted} truco${s.trucosAccepted > 1 ? 's' : ''}`);
    if (s.trucosRan) highlights.push(`Correu ${s.trucosRan} ${s.trucosRan === 1 ? 'vez' : 'vezes'}`);
    if (s.zapWins) highlights.push(`Ganhou ${s.zapWins} rodada${s.zapWins > 1 ? 's' : ''} com o Zap`);
    if (s.mao11Played) highlights.push(`Mãos de 11: jogou ${s.mao11Played}, venceu ${s.mao11Won}`);
    this.summary = { won, scores: v.scores, highlights, stats: { ...this.st }, aborted };
    if (!aborted) {
      sound.play(won ? 'win' : 'lose');
      sound.vibrate(won ? [80, 60, 80] : 200);
      const winners = this.players.filter((p) => !p.human && p.team === v.winnerTeam);
      if (winners.length && !this.cfg.tutorial) this.botChat(winners[0].seat, 'gg', true);
    }
    this.cfg.onProfile?.({ ...this.profile });
    this.cfg.onFinish?.(this.summary);
    this.emit();
  }
}

function lowestIndex(v: PlayerView): number {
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
