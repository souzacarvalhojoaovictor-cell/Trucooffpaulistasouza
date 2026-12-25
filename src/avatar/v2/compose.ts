/**
 * Avatar v2 (pedido 227): personagem (modelo SVG com marcadores) + itens por encaixe.
 * Os modelos e os fragmentos vêm de `public/avatars-v2/` (gerados a partir das maquetes aprovadas).
 * Marcadores do modelo: __UNDER__, __MID__, __OVER__ (camadas dos itens), __FACE__ (óculos desenhados no rosto),
 * __FACEOVER__ (itens de rosto e o que fica atrás da orelha: por cima do rosto e por baixo do cabelo),
 * __HCB__ (recorte do cabelo do personagem), __HC__ (recorte das mechas desenhadas à parte), __BRIM__ (aba do chapéu).
 */
export type Slot = 'head' | 'face' | 'outfit';
export const SLOTS: Slot[] = ['head', 'face', 'outfit'];

/** Visual montado: personagem + um item (opcional) em cada encaixe. */
export interface Look {
  char: string;
  head?: string | null;
  face?: string | null;
  outfit?: string | null;
}

type Layer = string | Record<string, string> | undefined;
export interface ItemArt {
  id: string;
  under?: Layer;
  over?: Layer;
  mid?: Layer;
  /** óculos desenhados dentro do rosto */
  face?: string;
  /** recorte do cabelo quando o item cobre a cabeça (o cabelo "se adapta") */
  clip?: string;
  /** aba: o que passa dela para cima some */
  brim?: number;
  slot?: Slot;
  /**
   * Pedido 252: passa atrás da orelha. 'clip' = a orelha cobre o que cair sobre ela (haste dos óculos);
   * 'anchor' = idem e o item acompanha a orelha de cada personagem (caneta do Fundador).
   * No desenho, __EARX__/__EARY__ viram o ponto de apoio no alto da orelha (a haste termina lá, escondida).
   */
  ear?: 'clip' | 'anchor';
}
export interface CharMeta {
  id: string;
  skin: string;
  top: number;
  tee: 'w' | 'b';
  /** orelha visível [cx, cy, rx, ry] (null: coberta pelo cabelo) */
  ear?: number[] | null;
}

import CROWN from './crown.json';

/** Pedido 239: itens que ficam por cima do volume do cabelo (sobem até o topo medido de cada personagem). */
export const CROWN_ITEMS = new Set(['tiara']);
const crownDy = (char: string): number => (CROWN as Record<string, number>)[char] ?? 0;

const BIG = 'M-1000 -1000 H3000 V3000 H-1000 Z';
/**
 * Pedido 237: o cabelo sai por baixo do item de cabeça e cai natural pelos lados.
 * Em vez de cortar reto na linha da aba (o que deixava um degrau no cabelo ao lado do item),
 * a área visível começa na largura da faixa do item e abre em curva até os ombros.
 */
const SPREAD = 170;
export function taperClip(y: number, crown?: string): string {
  const mid = crown ?? 'L760 ' + y;
  return `M0 ${y + SPREAD} C70 ${y + 120} 205 ${y + 50} 230 ${y} ${mid} C785 ${y + 50} 920 ${y + 120} 990 ${y + SPREAD} L990 3000 L0 3000 Z`;
}
/** Recortes antigos com linha reta de ponta a ponta viram recorte em curva (mesma copa). */
export function softenClip(clip: string): string {
  const m = /^M0 (\d+) L230 \1 (C[\d ]+ 760 \1) L990 \1 L990 1000 L0 1000 Z$/.exec(clip);
  return m ? taperClip(Number(m[1]), m[2]) : clip;
}
const pick = (l: Layer, top: number): string => (typeof l === 'string' ? l : l ? (l[String(top)] ?? Object.values(l)[0] ?? '') : '');

/** Monta o SVG final de um visual. Itens desconhecidos são ignorados (o personagem aparece com a camiseta). */
/** Pedido 252: a caneta foi encaixada na orelha do Fundador (topo em 260, 450); nos outros, segue a orelha. */
const EAR_REF = { x: 260, top: 450 };
/** Sem orelha visível (coberta pelo cabelo): a haste vai até onde a orelha estaria, por baixo do cabelo. */
const EAR_DEFAULT = { x: 262, y: 480 };

