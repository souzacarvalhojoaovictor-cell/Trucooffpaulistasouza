/**
 * Layout da mesa em pixels, calculado a partir do tamanho real do feltro.
 *
 * Regras (ajuste "sobreposições na mesa"):
 * - monte + vira ocupam um espaço fixo no canto inferior esquerdo do feltro;
 * - cada jogador tem uma posição própria para a carta jogada, numa zona central
 *   que não encosta nos lugares dos bots (avatar, nome, cartas na mão) nem no monte;
 * - nada sai do feltro.
 * Tudo é puro para poder ser testado sem navegador.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TableLayout {
  /** largura das cartas jogadas */
  cardW: number;
  cardH: number;
  avatar: number;
  /** caixa de cada lugar (índice = assento; o 0, você, fica fora do feltro) */
  seats: Box[];
  /** centro da carta jogada de cada assento */
  played: { x: number; y: number }[];
  /** caixa do monte + vira + etiqueta da manilha */
  deck: Box;
  deckScale: number;
  /** lugares compactos (3x3 em tela baixa): avatar e cartas da mão menores */
  compact: boolean;
  side: ('top' | 'left' | 'right' | 'me')[];
}

/** altura mínima do feltro para o 3x3 com lugares normais */
const COMPACT_BELOW = 340;
/** tamanho natural do monte + vira (px) e da etiqueta "Manilha" embaixo */
export const DECK_W = 110;
export const DECK_H = 64 + 4 + 24;

export function seatSize(n: number, compact = false) {
  if (compact) return { avatar: 44, w: 84, h: 44 + 6 + 2 + 18 + 2 + 26 };
  const avatar = n === 6 ? 50 : 56;
  const w = n === 2 ? 112 : n === 4 ? 92 : 84;
  // avatar + borda (3+3) + nome (≈20) + cartas na mão (30) + folgas
  const h = avatar + 6 + 2 + 20 + 2 + 30;
  return { avatar, w, h };
}

export function tableLayout(W: number, H: number, n: number): TableLayout {
  const compact = n === 6 && H < COMPACT_BELOW;
  const PAD = compact ? 8 : 12;
  const GAP = compact ? 4 : 6;
  const { avatar, w: sw, h: sh } = seatSize(n, compact);
  const deckScale = n === 2 ? 1 : compact ? 0.65 : 0.8;
  const deck: Box = { x: PAD, w: DECK_W * deckScale, h: DECK_H * deckScale, y: 0 };
  deck.y = H - PAD - deck.h;

  const seats: Box[] = Array.from({ length: n }, () => ({ x: 0, y: 0, w: 0, h: 0 }));
  const side: TableLayout['side'] = Array.from({ length: n }, () => 'top');
  side[0] = 'me';
  const at = (s: number, cx: number, y: number) => (seats[s] = { x: cx - sw / 2, y, w: sw, h: sh });
  const top = n / 2;
  // pedido 84: folga para a moldura (aro, aura e ornamentos saem ~10px da foto) não encostar na borda da mesa
  const FRAME = compact ? 4 : H >= 420 && W >= 360 ? 10 : 3;
  at(top, W / 2, PAD + FRAME);
  const leftX = PAD + sw / 2;
  const rightX = W - PAD - sw / 2;
  if (n === 4) {
    // laterais centradas na altura livre, sem descer até o monte
    const y = Math.min((H - sh) / 2, deck.y - GAP - sh);
    at(1, rightX, Math.max(PAD, y));
    at(3, leftX, Math.max(PAD, y));
    side[1] = 'right';
    side[3] = 'left';
  } else if (n === 6) {
    const lower = Math.max(PAD + sh + GAP, deck.y - GAP - sh);
    const upper = Math.max(PAD, Math.min(lower - sh - GAP, PAD + sh * 0.5));
    at(1, rightX, lower);
    at(2, rightX, upper);
    at(4, leftX, upper);
    at(5, leftX, lower);
    side[1] = side[2] = 'right';
    side[4] = side[5] = 'left';
  }

  // zona das cartas jogadas: abaixo do lugar de cima, entre as colunas laterais
  const zTop = seats[top].y + sh + GAP;
  const zBottom = H - PAD;
  const zLeft = n === 2 ? deck.x + deck.w + GAP : PAD + sw + GAP;
  const zRight = n === 2 ? W - zLeft : W - PAD - sw - GAP;
  const zW = Math.max(0, zRight - zLeft);
  const zH = Math.max(0, zBottom - zTop);
  const cx = W / 2;
  const cy = zTop + zH / 2;

  let cardW: number;
  // pedido 73: cartas jogadas bem maiores (usam o centro livre); em tela grande crescem com a mesa
  const big = Math.min(1.6, Math.max(1, Math.min(W / 390, H / 520)));
  const played: { x: number; y: number }[] = Array.from({ length: n }, () => ({ x: cx, y: cy }));
  // pedido 74: mesa deitada e larga (tablet/PC): o espaço livre é na horizontal — cartas lado a lado e maiores
  const land = W >= 1.6 * H && W >= 600;
  const bigL = Math.min(1.8, Math.max(1, H / 300));
  if (land && n === 2) {
    cardW = Math.min(96 * bigL, (zW - 3 * GAP) / 2, (zH - 2 * GAP) / 1.4 / 1.12);
    const d = (cardW + 2 * GAP) / 2;
    const dy = cardW * 1.4 * 0.06;
    played[0] = { x: cx - d, y: cy + dy };
    played[1] = { x: cx + d, y: cy - dy };
  } else if (land && n === 4) {
    // em linha: adversário da esquerda, você, parceiro, adversário da direita
    cardW = Math.min(74 * bigL, (zW - 5 * GAP) / 4, (zH - 2 * GAP) / 1.4 / 1.2);
    const d = cardW + GAP;
    const dy = cardW * 1.4 * 0.1;
    played[3] = { x: cx - 1.5 * d, y: cy };
    played[0] = { x: cx - 0.5 * d, y: cy + dy };
    played[2] = { x: cx + 0.5 * d, y: cy - dy };
    played[1] = { x: cx + 1.5 * d, y: cy };
  } else if (n === 2) {
    cardW = Math.min(96 * big, zW - 2 * GAP, (zH - 3 * GAP) / 2 / 1.4);
    const dy = (cardW * 1.4 + GAP) / 2;
    played[0] = { x: cx, y: cy + dy };
    played[1] = { x: cx, y: cy - dy };
  } else if (n === 4) {
    // losango: você embaixo, parceiro em cima, adversários dos lados
    cardW = Math.min(74 * big, (zW - 2 * GAP) / 3, (zH - GAP) / 2.24 / 1.4);
    const ch = cardW * 1.4;
    const d = cardW + GAP;
    const dy = ch * 0.62;
    played[0] = { x: cx, y: cy + dy };
    played[1] = { x: cx + d, y: cy };
    played[2] = { x: cx, y: cy - dy };
    played[3] = { x: cx - d, y: cy };
  } else {
    // duas fileiras de três: em cima os de longe, embaixo os de perto
    cardW = Math.min(60 * (land ? bigL : big), (zW - 2 * GAP) / 3, (zH - GAP) / 2 / 1.4);
    const ch = cardW * 1.4;
    const d = cardW + GAP;
    const dy = (ch + GAP) / 2;
    played[4] = { x: cx - d, y: cy - dy };
    played[3] = { x: cx, y: cy - dy };
    played[2] = { x: cx + d, y: cy - dy };
    played[5] = { x: cx - d, y: cy + dy };
    played[0] = { x: cx, y: cy + dy };
    played[1] = { x: cx + d, y: cy + dy };
  }
  cardW = Math.max(30, Math.floor(cardW));
  return { cardW, cardH: cardW * 1.4, avatar, seats, played, deck, deckScale, compact, side };
}

