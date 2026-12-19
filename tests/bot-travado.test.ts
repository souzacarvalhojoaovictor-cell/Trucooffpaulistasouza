/**
 * Pedido 67: bot que não responde e bot com erro nunca travam a mesa.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/audio/sound', () => ({ sound: { play() {}, shout() {}, vibrate() {} } }));
const mode = { kind: 'ok' as 'ok' | 'hang' | 'throw' };
vi.mock('../src/bots/client', async () => {
  const ai = await vi.importActual<typeof import('../src/bots/ai')>('../src/bots/ai');
  return {
    botClient: {
      decide: (input: Parameters<typeof ai.decide>[0]) => {
        if (mode.kind === 'hang') return new Promise(() => {});
        if (mode.kind === 'throw') return Promise.resolve().then(() => { throw new Error('falha simulada'); });
        return Promise.resolve(ai.decide(input));
      },
    },
  };
});

import { MatchController, type UiState } from '../src/state/controller';
import { DEFAULT_SETTINGS } from '../src/state/store';
import { DEFAULT_RULES, EMPTY_PROFILE } from '../src/engine/types';
import type { GameEngine } from '../src/engine/engine';

function make(seed = 7) {
  const c = new MatchController({
    mode: '1x1', level: 'mestre', aggressive: true, stake: 1000, playerName: 'Eu', playerAvatar: 'av02',
    settings: { ...DEFAULT_SETTINGS, rules: { ...DEFAULT_RULES }, hints: false }, turnSeconds: 6,
    humanProfile: { ...EMPTY_PROFILE }, seed, fastDeal: true, targetScore: 12,
  });
  const box: { ui: UiState | null } = { ui: null };
  c.subscribe((u) => (box.ui = u));
  return { c, box };
}

/** O humano joga sempre a primeira carta / aceita, para a vez passar ao bot. */
function humanPlays(c: MatchController) {
  const v = c.engine.getViewFor(c.me);
  if (c.engine.actor() !== c.me) return;
  if (v.legal.mustRespond) c.humanAct({ type: 'accept' });
  else if (v.legal.mao11Decision) c.humanAct({ type: 'mao11', play: true });
  else if (v.hand.length) c.humanAct({ type: 'play', index: 0, covered: false } as never);
}

async function botMoves(c: MatchController, ms: number) {
  let moves = 0;
  let last = '';
  for (let t = 0; t < ms; t += 250) {
    humanPlays(c);
    await vi.advanceTimersByTimeAsync(250);
    const e = c.engine as GameEngine;
    const k = `${e.handNo}:${JSON.stringify(e.getViewFor(1).hand.length)}:${e.phase}`;
    if (k !== last) moves++;
    last = k;
  }
  return moves;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  mode.kind = 'ok';
  vi.useRealTimers();
});

describe('bot travado (pedido 67)', () => {
  it('bot que não responde: a jogada automática entra quando o tempo dele acaba', async () => {
    mode.kind = 'hang';
    const { c, box } = make();
    c.start();
    const moves = await botMoves(c, 60_000);
    expect(moves).toBeGreaterThan(4);
    expect(box.ui?.stuck).toBeFalsy();
    c.dispose();
  });

  it('bot com erro na decisão: registra e usa a jogada automática', async () => {
    mode.kind = 'throw';
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { c } = make(11);
    c.start();
    const moves = await botMoves(c, 40_000);
    expect(moves).toBeGreaterThan(4);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
    c.dispose();
  });

  it('mesa parada: vigia retoma; se não der, "Destravar partida" e, por fim, aposta devolvida', async () => {
    mode.kind = 'hang';
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { c, box } = make(3);
    c.start();
    // simula um travamento total: nenhuma jogada é aceita pelo motor
    const e = c.engine as GameEngine;
    await vi.advanceTimersByTimeAsync(3000);
    const realAct = e.act.bind(e);
    e.act = () => {
      throw new Error('motor travado');
    };
    const realHuman = c.humanAct.bind(c);
    c.humanAct = () => {};
    for (let t = 0; t < 40_000 && !box.ui?.stuck; t += 500) await vi.advanceTimersByTimeAsync(500);
    expect(box.ui?.stuck).toBe(true);
    c.unstick();
    for (let t = 0; t < 15_000 && !box.ui?.summary; t += 500) await vi.advanceTimersByTimeAsync(500);
    expect(box.ui?.summary?.technical).toBe(true);
    expect(box.ui?.summary?.won).toBe(false);
    e.act = realAct;
    c.humanAct = realHuman;
    err.mockRestore();
    c.dispose();
  });
});
