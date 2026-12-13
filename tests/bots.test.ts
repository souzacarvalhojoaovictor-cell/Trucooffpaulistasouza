import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decide, openingSignals, type Level } from '../src/bots/ai';
import { fullDeck, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { makeRng } from '../src/engine/rng';
import { DEFAULT_RULES, teamOf } from '../src/engine/types';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });

function preset(handsFromMao: Card[][], vira: Card): Card[] {
  const n = handsFromMao.length;
  const order: Card[] = [];
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) order.push(handsFromMao[i][c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const card of fullDeck()) if (!used.has(card.rank + card.suit)) order.push(card);
  return order;
}

function playMatch(n: 2 | 4 | 6, levels: [Level, Level], seed: number): 0 | 1 {
  const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES }, seed);
  const rng = makeRng(seed * 7 + 1);
  let lastHand = -1;
  let guard = 0;
  while (e.phase !== 'gameOver' && guard++ < 3000) {
    if (e.phase === 'handEnd') {
      e.startNextHand();
      continue;
    }
    if (e.handNo !== lastHand) {
      lastHand = e.handNo;
      if (n > 2) {
        for (let s = 0; s < n; s++) {
          for (const sig of openingSignals(e.getViewFor(s), levels[teamOf(s)], rng)) e.signal(s, sig);
        }
      }
    }
    const a = e.actor()!;
    const d = decide({ view: e.getViewFor(a), params: { level: levels[teamOf(a)] }, seed: Math.floor(rng() * 1e9) });
    e.act(a, d.action);
  }
  expect(e.phase).toBe('gameOver');
  return e.scores[0] >= 12 ? 0 : 1;
}

describe('honestidade dos bots', () => {
  it('o código dos bots não importa o motor (só PlayerView)', () => {
    const dir = join(__dirname, '../src/bots');
    for (const f of readdirSync(dir)) {
      const src = readFileSync(join(dir, f), 'utf8');
      const imports = [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
      for (const imp of imports) {
        expect(imp, `${f} importa ${imp}`).not.toMatch(/engine\/engine|GameEngine|\/state\/|\/ui\//);
      }
      expect(src.includes('GameEngine')).toBe(false);
    }
  });
});

describe('bots jogam partidas completas', () => {
  for (const n of [2, 4, 6] as const) {
    it(`${n} jogadores, todos os níveis`, () => {
      playMatch(n, ['facil', 'medio'], 100 + n);
      playMatch(n, ['dificil', 'mestre'], 200 + n);
    });
  }

  it('Difícil vence o Fácil na maioria das partidas (1x1)', () => {
    let wins = 0;
    const N = 30;
    for (let i = 0; i < N; i++) {
      const hardTeam = i % 2;
      const levels: [Level, Level] = hardTeam === 0 ? ['dificil', 'facil'] : ['facil', 'dificil'];
      if (playMatch(2, levels, 1000 + i) === hardTeam) wins++;
    }
    expect(wins / N).toBeGreaterThan(0.6);
  }, 60_000);
});

describe('chat altera a decisão do bot parceiro', () => {
  // 2x2: pé = 3, mão = 0 (humano). Bot parceiro é a cadeira 2.
  const vira = C('4', 'o'); // manilha 5
  const hands = [
    [C('6', 'o'), C('7', 'o'), C('Q', 'o')], // 0 humano
    [C('K', 'e'), C('6', 'e'), C('7', 'e')], // 1
    [C('3', 'c'), C('A', 'c'), C('4', 'c')], // 2 parceiro
    [C('6', 'c'), C('7', 'c'), C('Q', 'c')], // 3
  ];
  function setup() {
    const e = new GameEngine(
      { numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 3, presetDeck: preset(hands, vira) },
      1,
    );
    e.act(0, { type: 'play', index: 0 }); // 6♦
    e.act(1, { type: 'play', index: 0 }); // K♠
    return e;
  }

  it('"Faz essa rodada!" → menor carta que vence', () => {
    const e = setup();
    e.chat(0, 'faz');
    const d = decide({ view: e.getViewFor(2), params: { level: 'dificil' }, seed: 3 });
    expect(d.action).toEqual({ type: 'play', index: 1, covered: false }); // A♥ (menor que vence o K)
  });

  it('"Deixa comigo" → queima a mais baixa', () => {
    const e = setup();
    e.chat(0, 'deixa');
    const d = decide({ view: e.getViewFor(2), params: { level: 'dificil' }, seed: 3 });
    expect(d.action).toEqual({ type: 'play', index: 2, covered: false }); // 4♥
  });

  it('"Joga a maior" → joga a maior', () => {
    const e = setup();
    e.chat(0, 'maior');
    const d = decide({ view: e.getViewFor(2), params: { level: 'medio' }, seed: 3 });
    expect(d.action).toEqual({ type: 'play', index: 0, covered: false }); // 3♥
  });

  it('"Faz essa rodada!" sem carta que vença → queima e avisa', () => {
    const e = new GameEngine(
      {
        numPlayers: 4,
        rules: DEFAULT_RULES,
        humanSeat: 0,
        firstDealer: 3,
        presetDeck: preset(
          [
            [C('6', 'o'), C('7', 'o'), C('Q', 'o')],
            [C('3', 'e'), C('6', 'e'), C('7', 'e')],
            [C('2', 'c'), C('A', 'c'), C('4', 'c')],
            [C('6', 'c'), C('7', 'c'), C('Q', 'c')],
          ],
          vira,
        ),
      },
      1,
    );
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'play', index: 0 }); // 3♠
    e.chat(0, 'faz');
    const d = decide({ view: e.getViewFor(2), params: { level: 'dificil' }, seed: 3 });
    expect(d.action).toEqual({ type: 'play', index: 2, covered: false });
    expect(d.chat).toContain('naoDa');
  });

  it('"Não pede truco" impede o bot de trucar; "Pede truco!" faz pedir', () => {
    const strong = [
      [C('6', 'o'), C('7', 'o'), C('Q', 'o')],
      [C('K', 'e'), C('6', 'e'), C('7', 'e')],
      [C('5', 'p'), C('5', 'c'), C('3', 'c')], // parceiro com zap + copas
      [C('6', 'c'), C('7', 'c'), C('Q', 'c')],
    ];
    const mk = () => {
      const e = new GameEngine(
        { numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, firstDealer: 3, presetDeck: preset(strong, vira) },
        1,
      );
      e.act(0, { type: 'play', index: 0 });
      e.act(1, { type: 'play', index: 0 });
      return e;
    };
    let e = mk();
    e.chat(0, 'naoPede');
    let d = decide({ view: e.getViewFor(2), params: { level: 'mestre' }, seed: 5 });
    expect(d.action.type).toBe('play');

    e = mk();
    e.chat(0, 'pedeTruco');
    d = decide({ view: e.getViewFor(2), params: { level: 'medio' }, seed: 5 });
    expect(d.action.type).toBe('truco');
  });

  it('"Corre!" do parceiro pesa na resposta ao truco', () => {
    // bot (cadeira 2) responde pelo time? Não: humano decide. Testamos time de bots: humano no time 1.
    const e = new GameEngine(
      { numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 1, firstDealer: 3, presetDeck: preset(hands, vira) },
      1,
    );
    e.act(0, { type: 'play', index: 0 });
    e.act(1, { type: 'truco' });
    const responder = e.getViewFor(0).truco.pending!.responder;
    const partner = responder === 0 ? 2 : 0;
    e.chat(partner, 'aceita');
    const dA = decide({ view: e.getViewFor(responder), params: { level: 'dificil' }, seed: 9 });
    e.chat(partner, 'corre');
    const dC = decide({ view: e.getViewFor(responder), params: { level: 'dificil' }, seed: 9 });
    expect(dA.p).toBeDefined();
    // com "Corre!" nunca é mais agressivo do que com "Aceita!"
    const rank = (t: string) => (t === 'run' ? 0 : t === 'accept' ? 1 : 2);
    expect(rank(dC.action.type)).toBeLessThanOrEqual(rank(dA.action.type));
  });
});

