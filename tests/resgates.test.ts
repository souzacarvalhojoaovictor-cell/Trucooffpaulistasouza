import { describe, expect, it } from 'vitest';
import { claimAchievement, claimAllAchievements, syncAchievements } from '../src/state/achievements';
import { ALL_ITEMS, itemById } from '../src/state/catalog';
import { applyChestResult, grantChest, rollChest } from '../src/state/chests';
import { mergeSaves } from '../src/state/cloud';
import { claimAllMissions, claimMission, refreshMissions } from '../src/state/missions';
import { MILESTONES, claimMilestone, milestoneState } from '../src/state/journey';
import { rid } from '../src/state/rewards';
import { claimDaily, defaultSave, migrate, type SaveData } from '../src/state/store';

const NOW = new Date(2026, 11, 14, 12);
/** Save com perfil e as missões do dia todas completas. */
function ready(): SaveData {
  let s: SaveData = { ...defaultSave(), profile: { name: 'Ana', avatar: 'av01', createdAt: '' }, coins: 1000 };
  s = refreshMissions(s, NOW);
  for (const w of ['daily', 'weekly'] as const) s.missions[w] = { ...s.missions[w], progress: s.missions[w].ids.map(() => 999) };
  return s;
}
/** "Recarregar o app": grava e lê de volta como o repositório faz. */
const reload = (s: SaveData) => migrate(JSON.parse(JSON.stringify(s)));
const anyClaimable = (s: SaveData) => (['daily', 'weekly'] as const).some((w) => s.missions[w].ids.some((_, i) => claimMission(s, w, i).save !== s));

