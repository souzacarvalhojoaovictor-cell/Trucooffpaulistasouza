import { describe, expect, it } from 'vitest';
import { canMakeRound } from '../src/bots/ai';
import type { PlayerView } from '../src/engine/types';

// vira 4 de ouros: manilhas são os 5; mesa com um 3 do adversário (carta comum mais forte)
const view = (hand: [string, string][], plays: { seat: number; card: [string, string] }[]) =>
  ({
    seat: 2,
    team: 0,
    numPlayers: 4,
    vira: { rank: '4', suit: 'o' },
    hand: hand.map(([rank, suit]) => ({ rank, suit })),
    rounds: [{ starter: 0, result: null, winnerSeat: null, plays: plays.map((p) => ({ seat: p.seat, covered: false, card: { rank: p.card[0], suit: p.card[1] } })) }],
  }) as unknown as PlayerView;

describe('"Faz essa rodada!" (pedido 50)', () => {
  it('diz que faz quando alguma carta vence a mesa, mesmo com mão fraca no geral', () => {
    expect(canMakeRound(view([['4', 'p'], ['6', 'c'], ['5', 'e']], [{ seat: 1, card: ['3', 'c'] }]))).toBe(true);
  });
  it('"Não dá" só quando nenhuma carta vence', () => {
    expect(canMakeRound(view([['4', 'p'], ['6', 'c'], ['K', 'e']], [{ seat: 1, card: ['3', 'c'] }]))).toBe(false);
  });
  it('adversário ainda não jogou: tenta', () => {
    expect(canMakeRound(view([['4', 'p'], ['6', 'c'], ['K', 'e']], []))).toBe(true);
  });
});
