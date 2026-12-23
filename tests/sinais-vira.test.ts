import { describe, expect, it } from 'vitest';
import { bestSignals, resignals } from '../src/bots/ai';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type PlayerView } from '../src/engine/types';
import type { Card } from '../src/engine/cards';

const c = (rank: string, suit: string) => ({ rank, suit }) as Card;
const view = (hand: Card[], o: Partial<PlayerView> = {}) =>
  ({ numPlayers: 4, ferro: false, hand, vira: c('7', 'o'), seat: 0, handNo: 1, signals: [], variant: undefined, ...o }) as unknown as PlayerView;

describe('pedidos 175/176: sinais', () => {
  it('Mão de 4: limite de 4 sinais no motor', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, variant: { handSize: 4 } }, 3);
    expect(e.signalsLeft(0)).toBe(4);
    for (let i = 0; i < 4; i++) e.signal(0, 'nada');
    expect(() => e.signal(0, 'nada')).toThrow();
    const n = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, 3);
    expect(n.signalsLeft(0)).toBe(3);
  });
  it('Mão de 4: bot pode mandar 4 sinais', () => {
    const v = view([c('Q', 'p'), c('4', 'c'), c('5', 'e'), c('6', 'o')], { variant: { handSize: 4 } });
    // vira 7 → manilha Q: zap (Q de paus) + 3 fracas
    expect(bestSignals(v)).toEqual(['zap', 'nada', 'nada', 'nada']);
  });
  it('vira escondida: sem naipe de manilha e sem 👎; só 3/2/A, ou espera', () => {
    expect(bestSignals(view([c('Q', 'p'), c('4', 'c'), c('5', 'e')], { viraHidden: true }))).toEqual([]);
    expect(bestSignals(view([c('3', 'p'), c('3', 'c'), c('5', 'e')], { viraHidden: true }))).toEqual(['3', '3']);
  });
  it('vira apareceu: sinaliza só o que é novo', () => {
    const v = view([c('3', 'p'), c('Q', 'c'), c('5', 'e')], { signals: [{ seat: 0, type: '3', handNo: 1, round: 0, t: 1 }] as PlayerView['signals'] });
    expect(resignals(v)).toEqual(['copas', 'nada']);
  });
});
