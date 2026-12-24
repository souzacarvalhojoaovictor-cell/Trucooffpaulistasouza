/**
 * Salas online (pedido 54). O aparelho de quem cria a sala é o dono: roda o motor e os bots
 * e publica para cada convidado só a visão da cadeira dele (views/<uid>, que só esse uid lê).
 * Convidados mandam ações em actions/<uid>. Presença em presence/<uid> (apagada se cair).
 *
 * rooms/<CODE>/meta      dados públicos da sala (dono, modo, aposta, situação, batida do dono)
 * rooms/<CODE>/seats/sN  lugar N da sala de espera
 * rooms/<CODE>/map/<uid> cadeira no motor de cada humano (depois de iniciar)
 * rooms/<CODE>/players   jogadores da mesa (nomes e visual, inclusive bots)
 * roomIndex/<CODE>       última atividade (para apagar salas paradas há 2 h)
 * invites/<usuario>/<CODE> convites de amigos
 */
import { cleanMods } from '../state/roomRules';
import type { Level } from '../bots/ai';
import type { Seat } from '../engine/types';
import type { MatchController, OnlineCfg, PlayerInfo, RemoteMsg, RemoteSnap } from '../state/controller';
import type { BotLook } from '../state/cosmetics';
import type { ModeKey } from '../state/store';
import type { OnlineDb } from './db';

export type RoomKind = 'normal' | 'apostado';
export type RoomStatus = 'lobby' | 'playing' | 'ended' | 'aborted';

export interface RoomMeta {
  host: string;
  hostName: string;
  kind: RoomKind;
  mode: ModeKey;
  level: Level;
  aggressive: boolean;
  stake: number | null;
  status: RoomStatus;
  createdAt: number;
  updatedAt: number;
  hb: number;
  seed: number;
  /** Pedido 173: regras opcionais (modificadores da Jornada), só em sala normal. */
  mods?: string[];
}

export interface SeatInfo {
  uid: string;
  user: string;
  name: string;
  avatar: string;
  look: string;
  ready: boolean;
}

export interface OnlineMe {
  user: string;
  name: string;
  avatar: string;
  look: BotLook;
  coins: number;
}

export interface Invite {
  code: string;
  from: string;
  fromName: string;
  kind: RoomKind;
  mode: ModeKey;
  stake: number | null;
  at: number;
  mods?: string[];
}

export class RoomError extends Error {}

export const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
export const RETURN_MS = 60_000;
/** Convidado: sem batida do dono por este tempo = dono sumiu (partida parada). */
export const HOST_SILENT_MS = 12_000;
const HB_MS = 4000;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ACTIVE_KEY = 'truco-offline:online-ativa';

export const seatsOf = (mode: ModeKey) => (mode === '1x1' ? 2 : mode === '2x2' ? 4 : 6);
/** Chaves do Firebase não aceitam ".": nomes de usuário viram chave com ",". */
export const userKey = (u: string) => u.replace(/\./g, ',');
export const normCode = (c: string) => c.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

export function newCode(rand: () => number = Math.random) {
  return Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)]).join('');
}

