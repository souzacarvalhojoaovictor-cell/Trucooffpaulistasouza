/**
 * Por cima de tudo (pedido 82): a gota do "correu" (nunca atrás do cabelo) e os símbolos de mangá,
 * pequenos e FORA do rosto, no canto de cima: 🔥 pediu truco, ❓ recebeu truco, ✨ ganhou, 💢 bravo, 💧 correu.
 */
import { INK } from './anchors';
import type { ExprId } from './features';

export type SymbolId = 'fogo' | 'duvida' | 'brilho' | 'bravo' | 'gota';
export const SYMBOL_OF: Partial<Record<ExprId, SymbolId>> = {
  'pediu-truco': 'fogo',
  'recebeu-truco': 'duvida',
  'ganhou-rodada': 'brilho',
  'ganhou-partida': 'brilho',
  'perdeu-partida': 'bravo',
  correu: 'gota',
};

const O = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const star = (x: number, y: number, r: number) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z" fill="#ffe066" ${O}/>`;
const drop = (x: number, y: number, s: number) =>
  `<path d="M${x} ${y} q${-15 * s} ${24 * s} 0 ${34 * s} q${15 * s} ${-10 * s} 0 ${-34 * s} Z" fill="#9fd6ff" ${O}/><path d="M${x - 4 * s} ${y + 18 * s} q-2 6 2 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;

/** Gota de suor, por cima do cabelo, na lateral da testa. */
export const sweatSvg = () => drop(338, 138, 1.25);

/** Símbolo no canto de cima, fora do rosto (centro ~ 420,112). */
export function symbolSvg(id: SymbolId): string {
  const x = 420;
  const y = 112;
  switch (id) {
    case 'fogo':
      return `<path d="M${x} ${y - 46} C${x + 10} ${y - 22} ${x + 38} ${y - 12} ${x + 30} ${y + 16} C${x + 26} ${y + 34} ${x + 12} ${y + 42} ${x} ${y + 42} C${x - 22} ${y + 42} ${x - 34} ${y + 26} ${x - 30} ${y + 6} C${x - 26} ${y - 10} ${x - 14} ${y - 12} ${x - 14} ${y - 28} C${x - 6} ${y - 20} ${x - 4} ${y - 12} ${x - 2} ${y - 8} C${x + 2} ${y - 22} ${x - 2} ${y - 34} ${x} ${y - 46} Z" fill="#ff7a1a" ${O}/><path d="M${x} ${y + 36} C${x - 14} ${y + 36} ${x - 16} ${y + 20} ${x - 10} ${y + 10} C${x - 6} ${y + 18} ${x} ${y + 18} ${x + 2} ${y + 4} C${x + 12} ${y + 14} ${x + 16} ${y + 34} ${x} ${y + 36} Z" fill="#ffd23a"/>`;
    case 'duvida':
      return `<text x="${x}" y="${y + 34}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="104" fill="#7ad0ff" stroke="${INK}" stroke-width="6" paint-order="stroke">?</text>`;
    case 'brilho':
      return star(x - 6, y - 4, 34) + star(x + 34, y + 34, 15) + star(x - 34, y + 38, 11);
    case 'bravo':
      // "veia de raiva": quatro cantos curvos em vermelho
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]]
        .map(([sx, sy]) => `<path d="M${x + sx * 10} ${y + sy * 34} Q${x + sx * 10} ${y + sy * 10} ${x + sx * 34} ${y + sy * 10}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${x + sx * 10} ${y + sy * 34} Q${x + sx * 10} ${y + sy * 10} ${x + sx * 34} ${y + sy * 10}" fill="none" stroke="#ff3b3b" stroke-width="10" stroke-linecap="round"/>`)
        .join('');
    case 'gota':
      return drop(x, y - 40, 2.1);
  }
}
