import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { isManilha, isZap, manilhaRank, RANKS, strength, SUITS, type Card } from '../src/engine/cards';
import { CardView } from '../src/ui/CardView';

// ordem do truco paulista: 4 5 6 7 Q J K A 2 3; a manilha é a carta seguinte à vira (do 3 volta ao 4)
const NEXT: Record<string, string> = { '4': '5', '5': '6', '6': '7', '7': 'Q', Q: 'J', J: 'K', K: 'A', A: '2', '2': '3', '3': '4' };

describe('manilha: 10 viras × 4 naipes', () => {
  for (const vr of RANKS)
    it(`vira ${vr} → manilha ${NEXT[vr]}`, () => {
      const vira: Card = { rank: vr, suit: 'o' };
      expect(manilhaRank(vira)).toBe(NEXT[vr]);
      for (const suit of SUITS) {
        const card: Card = { rank: NEXT[vr] as Card['rank'], suit };
        expect(isManilha(card, vira)).toBe(true);
        expect(isZap(card, vira)).toBe(suit === 'p');
        // manilhas acima de qualquer comum, na ordem ♦ < ♠ < ♥ < ♣
        expect(strength(card, vira)).toBe(10 + SUITS.indexOf(suit));
        // a carta desenhada recebe o destaque dourado (inclusive na mão, com ou sem ordenar)
        const html = renderToStaticMarkup(createElement(CardView, { card, vira, highlight: true, onClick: () => {} }));
        expect(html, `${card.rank}${suit}`).toMatch(suit === 'p' ? /class="card manilha zap/ : /class="card manilha/);
        // sem a opção ligada (modo raiz), nenhum destaque
        expect(renderToStaticMarkup(createElement(CardView, { card, vira, highlight: false }))).not.toMatch(/class="card manilha/);
      }
      // as outras cartas nunca são manilha
      for (const r of RANKS.filter((x) => x !== NEXT[vr]))
        for (const suit of SUITS) expect(isManilha({ rank: r, suit }, vira)).toBe(false);
    });
  it('caso relatado: vira K, Ás de espadas é manilha (espadilha)', () => {
    const vira: Card = { rank: 'K', suit: 'c' };
    const html = renderToStaticMarkup(createElement(CardView, { card: { rank: 'A', suit: 'e' }, vira, highlight: true }));
    expect(html).toMatch(/class="card manilha/);
    expect(html).not.toMatch(/me\.uk/);
  });
});
