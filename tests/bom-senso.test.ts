import { describe, expect, it } from 'vitest';
import { certainHand, decide, openingSignals, readPlays, sensiblePlays, type Level } from '../src/bots/ai';
import { fullDeck, strength, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { makeRng } from '../src/engine/rng';
import { DEFAULT_RULES, EMPTY_PROFILE, teamOf, type PlayerView } from '../src/engine/types';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });
const LEVELS: Level[] = ['facil', 'medio', 'dificil', 'mestre'];
const N = 1000;

function preset(hands: Card[][], vira: Card): Card[] {
  const order: Card[] = [];
  for (let c = 0; c < 3; c++) for (const h of hands) order.push(h[c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const card of fullDeck()) if (!used.has(card.rank + card.suit)) order.push(card);
  return order;
}

/** Motor com as mãos dadas; a cadeira 0 é a mão (joga primeiro). */
function engine(hands: Card[][], vira: Card) {
  const n = hands.length as 2 | 4 | 6;
  return new GameEngine({ numPlayers: n, rules: DEFAULT_RULES, firstDealer: n - 1, presetDeck: preset(hands, vira) }, 1);
}

function play(e: GameEngine, seat: number, card: Card) {
  const v = e.getViewFor(seat);
  const i = v.hand.findIndex((c) => c && c.rank === card.rank && c.suit === card.suit);
  expect(i, `cadeira ${seat} tem ${card.rank}${card.suit}`).toBeGreaterThanOrEqual(0);
  e.act(seat, { type: 'play', index: i });
}

/** Carta que o bot escolhe (truco desligado para isolar a escolha da carta). */
function chosen(view: PlayerView, level: Level, seed: number): Card {
  const v: PlayerView = { ...view, legal: { ...view.legal, canTruco: false } };
  const d = decide({ view: v, params: { level }, seed });
  expect(d.action.type).toBe('play');
  return view.hand[(d.action as { index: number }).index]!;
}

function expectAlways(view: PlayerView, want: Card, levels = LEVELS, n = N) {
  for (const level of levels) {
    for (let seed = 0; seed < n; seed++) {
      const c = chosen(view, level, seed * 7919 + 13);
      if (c.rank !== want.rank || c.suit !== want.suit)
        throw new Error(`${level} (sorteio ${seed}) jogou ${c.rank}${c.suit} em vez de ${want.rank}${want.suit}`);
    }
  }
}

const vira4 = C('4', 'o'); // manilha 5 · Zap = 5♣

/** O bug relatado: adversário joga o Zap na 2ª rodada; o bot tem 3 e 4. */
function zapScenario(n: 2 | 4 | 6) {
  const fill = [
    [C('6', 'o'), C('Q', 'o'), C('J', 'o')],
    [C('6', 'c'), C('Q', 'c'), C('J', 'c')],
    [C('K', 'o'), C('Q', 'p'), C('J', 'p')],
    [C('7', 'p'), C('6', 'p'), C('K', 'p')],
  ];
  const opp = [C('2', 'e'), C('5', 'p'), C('6', 'e')];
  const bot = [C('7', 'o'), C('3', 'c'), C('4', 'c')];
  const botSeat = n === 2 ? 0 : 2;
  const hands: Card[][] = [];
  let f = 0;
  for (let s = 0; s < n; s++) hands.push(s === 1 ? opp : s === botSeat ? bot : fill[f++]);
  const e = engine(hands, vira4);
  for (let s = 0; s < n; s++) play(e, s, hands[s][0]); // rodada 1: o 2♠ da cadeira 1 vence
  play(e, 1, C('5', 'p')); // rodada 2: adversário abre com o Zap
  expect(e.actor()).toBe(botSeat);
  return e.getViewFor(botSeat);
}

describe('bom senso obrigatório (todos os níveis, sem erro)', () => {
  for (const n of [2, 4, 6] as const) {
    it(`adversário jogou o Zap; bot com 3 e 4 → sempre o 4 (${n / 2}x${n / 2})`, () => {
      const v = zapScenario(n);
      expect(sensiblePlays(v).map((i) => v.hand[i]!.rank)).toEqual(['4']);
      expectAlways(v, C('4', 'c'));
    }, 120_000);
  }

  it('parceiro vencendo com manilha; bot com A, 5 e K → joga o 5 (2x2 e 3x3)', () => {
    const vira = C('7', 'o'); // manilha Q
    for (const n of [4, 6] as const) {
      const hands = [
        [C('Q', 'c'), C('6', 'o'), C('4', 'o')], // parceiro: manilha de copas
        [C('6', 'e'), C('4', 'e'), C('7', 'e')],
        [C('A', 'e'), C('5', 'e'), C('K', 'e')], // bot
        [C('6', 'c'), C('4', 'c'), C('7', 'c')],
        [C('6', 'p'), C('4', 'p'), C('7', 'p')],
        [C('J', 'o'), C('J', 'e'), C('J', 'c')],
      ].slice(0, n);
      const e = engine(hands, vira);
      play(e, 0, C('Q', 'c'));
      play(e, 1, C('6', 'e'));
      expectAlways(e.getViewFor(2), C('5', 'e'), LEVELS, 500);
    }
  }, 120_000);

  it('precisa vencer contra um K; bot com 2 e 3 → joga o 2 (1x1)', () => {
    const hands = [
      [C('3', 'o'), C('K', 'e'), C('6', 'o')],
      [C('7', 'p'), C('2', 'p'), C('3', 'p')],
    ];
    const e = engine(hands, vira4);
    play(e, 0, C('3', 'o'));
    play(e, 1, C('7', 'p')); // perdeu a 1ª
    play(e, 0, C('K', 'e'));
    expectAlways(e.getViewFor(1), C('2', 'p'));
  }, 120_000);

  it('último a jogar e precisa vencer: menor carta que vence (2x2)', () => {
    const hands = [
      [C('6', 'o'), C('7', 'o'), C('Q', 'o')],
      [C('6', 'e'), C('7', 'e'), C('Q', 'e')],
      [C('J', 'o'), C('2', 'c'), C('3', 'c')], // bot
      [C('3', 'o'), C('K', 'p'), C('J', 'p')],
    ];
    const e = engine(hands, vira4);
    for (let s = 0; s < 4; s++) play(e, s, hands[s][0]); // 3♦ da cadeira 3 vence
    play(e, 3, C('K', 'p'));
    play(e, 0, C('7', 'o'));
    play(e, 1, C('7', 'e'));
    expectAlways(e.getViewFor(2), C('2', 'c'));
  }, 120_000);

  it('rodada perdida: nunca gasta manilha nem 3 (bot com manilha baixa, 3 e 6 contra o Zap)', () => {
    const hands = [
      [C('5', 'p'), C('6', 'o'), C('7', 'o')], // Zap
      [C('5', 'o'), C('3', 'c'), C('6', 'e')], // bot: pica-fumo, 3 e 6
    ];
    const e = engine(hands, vira4);
    play(e, 0, C('5', 'p'));
    expectAlways(e.getViewFor(1), C('6', 'e'), LEVELS, 300);
  }, 120_000);

  it('truco com a mão garantida: nunca corre; com a mão perdida: corre', () => {
    // 1x1: bot (cadeira 1) ganhou a 1ª e abre a 2ª com o Zap → garantida
    const hands = [
      [C('6', 'o'), C('K', 'e'), C('7', 'o')],
      [C('3', 'p'), C('5', 'p'), C('4', 'c')],
    ];
    const e = engine(hands, vira4);
    play(e, 0, C('6', 'o'));
    play(e, 1, C('3', 'p'));
    play(e, 1, C('5', 'p'));
    e.act(0, { type: 'truco' });
    const v = e.getViewFor(1);
    expect(certainHand(v)).toBe('win');
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) expect(decide({ view: v, params: { level }, seed }).action.type).not.toBe('run');

    // 2x2: perdemos a 1ª; o adversário abriu a 2ª com o Zap, o parceiro já jogou; bot só tem cartas menores
    const h4 = [
      [C('6', 'o'), C('7', 'o'), C('Q', 'o')], // parceiro
      [C('6', 'e'), C('7', 'e'), C('Q', 'e')],
      [C('J', 'o'), C('3', 'c'), C('A', 'c')], // bot
      [C('3', 'o'), C('5', 'p'), C('J', 'p')],
    ];
    const e4 = engine(h4, vira4);
    for (let s = 0; s < 4; s++) play(e4, s, h4[s][0]);
    play(e4, 3, C('5', 'p'));
    play(e4, 0, C('7', 'o'));
    e4.act(1, { type: 'truco' });
    const v4 = e4.getViewFor(e4.actor()!);
    expect(v4.seat % 2).toBe(0);
    expect(v4.seat).toBe(2);
    {
      expect(certainHand(v4)).toBe('loss');
      for (const level of LEVELS)
        for (let seed = 0; seed < 300; seed++) expect(decide({ view: v4, params: { level }, seed }).action.type).toBe('run');
    }
  }, 120_000);

  it('partidas completas: toda jogada dos bots passa pela camada de bom senso', () => {
    let checked = 0;
    for (const n of [2, 4, 6] as const) {
      for (let m = 0; m < 6; m++) {
        const levels: [Level, Level] = m % 2 ? ['facil', 'mestre'] : ['medio', 'dificil'];
        const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES }, 500 + m * 13 + n);
        const rng = makeRng(77 + m);
        let last = -1;
        for (let g = 0; g < 2500 && e.phase !== 'gameOver'; g++) {
          if (e.phase === 'handEnd') {
            e.startNextHand();
            continue;
          }
          if (e.handNo !== last && n > 2) {
            last = e.handNo;
            for (let s = 0; s < n; s++) for (const sig of openingSignals(e.getViewFor(s), levels[teamOf(s)], rng)) e.signal(s, sig);
          }
          const a = e.actor()!;
          const v = e.getViewFor(a);
          const d = decide({ view: v, params: { level: levels[teamOf(a)] }, seed: Math.floor(rng() * 1e9) });
          if (d.action.type === 'play' && !v.ferro) {
            expect(sensiblePlays(v)).toContain(d.action.index);
            checked++;
          }
          if (d.action.type === 'run') expect(certainHand(v)).not.toBe('win');
          e.act(a, d.action);
        }
      }
    }
    expect(checked).toBeGreaterThan(500);
  }, 180_000);
});

