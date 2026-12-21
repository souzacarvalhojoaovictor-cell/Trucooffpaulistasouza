/**
 * Cabelo, barba, pescoço e tronco gerados A PARTIR DO CONTORNO do rosto (pedido 81):
 * a borda de dentro do cabelo fica dentro do rosto e a de fora fica fora, então nunca sobra vão;
 * a barba vai do contorno (por fora) até a linha das bochechas, cobrindo a mandíbula de qualquer formato.
 * Os cabelos daqui são de VETOR e provisórios (só para os exemplos); os definitivos vêm da IA de imagem.
 */
import { INK, LINE } from './anchors';
import { contour, CX, halfWidth, offset, smooth, type FaceShape, type Pt } from './geometry';
import type { Sex } from './parts';

export interface HairStyle {
  id: string;
  sex: Sex;
  /** até onde as laterais descem (y) — as checagens exigem cabelo colado ao contorno até aqui */
  sideDown: number;
  /** volume para fora do contorno */
  volume: number;
  /** cachos: amplitude das ondas na borda de fora */
  curls: number;
  /** quanto as laterais entram no rosto */
  inset: number;
  /** linha da franja: y em função de x (relativo ao centro, normalizado -1…1) */
  fringe: (u: number, f: FaceShape) => number;
  /** cabelo de trás (longo) */
  back?: { to: number; flare: number; wave: number };
}

export const HAIR_STYLES: HairStyle[] = [
  {
    id: 'social-repartido', sex: 'm', sideDown: 238, volume: 12, curls: 0, inset: 10,
    // risca do lado: a franja sobe da esquerda para a direita, com uma onda na frente
    fringe: (u, f) => f.top + 46 + 22 * (1 - u) / 2 - 10 * Math.sin((u + 1) * Math.PI) ,
  },
  {
    id: 'ondulado-longo', sex: 'f', sideDown: 300, volume: 12, curls: 3, inset: 18,
    // risca no meio: cai em curva para os lados
    fringe: (u, f) => f.top + 20 + 150 * Math.pow(Math.abs(u), 1.6),
    back: { to: 450, flare: 34, wave: 7 },
  },
  {
    id: 'cacheado', sex: 'u', sideDown: 246, volume: 20, curls: 9, inset: 12,
    fringe: (u, f) => f.top + 54 + 10 * Math.abs(Math.sin(u * 7)),
  },
];
export const hairById = (id: string) => HAIR_STYLES.find((h) => h.id === id);

export interface BeardStyle { id: string; sex: Sex; from: number; opacity: number }
export const BEARD_STYLES: BeardStyle[] = [
  { id: 'cheia', sex: 'm', from: 248, opacity: 1 },
  { id: 'curta', sex: 'm', from: 262, opacity: 0.55 },
];
export const beardById = (id: string) => BEARD_STYLES.find((b) => b.id === id);

// ---------------------------------------------------------------- polígonos (usados no desenho e nas checagens)
/** Índices do contorno: lado direito (y crescente) e esquerdo (y decrescente). */
function sides(C: Pt[]) {
  const chin = C.findIndex((p, i) => i > 0 && p[0] === CX);
  const right = C.slice(0, chin + 1).map((_, i) => i);
  const left = C.slice(chin).map((_, i) => i + chin).concat([0]);
  return { right, left };
}

export function hairFrontPoly(f: FaceShape, h: HairStyle): Pt[] {
  const C = contour(f);
  const out = offset(C, (_p, i) => h.volume + h.curls * Math.abs(Math.sin(i * 0.33)));
  const inn = offset(C, -h.inset);
  const { right, left } = sides(C);
  // y onde a franja encontra as laterais (pontas da franja)
  const yEdge = h.fringe(1, f);
  const yEdgeL = h.fringe(-1, f);
  const outerL = left.filter((i) => C[i][1] <= h.sideDown).map((i) => out[i]);
  const outerR = right.filter((i) => C[i][1] <= h.sideDown).map((i) => out[i]);
  const innerR = right.filter((i) => C[i][1] >= Math.min(yEdge, h.sideDown) && C[i][1] <= h.sideDown).reverse().map((i) => inn[i]);
  const innerL = left.filter((i) => C[i][1] >= Math.min(yEdgeL, h.sideDown) && C[i][1] <= h.sideDown).reverse().map((i) => inn[i]);
  const fr: Pt[] = [];
  for (let k = 0; k <= 40; k++) {
    const u = 1 - (2 * k) / 40; // direita → esquerda
    const y = h.fringe(u, f);
    const w = Math.max(0, halfWidth(f, y) - h.inset);
    fr.push([CX + u * w, y]);
  }
  // borda de fora: esquerda (de baixo para cima) → topo → direita (de cima para baixo); volta por dentro
  return [...outerL, ...outerR, ...innerR, ...fr, ...innerL];
}

export function hairBackPoly(f: FaceShape, h: HairStyle): Pt[] | null {
  if (!h.back) return null;
  const C = contour(f);
  const out = offset(C, h.volume + 2);
  const { right, left } = sides(C);
  const yS = 250;
  const topL = left.filter((i) => C[i][1] <= yS).map((i) => out[i]);
  const topR = right.filter((i) => C[i][1] <= yS).map((i) => out[i]);
  const wS = halfWidth(f, yS) + h.volume + 2;
  const down = (side: -1 | 1): Pt[] => {
    const pts: Pt[] = [];
    for (let y = yS; y <= h.back!.to; y += 6) {
      const t = (y - yS) / (h.back!.to - yS);
      pts.push([CX + side * (wS + h.back!.flare * t + h.back!.wave * Math.sin(t * 9)), y]);
    }
    return side < 0 ? pts.reverse() : pts;
  };
  const bottom: Pt[] = [];
  for (let k = 0; k <= 16; k++) {
    const x = CX + (wS + h.back.flare) * (1 - (2 * k) / 16);
    bottom.push([x, h.back.to - 10 * Math.sin((k / 16) * Math.PI * 4) ** 2]);
  }
  return [...down(-1), ...topL, ...topR, ...down(1), ...bottom];
}

