import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type Seat } from '../src/engine/types';
import { decide, LEVEL_CFG, type Level } from '../src/bots/ai';
import {
  applyJourney,
  BOSSES,
  claimMilestone,
  drawKingMods,
  hasKingDraw,
  isLegend,
  isSeries,
  journeyStats,
  kingClash,
  KING_POOL,
  levelById,
  LEVELS,
  matchRules,
  MILESTONES,
  milestoneState,
  seriesStep,
  withDrawn,
} from '../src/state/journey';
import { defaultSave, type SaveData } from '../src/state/store';
import { syncAchievements } from '../src/state/achievements';
import { summarize } from '../src/state/friends';
import { makeRng } from '../src/engine/rng';
import type { MatchSummary } from '../src/state/controller';

const sum = (won: boolean, trucadas = 3): MatchSummary =>
  ({ won, aborted: false, scores: [won ? 12 : 2, won ? 2 : 12], highlights: [], events: { handsWon: 7, trucadaWon: trucadas, bestHandWon: 6, signals: 4 }, stats: { trucosRan: 0, trucosAskedWon: 2, zapWins: 2 } }) as unknown as MatchSummary;
const sweep = () => seriesStep(seriesStep(undefined, sum(true)).state, sum(true)).summary;

function playOut(id: number, mods?: ReturnType<typeof drawKingMods>, seed = id) {
  const l = withDrawn(levelById(id)!, mods);
  const r = matchRules(l);
  const n = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
  const e = new GameEngine({ numPlayers: n as 2, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant, targetScore: r.targetScore, initialScores: r.initialScores }, seed);
  let guard = 0;
  while (e.getViewFor(0).winnerTeam === null && guard++ < 4000) {
    if (e.getViewFor(0).phase === 'handEnd') {
      e.startNextHand();
      continue;
    }
    let acted = false;
    for (let s = 0; s < n && !acted; s++) {
      const vw = e.getViewFor(s as Seat);
      const L = vw.legal;
      if (!(L.canPlay || L.mustRespond || L.mao11Decision)) continue;
      e.act(s as Seat, decide({ view: vw, params: { level: 'mestre' as Level, aggressive: true }, seed: guard * 31 + s }).action);
      acted = true;
    }
    if (!acted) break;
  }
  return e;
}

/** Save com as fases 1..n vencidas (3 estrelas). */
const cleared = (n: number): SaveData => {
  const s = defaultSave();
  for (let i = 1; i <= n; i++) s.journey[i] = [true, true, true];
  return s;
};

