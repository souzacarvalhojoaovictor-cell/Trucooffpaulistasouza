import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type Seat } from '../src/engine/types';
import { isManilha, strength, type Card } from '../src/engine/cards';
import { decide, type Level } from '../src/bots/ai';
import { applyJourney, BOSSES, chestFor, isSeries, levelById, LEVELS, matchRules, seriesStep } from '../src/state/journey';
import { defaultSave } from '../src/state/store';
import { syncAchievements } from '../src/state/achievements';
import type { MatchSummary } from '../src/state/controller';

const sum = (won: boolean, trucadas = 0): MatchSummary =>
  ({ won, aborted: false, scores: [won ? 12 : 2, won ? 2 : 12], highlights: [], events: { handsWon: 7, trucadaWon: trucadas, bestHandWon: 6, signals: 4 }, stats: { trucosRan: 0, trucosAskedWon: 1, zapWins: 2 } }) as unknown as MatchSummary;

function playOut(id: number, level: Level = 'mestre', seed = id) {
  const l = levelById(id)!;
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
      e.act(s as Seat, decide({ view: vw, params: { level }, seed: guard * 31 + s }).action);
      acted = true;
    }
    if (!acted) break;
  }
  return e;
}

describe('Mundo 4 "Grande Salão" (pedido 43)', () => {
  it('fases 61–80 no Mestre, chefões Comendador Valente (70) e A Banqueira (80, melhor de 3)', () => {
    const w4 = LEVELS.filter((l) => l.id >= 61 && l.id <= 80);
    expect(w4).toHaveLength(20);
    expect(w4.every((l) => l.level === 'mestre')).toBe(true);
    expect(levelById(70)!.boss).toBe('comendador');
    expect(levelById(80)!.boss).toBe('banqueira');
    expect(BOSSES.banqueira.gender).toBe('f');
    expect(isSeries(levelById(80))).toBe(true);
    const mods = (id: number) => levelById(id)!.modifiers.map((m) => m.id).sort();
    expect(mods(62)).toEqual(['VIRA_GIRATORIA']);
    expect(mods(64)).toEqual(['TRUCO_UNICO']);
    expect(mods(65)).toEqual(['MUNDO_INVERTIDO']);
    expect(mods(71)).toEqual(['TEMPO_RELAMPAGO']);
    expect(mods(80)).toEqual(['MELHOR_DE_3', 'MUNDO_INVERTIDO', 'VIRA_ESCONDIDA']);
  });

  it('MUNDO_INVERTIDO: 4 é a comum mais forte e 3 a mais fraca; a manilha segue a ordem normal e fica no topo', () => {
    const vira: Card = { rank: '7', suit: 'o', rule: { inverted: true } }; // manilha: Q (ordem normal)
    expect(isManilha({ rank: 'Q', suit: 'e' }, vira)).toBe(true);
    const s = (r: Card['rank']) => strength({ rank: r, suit: 'o' }, vira);
    expect(s('4')).toBeGreaterThan(s('5'));
    expect(s('5')).toBeGreaterThan(s('A'));
    expect(s('2')).toBeGreaterThan(s('3'));
    expect(strength({ rank: 'Q', suit: 'o' }, vira)).toBeGreaterThan(s('4'));
    // pelo motor: a regra viaja com a vira até a IA
    const r = matchRules(levelById(65)!);
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, variant: r.variant }, 2);
    expect(e.getViewFor(0).vira.rule?.inverted).toBe(true);
  });

  it('MUNDO_INVERTIDO + VIRA_ESCONDIDA: na 1ª rodada a IA já sabe que o 4 é o mais forte (sem manilha)', () => {
    const r = matchRules(levelById(80)!);
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant, targetScore: r.targetScore }, 6);
    const v = e.getViewFor(1);
    expect(v.viraHidden).toBe(true);
    expect(v.vira.rule?.inverted).toBe(true);
    expect(strength({ rank: '4', suit: 'o' }, v.vira)).toBeGreaterThan(strength({ rank: '3', suit: 'p' }, v.vira));
  });

  it('VIRA_GIRATORIA: uma vira nova a cada rodada; a anterior fica registrada e a rodada usa a vira dela', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, variant: { rotatingVira: true } }, 8);
    const v0 = e.getViewFor(0).vira;
    for (let k = 0; k < 2 && e.getViewFor(0).currentRound === 0; k++) e.act(e.getViewFor(0).currentSeat, { type: 'play', index: 0 });
    const v1 = e.getViewFor(0);
    if (v1.phase === 'playing') {
      expect(v1.currentRound).toBe(1);
      expect(v1.pastViras).toHaveLength(1);
      expect(v1.pastViras![0].rank === v0.rank && v1.pastViras![0].suit === v0.suit).toBe(true);
      expect(v1.vira.rank === v0.rank && v1.vira.suit === v0.suit).toBe(false);
      expect(v1.log.some((x) => x.ev.type === 'newVira')).toBe(true);
    }
  });

  it('TRUCO_UNICO: só o truco (3); depois de aceito ninguém aumenta', () => {
    const r = matchRules(levelById(64)!);
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, variant: r.variant }, 3);
    const seat = e.getViewFor(0).currentSeat;
    expect(e.getViewFor(seat).legal.trucoValue).toBe(3);
    e.act(seat, { type: 'truco' });
    const resp = (1 - seat) as Seat;
    expect(e.getViewFor(resp).legal.canRaise).toBe(false);
    e.act(resp, { type: 'accept' });
    for (const s of [0, 1] as Seat[]) expect(e.getViewFor(s).legal.canTruco).toBe(false);
  });

  it('TEMPO_RELAMPAGO: 5 s por jogada', () => {
    expect(matchRules(levelById(71)!).turnSeconds).toBe(5);
    expect(matchRules(levelById(67)!).turnSeconds).toBe(8);
  });

  it('as 20 fases abrem e terminam com os bots no Mestre', () => {
    for (let id = 61; id <= 80; id++) {
      const e = playOut(id);
      expect(e.getViewFor(0).winnerTeam, `fase ${id}`).not.toBeNull();
    }
  });

  it('prêmios: 70 dá o avatar Banqueiro; 80 só com a série vencida dá o verso Cofre de Ouro e baú Lendário', () => {
    expect(applyJourney(defaultSave(), levelById(70)!, sum(true, 2)).result.items).toContain('avatar:jornada-banqueiro');
    const l = levelById(80)!;
    const lost = seriesStep(seriesStep(undefined, sum(false)).state, sum(false)).summary;
    expect(applyJourney(defaultSave(), l, lost).result.items).toEqual([]);
    const won = seriesStep(seriesStep(undefined, sum(true, 2)).state, sum(true, 2)).summary;
    const r = applyJourney(defaultSave(), l, won);
    expect(r.result.items).toContain('back:ouro');
    expect(r.result.chests).toEqual(['lendario']);
    expect(r.result.stars).toEqual([true, true, true]);
    expect(syncAchievements(r.save).unlocked).toContain('jornada-chefe-mundo4');
    expect(chestFor(75)).toBe('epico');
    for (let id = 61; id <= 80; id++) {
      const lv = levelById(id)!;
      const s = isSeries(lv) ? won : sum(true, 3);
      expect(applyJourney(defaultSave(), lv, s).result.firstWin, `fase ${id}`).toBe(true);
    }
  });
});
