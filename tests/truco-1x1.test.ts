import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';

describe('truco recebido no 1x1 (pedido 54)', () => {
  it('no 1x1 quem recebe responde direto: correr, aceitar ou aumentar, sem votação', () => {
    for (let seed = 1; seed < 40; seed++) {
      const e = new GameEngine({ numPlayers: 2, rules: { ...DEFAULT_RULES } }, seed);
      if (e.phase !== 'playing') continue;
      const a = e.actor()!;
      if (!e.getViewFor(a).legal.canTruco) continue;
      e.act(a, { type: 'truco' });
      const other = e.actor()!;
      const v = e.getViewFor(other);
      expect(other).not.toBe(a);
      expect(v.legal.mustRespond).toBe(true);
      expect(v.legal.canVote).toBe(false);
      expect(v.legal.canRun).toBe(true);
      expect(v.legal.canRaise).toBe(true);
      expect(e.getViewFor(a).legal.canVote).toBe(false);
    }
  });

  it('a tela só mostra "Decide você" em equipe (2x2/3x3)', () => {
    const src = readFileSync('src/ui/Table.tsx', 'utf8');
    // cada botão "Decide você" (onClick={decideForMe}) fica dentro de um bloco que exige mais de 2 jogadores
    const idx = [...src.matchAll(/onClick=\{decideForMe\}/g)].map((m) => m.index!);
    expect(idx.length).toBe(3);
    for (const i of idx) {
      const before = src.slice(Math.max(0, i - 1600), i);
      expect(before).toMatch(/n > 2/);
    }
  });
});
