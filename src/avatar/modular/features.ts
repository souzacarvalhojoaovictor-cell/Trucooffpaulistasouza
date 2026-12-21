/**
 * Traços da pessoa (olhos, sobrancelhas, nariz, boca, orelhas) e EXPRESSÕES (pedido 81).
 * Cada personagem tem uma cara padrão; nas reações da partida só olhos, sobrancelhas e boca mudam.
 */
import { INK } from './anchors';
import { CX, halfWidth, type FaceShape, type Pt, path, smooth } from './geometry';
import type { Sex } from './parts';

// ---------------------------------------------------------------- catálogo de traços (persona)
export interface EyeShape { id: string; sex: Sex; rx: number; ry: number; tilt: number; lashes?: boolean }
export const EYE_SHAPES: EyeShape[] = [
  { id: 'amendoado', sex: 'u', rx: 25, ry: 17, tilt: 0 },
  { id: 'redondo', sex: 'u', rx: 23, ry: 21, tilt: 0 },
  { id: 'puxado', sex: 'u', rx: 26, ry: 13, tilt: -7 },
  { id: 'grande-cilios', sex: 'f', rx: 26, ry: 22, tilt: 0, lashes: true },
  { id: 'caido', sex: 'm', rx: 25, ry: 16, tilt: 6 },
];
export interface BrowStyle { id: string; sex: Sex; thick: number; arch: number; len: number }
export const BROW_STYLES: BrowStyle[] = [
  { id: 'grossa', sex: 'u', thick: 14, arch: 4, len: 54 },
  { id: 'media', sex: 'u', thick: 10, arch: 6, len: 52 },
  { id: 'fina-arqueada', sex: 'f', thick: 7, arch: 10, len: 50 },
  { id: 'reta-grossa', sex: 'm', thick: 13, arch: 1, len: 56 },
];
export interface MouthStyle { id: string; sex: Sex; w: number; lips: boolean }
export const MOUTH_STYLES: MouthStyle[] = [
  { id: 'media', sex: 'u', w: 48, lips: false },
  { id: 'larga', sex: 'u', w: 56, lips: false },
  { id: 'labios', sex: 'f', w: 48, lips: true },
  { id: 'labios-cheios', sex: 'f', w: 52, lips: true },
];
export interface NoseStyle { id: string; sex: Sex; svg: string }
const NT = `stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
export const NOSES: NoseStyle[] = [
  { id: 'botao', sex: 'u', svg: `<path d="M244 282 Q256 296 268 282" ${NT}/><path d="M250 262 Q246 274 248 280" ${NT} opacity=".55"/>` },
  { id: 'reto', sex: 'm', svg: `<path d="M260 246 L265 282 Q258 292 246 286" ${NT}/>` },
  { id: 'largo', sex: 'u', svg: `<path d="M238 276 Q230 292 248 292 Q256 298 264 292 Q282 292 274 276" fill="{shade}" ${NT}/><path d="M256 250 L256 268" ${NT} opacity=".5"/>` },
  { id: 'arrebitado', sex: 'f', svg: `<path d="M252 256 Q268 276 264 284 Q256 292 246 285" ${NT}/>` },
];
export const EAR_STYLES = [{ id: 'redonda', sex: 'u' as Sex, size: 1 }, { id: 'pequena', sex: 'u' as Sex, size: 0.8 }];

// ---------------------------------------------------------------- expressões
export type MouthKind = 'smile' | 'grin' | 'laugh' | 'smirk' | 'flat' | 'frown' | 'grimace' | 'wavy' | 'o' | 'sideGrin' | 'bigSmile' | 'skeptic';
export interface Expr {
  /** pálpebra de cima: 0 aberto … 1 fechado (lado de dentro, lado de fora) */
  lidIn: number;
  lidOut: number;
  lidBot: number;
  /** para onde olha (-1…1) */
  look: Pt;
  happy?: boolean;
  /** sobrancelhas [esquerda, direita]: ângulo (+ = ponta de dentro para baixo, bravo) e altura (- = sobe) */
  browAngle: [number, number];
  browLift: [number, number];
  mouth: MouthKind;
  blush?: boolean;
  sweat?: boolean;
  /** rugas de bravo entre as sobrancelhas */
  crease?: boolean;
}
export const EXPRESSIONS = {
  // caras padrão (personalidade)
  malandro: { lidIn: 0.38, lidOut: 0.46, lidBot: 0.08, look: [0.45, 0], browAngle: [-14, 6], browLift: [-9, 2], mouth: 'smirk' },
  desconfiado: { lidIn: 0.5, lidOut: 0.42, lidBot: 0.28, look: [-0.65, 0], browAngle: [12, 12], browLift: [4, 4], mouth: 'flat' },
  convencido: { lidIn: 0.42, lidOut: 0.42, lidBot: 0.05, look: [0, -0.25], browAngle: [-6, -6], browLift: [-6, -6], mouth: 'smirk' },
  sorridente: { lidIn: 0.06, lidOut: 0.06, lidBot: 0.22, look: [0, 0], browAngle: [-8, -8], browLift: [-6, -6], mouth: 'grin', blush: true },
  serio: { lidIn: 0.24, lidOut: 0.2, lidBot: 0.06, look: [0, 0], browAngle: [6, 6], browLift: [2, 2], mouth: 'flat' },
  // reações da partida (~1,5 s, depois volta à cara padrão) — pedido 82: diferenças exageradas
  // pediu truco: desafio — sobrancelhas em V, olhos apertados, sorriso torto de dentes
  'pediu-truco': { lidIn: 0.46, lidOut: 0.2, lidBot: 0.22, look: [0.35, 0], browAngle: [24, 24], browLift: [8, 8], mouth: 'sideGrin' },
  // recebeu truco: olhos semicerrados e UMA sobrancelha levantada, boca de canto
  'recebeu-truco': { lidIn: 0.56, lidOut: 0.56, lidBot: 0.3, look: [0.75, 0], browAngle: [-16, 14], browLift: [-22, 6], mouth: 'skeptic' },
  // ganhou rodada: olhos bem abertos, sobrancelhas lá em cima, sorrisão
  'ganhou-rodada': { lidIn: 0, lidOut: 0, lidBot: 0.05, look: [0, -0.3], browAngle: [-12, -12], browLift: [-20, -20], mouth: 'bigSmile', blush: true },
  'perdeu-rodada': { lidIn: 0.3, lidOut: 0.18, lidBot: 0.22, look: [0, 0.3], browAngle: [-22, -22], browLift: [-4, -4], mouth: 'grimace' },
  'ganhou-partida': { lidIn: 0, lidOut: 0, lidBot: 0, look: [0, 0], happy: true, browAngle: [-10, -10], browLift: [-14, -14], mouth: 'laugh', blush: true },
  // perdeu partida: carranca forte
  'perdeu-partida': { lidIn: 0.52, lidOut: 0.22, lidBot: 0.24, look: [0, 0.2], browAngle: [34, 34], browLift: [13, 13], mouth: 'frown', crease: true },
  correu: { lidIn: 0.32, lidOut: 0.32, lidBot: 0.1, look: [-0.75, 0.45], browAngle: [-18, -18], browLift: [-5, -5], mouth: 'wavy', sweat: true },
} satisfies Record<string, Expr>;
export type ExprId = keyof typeof EXPRESSIONS;
export const PERSONALITIES = ['malandro', 'desconfiado', 'convencido', 'sorridente', 'serio'] as const satisfies readonly ExprId[];
export const REACTIONS = ['pediu-truco', 'recebeu-truco', 'ganhou-rodada', 'perdeu-rodada', 'ganhou-partida', 'perdeu-partida', 'correu'] as const satisfies readonly ExprId[];
export const REACTION_MS = 1500;

// ---------------------------------------------------------------- desenho
const EYE_Y = 234;
const EYE_DX = 44;
let uid = 0;
const nid = (p: string) => `${p}${++uid}`;

function eye(side: -1 | 1, s: EyeShape, e: Expr, iris: string, skin: string): string {
  const cx = CX + side * EYE_DX;
  const cy = EYE_Y;
  const W = (lx: number) => cx + side * lx; // x local para fora
  if (e.happy) return `<path d="M${W(-s.rx * 0.85)} ${cy + 5} Q${cx} ${cy - s.ry * 1.25} ${W(s.rx * 0.85)} ${cy + 5}" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const id = nid('e');
  const rot = `rotate(${side * s.tilt} ${cx} ${cy})`;
  const ell = `<ellipse cx="${cx}" cy="${cy}" rx="${s.rx}" ry="${s.ry}" transform="${rot}"/>`;
  const r = Math.min(s.rx, s.ry * 1.25) * 0.56; // só a íris é colorida; o branco fica branco
  const ix = cx + side * e.look[0] * s.rx * 0.4 * side; // look[0] é no mundo (+ = direita)
  const iy = cy + e.look[1] * s.ry * 0.35;
  const top = cy - s.ry - 3;
  const lidY = (t: number) => cy - s.ry + 2 * s.ry * t;
  const cover: Pt[] = [[W(-s.rx - 4), top], [W(s.rx + 4), top], [W(s.rx + 4), lidY(e.lidOut)], [W(-s.rx - 4), lidY(e.lidIn)]];
  const botY = cy + s.ry - 2 * s.ry * e.lidBot;
  const lower: Pt[] = [[W(-s.rx - 4), cy + s.ry + 4], [W(s.rx + 4), cy + s.ry + 4], [W(s.rx + 4), botY], [W(-s.rx - 4), botY]];
  const lidLine = Math.max(e.lidIn, e.lidOut) > 0.04 ? `<path d="M${W(-s.rx - 4)} ${lidY(e.lidIn)} L${W(s.rx + 4)} ${lidY(e.lidOut)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` : '';
  const botLine = e.lidBot > 0.12 ? `<path d="M${W(-s.rx - 4)} ${botY} L${W(s.rx + 4)} ${botY}" stroke="${INK}" stroke-width="3.5"/>` : '';
  const lashes = s.lashes ? `<path d="M${W(s.rx - 3)} ${lidY(e.lidOut) - 2} l${side * 10} -8 M${W(s.rx - 11)} ${lidY(e.lidOut) - 4} l${side * 7} -10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` : '';
  return `<defs><clipPath id="${id}">${ell}</clipPath></defs>
<g clip-path="url(#${id})"><rect x="${cx - 40}" y="${cy - 40}" width="80" height="80" fill="#fff"/>
<circle cx="${ix}" cy="${iy}" r="${r}" fill="${iris}" stroke="#1a120e" stroke-width="2.5"/><circle cx="${ix}" cy="${iy}" r="${r * 0.52}" fill="#120c0c"/><circle cx="${ix + 4}" cy="${iy - 5}" r="${r * 0.28}" fill="#fff"/>
<path d="${path(cover)}" fill="${skin}"/><path d="${path(lower)}" fill="${skin}"/>${lidLine}${botLine}</g>
<ellipse cx="${cx}" cy="${cy}" rx="${s.rx}" ry="${s.ry}" transform="${rot}" fill="none" stroke="${INK}" stroke-width="5"/>
<path d="M${cx - s.rx} ${cy} A${s.rx} ${s.ry} 0 0 1 ${cx + s.rx} ${cy}" transform="${rot}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${lashes}`;
}

