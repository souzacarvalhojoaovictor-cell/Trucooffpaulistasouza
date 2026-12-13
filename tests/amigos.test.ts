import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/state/cloud';
import { addFriend, friendNames, rankBy, removeFriend, summarize } from '../src/state/friends';
import { defaultSave, type SaveData } from '../src/state/store';

const prof = (): SaveData => ({ ...defaultSave(), profile: { name: 'Ana', avatar: 'av02', createdAt: '' } });

describe('Amigos (pedido 32.6)', () => {
  it('adiciona e remove; a remoção não volta na junção com a nuvem', () => {
    const base = addFriend(addFriend(prof(), 'bia'), 'caio');
    const local = removeFriend(base, 'bia');
    const remote = addFriend(base, 'duda');
    const merged = mergeSaves(base, local, remote);
    expect(friendNames(merged).sort()).toEqual(['caio', 'duda']);
  });
  it('resumo público não leva senha e calcula as métricas', () => {
    const s = prof();
    s.stats['1x1'] = { ...s.stats['1x1'], games: 10, wins: 7, bestStreak: 4 };
    s.journey = { 1: [true, true, false], 2: [true, false, false] };
    s.daily = { date: '2026-12-13', score: 700, won: true, streak: 1, best: 900 };
    const p = summarize('ana', s, '2026-12-13');
    expect(p).toMatchObject({ username: 'ana', name: 'Ana', games: 10, wins: 7, pct: 70, stars: 3, bestStreak: 4, daily: 700, dailyBest: 900 });
    expect(summarize('ana', s, '2026-12-14').daily).toBeNull();
    expect(JSON.stringify(p)).not.toMatch(/hash|salt|senha|password/i);
  });
  it('ranking ordena pela métrica escolhida', () => {
    const a = summarize('a', prof(), 'x');
    const b = { ...a, username: 'b', name: 'B', wins: 9, stars: 1 };
    const c = { ...a, username: 'c', name: 'C', wins: 3, stars: 20 };
    expect(rankBy([a, b, c], 'wins').map((p) => p.username)).toEqual(['b', 'c', 'a']);
    expect(rankBy([a, b, c], 'stars').map((p) => p.username)).toEqual(['c', 'b', 'a']);
  });
});
