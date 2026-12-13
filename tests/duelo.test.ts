import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { ACHIEVEMENTS } from '../src/state/achievements';
import { DUEL_COINS, duelFile, duelInvolves, duelState, headToHead, newDuel, settleDuels, type Duel } from '../src/state/duel';
import { defaultSave } from '../src/state/store';

const r = (score: number) => ({ score, won: score >= 500, pts: [12, 5] as [number, number], at: '' });

describe('Duelo da mesma mão (pedido 32.7)', () => {
  it('mesma semente = mesmas cartas para os dois', () => {
    const d = newDuel('ana', 'bia', '2x2');
    const a = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, d.seed).getViewFor(0);
    const b = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, d.seed).getViewFor(0);
    expect(a.hand).toEqual(b.hand);
    expect(a.vira).toEqual(b.vira);
  });
  it('arquivo por par; só lista os duelos em que estou', () => {
    const d = newDuel('ana', 'bia', '1x1');
    const f = duelFile(d).replace('duels/', '');
    expect(duelInvolves(f, 'ana')).toBe(true);
    expect(duelInvolves(f, 'bia')).toBe(true);
    expect(duelInvolves(f, 'caio')).toBe(false);
  });
  it('estado, placar geral e prêmio uma vez só', () => {
    const base: Duel = { ...newDuel('ana', 'bia', '1x1'), results: {} };
    const d1 = { ...base, id: 'x1', results: { ana: r(900), bia: r(600) } };
    const d2 = { ...base, id: 'x2', results: { ana: r(300), bia: r(700) } };
    const d3 = { ...base, id: 'x3', results: { ana: r(800) } };
    const d4 = { ...base, id: 'x4', results: {} };
    expect([d1, d2, d3, d4].map((d) => duelState(d, 'ana'))).toEqual(['won', 'lost', 'waiting', 'play']);
    expect(duelState(d3, 'bia')).toBe('play');
    expect(headToHead([d1, d2, d3], 'ana', 'bia')).toEqual({ w: 1, l: 1, d: 0 });
    const s0 = defaultSave();
    const once = settleDuels(s0, [d1, d2, d3], 'ana');
    expect(once.coins).toBe(DUEL_COINS);
    expect(once.save.coins).toBe(s0.coins + DUEL_COINS);
    expect(once.save.duelStats).toEqual({ w: 1, l: 1, d: 0 });
    const twice = settleDuels(once.save, [d1, d2, d3], 'ana');
    expect(twice.coins).toBe(0);
    expect(twice.save.coins).toBe(once.save.coins);
    expect(ACHIEVEMENTS.find((a) => a.id === 'duelo1')!.goal!(once.save)).toEqual([1, 1]);
  });
});
