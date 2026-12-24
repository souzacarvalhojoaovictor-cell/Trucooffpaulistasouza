import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES } from '../src/engine/types';
import { decide } from '../src/bots/ai';

const mk = (initialScores: [number, number] = [0, 0], n: 2 | 4 = 2, handSize?: number) =>
  new GameEngine({ numPlayers: n, rules: DEFAULT_RULES, humanSeat: 0, variant: { ferroAlways: true, ...(handSize ? { handSize } : {}) }, initialScores }, 5);

describe('Mão de Ferro Sempre (pedidos 179/180)', () => {
  it('mão normal: às cegas, mas com truco', () => {
    const e = mk();
    const seat = e.actor()!;
    const v = e.getViewFor(seat);
    expect(v.ferro).toBe(true);
    expect(v.hand.every((c) => c === null)).toBe(true);
    expect(v.legal.canTruco).toBe(true);
    e.act(seat, { type: 'truco' });
    expect(e.getViewFor(0).truco.pending?.value).toBe(3);
  });
  it('um time com 11: mão de 11 normal (vale 3, sem truco)', () => {
    const e = mk([11, 4]);
    const v = e.getViewFor(0);
    expect(v.phase).toBe('mao11');
    expect(v.truco.value).toBe(3);
    e.act(e.actor()!, { type: 'mao11', play: true });
    expect(e.getViewFor(e.actor()!).legal.canTruco).toBe(false);
  });
  it('11 a 11: sem truco e vale 3', () => {
    const e = mk([11, 11]);
    const v = e.getViewFor(e.actor()!);
    expect(v.phase).toBe('playing');
    expect(v.truco.value).toBe(3);
    expect(v.legal.canTruco).toBe(false);
  });
  it('fim da mão: vejo as cartas que sobraram na minha mão e posso mostrar a mão', () => {
    const e = mk([0, 0], 2, 4);
    for (let i = 0; i < 40 && e.getViewFor(0).phase === 'playing'; i++) {
      const s = e.actor()!;
      e.act(s, { type: 'play', index: 0 });
    }
    const v = e.getViewFor(0);
    expect(v.phase === 'handEnd' || v.phase === 'gameOver').toBe(true);
    const left = e.exportState().s.hands[0];
    expect(left.length).toBeGreaterThan(0); // Mão de 4: sobra pelo menos uma
    expect(v.ferroMine).toEqual(left);
    expect(v.ferroMine!.length).toBe(v.hand.length);
    expect(e.getViewFor(1).ferroMine).toEqual(e.exportState().s.hands[1]); // cada um só recebe a própria
    if (e.getViewFor(0).handSizes[0] > 0) expect(e.getViewFor(0).legal.canReveal).toBe(true);
  });
  it('bots às cegas decidem truco sem quebrar e sem ver cartas', () => {
    for (let seed = 1; seed < 60; seed++) {
      const e = new GameEngine({ numPlayers: 4, rules: DEFAULT_RULES, variant: { ferroAlways: true } }, seed);
      for (let k = 0; k < 400 && e.getViewFor(0).phase !== 'gameOver'; k++) {
        const s = e.actor();
        if (s === null) { e.startNextHand(); continue; }
        const d = decide({ view: e.getViewFor(s), params: { level: 'mestre' }, seed: seed * 1000 + k } as never);
        e.act(s, d.action);
      }
    }
  });
});
