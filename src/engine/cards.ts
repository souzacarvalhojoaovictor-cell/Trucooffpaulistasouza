/**
 * Baralho de Truco Paulista (40 cartas) e força das cartas.
 * Ordem comum: 4 < 5 < 6 < 7 < Q < J < K < A < 2 < 3.
 * Manilhas: posição seguinte à vira (circular). Ordem fixa: ♦ < ♠ < ♥ < ♣ (Zap).
 */
export const RANKS = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'] as const;
export type Rank = (typeof RANKS)[number];

/** o = ouros ♦, e = espadas ♠, c = copas ♥, p = paus ♣ (ordem das manilhas). */
export const SUITS = ['o', 'e', 'c', 'p'] as const;
export type Suit = (typeof SUITS)[number];

export interface Card {
  rank: Rank;
  suit: Suit;
  /** Só na vira: regras de manilha da fase (Jornada). Viaja junto com a vira até os bots. */
  rule?: ViraRule;
}

/** Regras de manilha vindas dos modificadores de fase. */
export interface ViraRule {
  /** Baralho reduzido: a manilha é a carta seguinte dentro dessas posições. */
  ranks?: Rank[];
  /** SEM_MANILHA: não há manilhas. */
  none?: boolean;
  /** TODOS_SAO_ZAP: as 4 manilhas têm a força máxima e empatam entre si. */
  allZap?: boolean;
  /** MANILHA_FIXA: manilha definida pela fase. */
  fixed?: Rank;
}

export const SUIT_SYMBOL: Record<Suit, string> = { o: '♦', e: '♠', c: '♥', p: '♣' };
export const SUIT_NAME: Record<Suit, string> = { o: 'ouros', e: 'espadas', c: 'copas', p: 'paus' };
export const MANILHA_NAME: Record<Suit, string> = {
  o: 'Pica-fumo',
  e: 'Espadilha',
  c: 'Copas',
  p: 'Zap',
};

export function cardId(c: Card): string {
  return c.rank + c.suit;
}

export function sameCard(a: Card | null | undefined, b: Card | null | undefined): boolean {
  return !!a && !!b && a.rank === b.rank && a.suit === b.suit;
}

/** Baralho (40 cartas, ou só as posições pedidas no baralho reduzido). */
export function fullDeck(ranks: readonly Rank[] = RANKS): Card[] {
  const d: Card[] = [];
  for (const suit of SUITS) for (const rank of RANKS) if (ranks.includes(rank)) d.push({ rank, suit });
  return d;
}

export function manilhaRank(vira: Card): Rank {
  if (vira.rule?.fixed) return vira.rule.fixed;
  const order = vira.rule?.ranks ?? RANKS;
  return order[(order.indexOf(vira.rank) + 1) % order.length];
}

export function isManilha(card: Card, vira: Card): boolean {
  if (vira.rule?.none) return false;
  return card.rank === manilhaRank(vira);
}

export function isZap(card: Card, vira: Card): boolean {
  return isManilha(card, vira) && (card.suit === 'p' || !!vira.rule?.allZap);
}

/** Força absoluta: comuns 0..9, manilhas 10..13. Carta coberta = -1 (use COVERED_STRENGTH). */
export function strength(card: Card, vira: Card): number {
  if (isManilha(card, vira)) return vira.rule?.allZap ? 13 : 10 + SUITS.indexOf(card.suit);
  return RANKS.indexOf(card.rank);
}

export const COVERED_STRENGTH = -1;

export function cardLabel(c: Card): string {
  return `${c.rank}${SUIT_SYMBOL[c.suit]}`;
}