describe('Mundo 5 "Mesa dos Lendários" e fim da Jornada (pedido 43)', () => {
  it('fases 81–100 no Mestre agressivo; chefões O Mestre Sem Nome (90) e O Rei do Truco (100)', () => {
    const w5 = LEVELS.filter((l) => l.id >= 81 && l.id <= 100);
    expect(w5).toHaveLength(20);
    expect(w5.every((l) => l.level === 'mestre' && l.aggressive)).toBe(true);
    expect(levelById(90)!.boss).toBe('sem-nome');
    expect(levelById(100)!.boss).toBe('rei');
    expect(BOSSES.rei.epic).toBe(true);
    expect(isSeries(levelById(90))).toBe(true);
    expect(isSeries(levelById(100))).toBe(true);
    expect(hasKingDraw(levelById(100))).toBe(true);
    expect(LEVELS).toHaveLength(100);
  });

  it('pedido 139: 4 níveis — Mundo 5 é Mestre agressivo; Sem-Nome e Rei com força de Mestre e mania própria', () => {
    expect(Object.keys(LEVEL_CFG)).toEqual(['facil', 'medio', 'dificil', 'mestre']);
    expect(levelById(90)!.bossLevel).toBe('mestre');
    expect(levelById(100)!.bossLevel).toBe('mestre');
    expect(BOSSES['sem-nome'].style).toBeTruthy();
    expect(BOSSES.rei.style).toBeTruthy();
  });

  it('Sorteio do Rei: 2 regras diferentes do Mundo 5, nunca uma combinação que se anula', () => {
    const rng = makeRng(42);
    for (let i = 0; i < 300; i++) {
      const [a, b] = drawKingMods(rng);
      expect(a.id).not.toBe(b.id);
      expect(kingClash(a.id, b.id)).toBe(false);
      expect(KING_POOL.some((m) => m.id === a.id)).toBe(true);
    }
    const l = withDrawn(levelById(100)!, [{ id: 'MUNDO_INVERTIDO' }, { id: 'VIRA_GIRATORIA' }]);
    const r = matchRules(l);
    expect(r.variant.inverted).toBe(true);
    expect(r.variant.rotatingVira).toBe(true);
    expect(r.targetScore).toBe(6);
  });

  it('as 20 fases abrem e terminam com os bots LENDA (fase 100 com regras sorteadas)', () => {
    for (let id = 81; id <= 100; id++) {
      const e = playOut(id, id === 100 ? drawKingMods(makeRng(id)) : undefined);
      expect(e.getViewFor(0).winnerTeam, `fase ${id}`).not.toBeNull();
    }
    // várias séries do Rei com sorteios diferentes
    for (let k = 0; k < 6; k++) expect(playOut(100, drawKingMods(makeRng(500 + k)), 900 + k).getViewFor(0).winnerTeam).not.toBeNull();
  }, 180_000);

  it('prêmios: 90 dá a moldura Coroa da Mesa; 100 só com a série vencida dá o conjunto Lenda do Truco + baú Lendário', () => {
    expect(applyJourney(defaultSave(), levelById(90)!, sweep()).result.items).toContain('frame:diamantes');
    const l = levelById(100)!;
    const lost = seriesStep(seriesStep(seriesStep(undefined, sum(true)).state, sum(false)).state, sum(false)).summary;
    expect(applyJourney(cleared(99), l, lost).result.items).toEqual([]);
    const r = applyJourney(cleared(99), l, sweep());
    for (const id of ['avatar:jornada-lenda', 'frame:cartas', 'name:fogo', 'back:naipes', 'front:holo', 'table:estrelas', 'team:lendas', 'kit:mitologia']) expect(r.result.items).toContain(id);
    expect(r.result.chests).toEqual(['lendario']);
    expect(r.result.next).toBeUndefined();
  });

  it('fim da Jornada: título Lenda do Truco no perfil (visível para os amigos), créditos e conquistas', () => {
    const before = cleared(99);
    expect(isLegend(before)).toBe(false);
    const after = applyJourney(before, levelById(100)!, sweep()).save;
    expect(isLegend(after)).toBe(true);
    expect(summarize('ana', after, '2026-12-13').legend).toBe(true);
    expect(summarize('ana', before, '2026-12-13').legend).toBe(false);
    const st = journeyStats(after);
    expect(st.cleared).toBe(100);
    expect(st.bosses.map((b) => b.id)).toEqual(expect.arrayContaining(['ze-do-zap', 'valdir', 'dona-rosa', 'barao', 'madame-roleta', 'coringa', 'comendador', 'banqueira', 'sem-nome', 'rei']));
    const ach = syncAchievements(after).unlocked;
    expect(ach).toEqual(expect.arrayContaining(['jornada-concluida', 'estrelas-300', 'jornada-chefe-mundo5', 'jornada-mundo5', 'jornada-mundo3', 'jornada-mundo4']));
  });

  it('marcos até 300 estrelas: 150/180 Épico, 210/240/270 Lendário e 300 = moldura Estrela Suprema + Lendário', () => {
    const m = (n: number) => MILESTONES.find((x) => x.stars === n)!;
    expect(m(150).chest).toBe('epico');
    expect(m(180).chest).toBe('epico');
    for (const n of [210, 240, 270]) expect(m(n).chest).toBe('lendario');
    expect(m(300).chest).toBe('lendario');
    expect(m(300).item).toBe('frame:estrela-suprema');
    const full = cleared(100);
    expect(milestoneState(full, m(300))).toBe('ready');
    const got = claimMilestone(full, m(300));
    expect(got.owned).toContain('frame:estrela-suprema');
    expect(milestoneState(got, m(300))).toBe('open');
    // todo marco fica no caminho de algum mundo
    for (const x of MILESTONES) expect(levelById(x.after)).toBeDefined();
  });

  it('as 100 fases: cada uma dá a 1ª vitória certa (moedas, baú e prêmios da tabela)', () => {
    for (const l of LEVELS) {
      const s = isSeries(l) ? sweep() : sum(true);
      const r = applyJourney(defaultSave(), l, s).result;
      expect(r.firstWin, `fase ${l.id}`).toBe(true);
      expect(r.coins).toBeGreaterThanOrEqual(l.reward.coins);
    }
  });
});
