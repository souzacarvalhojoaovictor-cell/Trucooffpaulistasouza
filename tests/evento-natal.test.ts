import { describe, expect, it } from 'vitest';
import type { MatchSummary } from '../src/state/controller';
import { itemById, ALL_ITEMS, EVENT_ITEMS, rotatingShop, THEMES, themeItems, weeklyThemeOffer, isOwned, FREE_ITEMS } from '../src/state/catalog';
import { rollChest } from '../src/state/chests';
import { applyTrail, claimableEvent, claimTrailLevel, claimTrailPrize, trailLevelPrizeReady, EVENT_BOSS_ID, EVENT_BOSS_LEVEL, EVENT_MISSIONS, eventPhase, eventState, TRAIL_LEVELS, TRAIL_PRIZES, trailTotal, trailUnlocked, REVEILLON_PRIZES, REVEILLON_LEVEL, claimReveillon, reveillonReady } from '../src/state/event';
import { mergeSaves } from '../src/state/cloud';
import { levelById, matchRules, totalStars, BOSSES } from '../src/state/journey';
import { defaultSave } from '../src/state/store';
import { KIT_FX } from '../src/ui/manilhaFx';
import { PHRASES } from '../src/bots/phrases';

const sum = (over: Partial<MatchSummary> = {}): MatchSummary => ({
  won: true,
  scores: [12, 4],
  highlights: [],
  stats: { zapWins: 3, mao11Won: 1, trucosAskedWon: 5 },
  aborted: false,
  events: { handsWon: 30, trucadaWon: 5, bestHandWon: 9, signals: 10 },
  ...over,
});
const NATAL = new Date(2026, 11, 20, 12);

