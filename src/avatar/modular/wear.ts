/**
 * Pedido 82 (B2): o que o personagem VESTE, como itens separados com raridade.
 * Slots: roupa (tronco), chapéu/cabeça, óculos, brinco, maquiagem e fundo.
 * Desenho em vetor no mesmo traço do rosto (preto grosso, cor chapada, sombra simples).
 */
import { INK, LINE } from './anchors';
import { CX, halfWidth, type FaceShape } from './geometry';
import { NECK } from './hair';

export type WearSlot = 'roupa' | 'chapeu' | 'oculos' | 'brinco' | 'maquiagem' | 'fundo';
export interface WearItem {
  id: string;
  slot: WearSlot;
  name: string;
  /** desenho; `top` = topo do cabelo (para chapéus) */
  svg: (f: FaceShape, top: number) => string;
  /** maquiagem: cor do batom (troca a cor dos lábios) */
  lip?: string;
  /** fundo: duas cores do degradê */
  bg?: [string, string];
}

const S = `stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" stroke-linecap="round"`;
const s = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const n = NECK;
/** Mesmo recorte do tronco básico (ombros + gola). */
export const TORSO = `M34 512 L46 462 C54 434 104 420 ${CX - n.half - 6} ${n.collarY - 6} Q${CX} ${n.collarY + n.dip * 2 + 10} ${CX + n.half + 6} ${n.collarY - 6} C${512 - 104} 420 ${512 - 54} 434 ${512 - 46} 462 L${512 - 34} 512 Z`;
const torso = (fill: string, extra = '') => `<path d="${TORSO}" fill="${fill}" ${S}/>${extra}<path d="${TORSO}" fill="none" ${S}/>`;
const shadeL = (c: string) => `<path d="M46 462 C54 434 104 420 150 412 L170 512 L34 512 Z" fill="${c}" opacity=".35"/>`;

const ROUPAS: WearItem[] = [
  { id: 'roupa:camiseta', slot: 'roupa', name: 'Camiseta branca', svg: () => torso('#f7f5f0', `<path d="M110 476 L118 512 M402 476 L394 512" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".3"/>`) },
  {
    id: 'roupa:vestido-dama', slot: 'roupa', name: 'Vestido Vinho da Dama',
    svg: () => torso('#6e0f2a', `${shadeL('#3a0616')}
<path d="M${CX - 110} 430 Q${CX} 520 ${CX + 110} 430" fill="none" stroke="#e0a75e" stroke-width="12" stroke-linecap="round"/>
<path d="M${CX - 110} 430 Q${CX} 520 ${CX + 110} 430" fill="none" stroke="#fff1c9" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<path d="M${CX - 118} 420 Q${CX} 512 ${CX + 118} 420" fill="none" ${s(4)}/>
<circle cx="${CX}" cy="482" r="13" fill="#e0a75e" ${s(5)}/><circle cx="${CX}" cy="482" r="6" fill="#c2185b"/><circle cx="${CX - 3}" cy="478" r="2.5" fill="#fff"/>`),
  },
  {
    id: 'roupa:peles-viking', slot: 'roupa', name: 'Peles do Jarl',
    svg: () => torso('#6b4a2e', `${shadeL('#3a2414')}
<path d="M${CX + 70} 412 L${CX - 150} 512" stroke="#3a2414" stroke-width="26"/><path d="M${CX + 70} 412 L${CX - 150} 512" fill="none" ${s(4)} opacity=".6"/>
<path d="M60 452 q16 -26 34 -10 q12 -24 32 -8 q12 -20 32 -6 q14 -18 32 -4 q${CX - 190} 10 0 0 L${CX - 60} 404 Q${CX} 452 ${CX + 60} 404 L${CX + 66} 426 q18 -16 32 4 q20 -14 32 6 q20 -16 32 8 q18 -16 34 10 L452 470 Q${CX} 440 60 470 Z" fill="#d8c3a0" ${s(6)}/>
<circle cx="${CX + 64}" cy="430" r="15" fill="#c9a04a" ${s(5)}/><path d="M${CX + 56} 430 h16 M${CX + 64} 422 v16" stroke="${INK}" stroke-width="3"/>`),
  },
  {
    id: 'roupa:casaco-noel', slot: 'roupa', name: 'Casaco de Noel',
    svg: () => torso('#c8202f', `${shadeL('#7a0e18')}
<rect x="${CX - 16}" y="430" width="32" height="90" fill="#fbf7ee" ${s(5)}/>
<circle cx="${CX}" cy="458" r="5" fill="${INK}"/><circle cx="${CX}" cy="490" r="5" fill="${INK}"/>
<path d="M${CX - n.half - 26} ${n.collarY - 14} Q${CX} ${n.collarY + n.dip * 2 + 30} ${CX + n.half + 26} ${n.collarY - 14} L${CX + n.half + 8} ${n.collarY + 8} Q${CX} ${n.collarY + n.dip * 2 + 4} ${CX - n.half - 8} ${n.collarY + 8} Z" fill="#fbf7ee" ${s(6)}/>`),
  },
  {
    id: 'roupa:terno-banqueiro', slot: 'roupa', name: 'Terno do Banqueiro',
    svg: () => torso('#1f2a3a', `${shadeL('#0a1018')}
<path d="M${CX - 46} 404 L${CX} 512 L${CX + 46} 404 Q${CX} 470 ${CX - 46} 404 Z" fill="#f7f5f0" ${s(5)}/>
<path d="M${CX - 10} 440 L${CX} 432 L${CX + 10} 440 L${CX + 6} 500 L${CX} 510 L${CX - 6} 500 Z" fill="#b51d2b" ${s(4)}/>
<path d="M${CX - 58} 404 L${CX - 20} 512 M${CX + 58} 404 L${CX + 20} 512" ${s(6)} fill="none"/>
<path d="M${CX + 96} 452 h34 v10 h-34 z" fill="#c9a04a" ${s(4)}/>`),
  },
];

