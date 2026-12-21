import { describe, expect, it } from 'vitest';
import { fullDeck, isManilha, isZap, manilhaRank, strength, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, nextValue, stepValue, valueName, type GameConfig } from '../src/engine/types';
import { evaluateStars, LEVELS, levelById, matchRules, MODIFIERS, type JourneyLevel } from '../src/state/journey';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });

function eng(level: JourneyLevel | number, extra: Partial<GameConfig> = {}, seed = 7) {
  const l = typeof level === 'number' ? levelById(level)! : level;
  const r = matchRules(l);
  const n = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
  return new GameEngine(
    { numPlayers: n as 2 | 4 | 6, rules: DEFAULT_RULES, humanSeat: 0, targetScore: r.targetScore, initialScores: r.initialScores, variant: r.variant, ...extra },
    seed,
  );
}

const fake = (mods: JourneyLevel['modifiers'], mode: JourneyLevel['mode'] = '2x2'): JourneyLevel => ({
  id: 999,
  name: 'teste',
  mode,
  level: 'facil',
  target: 12,
  modifiers: mods,
  stars: [{ goal: 'win' }, { goal: 'win' }, { goal: 'win' }] as JourneyLevel['stars'],
  reward: { coins: 0 },
});

describe('modificadores da Jornada', () => {
  it('todos têm nome e descrição', () => {
    for (const [id, m] of Object.entries(MODIFIERS)) {
      expect(m.label, id).toBeTruthy();
      expect(m.short({ id: id as never }), id).toBeTruthy();
    }
  });

  it('BARALHO_LIMPO: só Q J K A 2 3 e manilha segue essa ordem', () => {
    const e = eng(5);
    for (let s = 0; s < 20; s++) {
      const v = eng(5, {}, s).getViewFor(0);
      for (const c of [...v.hand, v.vira]) expect(['Q', 'J', 'K', 'A', '2', '3']).toContain(c!.rank);
    }
    // vira 3 → manilha Q (dá a volta no baralho limpo, não no 4)
    expect(manilhaRank({ rank: '3', suit: 'o', rule: { ranks: ['Q', 'J', 'K', 'A', '2', '3'] } })).toBe('Q');
    expect(e.getViewFor(0).vira.rule?.ranks).toHaveLength(6);
  });

  it('SEM_MANILHA: nenhuma carta é manilha, vale a força normal', () => {
    const v = eng(fake([{ id: 'SEM_MANILHA' }])).getViewFor(0);
    expect(v.vira.rule?.none).toBe(true);
    for (const c of fullDeck()) expect(isManilha(c, v.vira)).toBe(false);
    expect(strength(C('3', 'o'), v.vira)).toBeGreaterThan(strength(C('2', 'p'), v.vira));
  });

  it('TODOS_SAO_ZAP: as 4 manilhas são Zap e empatam', () => {
    const v = eng(10).getViewFor(0);
    const m = manilhaRank(v.vira);
    const s = (['o', 'e', 'c', 'p'] as Suit[]).map((suit) => ({ rank: m, suit }));
    for (const c of s) expect(isZap(c, v.vira)).toBe(true);
    expect(new Set(s.map((c) => strength(c, v.vira))).size).toBe(1);
    expect(strength(s[0], v.vira)).toBeGreaterThan(strength(C('3', 'p'), v.vira));
  });

  it('MANILHA_FIXA: a manilha é sempre a mesma, qualquer vira', () => {
    for (let s = 0; s < 10; s++) {
      const v = eng(fake([{ id: 'MANILHA_FIXA', rank: '4' }]), {}, s).getViewFor(0);
      expect(manilhaRank(v.vira)).toBe('4');
    }
  });

  it('COMECA_PERDENDO: placar inicial 0 x 6', () => {
    expect(eng(7).getViewFor(0).scores).toEqual([0, 6]);
  });

  it('PARTIDA_CURTA: partida termina em 6', () => {
    expect(matchRules(fake([{ id: 'PARTIDA_CURTA', points: 6 }])).targetScore).toBe(6);
  });

  it('PARCEIRO_MUDO: sem sinais', () => {
    const e = eng(9);
    expect(e.signalsLeft(0)).toBe(0);
    expect(() => e.signal(0, 'zap')).toThrow();
  });

  it('SEM_TRUCO: não dá para pedir truco', () => {
    const e = eng(fake([{ id: 'SEM_TRUCO' }]));
    const seat = e.actor()!;
    expect(e.getViewFor(seat).legal.canTruco).toBe(false);
    expect(() => e.act(seat, { type: 'truco' })).toThrow();
  });

  it('TRUCO_DOBRADO: truco 6, seis 12, nove 18, doze 24; animação segue o pedido', () => {
    const ladder = matchRules(fake([{ id: 'TRUCO_DOBRADO' }])).variant.trucoLadder!;
    expect(nextValue(1, ladder)).toBe(6);
    expect(nextValue(6, ladder)).toBe(12);
    expect(nextValue(12, ladder)).toBe(18);
    expect(nextValue(18, ladder)).toBe(24);
    expect(nextValue(24, ladder)).toBeNull();
    expect([6, 12, 18, 24].map((v) => valueName(v, ladder))).toEqual(['TRUCO', 'SEIS', 'NOVE', 'DOZE']);
    expect([6, 12, 18, 24].map((v) => stepValue(v, ladder))).toEqual([3, 6, 9, 12]);
    expect(stepValue(3, matchRules(fake([{ id: 'TRUCO_UNICO' }])).variant.trucoLadder!)).toBe(3);
    expect([3, 6, 9, 12].map((v) => stepValue(v))).toEqual([3, 6, 9, 12]);
    const e = eng(fake([{ id: 'TRUCO_DOBRADO' }]));
    const seat = e.actor()!;
    e.act(seat, { type: 'truco' });
    expect(e.getViewFor(0).truco.pending?.value).toBe(6);
  });

  it('MAO_DE_FERRO_SEMPRE: toda mão é às cegas', () => {
    const e = eng(fake([{ id: 'MAO_DE_FERRO_SEMPRE' }]));
    const v = e.getViewFor(0);
    expect(v.ferro).toBe(true);
    expect(v.hand.every((c) => c === null)).toBe(true);
  });

  it('TEMPO_CURTO: menos segundos por jogada', () => {
    expect(matchRules(fake([{ id: 'TEMPO_CURTO', seconds: 8 }])).turnSeconds).toBe(8);
  });

  it('fase sem modificador joga com regras normais', () => {
    const v = eng(1).getViewFor(0);
    expect(v.vira.rule ?? {}).toEqual({});
    expect(v.hand.every((c) => c !== null)).toBe(true);
  });
});

describe('Jornada: dados das fases', () => {
  it('20 fases em ordem, chefões na 10 e na 20', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(levelById(20)!.boss).toBe('valdir');
    expect(levelById(10)!.boss).toBe('ze-do-zap');
    expect(levelById(10)!.reward.item).toBe('frame:desbravador');
  });

  it('derrota não dá estrela nenhuma', () => {
    const l = levelById(1)!;
    const sum = { won: false, scores: [3, 12], events: { handsWon: 0, trucadaWon: 5, bestHandWon: 3, signals: 0 }, stats: {} } as never;
    expect(evaluateStars(l, sum)).toEqual([false, false, false]);
  });
});
