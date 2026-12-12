import { beforeEach, describe, expect, it } from 'vitest';
import { claimDaily, dailyAvailable, defaultSave, migrate, placeBet, settleBet } from '../src/state/store';

describe('moedas', () => {
  let s = defaultSave();
  beforeEach(() => {
    s = defaultSave();
  });

  it('100 moedas por dia, uma vez', () => {
    s = claimDaily(s, '2026-01-01');
    expect(s.coins).toBe(100);
    s = claimDaily(s, '2026-01-01');
    expect(s.coins).toBe(100);
    expect(dailyAvailable(s, '2026-01-01')).toBe(false);
  });

  it('não acumula dias perdidos', () => {
    s = claimDaily(s, '2026-01-01');
    s = claimDaily(s, '2026-01-05');
    expect(s.coins).toBe(200);
  });

  it('aposta não deixa saldo negativo', () => {
    s = { ...s, coins: 20 };
    expect(placeBet(s, 25)).toBeNull();
    const b = placeBet(s, 10)!;
    expect(b.coins).toBe(10);
    expect(settleBet(b, 10, true).coins).toBe(30);
    expect(settleBet(b, 10, false).coins).toBe(10);
  });

  it('migração preenche campos novos e corrige saldo inválido', () => {
    const m = migrate({ version: 0, coins: -50, stats: { '1x1': { games: 3 } } });
    expect(m.coins).toBe(0);
    expect(m.stats['1x1'].games).toBe(3);
    expect(m.stats['1x1'].wins).toBe(0);
    expect(m.settings.rules.maoDeFerro).toBe(true);
  });
});