const CHAPEUS: WearItem[] = [
  {
    id: 'chapeu:tiara-dama', slot: 'chapeu', name: 'Tiara da Dama',
    svg: (_f, top) => {
      const y = top + 20;
      const H = [16, 24, 36, 24, 16];
      const spikes = [-56, -28, 0, 28, 56].map((x, i) => `L${CX + x - 11} ${y - 8} L${CX + x} ${y - H[i]} L${CX + x + 11} ${y - 8}`).join(' ');
      return `<path d="M${CX - 74} ${y + 6} L${CX - 72} ${y - 6} ${spikes} L${CX + 72} ${y - 6} L${CX + 74} ${y + 6} Q${CX} ${y - 10} ${CX - 74} ${y + 6} Z" fill="#e8b57e" ${s(6)}/>
<path d="M${CX - 66} ${y + 1} Q${CX} ${y - 13} ${CX + 66} ${y + 1}" fill="none" stroke="#fff1d6" stroke-width="3" opacity=".9"/>
<circle cx="${CX}" cy="${y - 14}" r="8" fill="#c2185b" ${s(4)}/><circle cx="${CX - 2.5}" cy="${y - 17}" r="2.4" fill="#fff"/>
<circle cx="${CX - 28}" cy="${y - 8}" r="4.5" fill="#f48fb1" ${s(3)}/><circle cx="${CX + 28}" cy="${y - 8}" r="4.5" fill="#f48fb1" ${s(3)}/>`;
    },
  },
  {
    id: 'chapeu:gorro-noel', slot: 'chapeu', name: 'Gorro de Noel',
    svg: (f, top) => {
      const w = halfWidth(f, f.top + 40) + 26;
      const y = top + 46;
      return `<path d="M${CX - w + 8} ${y} C${CX - w + 20} ${top - 70} ${CX + 60} ${top - 96} ${CX + w + 56} ${top - 6} L${CX + w - 8} ${y} Z" fill="#c8202f" ${S}/>
<path d="M${CX - 20} ${top - 60} C${CX + 20} ${top - 74} ${CX + 70} ${top - 64} ${CX + w + 40} ${top - 16}" fill="none" stroke="#7a0e18" stroke-width="6" opacity=".5"/>
<circle cx="${CX + w + 56}" cy="${top - 2}" r="24" fill="#fbf7ee" ${S}/>
<rect x="${CX - w - 6}" y="${y - 10}" width="${2 * w + 12}" height="40" rx="20" fill="#fbf7ee" ${S}/>`;
    },
  },
  {
    id: 'chapeu:elmo-viking', slot: 'chapeu', name: 'Elmo do Jarl',
    svg: (f, top) => {
      const w = halfWidth(f, f.top + 50) + 22;
      const y = f.top + 56;
      return `<path d="M${CX - w - 10} ${y - 30} C${CX - w - 70} ${y - 60} ${CX - w - 64} ${y - 130} ${CX - w - 30} ${y - 150} C${CX - w - 38} ${y - 110} ${CX - w - 20} ${y - 80} ${CX - w + 16} ${y - 70} Z" fill="#f1e3c2" ${S}/>
<path d="M${CX + w + 10} ${y - 30} C${CX + w + 70} ${y - 60} ${CX + w + 64} ${y - 130} ${CX + w + 30} ${y - 150} C${CX + w + 38} ${y - 110} ${CX + w + 20} ${y - 80} ${CX + w - 16} ${y - 70} Z" fill="#f1e3c2" ${S}/>
<path d="M${CX - w} ${y} C${CX - w} ${top - 40} ${CX + w} ${top - 40} ${CX + w} ${y} Z" fill="#8c96a3" ${S}/>
<path d="M${CX - w * 0.55} ${top - 6} C${CX - w * 0.3} ${top - 26} ${CX} ${top - 30} ${CX + w * 0.2} ${top - 24}" fill="none" stroke="#fff" stroke-width="8" opacity=".45" stroke-linecap="round"/>
<rect x="${CX - w - 6}" y="${y - 16}" width="${2 * w + 12}" height="26" rx="6" fill="#c9a04a" ${S}/>
${[-0.66, -0.33, 0, 0.33, 0.66].map((k) => `<circle cx="${CX + k * w}" cy="${y - 3}" r="4.5" fill="${INK}"/>`).join('')}
<rect x="${CX - 9}" y="${y + 6}" width="18" height="46" rx="6" fill="#8c96a3" ${s(6)}/>`;
    },
  },
  ...([['chapeu:flor-cabelo', 'Flor no cabelo', '#ff8fb1'], ['chapeu:flor-azul', 'Flor azul no cabelo', '#7ab8ff'], ['chapeu:flor-dourada', 'Flor dourada no cabelo', '#f3c84b']] as const).map(([id, name, c]) => ({
    id, slot: 'chapeu' as const, name,
    svg: (f: FaceShape, top: number) => {
      const x = CX + halfWidth(f, top + 60) - 10;
      const y = top + 50;
      return [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 13}" rx="9" ry="14" fill="${c}" ${s(4)} transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="#fff4c4" ${s(4)}/>`;
    },
  })),
];

