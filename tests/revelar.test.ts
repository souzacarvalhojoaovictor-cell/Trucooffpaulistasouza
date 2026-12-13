import { describe, expect, it } from 'vitest';
import { LEVEL_MULT, MATCHES_BETWEEN, personaOf, revealChance, RevealMemory, type Persona } from '../src/bots/reveal';
import type { Level } from '../src/bots/ai';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('bots mostrando a mão: raro (pedido 35)', () => {
  it('chance baixa: ~10% depois de blefe, ~5% com carta forte (bot normal, Fácil/Médio)', () => {
    expect(revealChance('bluff', 'normal', 'medio')).toBeCloseTo(0.1);
    expect(revealChance('strong', 'normal', 'facil')).toBeCloseTo(0.05);
    for (const p of ['zoeiro', 'normal', 'calculista'] as Persona[])
      for (const l of ['facil', 'medio', 'dificil', 'mestre'] as Level[]) {
        expect(revealChance('bluff', p, l)).toBeLessThanOrEqual(0.1500001);
        expect(revealChance('strong', p, l)).toBeLessThanOrEqual(0.0750001);
      }
  });

  it('personalidade: Zoeiro mostra mais, Calculista quase nunca', () => {
    expect(revealChance('bluff', 'zoeiro', 'medio')).toBeGreaterThan(revealChance('bluff', 'normal', 'medio'));
    expect(revealChance('bluff', 'calculista', 'medio')).toBeLessThan(0.02);
    const names = Array.from({ length: 300 }, (_, i) => `Bot ${i}`);
    const kinds = new Set(names.map(personaOf));
    expect(kinds).toEqual(new Set(['zoeiro', 'normal', 'calculista']));
    expect(personaOf('Seu Lino')).toBe(personaOf('Seu Lino')); // fixa por bot
  });

  it('Difícil e Mestre mostram ainda menos', () => {
    expect(LEVEL_MULT.dificil).toBeLessThan(LEVEL_MULT.medio);
    expect(LEVEL_MULT.mestre).toBeLessThan(LEVEL_MULT.dificil);
    expect(revealChance('bluff', 'zoeiro', 'mestre')).toBeLessThan(revealChance('bluff', 'normal', 'medio'));
  });

  it('no máximo 1 vez a cada 3 partidas por bot (memória entre partidas e recargas)', () => {
    const st = mem();
    let m = new RevealMemory(st);
    m.matchStart();
    expect(m.canReveal('Zé')).toBe(true);
    m.used('Zé');
    expect(m.canReveal('Zé')).toBe(false); // nem de novo na mesma partida
    expect(m.canReveal('Ana')).toBe(true); // outro bot pode
    for (let k = 1; k < MATCHES_BETWEEN; k++) {
      m = new RevealMemory(st); // recarregou o app
      m.matchStart();
      expect(m.canReveal('Zé')).toBe(false);
    }
    m.matchStart();
    expect(m.canReveal('Zé')).toBe(true);
  });

  it('simulação: mesmo com muitos blefes, um bot revela bem menos que 1 a cada 3 partidas', () => {
    const m = new RevealMemory(mem());
    let r = 7;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    let reveals = 0;
    const matches = 3000;
    for (let g = 0; g < matches; g++) {
      m.matchStart();
      let last = -9;
      for (let hand = 0; hand < 10; hand++) {
        // pior caso: em toda mão o bot blefou e o adversário correu
        if (!m.canReveal('Zoeiro') || last === hand - 1) continue;
        if (rand() < revealChance('bluff', 'zoeiro', 'medio')) {
          m.used('Zoeiro');
          last = hand;
          reveals++;
        }
      }
    }
    expect(reveals).toBeLessThanOrEqual(matches / MATCHES_BETWEEN);
    expect(reveals).toBeGreaterThan(0);
  });
});
