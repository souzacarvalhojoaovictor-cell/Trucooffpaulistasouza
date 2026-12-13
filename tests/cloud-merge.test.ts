import { describe, expect, it } from 'vitest';
import { mergeSaves, hashPassword } from '../src/state/cloud';
import { defaultSave } from '../src/state/store';

const p = { name: 'Ana', avatar: 'av01', createdAt: '' };
describe('sincronização offline-first', () => {
  it('moedas e estatísticas somam incrementos; inventário vira união', () => {
    const base = { ...defaultSave(), profile: p, coins: 100 };
    const local = { ...base, coins: 150, owned: [...base.owned, 'back:viking'] };
    local.stats = { ...base.stats, '2x2': { ...base.stats['2x2'], games: 3, wins: 2 } };
    const remote = { ...base, coins: 80, owned: [...base.owned, 'frame:ouro'] };
    remote.stats = { ...base.stats, '2x2': { ...base.stats['2x2'], games: 1, wins: 0 } };
    const m = mergeSaves(base, local, remote);
    expect(m.coins).toBe(130); // 80 + (150 - 100)
    expect(m.stats['2x2'].games).toBe(4);
    expect(m.stats['2x2'].wins).toBe(2);
    expect(m.owned).toEqual(expect.arrayContaining(['back:viking', 'frame:ouro']));
  });
  it('sem base (aparelho novo / entrou de novo): não soma — fica o maior, itens se juntam', () => {
    const local = { ...defaultSave(), profile: p, coins: 40 };
    const remote = { ...defaultSave(), profile: p, coins: 500, owned: [...defaultSave().owned, 'kit:viking'] };
    const m = mergeSaves(null, local, remote);
    expect(m.coins).toBe(500);
    expect(m.owned).toContain('kit:viking');
  });
  it('sair e entrar na mesma conta não duplica moedas, estatísticas nem baús', () => {
    const chest = { id: 'c1', tier: 'raro' as const, from: 'x', at: '' };
    const d = defaultSave();
    const s = { ...d, profile: p, coins: 900, chests: [chest], stats: { ...d.stats, '2x2': { ...d.stats['2x2'], games: 30 } } };
    const m = mergeSaves(null, s, JSON.parse(JSON.stringify(s)));
    expect(m.coins).toBe(900);
    expect(m.stats['2x2'].games).toBe(30);
    expect(m.chests).toHaveLength(1);
  });
  it('senha vira hash com salt (nunca o texto)', async () => {
    const a = await hashPassword('segredo', 'sal1', 1000);
    const b = await hashPassword('segredo', 'sal2', 1000);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain('segredo');
  });
});
