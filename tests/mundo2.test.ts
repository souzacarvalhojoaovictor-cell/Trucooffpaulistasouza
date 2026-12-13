import { describe, expect, it } from 'vitest';
import { isManilha, isZap, manilhaRanks, strength, type Card } from '../src/engine/cards';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { decide } from '../src/bots/ai';
import { LEVELS, matchRules, levelById, BOSSES } from '../src/state/journey';

const v = (rank: Card['rank'], second?: Card['rank']): Card => ({ rank, suit: 'o', rule: second ? { second: { rank: second, suit: 'c' } } : undefined });

describe('Mundo 2 "Clube do Truco" (pedido 32.4)', () => {
  it('fases 21–40, bots no Médio, chefões na 30 e na 40', () => {
    const w2 = LEVELS.filter((l) => l.id >= 21 && l.id <= 40);
    expect(w2).toHaveLength(20);
    expect(levelById(30)!.boss).toBe('dona-rosa');
    expect(levelById(40)!.boss).toBe('barao');
    expect(BOSSES['dona-rosa'].gender).toBe('f');
    expect(w2.filter((l) => l.id !== 40).every((l) => l.level === 'medio')).toBe(true);
  });
  it('DUAS_VIRAS: 8 manilhas; o grupo da carta mais forte fica acima; naipe decide no grupo', () => {
    const vira = v('7', 'J'); // manilhas Q e K → K acima
    expect(manilhaRanks(vira)).toEqual(['Q', 'K']);
    expect(isManilha({ rank: 'Q', suit: 'p' }, vira)).toBe(true);
    expect(isManilha({ rank: 'K', suit: 'o' }, vira)).toBe(true);
    expect(strength({ rank: 'K', suit: 'o' }, vira)).toBeGreaterThan(strength({ rank: 'Q', suit: 'p' }, vira));
    expect(strength({ rank: 'K', suit: 'p' }, vira)).toBeGreaterThan(strength({ rank: 'K', suit: 'c' }, vira));
    expect(isZap({ rank: 'K', suit: 'p' }, vira)).toBe(true);
    expect(isZap({ rank: 'Q', suit: 'p' }, vira)).toBe(false);
    expect(strength({ rank: 'Q', suit: 'o' }, vira)).toBeGreaterThan(strength({ rank: '3', suit: 'p' }, vira));
  });
  it('MAO_DE_4 e CARTA_ABERTA: 4 cartas; a carta aberta aparece para os outros até sair', () => {
    const l = levelById(40)!;
    const r = matchRules(l);
    const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, humanSeat: 0, variant: { ...r.variant, openCard: true } }, 7);
    const view = e.getViewFor(0);
    expect(view.hand).toHaveLength(4);
    expect(view.vira.rule?.second).toBeDefined();
    expect(view.openCards.filter(Boolean)).toHaveLength(4);
    const op = view.openCards[1]!;
    expect(e.getViewFor(1).hand.some((c) => c!.rank === op.rank && c!.suit === op.suit)).toBe(true);
  });
  it('partidas inteiras com as regras novas terminam (bots jogam até o fim)', () => {
    for (const id of [24, 25, 28, 34, 35, 38, 40]) {
      const l = levelById(id)!;
      const r = matchRules(l);
      const n = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
      const e = new GameEngine({ numPlayers: n as 2, rules: DEFAULT_RULES, variant: r.variant, targetScore: r.targetScore, initialScores: r.initialScores }, id);
      let guard = 0;
      while (e.getViewFor(0).winnerTeam === null && guard++ < 4000) {
        if (e.getViewFor(0).phase === 'handEnd') {
          e.startNextHand();
          continue;
        }
        let acted = false;
        for (let s = 0; s < n && !acted; s++) {
          const vw = e.getViewFor(s as 0);
          const L = vw.legal;
          if (!(L.canPlay || L.mustRespond || L.mao11Decision || L.canVote)) continue;
          if (L.canVote && !L.canPlay && !L.mustRespond && !L.mao11Decision) continue;
          const d = decide({ view: vw, params: { level: 'medio', aggressive: false }, seed: guard * 31 + s });
          e.act(s as 0, d.action);
          acted = true;
        }
        if (!acted) break;
      }
      expect(e.getViewFor(0).winnerTeam).not.toBeNull();
    }
  });
});