describe('leitura pelo descarte', () => {
  it('lê "queimou" e "venceu com carta alta sem precisar"', () => {
    const v = zapScenario(2);
    // cadeira 0 (bot) queimou o 7♦ na 1ª rodada (o 2♠ veio depois, então não é queima); nada a ler dela
    const e = engine(
      [
        [C('5', 'p'), C('6', 'o'), C('7', 'o')],
        [C('3', 'c'), C('A', 'c'), C('2', 'c')],
      ],
      vira4,
    );
    play(e, 0, C('5', 'p'));
    play(e, 1, C('3', 'c')); // queimou o 3 contra o Zap
    const r = readPlays(e.getViewFor(0));
    expect(r).toEqual([expect.objectContaining({ seat: 1, kind: 'above', s: strength(C('3', 'c'), vira4), contradicted: false })]);
    expect(v.seat).toBe(0);
  });

  /** Humano (0) queima uma carta contra o Zap do bot (1); bot abre a 2ª com K; humano pede truco. */
  function burnThenTruco(burn: Card) {
    const hands = [
      [burn, C('7', 'e'), C('Q', 'e')],
      [C('5', 'p'), C('K', 'c'), C('A', 'o')],
    ];
    const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 0, presetDeck: preset([hands[1], hands[0]], vira4) }, 1);
    // firstDealer 0 → cadeira 1 é a mão
    play(e, 1, C('5', 'p'));
    play(e, 0, burn);
    play(e, 1, C('K', 'c'));
    e.act(0, { type: 'truco' });
    return e.getViewFor(1);
  }

  function runs(view: PlayerView, level: Level, profile = EMPTY_PROFILE, n = 300) {
    let r = 0;
    for (let seed = 0; seed < n; seed++)
      if (decide({ view, params: { level }, seed, profile, humanSeat: 0 }).action.type === 'run') r++;
    return r;
  }

  it('queimou um 3 e depois pediu truco → Difícil e Mestre correm mais do que sem o descarte', () => {
    const withBurn = burnThenTruco(C('3', 'o'));
    const noBurn = burnThenTruco(C('6', 'o'));
    for (const level of ['dificil', 'mestre'] as Level[]) {
      const a = runs(withBurn, level);
      const b = runs(noBurn, level);
      console.log(level, a, b);
      expect(a, `${level}: ${a} x ${b}`).toBeGreaterThan(b + 30);
    }
  }, 120_000);

  it('o Fácil não deduz pelo descarte', () => {
    const a = runs(burnThenTruco(C('3', 'o')), 'facil');
    const b = runs(burnThenTruco(C('6', 'o')), 'facil');
    expect(Math.abs(a - b)).toBeLessThan(45);
  }, 60_000);

  it('histórico de blefe pelo descarte → o Mestre confia menos na dedução', () => {
    const v = burnThenTruco(C('3', 'o'));
    const honest = { ...EMPTY_PROFILE, hands: 40, burnObs: 20, burnBluffs: 0 };
    const bluffer = { ...EMPTY_PROFILE, hands: 40, burnObs: 20, burnBluffs: 16 };
    const a = runs(v, 'mestre', honest);
    const b = runs(v, 'mestre', bluffer);
    console.log("mestre honesto x blefador", a, b);
    expect(a, `${a} x ${b}`).toBeGreaterThan(b + 20);
  }, 120_000);
});

