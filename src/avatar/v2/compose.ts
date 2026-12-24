/**
 * Avatar v2 (pedido 227): personagem (modelo SVG com marcadores) + itens por encaixe.
 * Os modelos e os fragmentos vêm de `public/avatars-v2/` (gerados a partir das maquetes aprovadas).
 * Marcadores do modelo: __UNDER__, __MID__, __OVER__ (camadas dos itens), __FACE__ (óculos desenhados no rosto),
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
}
export interface CharMeta {
  id: string;
  skin: string;
  top: number;
  tee: 'w' | 'b';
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
export function composeSvg(tpl: string, meta: CharMeta, look: Look, items: Record<string, ItemArt>): string {
  const sel = SLOTS.map((s) => (look[s] ? items[look[s] as string] : undefined)).filter((x): x is ItemArt => !!x);
  const outfit = look.outfit ? items[look.outfit] : undefined;
  const head = look.head ? items[look.head] : undefined;
  const under = sel.map((i) => pick(i.under, meta.top)).join('');
  const over = sel
    .map((i) => {
      const o = pick(i.over, meta.top);
      const dy = CROWN_ITEMS.has(i.id) ? crownDy(meta.id) : 0;
      return dy ? `<g transform="translate(0 ${dy})">${o}</g>` : o;
    })
    .join('');
  const base = outfit?.mid !== undefined ? outfit : items[meta.tee === 'b' ? 'tee-b' : 'tee-w'];
  const mid = pick(base?.mid, meta.top).replaceAll('fill="SKIN"', `fill="#${meta.skin}"`);
  const face = sel.map((i) => i.face ?? '').join('');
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
    .replace('__FACE__', () => face)
    .replaceAll('__HCB__', hcb)
    .replaceAll('__HC__', hc)
    .replaceAll('__BRIM__', String(brim ?? -1000));
}
