import { describe, expect, it } from 'vitest';
import { decide, type Level } from '../src/bots/ai';
import { fullDeck, type Card, type Rank, type Suit } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type PlayerView } from '../src/engine/types';
import { matchRules, type JourneyLevel } from '../src/state/journey';

const C = (rank: Rank, suit: Suit): Card => ({ rank, suit });
const LEVELS: Level[] = ['facil', 'medio', 'dificil', 'mestre'];

/** Pedido 177: 2x2, Mão de 4 + Vira Escondida + Sem Correr. Vira 6 → manilha 7 (zap 7♣, copas 7♥, espadas 7♠, ouros 7♦). */
function setup() {
  const hands: Card[][] = [
    [C('4', 'c'), C('7', 'o'), C('5', 'c'), C('4', 'e')], // 0: jogador (faz a 2ª com Ouros)
    [C('7', 'p'), C('K', 'o'), C('Q', 'o'), C('J', 'o')], // 1: adversário (Zap na 1ª)
    [C('5', 'e'), C('6', 'e'), C('A', 'c'), C('7', 'c')], // 2: parceiro bot (tem Copas e um Ás)
    [C('4', 'o'), C('5', 'o'), C('K', 'c'), C('3', 'o')], // 3: adversário
  ];
  const vira = C('6', 'o');
  const order: Card[] = [];
  for (let c = 0; c < 4; c++) for (const h of hands) order.push(h[c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const card of fullDeck()) if (!used.has(card.rank + card.suit)) order.push(card);
  const r = matchRules({ modifiers: [{ id: 'MAO_DE_4' }, { id: 'VIRA_ESCONDIDA' }, { id: 'SEM_CORRER' }], target: 12 } as unknown as JourneyLevel);
  const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, firstDealer: 3, presetDeck: order, variant: r.variant }, 1);
  const play = (seat: number, card: Card) => {
    const v = e.getViewFor(seat);
    const i = v.hand.findIndex((x) => x && x.rank === card.rank && x.suit === card.suit);
    expect(i, `cadeira ${seat} tem ${card.rank}${card.suit}`).toBeGreaterThanOrEqual(0);
    e.act(seat, { type: 'play', index: i });
  };
  // 1ª rodada: adversário faz com o Zap
  play(0, C('4', 'c')); play(1, C('7', 'p')); play(2, C('5', 'e')); play(3, C('4', 'o'));
  // 2ª rodada (começa quem fez: cadeira 1): o jogador faz com Ouros
  play(1, C('K', 'o')); play(2, C('6', 'e')); play(3, C('5', 'o')); play(0, C('7', 'o'));
  // 3ª rodada, decisiva (começa o jogador): jogador joga baixo, adversário joga o K
  play(0, C('5', 'c')); play(1, C('Q', 'o'));
  return e;
}

describe('pedido 177: Mão de 4 continua melhor de 3', () => {
  it('a 3ª rodada decide a mão (sobra uma carta)', () => {
    const e = setup();
    const v = e.getViewFor(2);
    expect(v.hand.filter(Boolean).length).toBe(2);
    expect(e.actor()).toBe(2);
  });
  it('na rodada que decide, o parceiro joga a Copas (vence garantido), em todos os níveis', () => {
    for (const level of LEVELS)
      for (let seed = 1; seed <= 200; seed++) {
        const e = setup();
        const view: PlayerView = e.getViewFor(2);
        const d = decide({ view: { ...view, legal: { ...view.legal, canTruco: false } }, params: { level }, seed, humanSeat: 0 });
        expect(d.action.type).toBe('play');
        const card = view.hand[(d.action as { index: number }).index]!;
        expect(`${level} ${seed}: ${card.rank}${card.suit}`).toBe(`${level} ${seed}: 7c`);
      }
  });
});
