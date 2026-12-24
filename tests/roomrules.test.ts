import { describe, expect, it } from 'vitest';
import { cleanMods, clashWith, ROOM_CLASH, ROOM_MODS, roomMatchRules } from '../src/state/roomRules';
import { MODIFIERS } from '../src/state/journey';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { decide } from '../src/bots/ai';

describe('pedido 173: regras da sala online', () => {
  it('limpa: até 3, sem conflito, só os da lista', () => {
    expect(cleanMods(['SEM_MANILHA', 'TODOS_SAO_ZAP', 'TRUCO_DOBRADO', 'SEM_CORRER', 'PARCEIRO_MUDO'])).toEqual(['SEM_MANILHA', 'TRUCO_DOBRADO', 'SEM_CORRER']);
    expect(cleanMods(['COMECA_PERDENDO', 'MINHA_CARTA_ABERTA', 'xx'])).toEqual([]);
    expect(clashWith('TRUCO_UNICO', ['TRUCO_DOBRADO'])).toBe('TRUCO_DOBRADO');
  });
  it('todo conflito usa modificadores da lista', () => {
    for (const [a, b] of ROOM_CLASH) {
      expect(ROOM_MODS.some((m) => m.id === a) && ROOM_MODS.some((m) => m.id === b)).toBe(true);
      expect(MODIFIERS[a] && MODIFIERS[b]).toBeTruthy();
    }
  });
  it('todas as combinações permitidas de 2 jogam mãos inteiras em 1x1, 2x2 e 3x3', () => {
    const ids = ROOM_MODS.map((m) => m.id);
    let combos = 0;
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        if (clashWith(ids[j], [ids[i]])) continue;
        const r = roomMatchRules([ids[i], ids[j]]);
        for (const n of [2, 4, 6] as const) {
          const e = new GameEngine({ numPlayers: n, rules: DEFAULT_RULES, variant: r.variant, targetScore: r.targetScore, firstDealer: 0 }, 7 + i * 31 + j);
          let hands = 0;
          for (let step = 0; step < 3000 && e.phase !== 'gameOver' && hands < 3; step++) {
            if (e.phase === 'handEnd') { hands++; e.startNextHand(); continue; }
            const a = e.actor()!;
            e.act(a, decide({ view: e.getViewFor(a), params: { level: 'facil' }, seed: step }).action);
          }
          expect(hands >= 3 || e.phase === 'gameOver').toBe(true);
          combos++;
        }
      }
    expect(combos).toBeGreaterThan(300);
  });
});
