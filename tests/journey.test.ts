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
    expect(r.result.items).toEqual(['frame:desbravador']);
    expect(r.save.owned).toContain('frame:desbravador');
    expect(r.result.next).toBe(11);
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

describe('fases 11–20 e baús (pedido 27)', async () => {
  const { levelById, applyJourney, MILESTONES, claimMilestone, milestoneState, chestFor, LEVELS } = await import('../src/state/journey');
  const { defaultSave } = await import('../src/state/store');
  const { itemById } = await import('../src/state/catalog');
  it('20 fases, a 20 é chefão Médio com baralho limpo + truco dobrado', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    const l = levelById(20)!;
    expect(l.bossLevel).toBe('medio');
    expect(l.modifiers.map((m) => m.id).sort()).toEqual(['BARALHO_LIMPO', 'TRUCO_DOBRADO']);
    for (const x of LEVELS) expect(x.stars.length).toBe(3);
  });
  it('chefão do mundo dá avatar e time exclusivos', () => {
    const s0 = defaultSave();
    const summary = { won: true, aborted: false, scores: [12, 2] as [number, number], stats: {}, events: { trucadaWon: 3, signals: 0, handsWon: 6, bestHandWon: 6 }, highlights: [] };
    const r = applyJourney(s0, levelById(20)!, summary as never);
    expect(r.result.items.sort()).toEqual(['avatar:jornada-dono-boteco', 'team:boemios']);
    expect(r.result.worldBoss).toBe(true);
    expect(itemById('team:boemios')!.name).toBe('Turma do Boteco');
  });
  it('marcos de estrelas: 15 = baú Incomum; 30 = baú Raro + Estrela do Boteco, uma vez só', () => {
    const s = { ...defaultSave(), journey: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, [true, true, true]])) } as ReturnType<typeof defaultSave>;
    const [m15, m30] = MILESTONES;
    expect(milestoneState(s, m15)).toBe('ready');
    const a = claimMilestone(claimMilestone(s, m30), m30);
    expect(a.chests.map((c) => c.tier)).toEqual(['raro']);
    expect(a.owned).toContain('team:estrela-boteco');
    expect(milestoneState(a, m30)).toBe('open');
    expect(milestoneState(defaultSave(), m15)).toBe('locked');
    expect(claimMilestone(a, m15).chests.map((c) => c.tier)).toEqual(['raro', 'incomum']);
  });
  it('baús por fase no Mundo 1: comum a cada 3, fase 5 incomum, chefão 10 raro, chefão 20 raro', () => {
    expect([1, 2, 3, 5, 6, 9, 10, 12, 15, 18, 20].map((i) => chestFor(i) ?? '-')).toEqual(['-', '-', 'comum', 'incomum', 'comum', 'comum', 'raro', 'comum', 'incomum', 'comum', 'raro']);
  });
});
