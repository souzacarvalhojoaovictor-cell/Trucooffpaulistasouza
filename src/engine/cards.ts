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
  /** DUAS_VIRAS: a segunda vira (as manilhas dos dois valores valem). */
  second?: { rank: Rank; suit: Suit };
  /** MUNDO_INVERTIDO: a ordem das cartas comuns se inverte (4 fica a mais forte); manilhas seguem a ordem normal. */
  inverted?: boolean;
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

/**
 * Valores de manilha em jogo, do grupo mais fraco para o mais forte.
 * Com DUAS_VIRAS são dois valores (8 manilhas): o grupo da carta mais forte na ordem comum fica acima.
 */
export function manilhaRanks(vira: Card): Rank[] {
  if (vira.rule?.none) return [];
  const a = manilhaRank(vira);
  const sec = vira.rule?.second;
  if (!sec) return [a];
  const b = manilhaRank({ rank: sec.rank, suit: sec.suit, rule: { ...vira.rule, second: undefined } });
  if (a === b) return [a];
  return RANKS.indexOf(a) < RANKS.indexOf(b) ? [a, b] : [b, a];
}

export function isManilha(card: Card, vira: Card): boolean {
  if (vira.rule?.none) return false;
  return vira.rule?.second ? manilhaRanks(vira).includes(card.rank) : card.rank === manilhaRank(vira);
}

export function isZap(card: Card, vira: Card): boolean {
  if (!isManilha(card, vira)) return false;
  if (vira.rule?.allZap) return true;
  const ms = manilhaRanks(vira);
  return card.suit === 'p' && card.rank === ms[ms.length - 1];
}

/** Força absoluta: comuns 0..9, manilhas 10..13 (14..17 no grupo de cima das duas viras). Coberta = -1. */
export function strength(card: Card, vira: Card): number {
  if (isManilha(card, vira)) {
    const ms = manilhaRanks(vira);
    const g = ms.length > 1 ? ms.indexOf(card.rank) * 4 : 0;
    return vira.rule?.allZap ? 13 + g : 10 + g + SUITS.indexOf(card.suit);
  }
  return vira.rule?.inverted ? RANKS.length - 1 - RANKS.indexOf(card.rank) : RANKS.indexOf(card.rank);
}

export const COVERED_STRENGTH = -1;

export function cardLabel(c: Card): string {
  return `${c.rank}${SUIT_SYMBOL[c.suit]}`;
}
