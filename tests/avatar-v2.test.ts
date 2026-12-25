/** Pedido 227: avatar v2 (personagem + itens) desligado por interruptor, migração, volta, nuvem, conta de teste. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defaultSave, type SaveData } from '../src/state/store';
import { mergeSaves } from '../src/state/cloud';
import { AV2_FOR_ALL, AV2_ROLLBACK, AV2_UIDS, TEST_UIDS, av2Enabled, isTestAccount, setAv2FlagsForTest, setFlagUid, TEST_MAX_LEVEL } from '../src/avatar/v2/flag';
import { CONV, EXCLUSIVE_ITEMS, ITEMS, CHARS } from '../src/avatar/v2/catalog';
import { av2Public, decodeLook, encodeLook, equipItem, lookFromLegacy, migrateAv2, myAvatarId, restoreLegacyAvatars, setLook, syncAv2 } from '../src/avatar/v2/save';
import { composeSvg } from '../src/avatar/v2/compose';
import { applyGift, checkGiftHash, GIFT_CODES, TEST_GIFT_AVATARS, TEST_GIFT_KITS } from '../src/state/gifts';
import { DAMA_ITEMS, FUNDADOR_ITEMS } from '../src/state/catalog';
import { unlockedUpTo } from '../src/state/journey';
import { trailUnlocked, TRAIL_LEVELS, eventState } from '../src/state/event';
import { ghostFromSummary } from '../src/state/ghost';
import { summarize } from '../src/state/friends';
import { fallbackId, lookForId } from '../src/avatar/v2/render';
import fs from 'fs';

const UID = 'uid-teste-av2';
const save = (avatars: string[], cur: string, games = 3): SaveData => {
  const d = defaultSave();
  return { ...d, profile: { name: 'Ana', avatar: cur, createdAt: '2026-01-01' }, owned: [...d.owned, ...avatars.map((a) => `avatar:${a}`)], stats: { ...d.stats, '2x2': { ...d.stats['2x2'], games } } };
};
const strip = (s: SaveData) => {
  const c = { ...s } as Partial<SaveData>;
  delete c.av2;
  delete c.legacyAvatars;
  return c;
};
// os testes antigos simulam o interruptor desligado (como era antes do pedido 256)
beforeEach(() => setAv2FlagsForTest({ forAll: false }));
afterEach(() => {
  setAv2FlagsForTest({});
  setFlagUid(null);
  AV2_UIDS.length = 0;
  TEST_UIDS.length = 0;
});

describe('dados do avatar v2', () => {
  it('72 personagens (60 comuns + 12 especiais) e 52 itens, cada um com uma raridade', () => {
    expect(CHARS).toHaveLength(72);
    expect(ITEMS).toHaveLength(52);
    for (const c of Object.values(CONV)) for (const it of c.items) expect(ITEMS.some((i) => i.id === it)).toBe(true);
  });
  it('exclusivos só saem do Fundador e da Primeira Dama', () => {
    for (const [id, c] of Object.entries(CONV)) {
      const exc = c.items.filter((i) => EXCLUSIVE_ITEMS.has(i));
      if (id === 'fundador') expect(exc).toEqual(['paletoFund', 'oculosFund', 'canetaFund']);
      else if (id === 'primeira-dama') expect(exc).toEqual(['tiara', 'blushPD', 'vestido']);
      else expect(exc).toEqual([]);
    }
  });
  it('todo personagem tem modelo com os marcadores e o item monta sem sobrar marcador', () => {
    const items = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8'));
    for (const c of CHARS) {
      const tpl = fs.readFileSync(`public/avatars-v2/${c.id}.svg`, 'utf8');
      for (const m of ['__UNDER__', '__MID__', '__OVER__', '__FACE__']) expect(tpl).toContain(m);
      const l = lookFromLegacy(c.id)!;
      const svg = composeSvg(tpl, c, l, items);
      expect(svg).not.toMatch(/__[A-Z]+__/);
      expect(svg.startsWith('<svg')).toBe(true);
    }
  });
});

describe('interruptor', () => {
  it('desligado por padrão: sem conta ou fora da lista nada muda', () => {
    expect(av2Enabled()).toBe(false);
    setFlagUid('qualquer');
    expect(av2Enabled()).toBe(false);
    const s = save(['av13'], 'av13');
    expect(myAvatarId(s)).toBe('av13');
    expect(av2Public(s)).toBeUndefined();
    expect(lookForId('av13')).toBeNull();
    // perfil público igual ao de hoje (sem campo novo)
    expect('av2' in summarize('ana', s, '2026-12-24')).toBe(false);
  });
  it('liga só para as contas da lista; conta de teste já entra', () => {
    AV2_UIDS.push('a');
    TEST_UIDS.push(UID);
    expect(av2Enabled('a')).toBe(true);
    expect(av2Enabled(UID)).toBe(true);
    expect(isTestAccount('a')).toBe(false);
    expect(isTestAccount(UID)).toBe(true);
  });
});

describe('migração (ida, volta, idempotência)', () => {
  it('converte cada avatar em personagem + itens; item repetido entra uma vez só; visual igual', () => {
    const s = save(['av13', 'av18', 'av23'], 'av18');
    const m = migrateAv2(s, new Date('2026-12-24T10:00:00Z'));
    expect(m.av2!.chars).toEqual(expect.arrayContaining(['av13', 'av18', 'av23']));
    expect(m.av2!.items.filter((i) => i === 'gorroLiso')).toHaveLength(1);
    expect(m.av2!.eq).toEqual({ char: 'av18', head: 'gorroLiso', outfit: 'moletom' });
    // o save antigo não muda (versões antigas seguem lendo)
    expect(m.owned).toEqual(s.owned);
    expect(m.profile).toEqual(s.profile);
    expect(m.legacyAvatars!.profileAvatar).toBe('av18');
    expect(m.av2!.notice).toBe(1);
  });
  it('idempotente: rodar de novo não muda nada', () => {
    const m = migrateAv2(save(['av13', 'av61'], 'av61'));
    expect(migrateAv2(m)).toBe(m);
    expect(migrateAv2(migrateAv2(m))).toEqual(m);
  });
  it('a cópia legacyAvatars nunca é sobrescrita', () => {
    const m = migrateAv2(save(['av13'], 'av13'), new Date('2026-01-01'));
    const again = migrateAv2({ ...m, av2: undefined }, new Date('2027-01-01'));
    expect(again.legacyAvatars!.takenAt).toBe(m.legacyAvatars!.takenAt);
  });
  it('migrar e voltar dá o save original; progresso novo no meio é mantido', () => {
    const s = save(['av13', 'av49'], 'av49');
    const m = migrateAv2(s);
    expect(strip(restoreLegacyAvatars(m))).toEqual(strip(s));
    const played = { ...setLook(m, { char: 'av13' }), coins: m.coins + 300, owned: [...m.owned, 'frame:ouro'] };
    const back = restoreLegacyAvatars(played);
    expect(back.av2).toBeUndefined();
    expect(back.profile!.avatar).toBe('av49');
    expect(back.coins).toBe(s.coins + 300);
    expect(back.owned).toContain('frame:ouro');
  });
  it('conta nova (sem histórico) não recebe o aviso', () => {
    expect(migrateAv2(save([], 'av01', 0)).av2!.notice).toBe(0);
  });
  it('avatar ganho depois (loja, baú, Jornada, evento, conquista) vira personagem + itens', () => {
    const m = migrateAv2(save(['av13'], 'av13'));
    const s2 = syncAv2({ ...m, owned: [...m.owned, 'avatar:natal-gorro'] });
    expect(s2.av2!.chars).toContain('natal-gorro');
    expect(s2.av2!.items).toEqual(expect.arrayContaining(['gorroNoel', 'blushNoel', 'cachecol']));
  });
  it('equipar só o que tem, no encaixe certo; perfil público segue com avatar antigo', () => {
    const m = migrateAv2(save(['av13', 'av66'], 'av13'));
    const a = setLook(m, { char: 'av66', head: 'gorroLiso', face: 'oculosSol', outfit: 'vestido' });
    expect(a.av2!.eq).toEqual({ char: 'av66', head: 'gorroLiso', face: 'oculosSol' });
    expect(a.profile!.avatar).toBe('av66');
    expect(equipItem(a, 'head', 'tiara').av2!.eq.head).toBeUndefined();
    expect(equipItem(a, 'face', 'gorroLiso').av2!.eq.face).toBeUndefined();
  });
  it('exclusivos: quem não tem o Fundador / a PD não ganha os itens', () => {
    const m = migrateAv2(save(['av13', 'tema-viking'], 'av13'));
    for (const i of EXCLUSIVE_ITEMS) expect(m.av2!.items).not.toContain(i);
    const f = migrateAv2(save(['fundador'], 'fundador'));
    expect(f.av2!.eq).toEqual({ char: 'fundador', head: 'canetaFund', face: 'oculosFund', outfit: 'paletoFund' });
  });
  it('pedido 252: quem já tinha o Fundador ganha a caneta, sem perder nada nem mudar o visual', () => {
    const f = migrateAv2(save(['fundador'], 'fundador'));
    const old = { ...f, av2: { ...f.av2!, items: f.av2!.items.filter((i) => i !== 'canetaFund'), eq: { char: 'fundador', face: 'oculosFund' } } };
    const m = migrateAv2(old);
    expect(m.av2!.items).toEqual(expect.arrayContaining(['paletoFund', 'oculosFund', 'canetaFund']));
    expect(m.av2!.eq).toEqual({ char: 'fundador', face: 'oculosFund' });
    const n = migrateAv2(save(['av13'], 'av13'));
    expect(n.av2!.items).not.toContain('canetaFund');
  });
});

describe('nuvem', () => {
  it('junção v2 x save sem v2 (outro aparelho antigo) mantém o avatar novo e o antigo', () => {
    const base = save(['av13', 'av18'], 'av13');
    const local = migrateAv2(base);
    const remote = { ...base, coins: base.coins + 50, owned: [...base.owned, 'avatar:av26'] };
    const m = mergeSaves(base, local, remote);
    expect(m.av2!.eq.char).toBe('av13');
    expect(m.owned).toContain('avatar:av26');
    expect(syncAv2(m).av2!.chars).toContain('av26');
  });
  it('dois aparelhos v2: itens unidos, cópia legacy mais antiga, aviso visto vale', () => {
    const base = save(['av13'], 'av13');
    const a = migrateAv2(base, new Date('2026-12-01'));
    const b0 = migrateAv2({ ...base, owned: [...base.owned, 'avatar:av66'] }, new Date('2026-12-10'));
    const b = { ...b0, av2: { ...b0.av2!, notice: 0 as const } };
    const m = mergeSaves(null, a, b);
    expect(m.legacyAvatars!.takenAt).toBe(a.legacyAvatars!.takenAt);
    expect(m.av2!.items).toEqual(expect.arrayContaining(['palhaPena', 'gorroLiso']));
    expect(m.av2!.notice).toBe(0);
  });
});

describe('partida misturada novo x antigo', () => {
  it('quem está no antigo recebe o avatar antigo; o visual novo vai num campo extra', () => {
    AV2_UIDS.push('a');
    setFlagUid('a');
    const m = setLook(migrateAv2(save(['av13', 'av66'], 'av13')), { char: 'av66', head: 'gorroLiso' });
    const pub = summarize('ana', m, '2026-12-24');
    expect(pub.avatar).toBe('av66');
    expect(pub.av2).toBe('v2:av66.gorroLiso..');
    const g = ghostFromSummary(pub);
    expect(g.avatar).toBe('av66');
    expect(g.av2).toBe(pub.av2);
  });
  it('no sistema novo, avatar antigo dos outros vira o personagem equivalente; texto estranho não quebra', () => {
    AV2_UIDS.push('a');
    setFlagUid('a');
    expect(lookForId('av49')).toEqual({ char: 'av49', head: 'gorroListrado', outfit: 'moletomEstampa' });
    expect(decodeLook('v2:naoexiste.x.y.z')).toBeNull();
    expect(decodeLook('v2:av13.oculosSol.gorroLiso.')).toEqual({ char: 'av13', head: null, face: null, outfit: null });
    expect(decodeLook(encodeLook({ char: 'av13', face: 'oculosSol' }))).toEqual({ char: 'av13', head: null, face: 'oculosSol', outfit: null });
    expect(fallbackId('v2:av13.gorroLiso..')).toBe('av13');
  });
});

describe('pedido 256: ligado para todos', () => {
  it('publicado ligado para todos (com e sem conta); volta geral desliga para todos, até a conta de teste', () => {
    expect(AV2_FOR_ALL).toBe(true);
    expect(AV2_ROLLBACK).toBe(false);
    setAv2FlagsForTest({});
    expect(av2Enabled(null)).toBe(true);
    expect(av2Enabled('qualquer')).toBe(true);
    TEST_UIDS.push(UID);
    setAv2FlagsForTest({ rollback: true });
    expect(av2Enabled(null)).toBe(false);
    expect(av2Enabled('qualquer')).toBe(false);
    expect(av2Enabled(UID)).toBe(false);
  });
  it('1) save antigo intacto: a migração só acrescenta av2 e a cópia legacyAvatars', () => {
    const d = defaultSave();
    const s: SaveData = { ...save(['av13', 'av49', 'fundador'], 'av49', 40), coins: 1234, equipped: { ...d.equipped, frame: 'frame:ouro' } };
    const before = JSON.stringify(s);
    const m = migrateAv2(s);
    expect(JSON.stringify(s)).toBe(before);
    expect(strip(m)).toEqual(s);
    expect(m.legacyAvatars!.owned).toEqual(s.owned.filter((o) => o.startsWith('avatar:')));
    expect(m.legacyAvatars!.profileAvatar).toBe('av49');
  });
  it('2) junção com a nuvem: nada some e o maior progresso fica', () => {
    const old = save(['av13'], 'av13', 5);
    const local = migrateAv2({ ...old, coins: 100 });
    const remote: SaveData = { ...old, coins: 900, owned: [...old.owned, 'frame:ouro', 'avatar:av26'], stats: { ...old.stats, '2x2': { ...old.stats['2x2'], games: 50 } } };
    for (const m of [mergeSaves(null, local, remote), mergeSaves(null, remote, local)]) {
      expect(m.coins).toBe(900);
      expect(m.stats['2x2'].games).toBe(50);
      expect(m.owned).toEqual(expect.arrayContaining([...local.owned, ...remote.owned]));
      for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) expect(k in m).toBe(true);
      expect(m.av2!.chars).toEqual(expect.arrayContaining(local.av2!.chars));
      expect(m.legacyAvatars).toEqual(local.legacyAvatars);
    }
  });
  it('4) aviso Mudanças: uma vez por jogador migrado; fechado não volta (nem pela nuvem nem migrando de novo)', () => {
    const m = migrateAv2(save(['av13'], 'av13', 3));
    expect(m.av2!.notice).toBe(1);
    const seen = { ...m, av2: { ...m.av2!, notice: 0 as const } };
    expect(migrateAv2(seen).av2!.notice).toBe(0);
    expect(mergeSaves(null, seen, m).av2!.notice).toBe(0);
    expect(mergeSaves(null, m, seen).av2!.notice).toBe(0);
    const src = fs.readFileSync('src/ui/screens/AvatarV2.tsx', 'utf8');
    expect(src).toMatch(/useState\(3\)/);
    expect(src).toMatch(/disabled=\{left > 0\}/);
  });
  it('volta geral: devolve o avatar antigo e mantém o progresso; religar converte de novo igual', () => {
    const s = save(['av13', 'av49'], 'av49');
    const m = { ...migrateAv2(s), coins: 777 };
    const back = restoreLegacyAvatars(m);
    expect(back.av2).toBeUndefined();
    expect(back.profile!.avatar).toBe('av49');
    expect(back.coins).toBe(777);
    expect(migrateAv2(back).av2!.chars).toEqual(m.av2!.chars);
  });
});

describe('conta de teste', () => {
  const testGift = GIFT_CODES.find((g) => g.reward === 'teste-avatares')!;
  it('código de teste: só para a conta de teste, uma vez só, com os avatares antigos pedidos', async () => {
    expect(testGift.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(testGift.global).toBe(true);
    const s = save([], 'av01');
    setFlagUid('outra');
    expect((await checkGiftHash(s, testGift.hash, undefined, async () => 'ok')).ok).toBe(false);
    TEST_UIDS.push(UID);
    setFlagUid(UID);
    const r = await checkGiftHash(s, testGift.hash, undefined, async () => 'ok');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.items.map((i) => i.id).sort()).toEqual(TEST_GIFT_AVATARS.map((a) => `avatar:${a}`).filter((id) => !s.owned.includes(id)).sort());
    expect((await checkGiftHash({ ...s, redeemed: [testGift.hash] }, testGift.hash, undefined, async () => 'ok')).ok).toBe(false);
    expect((await checkGiftHash(s, testGift.hash, undefined, async () => 'taken')).ok).toBe(false);
  });
  it('pedido 254: código dos kits Fundador + PD só na conta de teste, uma vez só, com tudo do kit', async () => {
    const kits = GIFT_CODES.find((g) => g.reward === 'teste-kits')!;
    expect(kits.onlyTest && kits.global).toBe(true);
    const s = save([], 'av01');
    setFlagUid('outra');
    const no = await checkGiftHash(s, kits.hash, undefined, async () => 'ok');
    expect(no.ok ? '' : no.error).toBe('Código inválido.');
    if (!TEST_UIDS.includes(UID)) TEST_UIDS.push(UID);
    setFlagUid(UID);
    const r = await checkGiftHash(s, kits.hash, undefined, async () => 'ok');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.items.map((i) => i.id).sort()).toEqual([...FUNDADOR_ITEMS, ...DAMA_ITEMS].map((i) => i.id).sort());
    expect(r.items.map((i) => i.id)).not.toContain('title:desenvolvedor');
    expect(TEST_GIFT_KITS().map((i) => i.id)).toEqual(expect.arrayContaining(['signal:fundador', 'signal:dama', 'team:fundadores', 'team:casal-20']));
    const got = migrateAv2(applyGift(s, r));
    expect(got.av2!.chars).toEqual(expect.arrayContaining(['fundador', 'primeira-dama']));
    expect(got.av2!.items).toEqual(expect.arrayContaining(['paletoFund', 'oculosFund', 'canetaFund', 'tiara', 'blushPD', 'vestido']));
    expect((await checkGiftHash(got, kits.hash, undefined, async () => 'ok')).ok).toBe(false);
    expect((await checkGiftHash(s, kits.hash, undefined, async () => 'taken')).ok).toBe(false);
  });
  it('conta de teste não resgata outros códigos', async () => {
    TEST_UIDS.push(UID);
    setFlagUid(UID);
    const other = GIFT_CODES.find((g) => g.reward === 'pidao')!;
    const r = await checkGiftHash(save([], 'av01'), other.hash);
    expect(r.ok).toBe(false);
  });
  it('Jornada travada na fase 10 e eventos só na primeira fase', () => {
    const s = save([], 'av01');
    const all = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i + 1, [true, false, false]])) as SaveData['journey'];
    const won = { ...s, journey: all };
    expect(unlockedUpTo(won)).toBeGreaterThan(TEST_MAX_LEVEL);
    TEST_UIDS.push(UID);
    setFlagUid(UID);
    expect(unlockedUpTo(won)).toBe(TEST_MAX_LEVEL);
    const st = eventState(s);
    const allStars = { ...st, stars: Object.fromEntries(TRAIL_LEVELS.map((l) => [l.id, [true, true, true]])) } as typeof st;
    expect(trailUnlocked(allStars, TRAIL_LEVELS[0].id)).toBe(true);
    expect(trailUnlocked(allStars, TRAIL_LEVELS[1].id)).toBe(false);
  });
  it('fora de perfis públicos, rankings e contadores; não presenteia', async () => {
    TEST_UIDS.push(UID);
    setFlagUid(UID);
    const { publishProfile, publishRanking } = await import('../src/social/social');
    const { markSeen } = await import('../src/social/devStats');
    const { sendGift, publishMine } = await import('../src/state/cloud');
    const boom = new Proxy({}, { get: () => () => { throw new Error('não devia gravar'); } }) as never;
    await expect(publishProfile(boom, summarize('teste', save([], 'av01'), '2026-12-24'))).resolves.toBeUndefined();
    await expect(publishRanking(boom, { name: 'teste', avatar: 'av01' } as never, { points: 1, wins: 1 })).resolves.toBeNull();
    await expect(markSeen('teste')).resolves.toBeUndefined();
    await expect(publishMine(save([], 'av01'))).resolves.toBeUndefined();
    await expect(sendGift({} as never)).rejects.toThrow(/teste/);
  });
});

describe('pedido 232: conjuntos do editor', () => {
  it('conjuntos saem dos avatares antigos com 2+ itens (Pirata com 3 peças)', async () => {
    const { AV2_SETS } = await import('../src/ui/screens/AvatarEditor');
    const pir = AV2_SETS.find((s) => s.name === 'Pirata')!;
    expect(pir.items).toEqual(['tricornio', 'tapaolho', 'casaco']);
    expect(AV2_SETS.every((s) => s.items.length >= 2)).toBe(true);
  });
});

describe('pedido 237: cabelo sob itens de cabeça', () => {
  it('aba vira recorte em curva (sem corte reto de ponta a ponta)', async () => {
    const { taperClip, softenClip } = await import('../src/avatar/v2/compose');
    expect(taperClip(356)).toMatch(/^M0 526 C/);
    expect(softenClip('M0 330 L230 330 C330 344 680 344 760 330 L990 330 L990 1000 L0 1000 Z')).toBe(taperClip(330, 'C330 344 680 344 760 330'));
    const bone = 'M252 340 C330 352 680 352 758 340 Z';
    expect(softenClip(bone)).toBe(bone);
  });
});

describe('pedido 237: hub da Coleção', () => {
  it('4 cartões; Míticos não é mais categoria; progresso soma as abas', async () => {
    const { HUB, hubProgress } = await import('../src/ui/screens/Inventory');
    const { collectionProgress } = await import('../src/state/catalog');
    expect(HUB.map((g) => g.id)).toEqual(['perfil', 'mesa', 'partida', 'conjuntos']);
    expect(HUB.flatMap((g) => g.tabs.map((t) => t.id))).not.toContain('miticos');
    const owned: string[] = [];
    const prog = collectionProgress(owned);
    const all = (['perfil', 'mesa', 'partida'] as const).reduce((a, id) => a + hubProgress(id, { owned } as never, prog).total, 0);
    expect(all).toBeGreaterThanOrEqual(prog.total);
  });
});

describe('pedido 239: conjuntos com itens de avatar', () => {
  it('conta peças de avatar e esconde exclusivos de quem não tem', async () => {
    const { conjuntos } = await import('../src/state/conjuntos');
    const { AV2_SETS } = await import('../src/avatar/v2/sets');
    const pir = AV2_SETS.find((s) => s.id === 'tema-pirata')!;
    const base = { owned: [], equipped: {}, wishlist: [], av2: { chars: [pir.char], items: pir.items, eq: {} } } as never;
    const cs = conjuntos(base, true);
    const p = cs.find((c) => c.id === 'pirata')!;
    expect(p.have).toBe(pir.items.length);
    expect(p.total).toBeGreaterThan(pir.items.length);
    expect(cs.some((c) => c.id === 'fundador' || c.id === 'primeira-dama')).toBe(false);
    expect(cs.some((c) => c.id === 'jornada-banqueiro')).toBe(true);
  });
});

describe('pedido 241: conjunto mais perto de completar', () => {
  it('escolhe o incompleto com maior fração', async () => {
    const { conjuntoMaisPerto } = await import('../src/state/conjuntos');
    const c = (id: string, have: number, total: number) => ({ id, have, total }) as never;
    expect(conjuntoMaisPerto([c('a', 1, 4), c('b', 3, 4), c('c', 4, 4), c('d', 0, 2)])!).toMatchObject({ id: 'b' });
    expect(conjuntoMaisPerto([c('d', 0, 2)])).toBeNull();
  });
});