const OCULOS: WearItem[] = [
  {
    id: 'oculos:redondo', slot: 'oculos', name: 'Óculos redondos',
    svg: () => `<circle cx="${CX - 44}" cy="234" r="33" fill="#fff" fill-opacity=".14" ${s(6)}/><circle cx="${CX + 44}" cy="234" r="33" fill="#fff" fill-opacity=".14" ${s(6)}/>
<path d="M${CX - 11} 230 Q${CX} 222 ${CX + 11} 230" fill="none" ${s(6)}/><path d="M${CX - 77} 228 L${CX - 104} 222 M${CX + 77} 228 L${CX + 104} 222" ${s(6)}/>
<path d="M${CX - 62} 216 q8 -6 16 -4 M${CX + 26} 216 q8 -6 16 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  },
];

const BRINCOS: WearItem[] = [
  ...([['brinco:argola', 'Argola prateada', '#c9ced6', ''], ['brinco:argola-ouro', 'Argola dourada', '#e0b04a', ''], ['brinco:argola-rubi', 'Argola com rubi', '#e0b04a', '#c2185b']] as const).map(([id, name, c, gem]) => ({
    id, slot: 'brinco' as const, name,
    svg: (f: FaceShape) => [-1, 1].map((side) => { const x = CX + side * (halfWidth(f, 262) + 10); return `<circle cx="${x}" cy="300" r="10" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${x}" cy="300" r="10" fill="none" stroke="${c}" stroke-width="4"/>${gem ? `<circle cx="${x}" cy="311" r="5" fill="${gem}" ${s(3)}/>` : ''}`; }).join(''),
  })),
  {
    id: 'brinco:gota-dama', slot: 'brinco', name: 'Brinco Gota Rosé',
    svg: (f) => [-1, 1].map((side) => { const x = CX + side * (halfWidth(f, 262) + 10); return `<path d="M${x} 288 q-11 18 0 26 q11 -8 0 -26 Z" fill="#e8a493" ${s(4)}/><circle cx="${x}" cy="286" r="4" fill="#e0b04a" ${s(3)}/>`; }).join(''),
  },
];