/** Monta o SVG final de um visual. Itens desconhecidos são ignorados (o personagem aparece com a camiseta). */
export function composeSvg(tpl: string, meta: CharMeta, look: Look, items: Record<string, ItemArt>): string {
  const picked = SLOTS.map((s) => [s, look[s] ? items[look[s] as string] : undefined] as const).filter((x): x is readonly [Slot, ItemArt] => !!x[1]);
  const sel = picked.map(([, i]) => i);
  const outfit = look.outfit ? items[look.outfit] : undefined;
  const head = look.head ? items[look.head] : undefined;
  const under = sel.map((i) => pick(i.under, meta.top)).join('');
  const ear = meta.ear && meta.ear.length === 4 ? meta.ear : null;
  // nos modelos em vetor o rosto está deslocado (translate 10 -60); nos de imagem, não
  const fo = tpl.includes('translate(-10 60)">__FACEOVER__') ? [10, -60] : [0, 0];
  // ponto de apoio da haste: no alto da orelha, por dentro dela (a ponta some atrás da orelha)
  const ex = ear ? Math.round(ear[0] + ear[2] * 0.2) : EAR_DEFAULT.x;
  const ey = ear ? Math.round(ear[1] - ear[3] * 0.55) : EAR_DEFAULT.y;
  const tok = (s: string, dx = 0, dy = 0) => s.replaceAll('__EARX__', String(ex - dx)).replaceAll('__EARY__', String(ey - dy));
  const art = (i: ItemArt): string => {
    let o = tok(pick(i.over, meta.top));
    const dy = CROWN_ITEMS.has(i.id) ? crownDy(meta.id) : 0;
    if (dy) o = `<g transform="translate(0 ${dy})">${o}</g>`;
    if (i.ear && i.face) o = `<g transform="translate(${fo[0]} ${fo[1]})">${tok(i.face, fo[0], fo[1])}</g>` + o;
    if (i.ear === 'anchor' && ear) o = `<g transform="translate(${ear[0] - EAR_REF.x} ${ear[1] - ear[3] - EAR_REF.top})">${o}</g>`;
    return o;
  };
  // cabelo por cima dos itens de rosto e por baixo dos de cabeça (pedido 252)
  const over = picked.filter(([s, i]) => s !== 'face' && !i.ear).map(([, i]) => art(i)).join('');
  const eared = [...picked.filter(([s, i]) => i.ear && s === 'face'), ...picked.filter(([s, i]) => i.ear && s !== 'face')].map(([, i]) => art(i)).join('');
  let faceOver = picked.filter(([s, i]) => s === 'face' && !i.ear).map(([, i]) => art(i)).join('');
  if (eared) {
    if (ear) {
      const [cx, cy, rx, ry] = [ear[0], ear[1], ear[2] + 4, ear[3] + 4];
      const id = 'ear' + meta.id.replace(/[^a-z0-9]/gi, '');
      faceOver += `<defs><clipPath id="${id}"><path clip-rule="evenodd" d="M-1000 -1000H3000V3000H-1000Z M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z"/></clipPath></defs><g clip-path="url(#${id})">${eared}</g>`;
    } else faceOver += eared;
  }
  const base = outfit?.mid !== undefined ? outfit : items[meta.tee === 'b' ? 'tee-b' : 'tee-w'];
  const mid = pick(base?.mid, meta.top).replaceAll('fill="SKIN"', `fill="#${meta.skin}"`);
  const face = sel.filter((i) => !i.ear).map((i) => tok(i.face ?? '', fo[0], fo[1])).join('');
  const brims = sel.filter((i) => i.brim !== undefined).map((i) => i.brim as number);
  const brim = brims.length ? Math.min(...brims) : null;
  const clip = head?.clip ? softenClip(head.clip) : undefined;
  const hcb = clip ?? BIG;
  const hc = clip ?? (brim !== null ? taperClip(brim) : BIG);
  return tpl
    // aba: em vez do retângulo reto, recorte em curva (o cabelo cai pelos lados)
    .replace('<rect x="-1000" y="__BRIM__" width="3000" height="3000"/>', () => (brim !== null ? `<path d="${taperClip(brim)}"/>` : '<rect x="-1000" y="-1000" width="3000" height="3000"/>'))
    .replace('__UNDER__', () => under)
    .replace('__MID__', () => mid)
    .replace('__OVER__', () => over)
    .replace('__FACEOVER__', () => faceOver)
    .replace('__FACE__', () => face)
    .replaceAll('__HCB__', hcb)
    .replaceAll('__HC__', hc)
    .replaceAll('__BRIM__', String(brim ?? -1000));
}