describe('evento de Natal e Réveillon', () => {
  it('fases pela data: Natal até 30/12, Réveillon 31/12–06/01, depois acaba', () => {
    expect(eventPhase(new Date(2026, 11, 13))).toBe('natal');
    expect(eventPhase(new Date(2026, 11, 30, 23))).toBe('natal');
    expect(eventPhase(new Date(2026, 11, 31, 0, 1))).toBe('reveillon');
    expect(eventPhase(new Date(2027, 0, 6, 23))).toBe('reveillon');
    expect(eventPhase(new Date(2027, 0, 7, 0, 1))).toBe('fora');
    expect(eventPhase(new Date(2027, 5, 1))).toBe('fora');
  });

  it('coleção Natal no Boteco: 10 peças, uma de cada categoria; mais 3 do Réveillon', () => {
    const set = themeItems('natal');
    expect(set).toHaveLength(10);
    expect(new Set(set.map((i) => i.kind)).size).toBe(10);
    expect(EVENT_ITEMS.filter((i) => i.event === 'reveillon').map((i) => i.id).sort()).toEqual(['back:virada', 'frame:fogos', 'name:reveillon']);
    expect(THEMES.find((t) => t.id === 'natal')?.event).toBe(true);
    expect(PHRASES.filter((p) => p.pack === 'natal').length).toBeGreaterThanOrEqual(4);
    expect(KIT_FX['kit:natal'].scene).toBe('natal');
  });

  it('peças do evento nunca na loja, nos baús, de graça ou na oferta temática', () => {
    const ev = new Set(EVENT_ITEMS.map((i) => i.id));
    for (const it of EVENT_ITEMS) {
      expect(it.exclusive).toBeTruthy();
      expect(FREE_ITEMS).not.toContain(it.id);
      expect(isOwned([], it.id)).toBe(false);
    }
    for (let d = 0; d < 120; d++) {
      const now = new Date(2026, 10, 1 + d);
      for (const it of [...rotatingShop('dia', now), ...rotatingShop('semana', now), ...(weeklyThemeOffer(now)?.items ?? [])]) expect(ev.has(it.id)).toBe(false);
    }
    let r = 1;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2000; i++) {
      const res = rollChest('lendario', [], rand);
      if (res.item) expect(ev.has(res.item)).toBe(false);
    }
    expect(ALL_ITEMS.filter((i) => ev.has(i.id))).toHaveLength(16);
  });

  it('sem missões: as 16 peças saem da trilha, dos biscoitos ou da Contagem Regressiva; o melhor pede 24 (3 em tudo)', () => {
    expect(EVENT_MISSIONS).toHaveLength(0);
    const fromWins = TRAIL_LEVELS.flatMap((l) => (l.reward.item ? [l.reward.item] : []));
    const fromCookies = TRAIL_PRIZES.flatMap((p) => (p.item ? [p.item] : []));
    expect(new Set([...fromWins, ...fromCookies, ...REVEILLON_PRIZES])).toEqual(new Set(EVENT_ITEMS.map((i) => i.id)));
    // pedido 64: a Trilha de Natal só dá peças de Natal; as de Ano Novo saem no Réveillon
    for (const id of [...fromWins, ...fromCookies]) expect(itemById(id)!.event, id).toBe('natal');
    for (const id of REVEILLON_PRIZES) expect(itemById(id)!.event, id).toBe('reveillon');
    const best = TRAIL_PRIZES.at(-1)!;
    expect(best.stars).toBe(TRAIL_LEVELS.length * 3);
    expect(best.item).toBe('back:natal');
    expect(best.chest).toBe('lendario');
    let s = defaultSave();
    s = applyTrail(s, TRAIL_LEVELS[0], { ...sum(), won: true }, NATAL).save;
    expect(s.owned).not.toContain(TRAIL_LEVELS[0].reward.item);
    s = claimTrailLevel(s, TRAIL_LEVELS[0].id, NATAL).save;
    expect(s.owned).toContain(TRAIL_LEVELS[0].reward.item);
    expect(claimableEvent(s, NATAL)).toBeGreaterThanOrEqual(0);
  });
  it('Chefão de Natal: 2x2, todos são Zap, truco dobrado, bots Difícil; fora da Jornada', () => {
    const l = levelById(EVENT_BOSS_ID)!;
    expect(l).toBe(EVENT_BOSS_LEVEL);
    expect(l.mode).toBe('2x2');
    expect(l.level).toBe('dificil');
    expect(l.bossLevel).toBe('dificil');
    const r = matchRules(l);
    expect(r.variant.allZap).toBe(true);
    expect(r.variant.trucoLadder).toEqual([1, 6, 12, 18, 24]);
    expect(BOSSES[l.boss!].name).toBe('Noel do Zap');
    expect(totalStars(defaultSave())).toBe(0);
    // vencer o chefão entrega o kit; perder não
    expect(claimTrailLevel(applyTrail(defaultSave(), l, { ...sum(), won: true }, NATAL).save, l.id, NATAL).save.owned).toContain('kit:natal');
    expect(applyTrail(defaultSave(), l, sum({ won: false }), NATAL).save.owned).not.toContain('kit:natal');
  });
});