export function beardPoly(f: FaceShape, b: BeardStyle): Pt[] {
  const C = contour(f);
  const out = offset(C, 5);
  const { right, left } = sides(C);
  const lower = [...right.filter((i) => C[i][1] >= b.from), ...left.filter((i) => C[i][1] >= b.from && i !== 0)].map((i) => out[i]);
  // linha das bochechas e bigode, por dentro do rosto
  const w = halfWidth(f, b.from) - 4;
  const cheek: Pt[] = [];
  for (let k = 0; k <= 24; k++) {
    const u = -1 + (2 * k) / 24; // esquerda → direita
    const ax = Math.abs(u);
    const x = CX + u * w;
    // desce das bochechas até o canto da boca e sobe no bigode embaixo do nariz
    const y = b.from + (ax > 0.45 ? (1 - ax) / 0.55 * 34 : 34 - (0.45 - ax) / 0.45 * 10);
    cheek.push([x, y]);
  }
  return [...lower, ...cheek];
}
export const MOUTH_HOLE = { cx: CX, cy: 322, rx: 34, ry: 16 };

// ---------------------------------------------------------------- desenho
const S = `stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" stroke-linecap="round"`;

export function hairBackSvg(f: FaceShape, h: HairStyle, color: string): string {
  const p = hairBackPoly(f, h);
  return p ? `<path d="${smooth(p)}" fill="${color}" ${S}/>` : '';
}
export function hairFrontSvg(f: FaceShape, h: HairStyle, color: string): string {
  const p = hairFrontPoly(f, h);
  // mechas: curvas paralelas ao contorno, dentro do cabelo
  const C = contour(f);
  const mid = offset(C, h.volume * 0.35);
  const { right, left } = sides(C);
  const top = f.top + 6;
  const strands: string[] = [];
  const sel = (side: number[], lo: number, hi: number) => side.filter((i) => C[i][1] >= lo && C[i][1] <= hi).map((i) => mid[i]);
  if (h.curls < 5) {
    strands.push(smooth(sel(right, top + 4, Math.min(h.sideDown - 14, top + 90)), false));
    strands.push(smooth(sel(left, top + 20, Math.min(h.sideDown - 14, top + 110)).reverse(), false));
  } else {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.15 + (0.7 * k) / 6);
      const x = CX - Math.cos(a) * (halfWidth(f, f.top + 40) * 0.8);
      const y = f.top + 10 - Math.sin(a) * 4;
      strands.push(`M${x - 8} ${y + 10} q8 -14 16 0`);
    }
  }
  const lines = strands.filter((d) => d.length > 10).map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".45"/>`).join('');
  return `<path d="${smooth(p)}" fill="${color}" ${S}/>${lines}`;
}
export function beardSvg(f: FaceShape, b: BeardStyle, color: string): string {
  const p = beardPoly(f, b);
  const m = MOUTH_HOLE;
  const hole = `M${m.cx - m.rx} ${m.cy} A${m.rx} ${m.ry} 0 1 0 ${m.cx + m.rx} ${m.cy} A${m.rx} ${m.ry} 0 1 0 ${m.cx - m.rx} ${m.cy} Z`;
  return `<path d="${smooth(p)} ${hole}" fill="${color}" fill-rule="evenodd" fill-opacity="${b.opacity}" ${S} stroke-opacity="${b.opacity < 1 ? 0.5 : 1}"/>`;
}

/** Pescoço mais curto e mais largo; a base segue a gola (fica por cima da roupa sem esconder a gola). */
export const NECK = { half: 52, collarY: 400, dip: 30 };
export function neckSvg(f: FaceShape, skin: string, shade: string, id: string): string {
  const n = NECK;
  const top = f.chin - 60;
  const d = `M${CX - n.half} ${top} L${CX - n.half} ${n.collarY} Q${CX} ${n.collarY + n.dip * 2} ${CX + n.half} ${n.collarY} L${CX + n.half} ${top} Z`;
  // sombra do queixo: o contorno de baixo do rosto deslocado para baixo, recortado no pescoço
  const C = contour(f).filter((p) => p[1] > f.chin - 40);
  const sh = C.map(([x, y]) => [x, y + 14] as Pt).sort((a, b) => a[0] - b[0]);
  const shadow = `M${sh[0][0]} ${f.chin - 40} ${sh.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} L${sh[sh.length - 1][0]} ${f.chin - 40} Z`;
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${skin}" ${S}/><path d="${shadow}" fill="${shade}" clip-path="url(#${id})"/><path d="M${CX - n.half} ${n.collarY} Q${CX} ${n.collarY + n.dip * 2} ${CX + n.half} ${n.collarY}" fill="none" ${S}/>`;
}
export function torsoSvg(): string {
  const n = NECK;
  return `<path d="M34 512 L46 462 C54 434 104 420 ${CX - n.half - 6} ${n.collarY - 6} Q${CX} ${n.collarY + n.dip * 2 + 10} ${CX + n.half + 6} ${n.collarY - 6} C${512 - 104} 420 ${512 - 54} 434 ${512 - 46} 462 L${512 - 34} 512 Z" fill="#f7f5f0" ${S}/><path d="M110 476 L118 512 M402 476 L394 512" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".3"/>`;
}
export function faceSvg(f: FaceShape, skin: string): string {
  return `<path d="${smooth(contour(f, 4))}" fill="${skin}" ${S}/>`;
}
