import { describe, expect, it } from 'vitest';
import { MemorySocial } from '../src/social/socialDb';
import { MIN_GAP_MS, accept, cancel, friendsOf, myPosition, nextPoints, publishRanking, received, refuse, register, sendRequest, sent, takeUnfriended, topRanking, unfriend, publishProfile, profileOf } from '../src/social/social';
import { summarize } from '../src/state/friends';
import { defaultSave, type SaveData } from '../src/state/store';
import { DAMA_ITEMS } from '../src/state/catalog';

const now = new Date(2026, 11, 20, 12);
async function setup(...names: string[]) {
  const hub = new MemorySocial();
  const c = Object.fromEntries(await Promise.all(names.map(async (n) => {
    const db = hub.client(`uid-${n}`);
    await register(db, n);
    return [n, db] as const;
  })));
  return { hub, c };
}

describe('pedidos de amizade (pedido 74)', () => {
  it('só vira amigo depois de aceitar; recusar some sem avisar; cancelar', async () => {
    const { c } = await setup('ana', 'bia', 'caio');
    expect(await sendRequest(c.ana, 'ana', 'bia')).toBe('sent');
    expect(await friendsOf(c.ana)).toEqual([]);
    expect((await received(c.bia)).map((p) => p.name)).toEqual(['ana']);
    expect((await sent(c.ana)).map((p) => p.name)).toEqual(['bia']);
    await accept(c.bia, 'bia', 'uid-ana', 'ana');
    expect((await friendsOf(c.ana)).map((f) => f.name)).toEqual(['bia']);
    expect((await friendsOf(c.bia)).map((f) => f.name)).toEqual(['ana']);
    expect(await sent(c.ana)).toEqual([]);

    expect(await sendRequest(c.caio, 'caio', 'ana')).toBe('sent');
    await refuse(c.ana, 'uid-caio');
    expect(await received(c.ana)).toEqual([]);
    expect(await sent(c.caio)).toEqual([]);
    expect(await friendsOf(c.caio)).toEqual([]);

    expect(await sendRequest(c.caio, 'caio', 'bia')).toBe('sent');
    await cancel(c.caio, 'uid-bia');
    expect(await received(c.bia)).toEqual([]);
  });

  it('limites: si mesmo, duplicado, já amigo, inexistente; pedidos cruzados viram amizade', async () => {
    const { c } = await setup('ana', 'bia', 'caio');
    expect(await sendRequest(c.ana, 'ana', 'ana')).toBe('self');
    expect(await sendRequest(c.ana, 'ana', 'ninguem')).toBe('notfound');
    expect(await sendRequest(c.ana, 'ana', 'bia')).toBe('sent');
    expect(await sendRequest(c.ana, 'ana', 'bia')).toBe('already');
    expect(await sendRequest(c.bia, 'bia', 'ana')).toBe('friends');
    expect(await sendRequest(c.ana, 'ana', 'bia')).toBe('isFriend');
    expect(await received(c.ana)).toEqual([]);
    expect(await received(c.bia)).toEqual([]);
    expect(await sendRequest(c.ana, 'ana', 'caio', ['caio'])).toBe('isFriend');
  });

  it('remover tira dos dois lados e avisa o outro', async () => {
    const { c } = await setup('ana', 'bia');
    await sendRequest(c.ana, 'ana', 'bia');
    await accept(c.bia, 'bia', 'uid-ana', 'ana');
    await unfriend(c.ana, 'ana', 'uid-bia');
    expect(await friendsOf(c.ana)).toEqual([]);
    expect(await friendsOf(c.bia)).toEqual([]);
    expect(await takeUnfriended(c.bia)).toEqual(['ana']);
    expect(await takeUnfriended(c.bia)).toEqual([]);
  });

  it('nome já usado por outro uid não é tomado', async () => {
    const { hub } = await setup('ana');
    await expect(register(hub.client('intruso'), 'ana')).rejects.toThrow();
  });
});