function brow(side: -1 | 1, b: BrowStyle, e: Expr, color: string): string {
  const i = side < 0 ? 0 : 1;
  const cx = CX + side * (EYE_DX + 2);
  const cy = 198 + e.browLift[i];
  const tan = Math.tan((e.browAngle[i] * Math.PI) / 180);
  const L = b.len;
  const pt = (lx: number, ly: number): Pt => [cx + side * lx, cy + ly - lx * tan];
  const top: Pt[] = [];
  const bot: Pt[] = [];
  for (let k = 0; k <= 12; k++) {
    const lx = -L / 2 + (L * k) / 12;
    const yc = -b.arch * (1 - ((2 * lx) / L) ** 2);
    const t = b.thick * (1 - 0.45 * (k / 12));
    top.push(pt(lx, yc - t / 2));
    bot.push(pt(lx, yc + t / 2));
  }
  return `<path d="${smooth([...top, ...bot.reverse()])}" fill="${color}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
}

function mouth(m: MouthStyle, kind: MouthKind): string {
  const y = 320;
  const w = m.w / 2;
  const L = CX - w;
  const R = CX + w;
  const S = `stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
  const lip = (d: string) => (m.lips ? `<path d="${d}" fill="#b8475a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : '');
  switch (kind) {
    case 'smile':
      return lip(`M${L} ${y} Q${CX} ${y + 24} ${R} ${y} Q${CX} ${y + 8} ${L} ${y} Z`) + `<path d="M${L} ${y} Q${CX} ${y + 20} ${R} ${y}" ${S} fill="none"/>`;
    case 'grin':
      return `<path d="M${L - 2} ${y - 4} Q${CX} ${y + 4} ${R + 2} ${y - 4} Q${CX} ${y + 36} ${L - 2} ${y - 4} Z" fill="#6b1d26" ${S}/><path d="M${L + 6} ${y - 1} Q${CX} ${y + 6} ${R - 6} ${y - 1} L${R - 10} ${y + 8} Q${CX} ${y + 13} ${L + 10} ${y + 8} Z" fill="#fff"/>`;
    case 'laugh':
      return `<path d="M${L - 6} ${y - 8} Q${CX} ${y - 2} ${R + 6} ${y - 8} Q${R} ${y + 40} ${CX} ${y + 42} Q${L} ${y + 40} ${L - 6} ${y - 8} Z" fill="#6b1d26" ${S}/><path d="M${L + 2} ${y - 4} Q${CX} ${y + 2} ${R - 2} ${y - 4} L${R - 6} ${y + 6} Q${CX} ${y + 11} ${L + 6} ${y + 6} Z" fill="#fff"/><path d="M${CX - 16} ${y + 34} Q${CX} ${y + 22} ${CX + 16} ${y + 34} Q${CX} ${y + 42} ${CX - 16} ${y + 34} Z" fill="#d8606e"/>`;
    case 'smirk':
      return lip(`M${L + 4} ${y + 4} Q${CX + 6} ${y + 14} ${R} ${y - 8} Q${CX + 4} ${y + 4} ${L + 4} ${y + 4} Z`) + `<path d="M${L + 4} ${y + 4} Q${CX + 6} ${y + 12} ${R} ${y - 8}" ${S} fill="none"/><path d="M${R - 2} ${y - 14} Q${R + 6} ${y - 8} ${R + 2} ${y}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'flat':
      return lip(`M${L + 4} ${y + 2} Q${CX} ${y + 10} ${R - 4} ${y + 2} Q${CX} ${y - 2} ${L + 4} ${y + 2} Z`) + `<path d="M${L + 4} ${y + 3} Q${CX} ${y + 5} ${R - 4} ${y + 1}" ${S} fill="none"/>`;
    case 'frown':
      return lip(`M${L + 2} ${y + 16} Q${CX} ${y - 14} ${R - 2} ${y + 16} Q${CX} ${y + 2} ${L + 2} ${y + 16} Z`) + `<path d="M${L} ${y + 16} Q${CX} ${y - 14} ${R} ${y + 16}" ${S} fill="none"/>`;
    case 'grimace':
      // dentes cerrados sem grade: uma faixa branca com uma linha só, cantos caídos
      return `<path d="M${L - 8} ${y + 8} Q${L - 2} ${y - 6} ${CX} ${y - 6} Q${R + 2} ${y - 6} ${R + 8} ${y + 8} Q${CX} ${y + 14} ${L - 8} ${y + 8} Z" fill="#fff" ${S}/><path d="M${L - 2} ${y + 3} Q${CX} ${y + 1} ${R + 2} ${y + 3}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'sideGrin':
      // sorriso torto de desafio: abre de um lado só, mostrando os dentes de cima
      return `<path d="M${L + 2} ${y + 2} Q${CX} ${y + 4} ${R + 8} ${y - 12} Q${R} ${y + 24} ${CX - 2} ${y + 18} Q${L + 6} ${y + 14} ${L + 2} ${y + 2} Z" fill="#6b1d26" ${S}/><path d="M${L + 8} ${y + 4} Q${CX} ${y + 5} ${R + 2} ${y - 8} L${R - 2} ${y + 1} Q${CX} ${y + 11} ${L + 10} ${y + 8} Z" fill="#fff"/><path d="M${R + 4} ${y - 18} Q${R + 14} ${y - 12} ${R + 10} ${y - 2}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'bigSmile':
      // sorrisão em "D": boca larga aberta, dentes de cima e língua
      return `<path d="M${L - 8} ${y - 6} Q${CX} ${y} ${R + 8} ${y - 6} Q${R + 4} ${y + 34} ${CX} ${y + 34} Q${L - 4} ${y + 34} ${L - 8} ${y - 6} Z" fill="#6b1d26" ${S}/><path d="M${L - 2} ${y - 3} Q${CX} ${y + 3} ${R + 2} ${y - 3} L${R - 2} ${y + 6} Q${CX} ${y + 11} ${L + 2} ${y + 6} Z" fill="#fff"/><path d="M${CX - 14} ${y + 28} Q${CX} ${y + 18} ${CX + 14} ${y + 28} Q${CX} ${y + 34} ${CX - 14} ${y + 28} Z" fill="#d8606e"/>`;
    case 'skeptic':
      // boca de canto: linha torta, um lado puxado para baixo
      return lip(`M${L + 2} ${y - 4} Q${CX} ${y + 6} ${R + 2} ${y + 10} Q${CX} ${y + 2} ${L + 2} ${y - 4} Z`) + `<path d="M${L + 2} ${y - 4} Q${CX} ${y + 4} ${R + 2} ${y + 10}" ${S} fill="none"/>`;
    case 'wavy':
      return `<path d="M${L + 2} ${y + 4} q${w / 4} -8 ${w / 2} 0 t${w / 2} 0 t${w / 2} 0 t${w / 2} 0" ${S} fill="none"/>`;
    case 'o':
      return `<ellipse cx="${CX + 6}" cy="${y + 4}" rx="10" ry="12" fill="#6b1d26" ${S}/>`;
  }
}

