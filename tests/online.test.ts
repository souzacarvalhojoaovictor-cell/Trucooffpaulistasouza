/**
 * Modo online (pedido 54): 2 a 6 aparelhos simulados num banco em memória.
 * Entrar, jogar, cair, voltar, dono caindo e apostado.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/audio/sound', () => ({ sound: { play() {}, shout() {}, vibrate() {} } }));

import { MemoryHub } from '../src/online/db';
import { createRoom, joinRoom, RoomError, type OnlineMe, type RoomSession } from '../src/online/room';
import { onlineCoinsDelta, onlinePayout } from '../src/online/settle';
import { MatchController, type UiState } from '../src/state/controller';
import { DEFAULT_SETTINGS } from '../src/state/store';
import { DEFAULT_RULES, EMPTY_PROFILE, type PlayerView } from '../src/engine/types';
import type { GameEngine } from '../src/engine/engine';
import type { ModeKey } from '../src/state/store';

const look = { avatar: 'av01', frame: 'frame:nenhuma', nameFx: 'name:padrao', kit: 'kit:classico', kitMap: null };
const me = (name: string, coins = 500): OnlineMe => ({ user: name.toLowerCase(), name, avatar: 'av02', look, coins });

interface Dev {
  s: RoomSession;
  c: MatchController;
  ui: UiState | null;
}

async function flush(ms: number, step = 250) {
  for (let t = 0; t < ms; t += step) await vi.advanceTimersByTimeAsync(step);
}

async function setup(mode: ModeKey, humans: number, opts: { stake?: number | null; level?: 'facil' | 'medio'; opening?: number } = {}) {
  const hub = new MemoryHub();
  const stake = opts.stake ?? null;
  const host = await createRoom(hub.db('u0'), me('Dono'), { kind: stake ? 'apostado' : 'normal', mode, level: opts.level ?? 'facil', aggressive: false, stake }, () => 0.37);
  await flush(50, 10);
  const sessions = [host];
  for (let i = 1; i < humans; i++) {
    const s = await joinRoom(hub.db(`u${i}`), me(`Amigo${i}`), host.code);
    await flush(20, 10);
    await s.setReady(true);
    sessions.push(s);
  }
  await flush(50, 10);
  expect(host.state().canStart).toBe(true);
  await host.start();
  await flush(50, 10);
  const devs: Dev[] = [];
  // dono primeiro (publica jogadores e visões); convidados montam a mesa com a 1ª visão
  const make = async (s: RoomSession) => {
    const p = s.ready();
    await flush(100, 10);
    const online = await p;
    const c = new MatchController({
      mode, level: s.meta.level, aggressive: false, stake, playerName: s.me.name, playerAvatar: 'av02',
      settings: { ...DEFAULT_SETTINGS, rules: { ...DEFAULT_RULES }, hints: false }, turnSeconds: 3,
      humanProfile: { ...EMPTY_PROFILE }, seed: s.meta.seed, fastDeal: true, targetScore: 3, online,
      openingMs: opts.opening ? () => opts.opening! : undefined,
    });
    s.attach(c);
    const d: Dev = { s, c, ui: null };
    c.subscribe((u) => (d.ui = u));
    c.start();
    devs.push(d);
  };
  await make(host);
  for (const s of sessions.slice(1)) await make(s);
  return { hub, host, devs };
}

const hostEngine = (d: Dev) => d.c.engine as GameEngine;
const handOf = (v: PlayerView) => JSON.stringify(v.hand);

async function playToEnd(devs: Dev[], maxMs = 15 * 60_000) {
  for (let t = 0; t < maxMs && devs.some((d) => !d.ui?.summary); t += 1000) await vi.advanceTimersByTimeAsync(1000);
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('modo online (pedido 54)', () => {
  it('erros claros ao entrar: não existe, cheia, já começou, saldo', async () => {
    const hub = new MemoryHub();
    await expect(joinRoom(hub.db('x'), me('X'), 'ZZZZZ')).rejects.toThrow('Sala não existe');
    const host = await createRoom(hub.db('a'), me('A'), { kind: 'apostado', mode: '1x1', level: 'medio', aggressive: false, stake: 100 });
    await expect(joinRoom(hub.db('pobre'), me('Pobre', 50), host.code)).rejects.toThrow('Saldo insuficiente');
    const b = await joinRoom(hub.db('b'), me('B'), host.code);
    await expect(joinRoom(hub.db('c'), me('C'), host.code)).rejects.toThrow('Sala cheia');
    await b.setReady(true);
    await flush(50, 10);
    await host.start();
    await flush(50, 10);
    await expect(joinRoom(hub.db('d'), me('D'), host.code)).rejects.toThrow('já começou');
    expect(new RoomError('x')).toBeInstanceOf(Error);
  });

  it('lobby: escolher lugar e time, pronto, só o dono inicia', async () => {
    const hub = new MemoryHub();
    const host = await createRoom(hub.db('a'), me('A'), { kind: 'normal', mode: '2x2', level: 'medio', aggressive: false, stake: null });
    const b = await joinRoom(hub.db('b'), me('B'), host.code);
    await flush(50, 10);
    expect(b.mySeat).toBe(1);
    await b.moveTo(2); // mesmo time do dono
    await flush(50, 10);
    expect(b.mySeat).toBe(2);
    expect(host.state().seats.filter(Boolean)).toHaveLength(2);
    expect(host.state().canStart).toBe(false); // B não está pronto
    expect(b.state().canStart).toBe(false); // só o dono inicia
    await b.setReady(true);
    await flush(50, 10);
    expect(host.state().canStart).toBe(true);
    expect(host.engineSeatOf(2) % 2).toBe(0); // parceiro do dono
  });

  for (const [mode, humans] of [['1x1', 2], ['2x2', 3], ['3x3', 6]] as [ModeKey, number][]) {
    it(`${mode} com ${humans} aparelhos: cada um vê só a própria mão e a partida vai até o fim`, async () => {
      const { devs } = await setup(mode, humans);
      const host = devs[0];
      await flush(3000);
      for (const d of devs.slice(1)) {
        const seat = d.c.me;
        expect(seat).toBeGreaterThan(0);
        const real = hostEngine(host).getViewFor(seat);
        expect(handOf(d.ui!.view)).toBe(handOf(real));
        // o que fica no banco para este convidado não tem as cartas na mão de mais ninguém
        const stored = String((await d.s.db.get(`rooms/${d.s.code}/views/${d.s.db.uid}`)) ?? '');
        expect(stored.length).toBeGreaterThan(100);
        for (let o = 0; o < hostEngine(host).numPlayers; o++) {
          if (o === seat) continue;
          for (const c of hostEngine(host).getViewFor(o).hand) if (c) expect(stored).not.toContain(`"hand":[${JSON.stringify(c)}`);
          const theirs = hostEngine(host).getViewFor(o).hand.filter(Boolean).map((c) => JSON.stringify(c));
          const leak = theirs.filter((c) => !real.hand.some((x) => JSON.stringify(x) === c) && stored.includes(c));
          // carta de outro só aparece se já foi jogada na mesa (pública)
          const played = JSON.stringify(real.rounds);
          for (const c of leak) expect(played).toContain(c);
        }
        expect(d.ui!.view.seat).toBe(seat);
      }
      await playToEnd(devs);
      for (const d of devs) expect(d.ui?.summary).toBeTruthy();
      const winTeam = hostEngine(host).getViewFor(0).winnerTeam;
      for (const d of devs) {
        expect(d.ui!.summary!.won).toBe((d.c.me % 2) === winTeam);
        expect(d.ui!.summary!.scores[0]).toBeGreaterThanOrEqual(d.ui!.summary!.won ? 3 : 0);
      }
    }, 120_000);
  }

  it('abertura da mesa (pedido 103): o dono só dá as cartas depois; ninguém age durante a espera', async () => {
    const { devs } = await setup('1x1', 2, { opening: 6000 });
    const [h, g] = devs;
    await flush(1000);
    expect(h.ui!.openingEnd).toBeGreaterThan(0);
    expect(g.ui!.openingEnd).toBeGreaterThan(0);
    const plays = () => hostEngine(h).getViewFor(0).log.filter((l) => l.ev.type === 'play' || l.ev.type === 'truco').length;
    g.c.humanAct({ type: 'play', index: 0 });
    h.c.humanAct({ type: 'play', index: 0 });
    g.c.humanAct({ type: 'truco' });
    h.c.humanAct({ type: 'truco' });
    await flush(4000);
    expect(plays()).toBe(0);
    expect(g.ui!.openingEnd).toBeGreaterThan(0);
    await flush(3000);
    expect(h.ui!.openingEnd).toBe(0);
    expect(g.ui!.openingEnd).toBe(0);
    await flush(20000);
    expect(plays()).toBeGreaterThan(0);
  });

  it('sinais só chegam ao próprio time', async () => {
    const { devs } = await setup('2x2', 4);
    await flush(3000);
    const a = devs.find((d) => d.c.me === 1)!; // time 1
    const partner = devs.find((d) => d.c.me === 3)!;
    const enemy = devs.find((d) => d.c.me === 2)!;
    a.c.sendSignal('zap');
    await flush(1000);
    expect(partner.ui!.view.signals.some((s) => s.seat === 1 && s.type === 'zap')).toBe(true);
    expect(enemy.ui!.view.signals.some((s) => s.seat === 1)).toBe(false);
    expect(devs[0].ui!.view.signals.some((s) => s.seat === 1)).toBe(false);
  }, 60_000);

  it('jogador cai: bot joga por ele, aviso na mesa; volta em 60 s e retoma; depois disso o lugar fica com o bot', async () => {
    const { hub, devs } = await setup('2x2', 2);
    const host = devs[0];
    const guest = devs[1];
    await flush(2000);
    hub.disconnect(guest.s.db.uid);
    await flush(1000);
    const seat = guest.c.me;
    expect(host.c.players[seat].away).toBe(true);
    expect(host.ui!.notice).toBe('Amigo1 caiu, bot jogando por ele');
    const before = hostEngine(host).getViewFor(0).log.length;
    await flush(8000);
    expect(hostEngine(host).getViewFor(0).log.length).toBeGreaterThan(before); // a mesa não parou
    // volta antes de 60 s
    hub.reconnect(guest.s.db.uid);
    guest.s.setHidden(false);
    await flush(1500);
    expect(host.c.players[seat].away).toBe(false);
    expect(host.ui!.notice).toBeNull();
    // minimizou no iPhone: também cai para o bot
    guest.s.setHidden(true);
    await flush(1000);
    expect(host.c.players[seat].away).toBe(true);
    await flush(61_000);
    expect(host.c.players[seat].gone).toBe(true);
    guest.s.setHidden(false);
    await flush(1000);
    expect(host.c.players[seat].away).toBe(true); // passou dos 60 s
  }, 120_000);

  it('dono cai: convidado espera (mesa parada) e depois de 60 s a sala fecha com aposta devolvida', async () => {
    const { hub, devs } = await setup('1x1', 2, { stake: 50 });
    const guest = devs[1];
    await flush(2000);
    hub.disconnect(devs[0].s.db.uid);
    await flush(14_000);
    expect(guest.ui!.waitingHost).toBe(true);
    expect(guest.ui!.summary).toBeNull();
    await flush(62_000);
    const s = guest.ui!.summary!;
    expect(s.aborted).toBe(true);
    expect(s.online?.technical).toBe(true);
    expect(onlinePayout(50, s)).toBe(50); // devolvida
    expect(onlineCoinsDelta(50, s)).toBe(0);
  }, 120_000);

  it('apostado: cada um ganha ou perde conforme o time; abandonar = derrota', async () => {
    const { devs } = await setup('2x2', 2, { stake: 40 });
    await playToEnd(devs);
    const [a, b] = devs.map((d) => d.ui!.summary!);
    const sameTeam = devs[0].c.me % 2 === devs[1].c.me % 2;
    expect(a.won === b.won).toBe(sameTeam);
    for (const s of [a, b]) expect(onlineCoinsDelta(40, s)).toBe(s.won ? 40 : -40);
    expect(onlineCoinsDelta(40, { won: false, aborted: true, online: { technical: false } })).toBe(-40);
  }, 120_000);

  it('convidado que abandona: o dono passa o lugar para o bot na hora', async () => {
    const { devs } = await setup('1x1', 2);
    await flush(2000);
    devs[1].c.quit();
    await flush(1000);
    expect(devs[1].ui!.summary!.aborted).toBe(true);
    expect(devs[0].c.players[devs[1].c.me].gone).toBe(true);
    expect(devs[0].ui!.summary).toBeNull(); // a partida do dono segue
  }, 60_000);
});
