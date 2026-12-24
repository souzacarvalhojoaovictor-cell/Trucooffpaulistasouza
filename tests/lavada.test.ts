import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { nextBestLavada } from '../src/state/missions';
import { isLavada } from '../src/ui/shareVictory';

describe('pedido 84: placar real da lavada', () => {
  it('10 x 0 e mão de 12 ganha: acaba em 12 (regra), placar real 22 x 0', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, initialScores: [10, 0], firstDealer: 1 }, 7);
    // força a mão a valer 12 e o time 0 a vencer
    (e as unknown as { endHand: (r: unknown) => void }).endHand({ winnerTeam: 0, points: 12, reason: 'test' });
    const v = e.getViewFor(0);
    expect(v.scores).toEqual([12, 0]);
    expect(v.realScores).toEqual([22, 0]);
    expect(v.winnerTeam).toBe(0);
  });
  it('selo Lavada só quando passa do 12', () => {
    expect(isLavada({ scores: [12, 0], realScores: [22, 0] })).toBe(true);
    expect(isLavada({ scores: [12, 3], realScores: [12, 3] })).toBe(false);
    expect(isLavada({ scores: [12, 3] })).toBe(false);
  });
  it('Maior lavada guarda a vitória de maior diferença real', () => {
    const base = { won: true, aborted: false, scores: [12, 0] as [number, number] };
    expect(nextBestLavada(undefined, { ...base, realScores: [22, 0] } as never)).toEqual([22, 0]);
    expect(nextBestLavada([22, 0], { ...base, realScores: [13, 0] } as never)).toBeNull();
    expect(nextBestLavada([13, 4], { ...base, realScores: [15, 0] } as never)).toEqual([15, 0]);
    expect(nextBestLavada(undefined, { ...base, won: false, realScores: [0, 22] } as never)).toBeNull();
  });
});
