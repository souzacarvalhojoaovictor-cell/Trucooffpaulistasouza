import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { autoDecision } from '../src/bots/ai';

describe('"Decide você" (pedido 37)', () => {
  it('responde ao truco com uma ação válida, pelas regras dos bots', () => {
    for (let seed = 1; seed < 40; seed++) {
      const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0 }, seed);
      const v0 = e.getViewFor(e.getViewFor(0).currentSeat as 0 | 1);
      const asker = v0.currentSeat as 0 | 1;
      if (!e.getViewFor(asker).legal.canTruco) continue;
      e.act(asker, { type: 'truco' });
      const responder = (1 - asker) as 0 | 1;
      const v = e.getViewFor(responder);
      expect(v.legal.mustRespond).toBe(true);
      const a = autoDecision(v);
      expect(['run', 'accept', 'raise']).toContain(a.type);
      expect(() => e.act(responder, a as never)).not.toThrow();
    }
  });
});