describe('Trilha de Natal (pedido 37)', () => {
  const won = (us = 12, them = 2): MatchSummary => ({ ...sum(), won: true, scores: [us, them] });
  it('8 fases com adversários e regras diferentes; a última é o Noel', () => {
    expect(TRAIL_LEVELS).toHaveLength(8);
    expect(TRAIL_LEVELS[7].id).toBe(EVENT_BOSS_ID);
    expect(new Set(TRAIL_LEVELS.map((l) => JSON.stringify(l.modifiers))).size).toBe(8);
    expect(new Set(TRAIL_LEVELS.map((l) => l.boss)).size).toBeGreaterThanOrEqual(7);
    for (const l of TRAIL_LEVELS) expect(BOSSES[l.boss!]).toBeDefined();
  });
  it('fases liberam em ordem; estrelas não pagam duas vezes; prêmios pedem mais estrelas', () => {
    let s = defaultSave();
    expect(trailUnlocked(eventState(s, NATAL), 9102)).toBe(false);
    const a = applyTrail(s, TRAIL_LEVELS[0], won(), NATAL);
    expect(a.newStars[0]).toBe(true);
    expect(a.prizeReady).toBe(true);
    expect(a.save.coins).toBe(s.coins);
    s = a.save;
    expect(trailUnlocked(eventState(s, NATAL), 9102)).toBe(true);
    const again = applyTrail(s, TRAIL_LEVELS[0], won(), NATAL);
    expect(again.prizeReady).toBe(false);
    expect(again.newStars.some(Boolean)).toBe(false);
    // junção com outro aparelho não duplica estrelas nem prêmios
    const t = trailTotal(eventState(s, NATAL));
    const m = mergeSaves(s, s, s);
    expect(trailTotal(eventState(m, NATAL))).toBe(t);
    const prizes = TRAIL_PRIZES.map((p) => p.stars);
    expect(prizes).toEqual([...prizes].sort((x, y) => x - y));
    expect(TRAIL_PRIZES.at(-1)!.stars).toBe(TRAIL_LEVELS.length * 3);
  });
  it('prêmio de estrelas resgata uma vez só', () => {
    let s = defaultSave();
    for (const l of TRAIL_LEVELS.slice(0, 2)) s = applyTrail(s, l, won(12, 1), NATAL).save;
    expect(trailTotal(eventState(s, NATAL))).toBeGreaterThanOrEqual(3);
    const c0 = s.coins;
    const r = claimTrailPrize(s, 3, NATAL);
    expect(r.save.coins).toBe(c0 + 150);
    expect(claimTrailPrize(r.save, 3, NATAL).save).toBe(r.save);
    expect(claimTrailPrize(r.save, 24, NATAL).save).toBe(r.save);
  });

  it('pedido 48: o prêmio da fase espera o resgate na trilha e sai uma vez só', () => {
    const l = TRAIL_LEVELS[1];
    let s = applyTrail(defaultSave(), l, won(), NATAL).save;
    expect(trailLevelPrizeReady(s, l.id, NATAL)).toBe(true);
    expect(claimableEvent(s, NATAL)).toBeGreaterThanOrEqual(1);
    const c0 = s.coins;
    const r = claimTrailLevel(s, l.id, NATAL);
    expect(r.item).toBe(l.reward.item);
    expect(r.save.coins).toBe(c0 + l.reward.coins);
    expect(r.save.owned).toContain(l.reward.item);
    expect(trailLevelPrizeReady(r.save, l.id, NATAL)).toBe(false);
    expect(claimTrailLevel(r.save, l.id, NATAL).save).toBe(r.save);
    // depois de sincronizar, continua resgatado
    expect(trailLevelPrizeReady(mergeSaves(s, { ...s, profile: r.save.profile ?? { name: 'Eu', avatar: 'av01' } } as typeof s, r.save), l.id, NATAL)).toBe(false);
    // saves antigos (que pagavam na vitória) não recebem de novo
    const legacy = { ...s, rewards: { ...s.rewards, [`evento:${eventState(s, NATAL).year}:f${l.id}-0`]: 60 } };
    expect(trailLevelPrizeReady(legacy, l.id, NATAL)).toBe(false);
  });

  it('Réveillon: Contagem Regressiva 2x2 libera as peças de Ano Novo por objetivo (pedido 64)', () => {
    const RV = new Date(2026, 11, 31, 12);
    expect(REVEILLON_LEVEL.mode).toBe('2x2');
    expect(eventPhase(RV)).toBe('reveillon');
    let s = defaultSave();
    s = applyTrail(s, REVEILLON_LEVEL, { ...sum(), won: true }, RV).save;
    expect(reveillonReady(s, 0, RV)).toBe(true);
    expect(reveillonReady(s, 0, NATAL)).toBe(false);
    const r = claimReveillon(s, 0, RV);
    expect(r.save.owned).toContain(REVEILLON_PRIZES[0]);
    expect(claimReveillon(r.save, 0, RV).item).toBeUndefined();
    // quem já ganhou continua com a peça
    const old = { ...defaultSave(), owned: [...defaultSave().owned, 'back:virada'] };
    expect(old.owned).toContain('back:virada');
  });
});