describe('ranking global (pedido 74)', () => {
  it('ordena por pontos, depois vitórias, depois quem chegou primeiro; top N e posição fora do top', async () => {
    const { hub, c } = await setup('a', 'b', 'c', 'd', 'e');
    const look = (name: string) => ({ name, avatar: 'av01', frame: '', title: '' });
    const pts: Record<string, [number, number]> = { a: [300, 10], b: [500, 5], c: [300, 12], d: [100, 1], e: [300, 10] };
    for (const n of ['a', 'b', 'c', 'd', 'e']) {
      hub.clock += 1000;
      await publishRanking(c[n], look(n), { points: pts[n][0], wins: pts[n][1] }, now);
    }
    const top = await topRanking(c.a, 3, now);
    expect(top.map((r) => r.name)).toEqual(['b', 'c', 'a']);
    expect((await myPosition(c.d, top, now))?.pos).toBe(5);
    expect((await myPosition(c.e, top, now))?.pos).toBe(2); // fora do top 3: 1 + quantos têm mais pontos (só b)
    expect((await myPosition(c.c, top, now))?.pos).toBe(2);
  });

  it('pontos não pulam: no máximo uma partida por vez (+35 / -15) e com intervalo', () => {
    expect(nextPoints(null, { points: 5000, wins: 900 })).toEqual({ pts: 1000, wins: 500 });
    expect(nextPoints({ pts: 100, wins: 3 }, { points: 900, wins: 9 })).toEqual({ pts: 135, wins: 4 });
    expect(nextPoints({ pts: 100, wins: 3 }, { points: 0, wins: 3 })).toEqual({ pts: 85, wins: 3 });
    expect(nextPoints({ pts: 10, wins: 3 }, { points: 0, wins: 3 })).toEqual({ pts: 0, wins: 3 });
  });

  it('partidas seguidas em menos de 1 minuto não são publicadas', async () => {
    const { hub, c } = await setup('a');
    // simula a regra do banco: mudar pontos exige 60 s desde a última partida
    hub.guard = (_uid, w, _t) => {
      for (const [p, v] of Object.entries(w)) {
        if (!p.startsWith('ranking/')) continue;
        const old = hub.read(p) as { pts: number; at: number } | null;
        if (old && (v as { pts: number }).pts !== old.pts && hub.clock - old.at < MIN_GAP_MS) return 'rápido demais';
      }
      return null;
    };
    const look = { name: 'a', avatar: 'av01', frame: '', title: '' };
    await publishRanking(c.a, look, { points: 20, wins: 1 }, now);
    hub.clock += 1000;
    expect((await publishRanking(c.a, look, { points: 40, wins: 2 }, now))?.pts).toBe(20);
    hub.clock += MIN_GAP_MS;
    expect((await publishRanking(c.a, look, { points: 40, wins: 2 }, now))?.pts).toBe(40);
  });

  it('pedido 110: ranking e perfil público mostram o visual equipado (exclusivos inclusive)', async () => {
    const { c } = await setup('nicole');
    await publishRanking(c.nicole, { name: 'nicole', avatar: 'primeira-dama', frame: 'frame:dama', title: 'title:primeira-dama' }, { points: 50, wins: 2 }, now);
    const top = await topRanking(c.nicole, 10, now);
    const txt = JSON.stringify(top);
    expect(txt).toContain('frame:dama');
    const s: SaveData = { ...defaultSave(), profile: { name: 'Nicole', avatar: 'primeira-dama', createdAt: '' }, owned: [...defaultSave().owned, ...DAMA_ITEMS.map((i) => i.id)], equipped: { ...defaultSave().equipped, frame: 'frame:dama' } };
    await publishProfile(c.nicole, summarize('nicole', s, '2026-12-20'));
    expect(JSON.stringify(await profileOf(c.nicole, 'uid-nicole'))).toContain('primeira-dama');
  });
});