export function ears(f: FaceShape, size: number, skin: string): string {
  const out: string[] = [];
  for (const side of [-1, 1] as const) {
    const e = CX + side * (halfWidth(f, 262) - 3);
    const X = (dx: number) => e + side * dx * size;
    const Y = (dy: number) => 262 + dy * size;
    const fill = `M${X(0)} ${Y(-28)} C${X(18)} ${Y(-38)} ${X(34)} ${Y(-18)} ${X(28)} ${Y(4)} C${X(24)} ${Y(22)} ${X(12)} ${Y(30)} ${X(0)} ${Y(26)} Z`;
    const rim = `M${X(0)} ${Y(-28)} C${X(18)} ${Y(-38)} ${X(34)} ${Y(-18)} ${X(28)} ${Y(4)} C${X(24)} ${Y(22)} ${X(12)} ${Y(30)} ${X(0)} ${Y(26)}`;
    out.push(`<path d="${fill}" fill="${skin}"/><path d="${rim}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${X(8)} ${Y(-14)} Q${X(20)} ${Y(-10)} ${X(16)} ${Y(8)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);
  }
  return out.join('');
}

export function featuresSvg(o: { eyes: EyeShape; brows: BrowStyle; nose: NoseStyle; mouth: MouthStyle; expr: Expr; iris: string; skin: string; browColor: string; face: FaceShape }): string {
  const e = o.expr;
  const blush = e.blush ? `<ellipse cx="${CX - 66}" cy="284" rx="18" ry="10" fill="#ff6f7d" opacity=".32"/><ellipse cx="${CX + 66}" cy="284" rx="18" ry="10" fill="#ff6f7d" opacity=".32"/>` : '';
  const crease = e.crease ? `<path d="M${CX - 9} 196 q4 10 0 20 M${CX + 9} 196 q-4 10 0 20" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>` : '';
  return [
    blush,
    `<g data-slot="mouth">${mouth(o.mouth, e.mouth)}</g>`,
    `<g data-slot="nose">${o.nose.svg}</g>`,
    `<g data-slot="eyes">${eye(-1, o.eyes, e, o.iris, o.skin)}${eye(1, o.eyes, e, o.iris, o.skin)}</g>`,
    `<g data-slot="brows">${brow(-1, o.brows, e, o.browColor)}${brow(1, o.brows, e, o.browColor)}</g>`,
    crease,
  ].join('');
}
