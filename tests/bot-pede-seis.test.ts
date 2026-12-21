import { describe, expect, it } from 'vitest';
import { decide, type Level } from '../src/bots/ai';
import { fullDeck, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';

// Pedido 84 (1.4): nós fizemos a 1ª; na 2ª eu peço truco e jogo um 4; eles ganham a 2ª.
// Na 3ª, o bot (que abre a rodada) pode pedir SEIS.
const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });
const vira = C('4', 'o'); // manilhas: 5 · zap = 5♣

function preset(hands: Card[][]): Card[] {
  const order: Card[] = [];
  for (let c = 0; c < 3; c++) for (const h of hands) order.push(h[c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const card of fullDeck()) if (!used.has(card.rank + card.suit)) order.push(card);
  return order;
}

function play(e: GameEngine, seat: number, card: Card) {
  const i = e.getViewFor(seat).hand.findIndex((c) => c && c.rank === card.rank && c.suit === card.suit);
  expect(i).toBeGreaterThanOrEqual(0);
  e.act(seat, { type: 'play', index: i });
}

/** Monta a 3ª rodada com a última carta do bot dada; devolve a visão do bot (cadeira 1). */
function third(botLast: Card) {
  const me = [C('3', 'c'), C('4', 'e'), C('6', 'o')];
  const bot = [C('7', 'o'), C('2', 'o'), botLast];
  const e = new GameEngine({ numPlayers: 2, rules: DEFAULT_RULES, firstDealer: 1, presetDeck: preset([me, bot]) }, 1);
  play(e, 0, me[0]);
  play(e, 1, bot[0]); // nós fizemos a 1ª
  e.act(0, { type: 'truco' });
  e.act(1, { type: 'accept' });
  play(e, 0, me[1]); // eu jogo um 4
  play(e, 1, bot[1]); // eles ganham a 2ª
  const v = e.getViewFor(1);
  expect(v.currentSeat).toBe(1);
  expect(v.legal.canTruco).toBe(true);
  expect(v.legal.trucoValue).toBe(6);
  return v;
}

describe('bot pede seis na 3ª rodada', () => {
  const LEVELS: Level[] = ['facil', 'medio', 'dificil', 'mestre'];
  it('com vitória garantida (zap), Médio para cima sempre pede seis; o Fácil na maioria das vezes', () => {
    const v = third(C('5', 'p'));
    let easy = 0;
    for (let seed = 0; seed < 300; seed++) if (decide({ view: v, params: { level: 'facil' }, seed: seed * 7919 + 3 }).action.type === 'truco') easy++;
    expect(easy).toBeGreaterThan(150);
    for (const level of LEVELS.slice(1))
      for (let seed = 0; seed < 300; seed++) {
        const d = decide({ view: v, params: { level }, seed: seed * 7919 + 3 });
        expect(d.action.type, `${level} sorteio ${seed}`).toBe('truco');
      }
  });
  it('no Difícil para cima, às vezes pede seis de pressão com chance boa', () => {
    const v = third(C('3', 'o'));
    for (const level of ['dificil', 'mestre'] as Level[]) {
      let n = 0;
      for (let seed = 0; seed < 400; seed++) if (decide({ view: v, params: { level }, seed: seed * 7919 + 3 }).action.type === 'truco') n++;
      expect(n, level).toBeGreaterThan(0);
    }
  });
});
