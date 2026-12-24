import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/engine/rng';
import { ALL_ITEMS, AVATARS, CATEGORIES, nextRotation, rotatingShop, itemById, KITS, RARITY } from '../src/state/catalog';
import { botCosmetics, lobbyRarities, levelRarities } from '../src/state/cosmetics';

describe('catálogo da loja', () => {
  it('10 categorias, todas com itens à venda', () => {
    expect(CATEGORIES.length).toBe(13);
    for (const c of CATEGORIES) expect(ALL_ITEMS.some((i) => i.kind === c.kind && i.price > 0)).toBe(true);
  });
  it('preços dentro da faixa da raridade e nomes próprios únicos', () => {
    for (const it of ALL_ITEMS.filter((i) => i.price > 0)) {
      const r = RARITY[it.rarity];
      expect(it.price, it.id).toBeGreaterThanOrEqual(r.min);
      expect(it.price, it.id).toBeLessThanOrEqual(r.max);
    }
    const names = ALL_ITEMS.filter((i) => i.kind !== 'team').map((i) => i.kind + i.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it('itens animados são épicos ou lendários', () => {
    for (const it of ALL_ITEMS.filter((i) => i.animated && !i.journey)) expect(['epico', 'lendario', 'mitico']).toContain(it.rarity);
  });
  it('12+ molduras e os kits avulsos e de coleção pedidos', () => {
    expect(ALL_ITEMS.filter((i) => i.kind === 'frame' && i.price > 0).length).toBeGreaterThanOrEqual(12);
    expect(KITS.map((k) => k.name)).toEqual(['Clássico', 'Bichos', 'Viking', 'Fundo do Mar', 'Medieval', 'Espacial', 'Ninja', 'Pirata', 'Panteão da Lenda', 'Lobisomem', 'Cassino Real']);
    const r = (id: string) => KITS.find((k) => k.id === id)!.rarity;
    expect([r('kit:bichos'), r('kit:mar'), r('kit:medieval'), r('kit:espacial'), r('kit:mitologia')]).toEqual(['incomum', 'raro', 'raro', 'epico', 'mitico']);
    expect([r('kit:viking'), r('kit:ninja'), r('kit:pirata'), r('kit:lobisomem'), r('kit:realeza')]).toEqual(['raro', 'epico', 'epico', 'lendario', 'lendario']);
    for (const k of KITS.slice(1)) expect(k.designs!.length).toBeGreaterThanOrEqual(4);
  });
  it('só avatares Lorelei', () => {
    expect(AVATARS.length).toBeGreaterThanOrEqual(48);
    for (let n = 33; n <= 48; n++) expect(AVATARS).not.toContain(`av${n}`);
  });
  it('loja do dia: 4–6 itens sem repetir, iguais o dia todo, trocam à meia-noite', () => {
    const a = rotatingShop('dia', new Date(2026, 11, 12, 0, 5));
    expect(a.length).toBeGreaterThanOrEqual(4);
    expect(a.length).toBeLessThanOrEqual(6);
    expect(new Set(a.map((i) => i.id)).size).toBe(a.length);
    let low = 0;
    for (let d = 0; d < 200; d++) for (const it of rotatingShop('dia', new Date(2026, 0, 1 + d))) low += it.rarity === 'comum' || it.rarity === 'incomum' ? 1 : -1;
    expect(low).toBeGreaterThan(0); // maioria comum/incomum
    expect(rotatingShop('dia', new Date(2026, 11, 12, 23, 59))).toEqual(a);
    expect(rotatingShop('dia', new Date(2026, 11, 13, 0, 1))).not.toEqual(a);
    expect(nextRotation('dia', new Date(2026, 11, 12, 15)).getTime()).toBe(new Date(2026, 11, 13).getTime());
  });
  it('loja da semana: 8–10 itens, troca na segunda, sempre com épico ou lendário', () => {
    // 12/12/2026 é sábado; a semana começou na segunda 07/12
    const sat = rotatingShop('semana', new Date(2026, 11, 12, 10));
    expect(rotatingShop('semana', new Date(2026, 11, 7, 0, 1))).toEqual(sat);
    expect(rotatingShop('semana', new Date(2026, 11, 14, 0, 1))).not.toEqual(sat);
    expect(nextRotation('semana', new Date(2026, 11, 12)).getTime()).toBe(new Date(2026, 11, 14).getTime());
    for (let w = 0; w < 60; w++) {
      const s = rotatingShop('semana', new Date(2026, 0, 5 + w * 7));
      expect(s.length).toBeGreaterThanOrEqual(8);
      expect(s.length).toBeLessThanOrEqual(10);
      expect(new Set(s.map((i) => i.id)).size).toBe(s.length);
      expect(s.some((i) => i.rarity === 'epico' || i.rarity === 'lendario')).toBe(true);
    }
  });
  it('semanal tem mais kits e animados que a diária', () => {
    const share = (kind: 'dia' | 'semana') => {
      let hit = 0, all = 0;
      for (let d = 0; d < 400; d++)
        for (const it of rotatingShop(kind, new Date(2025, 0, 1 + d * (kind === 'semana' ? 7 : 1)))) {
          all++;
          if (it.kind === 'kit' || it.animated) hit++;
        }
      return hit / all;
    };
    expect(share('semana')).toBeGreaterThan(share('dia') * 1.5);
  });
  it('sorteio com peso por raridade e rodízio por todo o catálogo', () => {
    const count: Record<string, number> = {};
    const seen = new Set<string>();
    for (let d = 0; d < 1500; d++)
      for (const it of rotatingShop('dia', new Date(2026, 0, 1 + d))) {
        count[it.rarity] = (count[it.rarity] ?? 0) + 1;
        seen.add(it.id);
      }
    expect(count.comum).toBeGreaterThan(count.incomum);
    expect(count.incomum).toBeGreaterThan(count.raro);
    expect(count.raro).toBeGreaterThan(count.epico);
    expect(count.epico).toBeGreaterThan(count.lendario ?? 0);
    expect(count.lendario ?? 0).toBeGreaterThan(0);
    // todos os itens à venda aparecem em algum momento (inclusive kits)
    const forSale = ALL_ITEMS.filter((i) => i.price > 0);
    const missing = forSale.filter((i) => !seen.has(i.id));
    expect(missing.map((i) => i.id)).toEqual([]);
  });
  it('bots de lobby caro usam cosméticos mais raros', () => {
    const rng = makeRng(3);
    const order = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
    const avgRank = (stake: number | null) => {
      let sum = 0;
      for (let i = 0; i < 300; i++) sum += order.indexOf(itemById(botCosmetics(stake, rng, new Set()).frame)!.rarity);
      return sum / 300;
    };
    expect(avgRank(100)).toBeGreaterThan(avgRank(25));
    expect(avgRank(25)).toBeGreaterThan(avgRank(null));
    expect(lobbyRarities(50).map((x) => x[0])).toContain('lendario');
  });
});

describe('coleção Viking', () => {
  it('10 peças, uma de cada categoria, com 2+ lendárias e kit raro', async () => {
    const { themeItems, CATEGORIES, packPrice, itemById } = await import('../src/state/catalog');
    const items = themeItems('viking');
    expect(items).toHaveLength(10);
    expect(new Set(items.map((i) => i.kind)).size).toBe(CATEGORIES.filter((c) => c.kind !== 'shout' && c.kind !== 'board' && c.kind !== 'signal').length);
    expect(items.filter((i) => i.rarity === 'lendario').length).toBeGreaterThanOrEqual(2);
    expect(itemById('kit:viking')?.rarity).toBe('raro');
    // pacote: ~20% de desconto, e o que já tem sai do preço
    const sum = items.reduce((a, i) => a + i.price, 0);
    const p0 = packPrice('viking', []);
    expect(p0.price).toBeLessThan(sum * 0.85);
    expect(p0.price).toBeGreaterThan(sum * 0.75);
    const p1 = packPrice('viking', ['back:viking']);
    expect(p1.missing).toHaveLength(9);
    expect(p1.full).toBe(sum - itemById('back:viking')!.price);
  });

  it('Equipar conjunto e bônus com as 10 peças em uso', async () => {
    const { themeItems } = await import('../src/state/catalog');
    const { equipTheme, activeSetBonus } = await import('../src/state/themes');
    const { defaultSave } = await import('../src/state/store');
    type Save = ReturnType<typeof defaultSave>;
    let s: Save = { ...defaultSave(), profile: { name: 'A', avatar: 'av01', createdAt: '' } };
    s = { ...s, owned: ['back:viking', 'table:viking'] };
    s = equipTheme(s, 'viking');
    expect(s.equipped.back).toBe('back:viking');
    expect(s.equipped.frame).not.toBe('frame:viking');
    expect(activeSetBonus(s)).toBeNull();
    s = equipTheme({ ...s, owned: themeItems('viking').map((i) => i.id) }, 'viking');
    expect(s.profile!.avatar).toBe('tema-viking');
    expect(activeSetBonus(s)?.id).toBe('viking');
  });
});

describe('coleções Ninja, Lobisomem, Pirata e Cassino Real', () => {
  it('cada tema: 10 peças, todas as categorias, 2+ lendárias, bônus ativa', async () => {
    const { themeItems, THEMES } = await import('../src/state/catalog');
    const { equipTheme, activeSetBonus } = await import('../src/state/themes');
    const { defaultSave } = await import('../src/state/store');
    const shop = THEMES.filter((t) => !t.journey && !t.event);
    expect(shop.map((t) => t.id)).toEqual(['viking', 'ninja', 'lobisomem', 'pirata', 'realeza']);
    for (const t of shop) {
      const items = themeItems(t.id);
      expect(items, t.id).toHaveLength(10);
      expect(new Set(items.map((i) => i.kind)).size).toBe(CATEGORIES.filter((c) => c.kind !== 'shout' && c.kind !== 'board' && c.kind !== 'signal').length);
      expect(items.filter((i) => i.rarity === 'lendario').length).toBeGreaterThanOrEqual(2);
      const s = equipTheme({ ...defaultSave(), profile: { name: 'A', avatar: 'av01', createdAt: '' }, owned: items.map((i) => i.id) }, t.id);
      expect(activeSetBonus(s)?.id).toBe(t.id);
    }
  });

  it('kits avulsos antigos viram kits de coleção no save', async () => {
    const { migrate } = await import('../src/state/store');
    const s = migrate({ version: 4, owned: ['kit:samurai', 'kit:cassino', 'kit:pirata'], equipped: { kit: 'kit:samurai' }, kitMaps: { 'kit:samurai': [5, 4, 3, 2], 'kit:bichos': [0, 1, 2, 3] } });
    expect(s.owned).toEqual(expect.arrayContaining(['kit:ninja', 'kit:realeza', 'kit:pirata']));
    expect(s.owned).not.toContain('kit:samurai');
    expect(s.equipped.kit).toBe('kit:ninja');
    expect(s.kitMaps['kit:samurai']).toBeUndefined();
    expect(s.kitMaps['kit:bichos']).toEqual([0, 1, 2, 3]);
    for (const id of s.owned) expect(itemById(id) ?? id.startsWith('avatar:') ?? null, id).toBeTruthy();
  });
});

describe('código de presente', () => {
  it('1 item de cada categoria, sem repetir o que já tem, uso único', async () => {
    const { checkGiftCode, applyGift, rollCategoryGift, GIFT_CODES, hashGiftCode } = await import('../src/state/gifts');
    const { defaultSave } = await import('../src/state/store');
    expect(GIFT_CODES[0].hash).toMatch(/^[0-9a-f]{64}$/);
    const s0 = defaultSave();
    expect((await checkGiftCode(s0, 'ERRADO-1234')).ok).toBe(false);
    const items = rollCategoryGift(s0.owned, makeRng(3));
    expect(items).toHaveLength(CATEGORIES.length);
    expect(new Set(items.map((i) => i.kind)).size).toBe(CATEGORIES.length);
    for (const i of items) expect(s0.owned).not.toContain(i.id);
    // já tem tudo de uma categoria menos um → sorteia o que falta
    const kits = ALL_ITEMS.filter((i) => i.kind === 'kit' && i.price > 0).map((i) => i.id);
    const again = rollCategoryGift([...s0.owned, ...kits.slice(1)], makeRng(5));
    expect(again.find((i) => i.kind === 'kit')!.id).toBe(kits[0]);
    // uso único: com o hash no save, recusa
    const hash = GIFT_CODES[0].hash;
    const used = applyGift(s0, { items, hash });
    expect(used.redeemed).toContain(hash);
    expect(typeof (await hashGiftCode(' truco-abc '))).toBe('string');
    expect(await hashGiftCode(' truco-abc ')).toBe(await hashGiftCode('TRUCO-ABC'));
  });
});

describe('prêmios exclusivos da Jornada (pedido 27)', () => {
  it('nunca na loja, nos bots nem no presente; todos cadastrados com fase', async () => {
    const { JOURNEY_PRIZES, itemById, rotatingShop, weeklyThemeOffer, isOwned } = await import('../src/state/catalog');
    const { rollCategoryGift } = await import('../src/state/gifts');
    const ids = new Set(JOURNEY_PRIZES.map((p) => p.id));
    for (const p of JOURNEY_PRIZES) {
      const it = itemById(p.id)!;
      expect(it.price).toBe(0);
      expect(it.exclusive).toMatch(/^Exclusivo da Jornada/);
      expect(isOwned([], it.id)).toBe(false);
    }
    for (let d = 0; d < 40; d++) {
      const now = new Date(2026, 0, 1 + d * 3);
      for (const k of ['dia', 'semana'] as const) for (const it of rotatingShop(k, now)) expect(ids.has(it.id)).toBe(false);
      const w = weeklyThemeOffer(now);
      if (w) for (const it of w.items) expect(ids.has(it.id)).toBe(false);
    }
    for (let i = 0; i < 30; i++) for (const it of rollCategoryGift([])) expect(ids.has(it.id)).toBe(false);
    const lenda = JOURNEY_PRIZES.filter((p) => p.set === 'lenda').map((p) => itemById(p.id)!.kind).sort();
    expect(lenda).toEqual(['avatar', 'back', 'frame', 'front', 'kit', 'name', 'phrases', 'suits', 'table', 'team']);
  });
});

describe('pedido 111: itens dos bots', () => {
  it('escalam com a dificuldade e nunca usam exclusivos (Fundador / Primeira Dama)', async () => {
    const { itemById, isSecret } = await import('../src/state/catalog');
    const { makeRng } = await import('../src/engine/rng');
    expect(levelRarities('facil')).toEqual([['comum', 1]]);
    expect(levelRarities('lenda').map((x) => x[0])).toContain('mitico');
    const rar = (lvl: 'facil' | 'mestre' | 'lenda') => {
      const out: string[] = [];
      for (let i = 0; i < 200; i++) {
        const l = botCosmetics(null, makeRng(i + 1), new Set(), 'u', lvl);
        for (const id of [l.frame, l.nameFx, l.kit, l.back ?? '', l.shout ?? '']) {
          const it = itemById(id);
          if (it) { expect(isSecret(it)).toBe(false); if (it.rarity === 'mitico') expect(!!it.from && !it.journey).toBe(false); out.push(it.rarity); }
        }
      }
      return out;
    };
    expect(rar('facil').every((r) => r === 'comum')).toBe(true);
    expect(rar('mestre').some((r) => r === 'lendario')).toBe(true);
    expect(rar('lenda').some((r) => r === 'mitico')).toBe(true);
  });
});
