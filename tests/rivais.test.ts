import { describe, expect, it } from 'vitest';
import { decide } from '../src/bots/ai';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { ACHIEVEMENTS } from '../src/state/achievements';
import { applyRival, bestRivalWins, pickRival, rivalById, rivalRecord, RIVALS, rivalsBeaten } from '../src/state/rivals';
import { defaultSave } from '../src/state/store';

describe('Rivais fixos (pedido 32.5)', () => {
  it('10 rivais com avatar, falas e ids únicos', () => {
    expect(RIVALS).toHaveLength(10);
    expect(new Set(RIVALS.map((r) => r.id)).size).toBe(10);
    expect(new Set(RIVALS.map((r) => r.avatar)).size).toBe(10);
    for (const r of RIVALS) for (const k of ['hello', 'truco', 'win', 'lose'] as const) expect(r.lines[k].length).toBeGreaterThan(0);
  });
  it('aparecem com frequência, mas nem sempre', () => {
    let n = 0;
    let x = 1;
    const rng = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2000; i++) if (pickRival(rng)) n++;
    expect(n / 2000).toBeGreaterThan(0.4);
    expect(n / 2000).toBeLessThan(0.7);
  });
  it('confronto soma vitórias e derrotas e alimenta as conquistas', () => {
    let s = defaultSave();
    s = applyRival(s, 'blefador', true);
    s = applyRival(s, 'blefador', false);
    s = applyRival(s, 'vovo', true);
    s = applyRival(s, 'inexistente', true);
    expect(rivalRecord(s, 'blefador')).toEqual({ w: 1, l: 1 });
    expect(rivalsBeaten(s)).toBe(2);
    expect(bestRivalWins(s)).toBe(1);
    expect(ACHIEVEMENTS.find((a) => a.id === 'rival1')!.goal!(s)).toEqual([2, 1]);
    expect(ACHIEVEMENTS.find((a) => a.id === 'rivaltodos')!.goal!(s)).toEqual([2, 10]);
  });
  it('personalidade muda o estilo: o Blefador truca mais que o Medroso', () => {
    const count = (id: string) => {
      let t = 0;
      for (let seed = 0; seed < 400; seed++) {
        const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, firstDealer: 1 }, seed);
        const v = e.getViewFor(0);
        if (!v.legal.canTruco) continue;
        if (decide({ view: v, params: { level: 'dificil', style: rivalById(id)!.style }, seed }).action.type === 'truco') t++;
      }
      return t;
    };
    expect(count('blefador')).toBeGreaterThan(count('medroso'));
  });
});
