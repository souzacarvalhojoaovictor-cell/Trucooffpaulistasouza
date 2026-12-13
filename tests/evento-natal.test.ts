import { describe, expect, it } from 'vitest';
import type { MatchSummary } from '../src/state/controller';
import { ALL_ITEMS, EVENT_ITEMS, rotatingShop, THEMES, themeItems, weeklyThemeOffer, isOwned, FREE_ITEMS } from '../src/state/catalog';
import { rollChest } from '../src/state/chests';
import { applyEventMatch, applyTrail, claimableEvent, claimEventMission, claimTrailPrize, EVENT_BOSS_ID, EVENT_BOSS_LEVEL, EVENT_MISSIONS, eventPhase, eventState, TRAIL_LEVELS, TRAIL_PRIZES, trailTotal, trailUnlocked } from '../src/state/event';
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
const REV = new Date(2027, 0, 2, 12);
const FORA = new Date(2027, 0, 10, 12);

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
    expect(ALL_ITEMS.filter((i) => ev.has(i.id))).toHaveLength(13);
  });

  it('10 missões de Natal (peças ou moedas); missões + trilha cobrem a coleção; as 10 dão um baú Lendário', () => {
    const natal = EVENT_MISSIONS.filter((m) => m.phase === 'natal');
    expect(natal).toHaveLength(10);
    const fromTrail = TRAIL_PRIZES.flatMap((p) => (p.item ? [p.item] : []));
    expect(new Set([...natal.flatMap((m) => (m.item ? [m.item] : [])), ...fromTrail])).toEqual(new Set(themeItems('natal').map((i) => i.id)));
    let s = defaultSave();
    s = applyEventMatch(s, { mode: '2x2', level: 'dificil', stake: null, summary: sum() }, NATAL);
    s = applyEventMatch(s, { mode: '2x2', level: 'dificil', stake: null, summary: sum() }, NATAL);
    s = applyEventMatch(s, { mode: '2x2', level: 'dificil', stake: null, summary: sum() }, NATAL);
    s = applyEventMatch(s, { mode: '2x2', level: 'dificil', stake: null, summary: sum(), eventBoss: true }, NATAL);
    expect(claimableEvent(s, NATAL)).toBe(10); // Réveillon ainda não conta no Natal
    for (const m of natal) {
      const r = claimEventMission(s, m.id, NATAL);
      expect(r.item).toBe(m.item);
      const before = s.coins;
      s = r.save;
      if (m.item) expect(s.owned).toContain(m.item);
      else expect(s.coins).toBe(before + (m.coins ?? 0));
      expect(r.chest).toBe(m.id === 'n10');
    }
    expect(s.chests.filter((c) => c.tier === 'lendario')).toHaveLength(1);
    expect(claimEventMission(s, 'n1', NATAL).save).toBe(s); // não resgata duas vezes
    expect(eventState(s, NATAL).progress.r1 ?? 0).toBe(0);
  });

  it('missões do Réveillon só andam de 31/12 a 06/01; nada anda depois do evento', () => {
    let s = defaultSave();
    s = applyEventMatch(s, { mode: '1x1', level: 'medio', stake: null, summary: sum() }, REV);
    s = applyEventMatch(s, { mode: '1x1', level: 'medio', stake: null, summary: sum() }, REV);
    for (const id of ['r1', 'r2', 'r3']) s = claimEventMission(s, id, REV).save;
    expect(s.owned).toEqual(expect.arrayContaining(['frame:fogos', 'back:virada', 'name:reveillon']));
    const after = applyEventMatch(s, { mode: '1x1', level: 'medio', stake: null, summary: sum() }, FORA);
    expect(after).toBe(s);
    expect(claimableEvent(after, FORA)).toBe(0);
    // depois do evento as peças ganhas continuam no inventário
    expect(isOwned(after.owned, 'frame:fogos')).toBe(true);
  });

  it('o progresso é do ano do evento (o de janeiro conta no do dezembro anterior)', () => {
    let s = applyEventMatch(defaultSave(), { mode: '1x1', level: 'medio', stake: null, summary: sum() }, NATAL);
    expect(eventState(s, REV).progress.n1).toBe(1);
    expect(eventState(s, new Date(2027, 11, 5)).progress.n1 ?? 0).toBe(0);
    s = applyEventMatch(s, { mode: '1x1', level: 'medio', stake: null, summary: sum() }, new Date(2027, 11, 5));
    expect(s.event?.year).toBe(2027);
  });

  it('Chefão de Natal: 2x2, todos são Zap, truco dobrado, bots Difícil; fora da Jornada', () => {
    const l = levelById(EVENT_BOSS_ID)!;
    expect(l).toBe(EVENT_BOSS_LEVEL);
    expect(l.mode).toBe('2x2');
    expect(l.level).toBe('dificil');
    expect(l.bossLevel).toBe('dificil');
    const r = matchRules(l);
    expect(r.variant.allZap).toBe(true);
    expect(r.variant.trucoLadder).toEqual([1, 6, 12]);
    expect(BOSSES[l.boss!].name).toBe('Noel do Zap');
    expect(totalStars(defaultSave())).toBe(0);
    // vencer o chefão completa a missão do kit
    const s = applyEventMatch(defaultSave(), { mode: '2x2', level: 'dificil', stake: null, summary: sum(), eventBoss: true }, NATAL);
    expect(claimEventMission(s, 'n10', NATAL).item).toBe('kit:natal');
    const lost = applyEventMatch(defaultSave(), { mode: '2x2', level: 'dificil', stake: null, summary: sum({ won: false }), eventBoss: true }, NATAL);
    expect(eventState(lost, NATAL).progress.n10).toBe(0);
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
    expect(a.coins).toBe(60);
    s = a.save;
    expect(trailUnlocked(eventState(s, NATAL), 9102)).toBe(true);
    const again = applyTrail(s, TRAIL_LEVELS[0], won(), NATAL);
    expect(again.coins).toBe(0);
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
    expect(r.save.coins).toBe(c0 + 100);
    expect(claimTrailPrize(r.save, 3, NATAL).save).toBe(r.save);
    expect(claimTrailPrize(r.save, 24, NATAL).save).toBe(r.save);
  });
});
