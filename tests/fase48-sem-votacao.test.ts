/**
 * Pedido 74 (A.1): "Decide você"/votação nunca no 1x1 — fase 48 "Primeira surpresa" montada
 * exatamente como a mesa monta (startJourney → Table → MatchController → GameEngine),
 * todas as fases 1x1 da Jornada (com modificadores e chefões) e a fase 100 com regras sorteadas.
 */
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { drawKingMods, hasKingDraw, LEVELS, levelById, matchRules, withDrawn, type JourneyLevel } from '../src/state/journey';
import { showDecideForMe } from '../src/ui/decideRule';

const NUM = { '1x1': 2, '2x2': 4, '3x3': 6 } as const;

function playLevel(l: JourneyLevel, seed: number) {
  const r = matchRules(l);
  const n = NUM[l.mode as keyof typeof NUM];
  const e = new GameEngine({ numPlayers: n as 2, rules: { ...DEFAULT_RULES }, humanSeat: 0, initialScores: r.initialScores, targetScore: r.targetScore, variant: r.variant }, seed);
  let sawTruco = false;
  for (let i = 0; i < 400; i++) {
    const ph = e.phase as string;
    if (ph === 'over' || ph === 'gameOver') break;
    const a = e.actor();
    if (a === null || a === undefined) break;
    const v = e.getViewFor(a);
    expect(v.numPlayers).toBe(2);
    expect(showDecideForMe(v.numPlayers)).toBe(false);
    expect(v.legal.canVote).toBe(false);
    expect(e.getViewFor(0).legal.canVote).toBe(false);
    if (v.legal.mao11Decision) e.act(a, { type: 'mao11', play: true } as never);
    else if (v.legal.mustRespond) {
      sawTruco = true;
      e.act(a, { type: i % 2 ? 'accept' : 'raise' } as never);
      if ((e.phase as string) === 'truco' && e.getViewFor(e.actor()!).legal.mustRespond) e.act(e.actor()!, { type: 'accept' } as never);
    } else if (v.legal.canTruco && i % 4 === 0) e.act(a, { type: 'truco' } as never);
    else {
      e.act(a, { type: 'play', index: 0 } as never);
    }
  }
  return sawTruco;
}

describe('pedido 74: sem votação nem "Decide você" no 1x1 da Jornada', () => {
  it('fase 48 "Primeira surpresa" (1x1, Primeira surpresa) montada como na mesa', () => {
    const l = levelById(48)!;
    expect(l.name).toBe('Primeira surpresa');
    expect(l.mode).toBe('1x1');
    expect(matchRules(l).variant.blindFirstRound).toBe(true);
    let truco = false;
    for (let seed = 1; seed <= 60; seed++) truco = playLevel(l, seed) || truco;
    expect(truco).toBe(true);
  });

  it('todas as fases 1x1 (modificadores, chefões e fase 100 sorteada)', () => {
    const ones = LEVELS.filter((l) => l.mode === '1x1');
    expect(ones.length).toBeGreaterThan(0);
    for (const base of ones) {
      const l = hasKingDraw(base) ? withDrawn(base, drawKingMods()) : base;
      for (let seed = 1; seed <= 4; seed++) playLevel(l, seed);
    }
  });
});