describe('votação do truco', () => {
  it('voto do bot é honesto: mão forte aumenta, mão fraca corre', async () => {
    const { botVote } = await import('../src/bots/ai');
    // 2x2: seat 0 é o mão; vira 4♦ → manilha 5
    const vira = C('4', 'o');
    const strong = [C('5', 'p'), C('5', 'c'), C('3', 'e')];
    const weak = [C('4', 'e'), C('6', 'c'), C('7', 'e')];
    const mk = (h1: Card[], h3: Card[]) =>
      new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, presetDeck: preset([[C('Q', 'e'), C('J', 'e'), C('K', 'e')], h1, [C('Q', 'c'), C('J', 'c'), C('K', 'c')], h3], vira), firstDealer: 3 }, 1);
    for (const [hand, expected] of [
      [strong, 'raise'],
      [weak, 'run'],
    ] as const) {
      const e = mk([C('A', 'e'), C('A', 'c'), C('2', 'e')], [...hand]);
      e.act(0, { type: 'truco' });
      // time 1 foi trucado: quem decide é o próximo a jogar (seat 1); seat 3 vota
      expect(e.getViewFor(3).legal.canVote).toBe(true);
      expect(botVote(e.getViewFor(3))).toBe(expected);
    }
  });

  it('o voto só aparece para o próprio time', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, firstDealer: 3 }, 5);
    e.act(0, { type: 'truco' });
    e.vote(3, 'accept');
    expect(e.getViewFor(1).votes.length).toBe(1);
    expect(e.getViewFor(0).votes.length).toBe(0);
    expect(e.getViewFor(2).log.some((l) => (l as { type?: string }).type === "vote" || (l as { ev?: { type?: string } }).ev?.type === "vote")).toBe(false);
  });
});

describe('sinais com quantidade', () => {
  const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });
  it('no máximo 3 sinais por mão; o 4º é recusado', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, 3);
    e.signal(1, 'A');
    e.signal(1, 'A');
    e.signal(1, '3');
    expect(() => e.signal(1, '2')).toThrow();
    expect(e.signalsLeft(1)).toBe(0);
    expect(e.signalsLeft(3)).toBe(3);
  });
  it('bot com duas cartas iguais repete o sinal', () => {
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES }, 3);
    const v = e.getViewFor(1);
    const vira = C('7', 'o'); // manilha Q
    const view = { ...v, vira, ferro: false, hand: [C('3', 'e'), C('3', 'c'), C('5', 'p')] };
    expect(openingSignals(view, 'dificil', makeRng(1))).toEqual(['3', '3', 'nada']);
    const three = { ...view, hand: [C('A', 'e'), C('A', 'c'), C('A', 'o')] };
    expect(openingSignals(three, 'dificil', makeRng(1))).toEqual(['A', 'A', 'A']);
    const zap = { ...view, hand: [C('Q', 'p'), C('2', 'c'), C('2', 'o')] };
    expect(openingSignals(zap, 'dificil', makeRng(1))).toEqual(['zap', '2', '2']);
  });
});