describe('parceiro: sinais, "Faz essa rodada" e jogada automática (pedido 33)', () => {
  it('parceiro sinalizou Zap + Copas → bot nunca corre do truco (1000 sorteios por nível)', () => {
    // 2x2: humano (0) e bot (2) contra 1 e 3. Humano sinaliza Zap e Copas; adversário 1 pede truco; bot 2 decide.
    const hands = [
      [C('5', 'p'), C('5', 'c'), C('4', 'e')], // humano: Zap + Copas (vira 4♦ → manilha 5)
      [C('3', 'o'), C('3', 'e'), C('2', 'o')],
      [C('6', 'o'), C('7', 'e'), C('Q', 'o')], // bot fraco
      [C('2', 'e'), C('A', 'o'), C('K', 'o')],
    ];
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, firstDealer: 0, presetDeck: preset(hands, vira4) }, 1);
    e.signal(0, 'zap');
    e.signal(0, 'copas');
    // cadeira 1 é a mão (firstDealer 0): pede truco; quem responde pelo nosso time é o próximo a jogar (2)
    e.act(1, { type: 'truco' });
    const r = e.actor()!;
    const v = e.getViewFor(r === 0 ? 2 : r);
    expect(v.seat).toBe(2);
    expect(v.legal.mustRespond).toBe(true);
    for (const level of LEVELS)
      for (let seed = 0; seed < N; seed++) {
        const d = decide({ view: v, params: { level }, seed, humanSeat: 0 });
        if (v.legal.mustRespond) expect(d.action.type, `${level} ${seed}`).not.toBe('run');
      }
  }, 180_000);

  it('"Faz essa rodada!": com o pica-fumo contra um 3, joga a manilha (menor que vence), não diz "Não dá"', () => {
    const hands = [
      [C('6', 'o'), C('7', 'o'), C('Q', 'o')], // humano
      [C('3', 'o'), C('6', 'e'), C('7', 'e')],
      [C('4', 'c'), C('5', 'o'), C('K', 'c')], // bot: 4, pica-fumo (5♦) e K
      [C('6', 'c'), C('7', 'c'), C('Q', 'c')],
    ];
    const e = engine(hands, vira4);
    play(e, 0, C('6', 'o'));
    play(e, 1, C('3', 'o'));
    e.chat(0, 'faz');
    for (const level of LEVELS)
      for (let seed = 0; seed < 300; seed++) {
        const v = e.getViewFor(2);
        const d = decide({ view: { ...v, legal: { ...v.legal, canTruco: false } }, params: { level }, seed });
        expect(v.hand[(d.action as { index: number }).index]).toEqual(C('5', 'o'));
        expect(d.chat ?? []).not.toContain('naoDa');
      }
  });

  it('jogada automática: parceiro vencendo → a mais fraca; carta que vence → a menor que vence', async () => {
    const { basicPlay } = await import('../src/bots/ai');
    const v = zapScenario(4); // Zap na mesa: nada vence → a mais fraca
    expect(v.hand[basicPlay(v)]!.rank).toBe('4');
    const h = [
      [C('3', 'o'), C('K', 'e'), C('6', 'o')],
      [C('7', 'p'), C('2', 'p'), C('3', 'p')],
    ];
    const e = engine(h, vira4);
    play(e, 0, C('K', 'e'));
    const v2 = e.getViewFor(1);
    expect(v2.hand[basicPlay(v2)]).toEqual(C('2', 'p'));
  });

  it('todas são Zap / sem manilha: o bot não gasta carta boa em rodada perdida', () => {
    const allZap = { ...vira4, rule: { allZap: true } } as Card;
    const e = engine([[C('5', 'o'), C('6', 'o'), C('7', 'o')], [C('3', 'c'), C('4', 'c'), C('2', 'c')]], allZap);
    play(e, 0, C('5', 'o')); // qualquer manilha vale Zap
    expectAlways(e.getViewFor(1), C('4', 'c'), LEVELS, 200);
  });
});
