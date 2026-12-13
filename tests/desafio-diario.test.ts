import { describe, expect, it } from 'vitest';
import type { MatchSummary } from '../src/state/controller';
import { applyDaily, currentStreak, dailyChallenge, dailyDone, dailyScore, STREAK_CHEST_EVERY, tierOf } from '../src/state/daily';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { matchRules } from '../src/state/journey';
import { mergeSaves } from '../src/state/cloud';
import { defaultSave, migrate, type SaveData } from '../src/state/store';

const sum = (won: boolean, us = 12, them = 4, trucadas = 2): MatchSummary => ({
  won, scores: [us, them], highlights: [], aborted: false,
  stats: { trucosRan: 0, trucosAskedWon: 1 }, events: { handsWon: 7, trucadaWon: trucadas, bestHandWon: 3, signals: 4 },
});
const prof = (): SaveData => ({ ...defaultSave(), profile: { name: 'A', avatar: 'av01', createdAt: '' } });

describe('desafio diário (pedido 32.2)', () => {
  it('o mesmo desafio e as mesmas cartas para todo mundo no mesmo dia', () => {
    const a = dailyChallenge('2026-12-14');
    const b = dailyChallenge('2026-12-14');
    expect(a).toEqual(b);
    const days = Array.from({ length: 30 }, (_, i) => dailyChallenge(`2027-01-${String(i + 1).padStart(2, '0')}`));
    expect(new Set(days.map((d) => d.seed)).size).toBe(30);
    expect(new Set(days.map((d) => JSON.stringify([d.level.mode, d.level.modifiers]))).size).toBeGreaterThan(10);
    for (const d of days) {
      expect(d.level.modifiers.length).toBeGreaterThanOrEqual(1);
      expect(d.level.modifiers.length).toBeLessThanOrEqual(2);
    }
    // mesma semente → mesmas mãos (dois aparelhos)
    const r = matchRules(a.level);
    const n = a.level.mode === '1x1' ? 2 : a.level.mode === '2x2' ? 4 : 6;
    const mk = () => new GameEngine({ numPlayers: n as 2, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant }, a.seed);
    expect(mk().getViewFor(0).hand).toEqual(mk().getViewFor(0).hand);
    expect(mk().getViewFor(0).vira).toEqual(mk().getViewFor(0).vira);
  });

  it('pontuação: vitória + margem + trucos + regras cumpridas; faixas', () => {
    const l = dailyChallenge('2026-12-14').level;
    const win = dailyScore(l, sum(true, 12, 2, 3));
    const lose = dailyScore(l, sum(false, 8, 12, 1));
    expect(win.total).toBeGreaterThan(lose.total);
    expect(win.total).toBeGreaterThanOrEqual(500 + 10 * 25 + 3 * 40);
    expect(tierOf(1300).chest).toBe('raro');
    expect(tierOf(0).chest).toBeUndefined();
  });

  it('uma tentativa oficial por dia; as outras são treino (nada de prêmio)', () => {
    const date = '2026-12-14';
    const l = dailyChallenge(date).level;
    const r1 = applyDaily(prof(), date, l, sum(true));
    expect(r1.result.official).toBe(true);
    expect(r1.save.coins).toBe(r1.result.coins);
    expect(dailyDone(r1.save, date)).toBe(true);
    const r2 = applyDaily(migrate(JSON.parse(JSON.stringify(r1.save))), date, l, sum(true, 12, 0, 5));
    expect(r2.result.official).toBe(false);
    expect(r2.save.coins).toBe(r1.save.coins);
    expect(r2.save.daily?.score).toBe(r1.save.daily?.score);
  });

  it('sequência: dias seguidos; 7 dias = baú Épico; pular um dia zera', () => {
    let s = prof();
    for (let d = 1; d <= STREAK_CHEST_EVERY; d++) {
      const date = `2027-02-${String(d).padStart(2, '0')}`;
      s = applyDaily(s, date, dailyChallenge(date).level, sum(false, 4, 12, 0)).save;
    }
    expect(s.daily?.streak).toBe(7);
    expect(s.chests.filter((c) => c.tier === 'epico')).toHaveLength(1);
    expect(currentStreak(s, '2027-02-08')).toBe(7);
    expect(currentStreak(s, '2027-02-10')).toBe(0);
    s = applyDaily(s, '2027-02-10', dailyChallenge('2027-02-10').level, sum(true)).save;
    expect(s.daily?.streak).toBe(1);
  });

  it('sincronizar não soma a pontuação nem libera outra tentativa oficial', () => {
    const date = '2026-12-14';
    const base = prof();
    const a = applyDaily(base, date, dailyChallenge(date).level, sum(true)).save;
    const m = mergeSaves(base, a, a);
    expect(m.daily).toEqual(a.daily);
    expect(dailyDone(m, date)).toBe(true);
  });
});
