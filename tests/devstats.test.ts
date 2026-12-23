import { describe, expect, it } from 'vitest';
import { computeStats } from '../src/social/devStats';
import { ACCOUNT_CHEST, claimAccountChest, shouldInvite } from '../src/state/accountInvite';
import { migrate } from '../src/state/store';

const D = 86_400_000;
describe('pedido 169', () => {
  it('conta contas, ativos, anônimos e partidas', () => {
    const now = 100 * D;
    const st = computeStats(
      { a: { name: 'a', since: now - 2 * D }, b: { name: 'b', since: now - 20 * D }, c: { name: 'c', since: now - 90 * D } },
      { a: now - 1000, b: now - 5 * D },
      { x: { f: now - 40 * D, l: now - 10 * D } },
      { m1: now - D, m2: now - 9 * D },
      now,
    );
    expect(st).toMatchObject({ accounts: 3, new7: 1, new30: 2, anon: 1, active1: 1, active7: 2, active30: 3, matches: 2, matches7: 1 });
    expect(st.recent[0].name).toBe('a');
  });
  it('baú da conta uma vez só, progresso intacto', () => {
    const s = { ...migrate({ profile: { name: 'x', avatar: 'av01', createdAt: '' } }), coins: 777 };
    const a = claimAccountChest(s);
    const b = claimAccountChest(a);
    expect(a.chests.length).toBe(s.chests.length + 1);
    expect(b.chests.length).toBe(a.chests.length);
    expect(a.coins).toBe(777);
    expect(a.rewards && ACCOUNT_CHEST in a.rewards).toBe(true);
  });
  it('convite: só sem conta, com partidas e a cada 3 dias', () => {
    const s = migrate({ profile: { name: 'x', avatar: 'av01', createdAt: '' } });
    s.stats['1x1'].games = 3;
    expect(shouldInvite(s, false, 10 * D, 0)).toBe(true);
    expect(shouldInvite(s, true, 10 * D, 0)).toBe(false);
    expect(shouldInvite(s, false, 10 * D, 9 * D)).toBe(false);
    expect(shouldInvite(claimAccountChest(s), false, 10 * D, 0)).toBe(false);
  });
});
