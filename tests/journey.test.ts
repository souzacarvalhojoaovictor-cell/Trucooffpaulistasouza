import { describe, expect, it } from 'vitest';
import { applyJourney, levelById, totalStars, unlockedUpTo } from '../src/state/journey';
import { matchEvents } from '../src/state/missions';
import { defaultSave, migrate } from '../src/state/store';
import type { MatchSummary } from '../src/state/controller';

const sum = (won: boolean, opp: number, trucadas = 0, ran = 0): MatchSummary =>
  ({ won, aborted: false, scores: [won ? 12 : opp, won ? opp : 12], events: { handsWon: 5, trucadaWon: trucadas, bestHandWon: 3, signals: 0 }, stats: { trucosRan: ran } }) as unknown as MatchSummary;

describe('Jornada: progresso e recompensas', () => {
  it('fases liberam em sequência', () => {
    let s = defaultSave();
    expect(unlockedUpTo(s)).toBe(1);
    s = applyJourney(s, levelById(1)!, sum(false, 0)).save;
    expect(unlockedUpTo(s)).toBe(1);
    s = applyJourney(s, levelById(1)!, sum(true, 8)).save;
    expect(unlockedUpTo(s)).toBe(2);
  });

  it('primeira vitória paga a fase; replay só paga estrela nova', () => {
    const l = levelById(1)!; // estrelas: vencer, 1 trucada, adversário < 6
    let s = { ...defaultSave(), coins: 0 };
    let r = applyJourney(s, l, sum(true, 8));
    expect(r.result.coins).toBe(l.reward.coins);
    expect(r.result.stars).toEqual([true, false, false]);
    s = r.save;
    r = applyJourney(s, l, sum(true, 8));
    expect(r.result.coins).toBe(0);
    r = applyJourney(s, l, sum(true, 2, 1));
    expect(r.result.newStars).toEqual([false, true, true]);
    expect(r.result.coins).toBe(20);
    expect(totalStars(r.save)).toBe(3);
  });

  it('fase 10 dá a moldura Desbravador uma vez só', () => {
    const l = levelById(10)!;
    const r = applyJourney(defaultSave(), l, sum(true, 10));
    expect(r.result.item).toBe('frame:desbravador');
    expect(r.save.owned).toContain('frame:desbravador');
    expect(r.result.next).toBeUndefined();
  });

  it('save antigo ganha o campo journey vazio', () => {
    const old = { ...defaultSave() } as Record<string, unknown>;
    delete old.journey;
    expect(migrate(old).journey).toEqual({});
  });

  it('missões contam vitória e estrelas da Jornada', () => {
    const ev = matchEvents({ mode: '1x1', level: 'facil', stake: null, summary: sum(true, 2, 1), journey: { won: true, newStars: 3, boss: false } });
    expect(ev.jornadaWin).toBe(1);
    expect(ev.jornadaStar).toBe(3);
    expect(matchEvents({ mode: '1x1', level: 'facil', stake: null, summary: sum(true, 2) }).jornadaStar).toBe(0);
  });
});
