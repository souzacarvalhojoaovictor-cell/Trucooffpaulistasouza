import { describe, expect, it } from 'vitest';
import { defaultSave, migrate, type SaveData } from '../src/state/store';
import { claimStreak, mergeStreak, prevDate, streakStatus } from '../src/state/loginStreak';
import { mergeSaves } from '../src/state/cloud';

const base = (): SaveData => ({ ...defaultSave(), profile: { name: 'Ana', avatar: 'av01', createdAt: '2026-01-01' } });

describe('sequência de dias (v1.27)', () => {
  it('dias 1–7 dão 20/30/40/50/60/80 e Baú Épico, depois recomeça', () => {
    let s = base();
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
    const got: (number | string)[] = [];
    for (const d of days) {
      const r = claimStreak(s, d);
      s = r.save;
      got.push(r.chest ? 'bau' : r.coins);
    }
    expect(got).toEqual([20, 30, 40, 50, 60, 80, 'bau', 20]);
    expect(s.coins).toBe(20 + 30 + 40 + 50 + 60 + 80 + 20);
    expect(s.chests.filter((c) => c.tier === 'epico')).toHaveLength(1);
  });

  it('resgatar duas vezes no mesmo dia não dá nada', () => {
    const a = claimStreak(base(), '2026-12-01').save;
    const b = claimStreak(a, '2026-12-01');
    expect(b.coins).toBe(0);
    expect(b.save.coins).toBe(a.coins);
  });

  it('perder um dia volta ao Dia 1', () => {
    let s = claimStreak(base(), '2026-12-01').save;
    s = claimStreak(s, '2026-12-02').save;
    const r = claimStreak(s, '2026-12-04');
    expect(r.day).toBe(1);
    expect(r.coins).toBe(20);
  });

  it('voltar o relógio não libera de novo', () => {
    let s = claimStreak(base(), '2026-12-01').save;
    s = claimStreak(s, '2026-12-02').save;
    expect(streakStatus(s, '2026-12-01').available).toBe(false);
    expect(claimStreak(s, '2026-11-30').coins).toBe(0);
  });

  it('não mexe nas 100 moedas diárias nem nas missões', () => {
    const s0 = base();
    const s = claimStreak(s0, '2026-12-01').save;
    expect(s.lastDaily).toBe(s0.lastDaily);
    expect(s.missions).toEqual(s0.missions);
  });

  it('save antigo sem o campo continua igual e funciona', () => {
    const old = migrate({ ...base(), loginStreak: undefined });
    expect(old.loginStreak).toBeUndefined();
    expect(streakStatus(old, '2026-12-01')).toMatchObject({ available: true, day: 1 });
  });

  it('virada de mês/ano no fuso do aparelho', () => {
    expect(prevDate('2027-01-01')).toBe('2026-12-31');
    expect(prevDate('2026-03-01')).toBe('2026-02-28');
  });

  it('sincroniza com a conta sem contar moedas duas vezes', () => {
    const b = base();
    const local = claimStreak(b, '2026-12-01').save;
    const remote = claimStreak(b, '2026-12-01').save;
    const m = mergeSaves(b, local, remote);
    expect(m.coins).toBe(b.coins + 20);
    expect(m.loginStreak?.day).toBe(1);
    expect(streakStatus(m, '2026-12-01').available).toBe(false);
    expect(mergeStreak({ day: 2, last: '2026-12-02', maxSeen: '2026-12-02' }, { day: 1, last: '2026-12-01', maxSeen: '2026-12-05' })).toEqual({ day: 2, last: '2026-12-02', maxSeen: '2026-12-05' });
  });
});
