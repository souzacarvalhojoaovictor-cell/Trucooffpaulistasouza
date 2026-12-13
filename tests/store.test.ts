import { beforeEach, describe, expect, it } from 'vitest';
import { claimDaily, dailyAvailable, defaultSave, migrate, placeBet, settleBet, SCHEMA_VERSION } from '../src/state/store';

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

describe('save versionado (v1 → v2)', () => {
  it('migra configurações antigas: tira velocidade dos bots e confirmar carta, tempo vira 12 s', () => {
    const v1 = {
      version: 1,
      coins: 250,
      settings: { sfx: false, turnTimer: 0, botSpeed: 'rapida', confirmCard: true },
      equipped: { back: 'back:azul', table: 'table:verde', frame: 'frame:nenhuma' },
    };
    const s = migrate(v1);
    expect(s.version).toBe(SCHEMA_VERSION);
    expect(s.coins).toBe(250);
    expect(s.settings.sfx).toBe(false);
    expect(s.settings.turnTimer).toBe(12);
    expect('botSpeed' in s.settings).toBe(false);
    expect('confirmCard' in s.settings).toBe(false);
    expect(s.settings.showBotKits).toBe(true);
    expect(s.equipped.back).toBe('back:azul');
    expect(s.equipped.kit).toBe('kit:classico');
    expect(s.humanProfile.knownCalls).toBe(0);
  });

  it('converte tempo antigo para 3/5 (30 → 18)', () => {
    expect(migrate({ version: 1, settings: { turnTimer: 30 } }).settings.turnTimer).toBe(18);
    expect(migrate({ version: 1, settings: { turnTimer: 45 } }).settings.turnTimer).toBe(12);
  });
});

describe('save v2 → v3 (sai o Pixel Art)', () => {
  it('troca o avatar Pixel Art pelo Lorelei equivalente e mantém a posse', () => {
    const s = migrate({ version: 2, profile: { name: 'Ana', avatar: 'av35', createdAt: '' }, owned: ['avatar:av40', 'back:azul'] });
    expect(s.profile!.avatar).toBe('av51');
    expect(s.owned).toContain('avatar:av56');
    expect(s.owned).not.toContain('avatar:av40');
  });
});
