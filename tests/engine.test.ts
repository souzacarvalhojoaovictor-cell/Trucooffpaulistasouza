import { describe, expect, it } from 'vitest';
import { fullDeck, isZap, manilhaRank, strength, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine, IllegalActionError } from '../src/engine/engine';
import { handOutcome, resolveRound } from '../src/engine/rules';
import { DEFAULT_RULES, type RoundResult } from '../src/engine/types';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });

/** Monta um baralho pré-definido: mãos na ordem de distribuição (a partir do "mão"), depois a vira. */
function preset(handsFromMao: Card[][], vira: Card): Card[] {
  const n = handsFromMao.length;
  const order: Card[] = [];
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) order.push(handsFromMao[i][c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const card of fullDeck()) if (!used.has(card.rank + card.suit)) order.push(card);
  return order;
}

/** Cria motor 1x1 com o pé na cadeira 1 (cadeira 0 é o "mão"). */
function engine1x1(h0: Card[], h1: Card[], vira: Card, extra: Partial<ConstructorParameters<typeof GameEngine>[0]> = {}) {
  return new GameEngine({
    numPlayers: 2,
    rules: DEFAULT_RULES,
    humanSeat: 0,
    firstDealer: 1,
    presetDeck: preset([h0, h1], vira),
    ...extra,
  }, 1);
}

describe('manilhas', () => {
  const expected: Record<Rank, Rank> = {
    '4': '5', '5': '6', '6': '7', '7': 'Q', Q: 'J', J: 'K', K: 'A', A: '2', '2': '3', '3': '4',
  };
  for (const [vira, man] of Object.entries(expected)) {
    it(`vira ${vira} → manilha ${man}`, () => {
      expect(manilhaRank(C(vira as Rank, 'o'))).toBe(man);
    });
  }

  it('ordem das manilhas ♦ < ♠ < ♥ < ♣ e acima de qualquer comum', () => {
    const vira = C('7', 'c');
    const s = (c: Card) => strength(c, vira);
    expect(s(C('Q', 'o'))).toBeLessThan(s(C('Q', 'e')));
    expect(s(C('Q', 'e'))).toBeLessThan(s(C('Q', 'c')));
    expect(s(C('Q', 'c'))).toBeLessThan(s(C('Q', 'p')));
    expect(s(C('Q', 'o'))).toBeGreaterThan(s(C('3', 'p')));
    expect(isZap(C('Q', 'p'), vira)).toBe(true);
  });

  it('ordem comum 4 < 5 < 6 < 7 < Q < J < K < A < 2 < 3 e naipe não importa', () => {
    const vira = C('4', 'o'); // manilha 5
    const order: Rank[] = ['4', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];
    for (let i = 1; i < order.length; i++) {
      expect(strength(C(order[i], 'o'), vira)).toBeGreaterThan(strength(C(order[i - 1], 'p'), vira));
    }
    expect(strength(C('3', 'o'), vira)).toBe(strength(C('3', 'p'), vira));
  });
});

describe('resolveRound', () => {
  const vira = C('4', 'o');
  it('empata quando as maiores de cada time têm o mesmo valor', () => {
    const r = resolveRound([
      { seat: 0, card: C('3', 'o'), covered: false },
      { seat: 1, card: C('3', 'p'), covered: false },
    ], vira);
    expect(r.result).toBe('tie');
  });
  it('não empata se as duas maiores forem do mesmo time', () => {
    const r = resolveRound([
      { seat: 0, card: C('3', 'o'), covered: false },
      { seat: 1, card: C('2', 'p'), covered: false },
      { seat: 2, card: C('3', 'c'), covered: false },
      { seat: 3, card: C('A', 'p'), covered: false },
    ], vira);
    expect(r.result).toBe(0);
    expect(r.winnerSeat).toBe(0);
  });
  it('carta coberta perde para qualquer carta e não empata', () => {
    const r = resolveRound([
      { seat: 0, card: null, covered: true },
      { seat: 1, card: C('4', 'p'), covered: false },
    ], vira);
    expect(r.result).toBe(1);
  });
});

