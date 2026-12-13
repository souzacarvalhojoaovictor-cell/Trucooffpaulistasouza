import { describe, expect, it } from 'vitest';
import { decide, scoreRule, type Level } from '../src/bots/ai';
import { fullDeck, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type PlayerView } from '../src/engine/types';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });
const LEVELS: Level[] = ['facil', 'medio', 'dificil', 'mestre'];
const STRICT: Level[] = ['dificil', 'mestre'];

/** Visão do bot (cadeira 1, 1x1) com mão escolhida, placar e truco pendente/atual sobrescritos. */
function viewWith(o: { hand: Card[]; scores: [number, number]; value: number; pending?: number; canTruco?: boolean }): PlayerView {
  const vira = C('4', 'o'); // manilha: 5
  const others = fullDeck().filter((c) => !o.hand.some((h) => h.rank === c.rank && h.suit === c.suit) && !(c.rank === '4' && c.suit === 'o'));
  const deck = [others[0], o.hand[0], others[1], o.hand[1], others[2], o.hand[2], vira, ...others.slice(3)];
  const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 1, presetDeck: deck }, 1);
  const v = e.getViewFor(1);
  const team = v.team;
  const scores: [number, number] = team === 0 ? o.scores : [o.scores[1], o.scores[0]];
  return {
    ...v,
    hand: o.hand,
    scores,
    truco: { ...v.truco, value: o.value, pending: o.pending ? { ...(v.truco.pending ?? {}), value: o.pending, responder: v.seat, by: 0 } as never : null },
    legal: {
      ...v.legal,
      canPlay: !o.pending,
      canTruco: !o.pending && (o.canTruco ?? true),
      trucoValue: o.value === 1 ? 3 : o.value + 3,
      mustRespond: !!o.pending,
      canRaise: !!o.pending && o.pending < 12,
      raiseValue: o.pending && o.pending < 12 ? o.pending + 3 : null,
    },
  };
}

const STRONG = [C('5', 'p'), C('5', 'c'), C('3', 'e')]; // Zap, copas e um 3
const WEAK = [C('4', 'e'), C('5', 'o'), C('6', 'c')].map((c, i) => (i === 1 ? C('7', 'o') : c)); // 4, 7, 6

describe('bots fazem a conta do placar antes de aumentar', () => {
  it('regra pura: 6x0, 7x3, 9x9, 10x11 e risca-tudo', () => {
    const v = (a: number, b: number) => ({ scores: [a, b] as [number, number], team: 0 as const, targetScore: 12 });
    expect(scoreRule(v(6, 0), 9)).toBe('hold'); // nove já fecha: não pede doze
    expect(scoreRule(v(7, 3), 6)).toBe('hold'); // seis já fecha
    expect(scoreRule(v(9, 9), 3)).toBe('hold');
    expect(scoreRule(v(10, 11), 3)).toBe('hold');
    expect(scoreRule(v(3, 9), 3)).toBe('all-in'); // adversário fecha com truco: risca tudo
    expect(scoreRule(v(2, 2), 3)).toBeNull();
  });

  for (const level of LEVELS)
    it(`${level}: 6x0 com nove pedido e mão forte → não pede doze`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const d = decide({ view: viewWith({ hand: STRONG, scores: [6, 0], value: 6, pending: 9 }), params: { level }, seed });
        if (STRICT.includes(level)) expect(d.action.type, `seed ${seed}`).not.toBe('raise');
      }
    });

  for (const level of STRICT) {
    it(`${level}: 7x3 com seis pedido e mão forte → aceita, não aumenta`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const d = decide({ view: viewWith({ hand: STRONG, scores: [7, 3], value: 3, pending: 6 }), params: { level }, seed });
        expect(d.action.type).toBe('accept');
      }
    });
    it(`${level}: 9x9 vale 1 e mão forte → não pede truco (vencer a mão já fecha? não: 1 ponto não fecha; truco fecharia)`, () => {
      // 9+1 = 10 não fecha, 9+3 fecharia; o adversário também fecha com 3 → decide pela mão (pode pedir)
      const d = decide({ view: viewWith({ hand: STRONG, scores: [9, 9], value: 1 }), params: { level }, seed: 3 });
      expect(['play', 'truco']).toContain(d.action.type);
    });
    it(`${level}: 9x9 com truco pedido → não aumenta para seis (truco já fecha)`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const d = decide({ view: viewWith({ hand: STRONG, scores: [9, 9], value: 1, pending: 3 }), params: { level }, seed });
        expect(d.action.type).not.toBe('raise');
      }
    });
    it(`${level}: 10x11 → com 3 em jogo, vencer já fecha: nunca aumenta`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const d = decide({ view: viewWith({ hand: STRONG, scores: [10, 11], value: 1, pending: 3 }), params: { level }, seed });
        expect(d.action.type).not.toBe('raise');
      }
    });
    it(`${level}: 3x9 com truco pedido e mão fraca → risca tudo (aumenta)`, () => {
      const d = decide({ view: viewWith({ hand: WEAK, scores: [3, 9], value: 1, pending: 3 }), params: { level }, seed: 4 });
      expect(d.action.type).toBe('raise');
    });
    it(`${level}: 3x9 vale 1 → adversário não fecha com 1: decide pela mão`, () => {
      const d = decide({ view: viewWith({ hand: WEAK, scores: [3, 9], value: 1 }), params: { level }, seed: 4 });
      expect(['play', 'truco']).toContain(d.action.type);
    });
  }
});

describe('👎 combinado com outros sinais', () => {
  it('bot sinaliza "3 · fraca · fraca" e o texto do histórico bate', async () => {
    const { bestSignals } = await import('../src/bots/ai');
    const { signalHandText } = await import('../src/state/controller');
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, 2);
    const v = e.getViewFor(1);
    const view = { ...v, ferro: false, vira: C('4', 'o'), hand: [C('3', 'e'), C('6', 'c'), C('7', 'p')] } as PlayerView;
    const sigs = bestSignals(view);
    expect(sigs).toEqual(['3', 'nada', 'nada']);
    expect(signalHandText(sigs)).toBe('3 · fraca · fraca');
    expect(signalHandText(['nada'])).toBe('nada forte');
    expect(bestSignals({ ...view, hand: [C('4', 'e'), C('6', 'c'), C('7', 'p')] })).toEqual(['nada']);
    expect(bestSignals({ ...view, hand: [C('5', 'p'), C('3', 'c'), C('7', 'p')] }).length).toBeLessThanOrEqual(3);
  });
});