// ------------------------------------------------- partida em andamento (Voltar para a partida)
export function activeRoom(): { code: string; at: number } | null {
  try {
    const a = JSON.parse(localStorage.getItem(ACTIVE_KEY) ?? 'null') as { code: string; at: number } | null;
    return a && Date.now() - a.at < ROOM_TTL_MS ? a : null;
  } catch {
    return null;
  }
}
export function setActive(code: string | null) {
  try {
    if (code) localStorage.setItem(ACTIVE_KEY, JSON.stringify({ code, at: Date.now() }));
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {
    /* sem armazenamento */
  }
}

const seatList = (raw: unknown, n: number): (SeatInfo | null)[] => {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, SeatInfo>;
  return Array.from({ length: n }, (_, i) => o[`s${i}`] ?? null);
};

/** Apaga salas sem uso há mais de 2 h (o plano gratuito não tem funções no servidor). */
async function cleanupStale(db: OnlineDb) {
  try {
    const idx = ((await db.get('roomIndex')) ?? {}) as Record<string, number>;
    const now = Date.now();
    for (const [code, at] of Object.entries(idx)) {
      if (typeof at === 'number' && now - at > ROOM_TTL_MS) {
        await db.remove(`rooms/${code}`).catch(() => undefined);
        await db.remove(`roomIndex/${code}`).catch(() => undefined);
      }
    }
  } catch {
    /* limpeza é só faxina */
  }
}

export async function createRoom(
  db: OnlineDb,
  me: OnlineMe,
  o: { kind: RoomKind; mode: ModeKey; level: Level; aggressive: boolean; stake: number | null; mods?: string[] },
  rand: () => number = Math.random,
): Promise<RoomSession> {
  if (o.kind === 'apostado' && (o.stake === null || me.coins < o.stake)) throw new RoomError('Saldo insuficiente para esta aposta.');
  await cleanupStale(db);
  const now = Date.now();
  for (let tries = 0; tries < 8; tries++) {
    const code = newCode(rand);
    const meta: RoomMeta = { host: db.uid, hostName: me.name, ...o, mods: o.kind === 'normal' ? cleanMods(o.mods) : [], stake: o.kind === 'apostado' ? o.stake : null, status: 'lobby', createdAt: now, updatedAt: now, hb: now, seed: Math.floor(rand() * 2 ** 31) };
    const ok = await db.claim(`rooms/${code}/meta`, (cur) => (cur ? undefined : meta));
    if (!ok) continue;
    await db.set(`rooms/${code}/seats/s0`, seatOf(db.uid, me, true));
    await db.set(`roomIndex/${code}`, now);
    const s = new RoomSession(db, me, code, meta);
    await s.init();
    return s;
  }
  throw new RoomError('Não deu para criar a sala. Tente de novo.');
}

const seatOf = (uid: string, me: OnlineMe, ready: boolean): SeatInfo => ({ uid, user: me.user, name: me.name, avatar: me.avatar, look: JSON.stringify(me.look), ready });

export async function joinRoom(db: OnlineDb, me: OnlineMe, rawCode: string): Promise<RoomSession> {
  const code = normCode(rawCode);
  if (code.length !== 5) throw new RoomError('O código tem 5 letras ou números.');
  const meta = (await db.get(`rooms/${code}/meta`)) as RoomMeta | null;
  if (!meta) throw new RoomError('Sala não existe. Confira o código.');
  const n = seatsOf(meta.mode);
  const map = ((await db.get(`rooms/${code}/map`)) ?? {}) as Record<string, number>;
  if (meta.status === 'ended' || meta.status === 'aborted') throw new RoomError('Essa partida já terminou.');
  if (meta.status === 'playing') {
    // voltar para a partida: só quem já estava nela
    if (map[db.uid] === undefined) throw new RoomError('A partida já começou.');
    if (meta.host === db.uid) {
      // o dono recarregou o app: o jogo dele se perdeu; encerra para todos (aposta devolvida)
      await db.update(`rooms/${code}/meta`, { status: 'aborted', updatedAt: Date.now() });
      setActive(null);
      throw new RoomError('A partida foi encerrada (o app do dono da sala foi fechado).');
    }
    const s = new RoomSession(db, me, code, meta);
    await s.init();
    return s;
  }
  const seats = seatList(await db.get(`rooms/${code}/seats`), n);
  const mine = seats.findIndex((x) => x?.uid === db.uid);
  if (mine < 0) {
    if (seats.every((x) => x)) throw new RoomError('Sala cheia.');
    if (meta.kind === 'apostado' && meta.stake !== null && me.coins < meta.stake) throw new RoomError(`Saldo insuficiente: esta sala aposta ${meta.stake} moedas.`);
    let ok = false;
    for (let i = 0; i < n && !ok; i++) {
      if (seats[i]) continue;
      ok = await db.claim(`rooms/${code}/seats/s${i}`, (cur) => (cur ? undefined : seatOf(db.uid, me, false)));
    }
    if (!ok) throw new RoomError('Sala cheia.');
  }
  await db.remove(`invites/${userKey(me.user)}/${code}`).catch(() => undefined);
  const s = new RoomSession(db, me, code, meta);
  await s.init();
  return s;
}

export function listenInvites(db: OnlineDb, user: string, cb: (list: Invite[]) => void): () => void {
  return db.on(`invites/${userKey(user)}`, (v) => {
    const o = (v ?? {}) as Record<string, Omit<Invite, 'code'>>;
    const now = Date.now();
    cb(
      Object.entries(o)
        .map(([code, x]) => ({ ...x, code }))
        .filter((x) => now - x.at < 30 * 60 * 1000)
        .sort((a, b) => b.at - a.at),
    );
  });
}

export interface LobbyState {
  meta: RoomMeta;
  seats: (SeatInfo | null)[];
  mySeat: number;
  isHost: boolean;
  /** O dono pode iniciar (todos os humanos prontos). */
  canStart: boolean;
  /** A sala deixou de existir ou fechou. */
  closed: string | null;
}

export class RoomSession {
  meta: RoomMeta;
  seats: (SeatInfo | null)[] = [];
  closed: string | null = null;
  private listeners = new Set<(s: LobbyState) => void>();
  private offs: (() => void)[] = [];
  private timers: ReturnType<typeof setInterval>[] = [];
  private ctrl: MatchController | null = null;
  private map: Record<string, number> = {};
  private playersJson: string | null = null;
  private firstView: RemoteSnap | null = null;
  private readyWaiters: (() => void)[] = [];
  private done = false;

  constructor(
    readonly db: OnlineDb,
    readonly me: OnlineMe,
    readonly code: string,
    meta: RoomMeta,
  ) {
    this.meta = meta;
  }

  get n() {
    return seatsOf(this.meta.mode);
  }
  get isHost() {
    return this.meta.host === this.db.uid;
  }
  get mySeat() {
    return this.seats.findIndex((s) => s?.uid === this.db.uid);
  }
  /** Cadeira no motor de cada humano (o dono é sempre a 0). */
  engineSeatOf(lobbySeat: number) {
    const h = this.seats.findIndex((s) => s?.uid === this.meta.host);
    return (lobbySeat - Math.max(0, h) + this.n) % this.n;
  }

  async init() {
    const base = `rooms/${this.code}`;
    await this.db.set(`${base}/presence/${this.db.uid}`, 'on');
    await this.db.onDisconnect(`${base}/presence/${this.db.uid}`, null);
    this.offs.push(
      // Firebase: voltou a conexão → marca presença de novo
      this.db.on('.info/connected', (v) => {
        if (v === true && !this.done && !this.hidden) {
          void this.db.set(`${base}/presence/${this.db.uid}`, 'on').catch(() => undefined);
          void this.db.onDisconnect(`${base}/presence/${this.db.uid}`, null).catch(() => undefined);
        }
      }),
      this.db.on(`${base}/meta`, (v) => {
        if (!v) {
          this.closed = this.closed ?? 'A sala foi fechada.';
          this.ctrl?.endTechnical();
        } else {
          const m = v as RoomMeta;
          if (m.hb !== this.meta.hb) this.lastHb = Date.now();
          this.meta = m;
          if (m.status === 'aborted') {
            this.closed = 'A partida foi encerrada.';
            if (!this.isHost) this.ctrl?.endTechnical();
          }
        }
        this.kick();
        this.emit();
      }),
      this.db.on(`${base}/seats`, (v) => {
        this.seats = seatList(v, this.n);
        if (this.meta.status === 'lobby' && this.seats.length && this.mySeat < 0 && !this.closed) this.closed = 'Você saiu da sala.';
        this.emit();
      }),
      this.db.on(`${base}/map`, (v) => {
        this.map = (v ?? {}) as Record<string, number>;
        this.kick();
      }),
      this.db.on(`${base}/players`, (v) => {
        this.playersJson = typeof v === 'string' ? v : null;
        this.kick();
      }),
    );
    if (!this.isHost) {
      this.offs.push(
        this.db.on(`${base}/views/${this.db.uid}`, (v) => {
          if (typeof v !== 'string') return;
          const snap = JSON.parse(v) as RemoteSnap;
          if (!this.firstView) this.firstView = snap;
          this.kick();
          this.ctrl?.applyRemote(snap);
        }),
      );
    }
  }

  private lastHb = Date.now();

  subscribe(fn: (s: LobbyState) => void) {
    this.listeners.add(fn);
    fn(this.state());
    return () => this.listeners.delete(fn);
  }
  state(): LobbyState {
    const humans = this.seats.filter((s): s is SeatInfo => !!s);
    return {
      meta: this.meta,
      seats: this.seats,
      mySeat: this.mySeat,
      isHost: this.isHost,
      canStart: this.isHost && this.meta.status === 'lobby' && humans.every((s) => s.uid === this.meta.host || s.ready),
      closed: this.closed,
    };
  }
  private emit() {
    const s = this.state();
    for (const l of this.listeners) l(s);
  }
  private kick() {
    const w = this.readyWaiters;
    this.readyWaiters = [];
    w.forEach((f) => f());
  }

  // ------------------------------------------------------------- sala de espera
  async moveTo(i: number) {
    const from = this.mySeat;
    if (from === i || i < 0 || i >= this.n || this.meta.status !== 'lobby') return;
    const mine = this.seats[from];
    if (!mine) return;
    const ok = await this.db.claim(`rooms/${this.code}/seats/s${i}`, (cur) => (cur ? undefined : { ...mine, ready: this.isHost }));
    if (ok) await this.db.remove(`rooms/${this.code}/seats/s${from}`);
  }
  /** Pedido 173: o dono troca as regras enquanto a sala está no lobby (todos veem na hora). */
  async setMods(mods: string[]) {
    if (!this.isHost || this.meta.status !== 'lobby' || this.meta.kind !== 'normal') return;
    const clean = cleanMods(mods);
    this.meta = { ...this.meta, mods: clean };
    await this.db.update(`rooms/${this.code}/meta`, { mods: clean, updatedAt: Date.now() });
    // quem está pronto precisa ver a regra nova: volta para "não pronto"
    await Promise.all(this.seats.map((s, i) => (s && s.uid !== this.meta.host && s.ready ? this.db.update(`rooms/${this.code}/seats/s${i}`, { ready: false }) : null))).catch(() => undefined);
  }

  async setReady(ready: boolean) {
    const i = this.mySeat;
    if (i >= 0) await this.db.update(`rooms/${this.code}/seats/s${i}`, { ready });
  }
  async invite(friend: string) {
    const inv: Omit<Invite, 'code'> = { from: this.me.user, fromName: this.me.name, kind: this.meta.kind, mode: this.meta.mode, stake: this.meta.stake, at: Date.now(), mods: this.meta.mods ?? [] };
    await this.db.set(`invites/${userKey(friend)}/${this.code}`, inv);
  }
  /** Sair da sala de espera (o dono fecha a sala para todos). */
  async leave() {
    const base = `rooms/${this.code}`;
    if (this.meta.status === 'lobby') {
      if (this.isHost) {
        await this.db.remove(base);
        await this.db.remove(`roomIndex/${this.code}`);
      } else if (this.mySeat >= 0) await this.db.remove(`${base}/seats/s${this.mySeat}`);
    }
    this.close();
  }
  close() {
    for (const o of this.offs) o();
    this.offs = [];
    for (const t of this.timers) clearInterval(t);
    this.timers = [];
    this.listeners.clear();
  }

  /** Dono: inicia. Lugares vazios viram bots. */
  async start() {
    if (!this.state().canStart) return;
    const map: Record<string, number> = {};
    this.seats.forEach((s, i) => {
      if (s) map[s.uid] = this.engineSeatOf(i);
    });
    await this.db.set(`rooms/${this.code}/map`, map);
    this.map = map;
    await this.db.update(`rooms/${this.code}/meta`, { status: 'playing', updatedAt: Date.now() });
  }

  // ------------------------------------------------------------- partida
  /** Pronto para montar a mesa: dono na hora; convidado quando chegam jogadores e a primeira visão. */
  async ready(): Promise<OnlineCfg> {
    for (;;) {
      if (this.closed) throw new RoomError(this.closed);
      if (this.meta.status === 'playing' && this.map[this.db.uid] !== undefined) {
        if (this.isHost) return this.hostCfg();
        if (this.playersJson && this.firstView) return this.clientCfg();
      }
      await new Promise<void>((r) => this.readyWaiters.push(r));
    }
  }

  private seatUid(seat: Seat) {
    return Object.keys(this.map).find((u) => this.map[u] === seat);
  }

  private hostCfg(): OnlineCfg {
    const remote = this.seats
      .map((s, i) => (s && s.uid !== this.db.uid ? { seat: this.engineSeatOf(i), name: s.name, avatar: s.avatar, look: JSON.parse(s.look) as BotLook } : null))
      .filter((x): x is NonNullable<typeof x> => !!x);
    const pending = new Map<string, string>();
    const sent = new Map<string, string>();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const flush = () => {
      timer = null;
      for (const [uid, json] of pending) void this.db.set(`rooms/${this.code}/views/${uid}`, json).catch(() => undefined);
      pending.clear();
    };
    return {
      role: 'host',
      remote,
      publish: (seat, snap) => {
        const uid = this.seatUid(seat);
        if (!uid) return;
        // só publica se mudou algo além do relógio
        const key = JSON.stringify({ ...snap, now: 0, dealAge: snap.dealAge > 8000 ? 1 : 0 });
        if (sent.get(uid) === key) return;
        sent.set(uid, key);
        pending.set(uid, JSON.stringify(snap));
        if (!timer) timer = setTimeout(flush, 80);
      },
    };
  }

  private clientCfg(): OnlineCfg {
    const players = JSON.parse(this.playersJson!) as PlayerInfo[];
    return {
      role: 'client',
      me: this.map[this.db.uid],
      players,
      first: this.firstView!,
      send: (m: RemoteMsg) => void this.db.push(`rooms/${this.code}/actions/${this.db.uid}`, JSON.stringify(m)).catch(() => undefined),
    };
  }

  /** Liga o controlador da mesa à sala. */
  attach(ctrl: MatchController) {
    this.ctrl = ctrl;
    setActive(this.code);
    const base = `rooms/${this.code}`;
    const unsubUi = ctrl.subscribe((ui) => {
      if (ui.summary && !this.done) {
        this.done = true;
        void this.matchOver(ui.summary.aborted, !!ui.summary.online?.technical);
      }
    });
    this.offs.push(unsubUi);
    if (this.isHost) {
      // jogadores da mesa (inclusive bots) para os convidados
      void this.db.set(`${base}/players`, JSON.stringify(ctrl.players.map((p) => ({ ...p, away: false, gone: false }))));
      for (const [uid, seat] of Object.entries(this.map)) {
        if (uid === this.db.uid) continue;
        this.offs.push(
          this.db.onChildAdded(`${base}/actions/${uid}`, (key, v) => {
            void this.db.remove(`${base}/actions/${uid}/${key}`).catch(() => undefined);
            try {
              ctrl.remoteMsg(seat, JSON.parse(String(v)) as RemoteMsg);
            } catch {
              /* mensagem inválida */
            }
          }),
        );
        let goneTimer: ReturnType<typeof setTimeout> | null = null;
        this.offs.push(
          this.db.on(`${base}/presence/${uid}`, (v) => {
            const here = v === 'on';
            if (here) {
              if (goneTimer) clearTimeout(goneTimer);
              goneTimer = null;
              ctrl.setRemoteAway(seat, false);
            } else {
              ctrl.setRemoteAway(seat, true);
              // 60 s para voltar; depois o lugar fica com o bot até o fim
              if (!goneTimer) goneTimer = setTimeout(() => ctrl.setRemoteAway(seat, true, true), RETURN_MS);
            }
          }),
        );
      }
      const beat = () => {
        const now = Date.now();
        void this.db.update(`${base}/meta`, { hb: now, updatedAt: now }).catch(() => undefined);
        void this.db.set(`roomIndex/${this.code}`, now).catch(() => undefined);
      };
      beat();
      this.timers.push(setInterval(beat, HB_MS));
    } else {
      this.lastHb = Date.now();
      this.timers.push(
        setInterval(() => {
          if (this.done) return;
          const silent = Date.now() - this.lastHb;
          ctrl.setWaitingHost(silent > HOST_SILENT_MS);
          // dono sumiu: até 60 s esperando; depois a sala fecha (aposta devolvida)
          if (silent > HOST_SILENT_MS + RETURN_MS) ctrl.endTechnical();
        }, 1000),
      );
    }
    if (typeof document !== 'undefined') {
      const vis = () => this.setHidden(document.visibilityState === 'hidden');
      document.addEventListener('visibilitychange', vis);
      this.offs.push(() => document.removeEventListener('visibilitychange', vis));
    }
  }

  /** App minimizado (iPhone) ou de volta. */
  private hidden = false;
  setHidden(hidden: boolean) {
    this.hidden = hidden;
    if (this.done) return;
    const base = `rooms/${this.code}`;
    if (this.isHost) this.ctrl?.setHostAway(hidden);
    else void this.db.set(`${base}/presence/${this.db.uid}`, hidden ? 'away' : 'on').catch(() => undefined);
    if (!hidden) void this.db.onDisconnect(`${base}/presence/${this.db.uid}`, null).catch(() => undefined);
  }

  private async matchOver(aborted: boolean, technical: boolean) {
    setActive(null);
    const base = `rooms/${this.code}`;
    for (const t of this.timers) clearInterval(t);
    this.timers = [];
    if (this.isHost) {
      await this.db.update(`${base}/meta`, { status: aborted ? 'aborted' : 'ended', updatedAt: Date.now() }).catch(() => undefined);
      // pedido 169: conta a partida online terminada (Painel do Desenvolvedor)
      if (!aborted) void import('../social/devStats').then(({ markMatch }) => markMatch(this.db, this.code));
      // dá tempo de os convidados receberem o fim; depois a sala some
      setTimeout(() => {
        void this.db.remove(base).catch(() => undefined);
        void this.db.remove(`roomIndex/${this.code}`).catch(() => undefined);
      }, 20_000);
    } else {
      await this.db.remove(`${base}/presence/${this.db.uid}`).catch(() => undefined);
    }
    void technical;
  }
}