export function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Pedido 99: caixa do selo da Mesa do Fundador (centro = estrela de baixo da coroa; unidades do desenho). */
export const SKY_SEAL = { labels: { x0: -94, x1: 112, y0: -94, y1: 138 }, plain: { x0: -86, x1: 86, y0: -94, y1: 138 } };
export interface SkyFit {
  /** centro do selo em px do feltro */
  x: number;
  y: number;
  scale: number;
  labels: boolean;
}

/** Maior lugar livre para o selo da constelação: sem passar por baixo de avatar, nome, cartas na mão, cartas jogadas
 *  nem do monte, e dentro da borda de madeira. Se não couber com os nomes (Presidente/Madrinha/Sócio) num tamanho
 *  legível, vai sem eles; se nem assim couber, null (o selo não aparece naquele modo). */
export function skyFit(lay: TableLayout, W: number, H: number, band = 20): SkyFit | null {
  const M = 7;
  const obs: Box[] = [];
  for (const b of lay.seats) if (b.w > 0) obs.push(b);
  for (const p of lay.played) obs.push({ x: p.x - lay.cardW / 2 - 4, y: p.y - lay.cardH / 2 - 4, w: lay.cardW + 8, h: lay.cardH + 8 });
  obs.push(lay.deck);
  const grow = obs.map((b) => ({ x: b.x - M, y: b.y - M, w: b.w + 2 * M, h: b.h + 2 * M }));
  const x0 = band + 4;
  const y0 = band + 4;
  const x1 = W - band - 4;
  const y1 = H - band - 4;
  const fit = (bb: { x0: number; x1: number; y0: number; y1: number }, min: number) => {
    for (let s = 1; s >= min; s -= 0.02) {
      const w = (bb.x1 - bb.x0) * s;
      const h = (bb.y1 - bb.y0) * s;
      let best: { x: number; y: number; d: number } | null = null;
      for (let y = y0; y + h <= y1; y += 4)
        for (let x = x0; x + w <= x1; x += 4) {
          const r = { x, y, w, h };
          if (grow.some((o) => overlaps(r, o))) continue;
          const d = (x + w / 2 - W / 2) ** 2 + (y + h / 2 - H / 2) ** 2;
          if (!best || d < best.d) best = { x, y, d };
        }
      if (best) return { x: best.x - bb.x0 * s, y: best.y - bb.y0 * s, scale: s };
    }
    return null;
  };
  const L = fit(SKY_SEAL.labels, 0.7);
  if (L) return { ...L, labels: true };
  const P = fit(SKY_SEAL.plain, 0.3);
  return P ? { ...P, labels: false } : null;
}