const MAQUIAGENS: WearItem[] = [
  {
    id: 'maquiagem:dama', slot: 'maquiagem', name: 'Maquiagem da Dama', lip: '#8a1538',
    svg: () => `<ellipse cx="${CX - 70}" cy="282" rx="20" ry="11" fill="#ff5e86" opacity=".38"/><ellipse cx="${CX + 70}" cy="282" rx="20" ry="11" fill="#ff5e86" opacity=".38"/>
<path d="M${CX - 82} 224 l-14 -10 M${CX + 82} 224 l14 -10" ${s(5)}/>`,
  },
  {
    id: 'maquiagem:sardas', slot: 'maquiagem', name: 'Sardas',
    svg: () => [[-74, 270], [-62, 280], [-84, 284], [-66, 292], [74, 270], [62, 280], [84, 284], [66, 292]].map(([dx, y]) => `<circle cx="${CX + dx}" cy="${y}" r="3" fill="#a5674a" opacity=".7"/>`).join(''),
  },
];

/** Fundos: cada cor de fundo dos avatares antigos vira um item de fundo (mesma raridade do avatar de onde saiu). */
export const BG_ITEMS: WearItem[] = [];
export function bgItem(c1: string, c2: string, name: string): WearItem {
  const id = `fundo:${c1.replace('#', '')}-${c2.replace('#', '')}`;
  let it = BG_ITEMS.find((b) => b.id === id);
  if (!it) BG_ITEMS.push((it = { id, slot: 'fundo', name, bg: [c1, c2], svg: () => '' }));
  return it;
}

export const WEAR: WearItem[] = [...ROUPAS, ...CHAPEUS, ...OCULOS, ...BRINCOS, ...MAQUIAGENS];
/** Fundos dos avatares especiais (mesmas cores do desenho antigo). */
const NAMED_BG: Record<string, [string, string]> = {
  viking: ['#2c4a6b', '#9fc3d8'], ninja: ['#3a0a10', '#b0302a'], lobisomem: ['#0e1430', '#3a4a7a'], pirata: ['#0f3a4a', '#e0a050'],
  realeza: ['#3a0612', '#c0405a'], boteco: ['#7a4a1c', '#e8c070'], banqueiro: ['#0f3d2e', '#c9a04a'], lenda: ['#3a0a14', '#ffd76a'],
  disciplina: ['#2a040c', '#c0102e'], natal: ['#0f3420', '#3a8a50'], dama: ['#5a0d28', '#e07aa0'], fundador: ['#070b1a', '#2a3a6e'],
};
const shadeHex = (hex: string, k: number) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
export function wearById(id: string): WearItem | undefined {
  const w = WEAR.find((x) => x.id === id) ?? BG_ITEMS.find((x) => x.id === id);
  if (w) return w;
  const m = /^fundo:(.+)$/.exec(id);
  if (!m) return undefined;
  const bg: [string, string] | undefined = NAMED_BG[m[1]] ?? (/^[0-9a-f]{6}$/i.test(m[1]) ? [`#${m[1]}`, shadeHex(m[1], 0.35)] : undefined);
  return bg ? { id, slot: 'fundo', name: id, bg, svg: () => '' } : undefined;
}
