import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, collectionProgress, isMythic, itemById, rotatingShop, themeItems, weeklyThemeOffer } from '../src/state/catalog';
import { rollChest } from '../src/state/chests';
import { botCosmetics } from '../src/state/cosmetics';
import { rollPidaoGift } from '../src/state/gifts';
import { applyMatch } from '../src/state/missions';
import { countMythic, mythicById, mythicProgress, MYTHICS, pendingMythicScenes, syncMythic } from '../src/state/mythic';
import { ACHIEVEMENTS } from '../src/state/achievements';
import { RIVALS } from '../src/state/rivals';
import { defaultSave, type SaveData } from '../src/state/store';
import type { MatchSummary } from '../src/state/controller';

const summary = (won: boolean, aborted = false) => ({ won, aborted, scores: [12, 5], highlights: [], stats: {}, events: { handsWon: 3, trucadaWon: 0, bestHandWon: 1, signals: 0 } }) as unknown as MatchSummary;
const play = (s: SaveData, level: 'medio' | 'mestre' | 'lenda', stake: number | null, won: boolean, aborted = false) =>
  applyMatch(s, { mode: '1x1', level, stake, summary: summary(won, aborted) });

describe('raridade mítica (pedido 55)', () => {
  const mythic = ALL_ITEMS.filter(isMythic);

  it('o conjunto Lenda do Truco tem 10 peças míticas e a Estrela Suprema virou mítica', () => {
    const lenda = themeItems('lenda');
    expect(lenda.map((i) => i.kind).sort()).toEqual(['avatar', 'back', 'frame', 'front', 'kit', 'name', 'phrases', 'suits', 'table', 'team'].sort());
    expect(lenda.every(isMythic)).toBe(true);
    expect(itemById('frame:estrela-suprema')?.rarity).toBe('mitico');
    for (const id of ['kit:cofre-magnata', 'frame:invicto', 'name:coroa-fogo', 'table:galeria-lendas', 'back:panteao-rivais', 'avatar:mitico-disciplinado']) expect(itemById(id)?.rarity).toBe('mitico');
  });

  it('míticos nunca aparecem na loja, em baús, em pacotes nem em presentes (pedido 111: bots de mesa alta podem usar)', () => {
    expect(mythic.every((i) => i.price === 0)).toBe(true);
    for (let d = 0; d < 60; d++) {
      const now = new Date(2026, 0, 1 + d * 3);
      for (const k of ['dia', 'semana'] as const) expect(rotatingShop(k, now).some(isMythic)).toBe(false);
      expect(weeklyThemeOffer(now)?.items.some(isMythic) ?? false).toBe(false);
    }
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 400; i++) {
      const r = rollChest('lendario', [], rand);
      if (r.item) expect(isMythic(itemById(r.item))).toBe(false);
    }
    for (let i = 0; i < 50; i++) {
      expect(rollPidaoGift([], rand).some(isMythic)).toBe(false);
    }
    // pedido 111: bots de mesa baixa nunca usam míticos (só mesas altas, Mestre/Lenda e eventos)
    for (let i = 0; i < 50; i++) {
      const look = botCosmetics(null, rand, new Set(), 'u', 'medio');
      for (const id of [look.frame, look.nameFx, look.kit, `avatar:${look.avatar}`]) expect(isMythic(itemById(id))).toBe(false);
    }
  });

  it('coleção (e o Colecionador Supremo) conta só itens não míticos', () => {
    const c = collectionProgress([]);
    const nonMythic = ALL_ITEMS.filter((i) => !isMythic(i) && i.kind !== 'title').length;
    expect(c.total).toBe(nonMythic);
  });

  it('conta apostas de 1000 vencidas e a sequência no Mestre (offline e online somam)', () => {
    let s = defaultSave();
    s = play(s, 'mestre', 1000, true);
    s = play(s, 'mestre', 1000, true);
    s = play(s, 'mestre', 500, true);
    expect(s.mythic).toMatchObject({ bets1000: 2, mestreStreak: 3, mestreBest: 3 });
    // derrota fora do Mestre não quebra a sequência; no Mestre quebra; abandono conta como derrota
    s = play(s, 'medio', null, false);
    expect(s.mythic?.mestreStreak).toBe(3);
    s = play(s, 'lenda', null, true);
    expect(s.mythic?.mestreStreak).toBe(4);
    s = play(s, 'mestre', 1000, true, true);
    expect(s.mythic).toMatchObject({ bets1000: 2, mestreStreak: 0, mestreBest: 4 });
  });

  it('O Magnata: 100 apostas de 1000 vencidas libera kit, título e conquista', () => {
    let s = defaultSave();
    s = { ...s, mythic: { bets1000: 99, mestreStreak: 0, mestreBest: 0 } };
    const def = mythicById('mitico-magnata')!;
    expect(mythicProgress(s, def)).toEqual([99, 100]);
    expect(syncMythic(s).unlocked).toEqual([]);
    s = countMythic(s, { level: 'medio', stake: 1000, won: true, aborted: false });
    const r = syncMythic(s);
    expect(r.unlocked).toEqual(['mitico-magnata']);
    expect(r.save.owned).toEqual(expect.arrayContaining(['kit:cofre-magnata', 'title:magnata']));
    expect(r.save.achievements['mitico-magnata']).toBeTruthy();
    // idempotente
    expect(syncMythic(r.save).save).toBe(r.save);
    expect(pendingMythicScenes(r.save)).toEqual(['mitico-magnata']);
    expect(pendingMythicScenes({ ...r.save, mythicSeen: ['mitico-magnata'] })).toEqual([]);
  });

  it('Invicto pede 25 seguidas no Mestre ou acima', () => {
    let s = defaultSave();
    for (let i = 0; i < 24; i++) s = play(s, i % 2 ? 'lenda' : 'mestre', null, true);
    expect(syncMythic(s).unlocked).toEqual([]);
    s = play(s, 'mestre', null, true);
    expect(syncMythic(s).unlocked).toContain('mitico-invicto');
  });

  it('Senhor dos Rivais: 25 vitórias contra cada um dos 10 rivais', () => {
    expect(RIVALS).toHaveLength(10);
    const rivals = Object.fromEntries(RIVALS.map((r, i) => [r.id, { w: i === 0 ? 24 : 30, l: 0 }]));
    const s = { ...defaultSave(), rivals };
    const def = mythicById('mitico-rivais')!;
    expect(mythicProgress(s, def)).toEqual([249, 250]);
    expect(syncMythic(s).unlocked).toEqual([]);
    const done = { ...s, rivals: { ...rivals, [RIVALS[0].id]: { w: 25, l: 3 } } };
    expect(syncMythic(done).save.owned).toEqual(expect.arrayContaining(['back:panteao-rivais', 'title:senhor-rivais']));
  });

  it('Disciplina de Ferro usa a sequência do Desafio do dia já registrada; Topo da Tabela aceita Lenda de temporada passada', () => {
    const s = { ...defaultSave(), daily: { date: '2026-12-01', score: 0, won: false, streak: 3, best: 60 } };
    expect(syncMythic(s).save.owned).toContain('avatar:mitico-disciplinado');
    const t = { ...defaultSave(), owned: [...defaultSave().owned, 'frame:rank-lenda'] };
    expect(syncMythic(t).save.owned).toEqual(expect.arrayContaining(['name:coroa-fogo', 'title:lenda-ranqueado']));
  });

  it('quem já venceu a fase 100 ou fez 300 estrelas recebe as versões míticas automaticamente', () => {
    const base = defaultSave();
    const journey: SaveData['journey'] = {};
    for (let id = 1; id <= 100; id++) journey[id] = [true, true, true];
    const old = ['avatar:jornada-lenda', 'frame:cartas', 'name:fogo', 'back:naipes', 'front:holo', 'table:estrelas', 'team:lendas', 'kit:mitologia', 'frame:estrela-suprema'];
    const s = { ...base, journey, owned: [...base.owned, ...old] };
    const r = syncMythic(s);
    expect(r.unlocked).toEqual(expect.arrayContaining(['mitico-lenda', 'mitico-perfeicao']));
    expect(r.save.owned).toEqual(expect.arrayContaining(['suits:lenda', 'phrases:lenda', 'title:lenda-do-truco', 'title:perfeicao']));
  });

  it('títulos comuns saem de conquistas simples; as 7 conquistas míticas estão na lista', () => {
    const s = { ...defaultSave(), achievements: { primeira: '2026-01-01' } };
    expect(syncMythic(s).save.owned).toContain('title:estreante');
    const ids = ACHIEVEMENTS.filter((a) => a.mythic).map((a) => a.id);
    expect(ids).toEqual(MYTHICS.filter((m) => m.source === 'conquista').map((m) => m.id));
    expect(ids).toHaveLength(7);
  });
});