describe('handOutcome (cangou)', () => {
  const cases: [RoundResult[], RoundResult | null][] = [
    [[0], null],
    [[0, 0], 0],
    [[0, 1], null],
    [[0, 1, 0], 0],
    [[0, 1, 1], 1],
    // empatou a 1ª → quem vencer a 2ª
    [['tie', 1], 1],
    [['tie', 0], 0],
    // 1ª e 2ª empatadas → decide a 3ª
    [['tie', 'tie'], null],
    [['tie', 'tie', 1], 1],
    // empatou a 2ª → quem venceu a 1ª
    [[1, 'tie'], 1],
    // empatou a 3ª → quem venceu a 1ª
    [[0, 1, 'tie'], 0],
    [[1, 0, 'tie'], 1],
    // três empates → ninguém
    [['tie', 'tie', 'tie'], 'tie'],
  ];
  for (const [rs, exp] of cases) {
    it(`${JSON.stringify(rs)} → ${JSON.stringify(exp)}`, () => expect(handOutcome(rs)).toBe(exp));
  }
});

describe('GameEngine', () => {
  const vira = C('7', 'o'); // manilha Q

  it('mão normal: quem ganha 2 rodadas leva 1 ponto', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    expect(e.getViewFor(0).legal.canPlay).toBe(true);
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'play', index: 0 });
    // seat 0 venceu e começa
    expect(e.getViewFor(0).currentSeat).toBe(0);
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'play', index: 0 });
    expect(e.scores).toEqual([1, 0]);
    expect(e.phase).toBe('handEnd');
  });

  it('após rodada empatada, começa quem começou a rodada empatada', () => {
    const e = engine1x1([C('3', 'o'), C('2', 'e'), C('4', 'o')], [C('3', 'p'), C('A', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'play', index: 0 });
    expect(e.getViewFor(0).rounds[0].result).toBe('tie');
    expect(e.getViewFor(0).currentSeat).toBe(0);
    e.act(0, { type: 'play', index: 0 }); // 2 vs A
    e.act(1, { type: 'play', index: 0 });
    expect(e.scores).toEqual([1, 0]);
  });

  it('três rodadas empatadas: ninguém pontua', () => {
    const e = engine1x1([C('3', 'o'), C('2', 'e'), C('A', 'o')], [C('3', 'p'), C('2', 'c'), C('A', 'e')], vira);
    for (let i = 0; i < 3; i++) {
      e.act(0, { type: 'play', index: 0 });
      e.act(1, { type: 'play', index: 0 });
    }
    expect(e.scores).toEqual([0, 0]);
    expect(e.getViewFor(0).handResult?.reason).toBe('tie');
  });

  it('regra da casa: empate triplo dá a mão ao time do pé', () => {
    const e = engine1x1([C('3', 'o'), C('2', 'e'), C('A', 'o')], [C('3', 'p'), C('2', 'c'), C('A', 'e')], vira, {
      rules: { ...DEFAULT_RULES, tripleTie: 'pe' },
    });
    for (let i = 0; i < 3; i++) {
      e.act(0, { type: 'play', index: 0 });
      e.act(1, { type: 'play', index: 0 });
    }
    expect(e.scores).toEqual([0, 1]); // pé = cadeira 1
  });

  it('truco aceito vale 3; correr do truco dá 1', () => {
    let e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    expect(e.getViewFor(1).legal.mustRespond).toBe(true);
    e.act(1, { type: 'accept' });
    expect(e.getViewFor(0).truco.value).toBe(3);
    // quem pediu ainda joga
    expect(e.getViewFor(0).legal.canPlay).toBe(true);
    // mesmo time não pode aumentar o próprio pedido
    expect(e.getViewFor(0).legal.canTruco).toBe(false);
    for (let i = 0; i < 2; i++) {
      e.act(0, { type: 'play', index: 0 });
      e.act(1, { type: 'play', index: 0 });
    }
    expect(e.scores).toEqual([3, 0]);

    e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    e.act(1, { type: 'run' });
    expect(e.scores).toEqual([1, 0]);
  });

  it('seis → nove → doze; correr dá o valor anterior', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    e.act(1, { type: 'raise' }); // seis
    expect(e.getViewFor(0).legal.mustRespond).toBe(true);
    expect(e.getViewFor(0).truco.value).toBe(3);
    e.act(0, { type: 'raise' }); // nove
    e.act(1, { type: 'raise' }); // doze
    expect(e.getViewFor(0).legal.canRaise).toBe(false);
    expect(() => e.act(0, { type: 'raise' })).toThrow(IllegalActionError);
    e.act(0, { type: 'run' }); // correu do doze → 9
    expect(e.scores).toEqual([0, 9]);
  });

  it('time trucado pode pedir seis depois na sua vez', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    e.act(1, { type: 'accept' });
    e.act(0, { type: 'play', index: 2 });
    const v1 = e.getViewFor(1);
    expect(v1.legal.canTruco).toBe(true);
    expect(v1.legal.trucoValue).toBe(6);
    e.act(1, { type: 'truco' });
    e.act(0, { type: 'run' });
    expect(e.scores).toEqual([0, 3]);
  });

  it('ir ao baralho entrega o valor atual', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    e.act(1, { type: 'accept' });
    e.act(0, { type: 'fold' });
    expect(e.scores).toEqual([0, 3]);
  });

  it('carta coberta: proibida na 1ª rodada, vale zero depois', () => {
    const e = engine1x1([C('3', 'o'), C('4', 'e'), C('5', 'o')], [C('2', 'o'), C('6', 'e'), C('4', 'c')], vira);
    expect(e.getViewFor(0).legal.canCover).toBe(false);
    expect(() => e.act(0, { type: 'play', index: 0, covered: true })).toThrow(IllegalActionError);
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'play', index: 0 });
    expect(e.getViewFor(0).legal.canCover).toBe(true);
    e.act(0, { type: 'play', index: 1, covered: true }); // 5♦ coberta
    // o adversário não vê a carta
    expect(e.getViewFor(1).rounds[1].plays[0].card).toBeNull();
    e.act(1, { type: 'play', index: 1 }); // 4♥ vence a coberta
    expect(e.getViewFor(0).rounds[1].result).toBe(1);
  });

  it('mão de 11: jogar vale 3 e ninguém pede truco; correr dá 1', () => {
    let e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 3, initialScores: [11, 5] }, 7);
    expect(e.phase).toBe('mao11');
    const v0 = e.getViewFor(0);
    expect(v0.legal.mao11Decision).toBe(true);
    expect(v0.partnerHands.map((p) => p.seat)).toEqual([2]);
    expect(v0.partnerHands[0].cards).toHaveLength(3);
    // adversários não veem cartas de ninguém
    expect(e.getViewFor(1).partnerHands).toEqual([]);
    e.act(0, { type: 'mao11', play: true });
    expect(e.getViewFor(0).truco.value).toBe(3);
    expect(e.getViewFor(0).legal.canTruco).toBe(false);

    e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 3, initialScores: [11, 5] }, 7);
    e.act(0, { type: 'mao11', play: false });
    expect(e.scores).toEqual([11, 6]);
  });

  it('mão de 11 no 1x1: só a própria mão', () => {
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, initialScores: [3, 11] }, 3);
    expect(e.phase).toBe('mao11');
    expect(e.getViewFor(1).partnerHands).toEqual([]);
  });

  it('mão de ferro: todos às cegas, sem truco, sem carta coberta', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, initialScores: [11, 11] }, 9);
    const v = e.getViewFor(0);
    expect(v.ferro).toBe(true);
    expect(v.hand.every((c) => c === null)).toBe(true);
    const actor = e.actor()!;
    expect(e.getViewFor(actor).legal.canTruco).toBe(false);
    // joga a mão inteira; quem ganhar vence a partida (ou empata e segue)
    let guard = 0;
    while (e.phase === 'playing' && guard++ < 20) {
      const a = e.actor()!;
      expect(e.getViewFor(a).legal.canCover).toBe(false);
      e.act(a, { type: 'play', index: 0 });
    }
    expect(['gameOver', 'handEnd']).toContain(e.phase);
  });

  it('quem decide o truco é quem joga em seguida no time trucado; os outros votam', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 0 }, 11);
    // seat 1 é o mão e pede truco: do time 0, o próximo a jogar é o 2
    expect(e.actor()).toBe(1);
    e.act(1, { type: 'truco' });
    expect(e.getViewFor(2).legal.mustRespond).toBe(true);
    expect(e.getViewFor(0).legal.mustRespond).toBe(false);
    expect(e.getViewFor(0).legal.canVote).toBe(true);
    expect(e.getViewFor(2).legal.canVote).toBe(false);
    expect(e.getViewFor(3).legal.canVote).toBe(false);
    e.vote(0, 'raise');
    // voto só aparece para o próprio time (nem no log do adversário)
    expect(e.getViewFor(2).votes).toEqual([{ seat: 0, vote: 'raise', value: 3 }]);
    expect(e.getViewFor(1).votes).toEqual([]);
    expect(JSON.stringify(e.getViewFor(1).log)).not.toContain('"vote"');
    e.act(2, { type: 'raise' }); // seis: quem decide no time 1 é quem joga em seguida (o 1, que está na vez)
    expect(e.getViewFor(1).legal.mustRespond).toBe(true);
    expect(e.getViewFor(1).votes).toEqual([]);
    e.act(1, { type: 'accept' });
    expect(e.getViewFor(0).truco.value).toBe(6);
  });

  it('sem votação no 1x1', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    e.act(0, { type: 'truco' });
    expect(e.getViewFor(0).legal.canVote).toBe(false);
  });

  it('mostrar a mão: cartas que sobraram ficam públicas; proibido na mão de ferro', () => {
    const e = engine1x1([C('3', 'o'), C('3', 'e'), C('4', 'o')], [C('2', 'o'), C('2', 'e'), C('5', 'o')], vira);
    expect(e.getViewFor(0).legal.canReveal).toBe(false);
    e.act(0, { type: 'truco' });
    e.act(1, { type: 'run' });
    expect(e.getViewFor(0).legal.canReveal).toBe(true);
    e.revealHand(0);
    expect(e.getViewFor(1).revealed).toEqual([{ seat: 0, cards: [C('3', 'o'), C('3', 'e'), C('4', 'o')] }]);
    expect(e.getViewFor(0).legal.canReveal).toBe(false);
    const f = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, initialScores: [11, 11] }, 9);
    f.act(f.actor()!, { type: 'fold' });
    expect(f.getViewFor(0).legal.canReveal).toBe(false);
  });

  it('sinais visíveis só para o próprio time; ausentes no 1x1', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0 }, 5);
    e.signal(2, 'zap');
    expect(e.getViewFor(0).signals).toHaveLength(1);
    expect(e.getViewFor(1).signals).toHaveLength(0);
    expect(e.getViewFor(3).signals).toHaveLength(0);
    const e2 = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0 }, 5);
    expect(() => e2.signal(0, 'zap')).toThrow();
  });

  it('a view nunca mostra as cartas dos outros', () => {
    const e = new GameEngine({ numPlayers: 6, rules: DEFAULT_RULES, humanSeat: 0 }, 21);
    const v = e.getViewFor(0);
    const json = JSON.stringify(v);
    for (let seat = 1; seat < 6; seat++) {
      for (const c of e.initialHandOf(seat)) {
        const mine = v.hand.some((h) => h && h.rank === c.rank && h.suit === c.suit);
        if (!mine && !(c.rank === v.vira.rank && c.suit === v.vira.suit)) {
          expect(json.includes(`"rank":"${c.rank}","suit":"${c.suit}"`)).toBe(false);
        }
      }
    }
  });

  it('partidas aleatórias completas terminam em 12 com pontuação consistente', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const n = ([2, 4, 6] as const)[seed % 3];
      const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES }, seed);
      let guard = 0;
      while (e.phase !== 'gameOver' && guard++ < 5000) {
        if (e.phase === 'handEnd') {
          e.startNextHand();
          continue;
        }
        const a = e.actor()!;
        const v = e.getViewFor(a);
        const r = ((seed * 31 + guard * 17) % 100) / 100;
        if (v.legal.mao11Decision) e.act(a, { type: 'mao11', play: r > 0.3 });
        else if (v.legal.mustRespond) e.act(a, { type: r < 0.5 ? 'accept' : r < 0.8 ? 'run' : v.legal.canRaise ? 'raise' : 'accept' });
        else if (v.legal.canTruco && r < 0.15) e.act(a, { type: 'truco' });
        else e.act(a, { type: 'play', index: 0, covered: v.legal.canCover && r > 0.9 });
      }
      expect(e.phase).toBe('gameOver');
      expect(Math.max(...e.scores)).toBe(12);
    }
  });
});
