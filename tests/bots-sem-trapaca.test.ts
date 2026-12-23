/**
 * Prova de que os bots não sabem as cartas do jogador: no meio de cada mão, trocamos as cartas
 * do humano por outras e conferimos que a visão do bot e a decisão dele não mudam em nada.
 */
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/engine/engine';
import { DEFAULT_RULES, type Seat } from '../src/engine/types';
import type { Card } from '../src/engine/cards';
import { decide, type Level } from '../src/bots/ai';
import { levelById, matchRules } from '../src/state/journey';

type Internals = { s: { hands: Card[][]; vira: Card; stock?: Card[] } };
const RANKS = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'] as const;
const SUITS = ['o', 'e', 'c', 'p'] as const;

/** Troca a mão do humano (cadeira 0) por cartas que ninguém tem; devolve false se não der. */
function swapHumanHand(e: GameEngine, salt: number): boolean {
  const s = (e as unknown as Internals).s;
  const used = new Set([...s.hands.flat(), s.vira, ...(s.stock ?? [])].map((c) => c.rank + c.suit));
  const free = RANKS.flatMap((r) => SUITS.map((u) => ({ rank: r, suit: u }) as Card)).filter((c) => !used.has(c.rank + c.suit));
  const n = s.hands[0].length;
  if (free.length < n || n === 0) return false;
  const pick: Card[] = [];
  for (let i = 0; i < n; i++) pick.push(free.splice((salt * 7 + i * 13) % free.length, 1)[0]);
  s.hands[0] = pick;
  return true;
}

function check(levelId: number, level: Level, seed: number) {
  const l = levelById(levelId)!;
  const r = matchRules(l);
  const n = l.mode === '1x1' ? 2 : l.mode === '2x2' ? 4 : 6;
  const e = new GameEngine({ numPlayers: n as 2, rules: DEFAULT_RULES, humanSeat: 0, variant: r.variant, targetScore: r.targetScore, initialScores: r.initialScores }, seed);
  let guard = 0;
  let compared = 0;
  while (e.getViewFor(0).winnerTeam === null && guard++ < 1500) {
    if (e.getViewFor(0).phase === 'handEnd') {
      e.startNextHand();
      continue;
    }
    let acted = false;
    for (let st = 0; st < n && !acted; st++) {
      const seat = st as Seat;
      const vw = e.getViewFor(seat);
      const L = vw.legal;
      if (!(L.canPlay || L.mustRespond || L.mao11Decision)) continue;
      const input = { view: vw, params: { level }, seed: guard * 31 + st };
      const d = decide(input);
      if (seat !== 0 && n === 2) {
        // mesma situação, mas com outras cartas na mão do humano
        const s = (e as unknown as Internals).s;
        const keep = s.hands[0];
        if (swapHumanHand(e, guard)) {
          const vw2 = e.getViewFor(seat);
          expect(JSON.stringify(vw2)).toBe(JSON.stringify(vw));
          expect(decide({ ...input, view: vw2 }).action).toEqual(d.action);
          compared++;
        }
        s.hands[0] = keep;
      }
      e.act(seat, d.action);
      acted = true;
    }
    if (!acted) break;
  }
  return compared;
}

describe('bots não sabem as cartas do jogador', () => {
  it('Trenó Atrasado (evento): trocar as cartas do jogador não muda nada para o bot', () => {
    let total = 0;
    for (let seed = 1; seed <= 40; seed++) total += check(9107, 'dificil', seed);
    expect(total).toBeGreaterThan(80);
  });
  it('Mestre e Lenda na Jornada: idem', () => {
    let total = 0;
    for (const [id, lv] of [[10, 'mestre'], [85, 'mestre'], [100, 'mestre']] as const) for (let seed = 1; seed <= 3; seed++) total += check(id, lv, seed);
    expect(total).toBeGreaterThan(20);
  });
});
