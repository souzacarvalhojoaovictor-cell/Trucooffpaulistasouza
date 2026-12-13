import { describe, expect, it } from 'vitest';
import type { MatchSummary } from '../src/state/controller';
import { applyRanked, divisionOf, LEGEND_PR, rankedLevel, rankedState, rankLabel, settleSeason, SHIELD_MATCHES } from '../src/state/ranked';
import { mergeSaves } from '../src/state/cloud';
import { defaultSave, type SaveData } from '../src/state/store';

const sum = (won: boolean): MatchSummary => ({ won, scores: won ? [12, 4] : [4, 12], highlights: [], aborted: false, stats: {}, events: { handsWon: 5, trucadaWon: 1, bestHandWon: 3, signals: 2 } });
const DEZ = new Date(2026, 11, 13);
const JAN = new Date(2027, 0, 2);
const prof = (): SaveData => ({ ...defaultSave(), profile: { name: 'A', avatar: 'av01', createdAt: '' } });

describe('Ranqueado (pedido 32.3)', () => {
  it('divisões e degraus', () => {
    expect(rankLabel(0)).toBe('Bronze III');
    expect(rankLabel(250)).toBe('Bronze I');
    expect(rankLabel(300)).toBe('Prata III');
    expect(rankLabel(1499)).toBe('Diamante I');
    expect(rankLabel(LEGEND_PR)).toBe('Lenda');
    expect(rankedLevel(0)).toBe('medio');
    expect(rankedLevel(1300)).toBe('mestre');
  });
  it('vitória soma com bônus de sequência, derrota tira, nunca negativo', () => {
    let s = prof();
    s = applyRanked(s, sum(true), DEZ).save; // +20
    s = applyRanked(s, sum(true), DEZ).save; // +25
    const r = applyRanked(s, sum(true), DEZ); // +30
    expect(r.result.delta).toBe(30);
    s = applyRanked(r.save, sum(false), DEZ).save;
    expect(rankedState(s, DEZ).points).toBe(75 - 15 + 0);
    let z = prof();
    z = applyRanked(z, sum(false), DEZ).save;
    expect(rankedState(z, DEZ).points).toBe(0);
  });
  it('subiu de divisão: 3 partidas de proteção', () => {
    let s: SaveData = { ...prof(), ranked: { season: '2026-12', points: 290, best: 290, shield: 0, streak: 0, games: 5, wins: 3 } };
    const up = applyRanked(s, sum(true), DEZ);
    expect(up.result.promoted).toBe(true);
    expect(divisionOf(up.result.after).id).toBe('prata');
    s = up.save;
    expect(rankedState(s, DEZ).shield).toBe(SHIELD_MATCHES);
    for (let i = 0; i < 3; i++) {
      const r = applyRanked(s, sum(false), DEZ);
      expect(divisionOf(r.result.after).id).toBe('prata');
      s = r.save;
    }
    const fall = applyRanked(s, sum(false), DEZ);
    expect(fall.result.demoted).toBe(true);
  });
  it('fim da temporada: prêmio da maior divisão uma vez só e reset parcial', () => {
    const s: SaveData = { ...prof(), ranked: { season: '2026-12', points: 700, best: 950, shield: 0, streak: 0, games: 30, wins: 20 } };
    const a = settleSeason(s, JAN);
    expect(a.prize?.division.id).toBe('platina');
    expect(a.save.owned).toContain('frame:rank-platina');
    expect(a.save.chests).toHaveLength(1);
    expect(rankedState(a.save, JAN).points).toBe(300);
    expect(settleSeason(a.save, JAN).save).toBe(a.save);
    // outro aparelho com a temporada velha não paga de novo
    const m = mergeSaves(s, s, a.save);
    expect(settleSeason(m, JAN).prize).toBeUndefined();
  });
});