describe('resgates nunca duplicam (pedido 34)', () => {
  it('missão: resgatar → recarregar → sincronizar → nada de novo', () => {
    const base = ready();
    let s = claimMission(base, 'daily', 0).save;
    expect(s.coins).toBeGreaterThan(base.coins);
    const coins = s.coins;
    expect(claimMission(s, 'daily', 0).save).toBe(s); // idempotente
    s = reload(s);
    expect(claimMission(s, 'daily', 0).reward).toBe(0);
    // nuvem ainda com a versão antiga (sem o resgate): a junção não desfaz o resgate
    s = mergeSaves(base, s, base);
    expect(s.missions.daily.claimed[0]).toBe(true);
    expect(claimMission(s, 'daily', 0).reward).toBe(0);
    expect(s.coins).toBe(coins);
    // até se o campo antigo "claimed" se perder, o registro segura
    const broken = { ...s, missions: { ...s.missions, daily: { ...s.missions.daily, claimed: [false, false, false] } } };
    expect(claimMission(reload(broken), 'daily', 0).reward).toBe(0);
  });

  it('baú: abrir → recarregar → sincronizar com a nuvem antiga → o baú não volta', () => {
    const base = grantChest(ready(), 'raro', 'teste');
    const chest = base.chests[0];
    const r = rollChest('raro', base.owned, () => 0.3);
    let s = applyChestResult(base, chest.id, r);
    expect(s.chests).toHaveLength(0);
    expect(applyChestResult(s, chest.id, r)).toBe(s);
    s = reload(s);
    const coins = s.coins;
    // a nuvem ainda tem o baú fechado: antes, a união trazia ele de volta
    for (let k = 0; k < 3; k++) s = mergeSaves(base, s, base);
    expect(s.chests).toHaveLength(0);
    expect(s.coins).toBe(coins);
    expect(s.rewards[rid.chest(chest.id)]).toBe(r.coins + r.repeatedCoins);
    // e a sincronização seguinte (base = juntado) também não
    s = mergeSaves(s, s, base);
    expect(s.chests).toHaveLength(0);
  });

  it('dois aparelhos resgatando a mesma coisa offline: moedas contam uma vez só', () => {
    const base = grantChest(ready(), 'comum', 'teste');
    const id = base.chests[0].id;
    // aparelho A: missão + baú + diária
    let a = claimMission(base, 'daily', 0).save;
    a = applyChestResult(a, id, { tier: 'comum', rarity: 'comum', repeatedCoins: 0, coins: 20, item: 'frame:nenhuma' });
    a = claimDaily(a, '2026-12-14');
    // aparelho B: o mesmo, com o mesmo baú (antes de sincronizar)
    let b = claimMission(base, 'daily', 0).save;
    b = applyChestResult(b, id, { tier: 'comum', rarity: 'comum', repeatedCoins: 0, coins: 20 });
    b = claimDaily(b, '2026-12-14');
    const gain = a.coins - base.coins;
    // A sincroniza (nuvem = base), depois B sincroniza com a nuvem já juntada
    const cloud1 = mergeSaves(base, a, base);
    const cloud2 = mergeSaves(base, b, cloud1);
    expect(cloud2.coins).toBe(base.coins + gain);
    expect(cloud2.chests).toHaveLength(0);
    expect(cloud2.missions.daily.claimed[0]).toBe(true);
    expect(anyClaimable(cloud2) && claimMission(cloud2, 'daily', 0).reward).toBeFalsy();
    expect(claimDaily(cloud2, '2026-12-14')).toBe(cloud2);
    // A sincroniza de novo: nada muda
    const again = mergeSaves(cloud1, reload(cloud1), cloud2);
    expect(again.coins).toBe(cloud2.coins);
  });

  it('resgates diferentes em cada aparelho somam normalmente', () => {
    const base = ready();
    const a = claimMission(base, 'daily', 0).save;
    const b = claimMission(base, 'daily', 1).save;
    const m = mergeSaves(base, b, mergeSaves(base, a, base));
    expect(m.coins).toBe(base.coins + (a.coins - base.coins) + (b.coins - base.coins));
    expect(m.missions.daily.claimed.slice(0, 2)).toEqual([true, true]);
  });

  it('missões de períodos diferentes não se misturam na junção', () => {
    const old = ready();
    const novo = claimMission(refreshMissions(old, new Date(2026, 11, 15, 12)), 'daily', 0).save;
    const m = mergeSaves(old, novo, old);
    expect(m.missions.daily.key).toBe(novo.missions.daily.key);
    expect(m.missions.daily.ids).toEqual(novo.missions.daily.ids);
    expect(m.missions.daily.claimed).toHaveLength(m.missions.daily.ids.length);
  });

  it('conquistas, diária, marcos: idempotentes e sobrevivem à recarga e à junção', () => {
    let s = syncAchievements({ ...ready(), stats: { ...ready().stats, '1x1': { ...ready().stats['1x1'], games: 1, wins: 1 } } }).save;
    const base = s;
    const all = claimAllAchievements(s);
    expect(all.count).toBeGreaterThan(0);
    s = reload(mergeSaves(base, all.save, base));
    expect(claimAllAchievements(s).count).toBe(0);
    for (const id of Object.keys(s.achievementsClaimed)) expect(claimAchievement(s, id).reward).toBe(0);
    const d = claimDaily(s, '2026-12-20');
    expect(claimDaily(reload(mergeSaves(s, d, s)), '2026-12-20').coins).toBe(d.coins);
    const m = MILESTONES[0];
    if (m) {
      let j = { ...d, journey: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, [true, true, true]])) } as SaveData;
      j = claimMilestone(j, m);
      expect(milestoneState(reload(mergeSaves(d, j, d)), m)).toBe('open');
    }
  });

  it('Resgatar tudo: todas as prontas de uma vez, e só uma vez', () => {
    const s = ready();
    const r = claimAllMissions(s, 'daily');
    expect(r.count).toBe(s.missions.daily.ids.length);
    expect(r.save.coins - s.coins).toBe(r.reward);
    expect(claimAllMissions(r.save, 'daily').count).toBe(0);
  });

  it('save antigo (sem registro) mantém o que já foi resgatado e o saldo', () => {
    const s = claimMission(ready(), 'daily', 0).save;
    const legacy = JSON.parse(JSON.stringify(s));
    delete legacy.rewards;
    const m = migrate(legacy);
    expect(m.coins).toBe(s.coins);
    expect(m.rewards[rid.mission('daily', s.missions.daily.key, s.missions.daily.ids[0])]).toBe(0);
    expect(claimMission(m, 'daily', 0).reward).toBe(0);
  });
});

describe('baú: item repetido vira 50% do preço, sem novo sorteio', () => {
  it('repetido → moedas = metade do preço, e as moedas fixas do baú à parte', () => {
    const owned = ALL_ITEMS.map((i) => i.id);
    for (let k = 0; k < 200; k++) {
      let calls = 0;
      const rand = () => (calls++, (k * 0.137 + calls * 0.31) % 1);
      const r = rollChest('raro', owned, rand);
      expect(r.item).toBeUndefined();
      const it = itemById(r.repeated!)!;
      expect(r.repeatedCoins).toBe(Math.round(it.price * 0.5));
      expect(r.coins).toBe(100);
      expect(calls).toBe(2); // raridade + item: nada de sortear de novo
    }
  });
});
