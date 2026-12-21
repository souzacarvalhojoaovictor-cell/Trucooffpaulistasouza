/**
 * Cabelo, barba, pescoço e tronco gerados A PARTIR DO CONTORNO do rosto (pedido 81):
 * a borda de dentro do cabelo fica dentro do rosto e a de fora fica fora, então nunca sobra vão;
 * a barba vai do contorno (por fora) até a linha das bochechas, cobrindo a mandíbula de qualquer formato.
 * Os cabelos daqui são de VETOR e provisórios (só para os exemplos); os definitivos vêm da IA de imagem.
 */
import { INK, LINE } from './anchors';
import { contour, CX, halfWidth, inside, offset, path, smooth, type FaceShape, type Pt } from './geometry';
import type { Sex } from './parts';

export interface HairStyle {
  id: string;
  name: string;
  sex: Sex;
  /** até onde as laterais descem (y) — as checagens exigem cabelo colado ao contorno até aqui */
  sideDown: number;
  /** volume para fora do contorno */
  volume: number;
  /** cachos: amplitude das ondas na borda de fora */
  curls: number;
  /** espetado: altura das pontas (borda de fora em dente de serra, sem arredondar) */
  spikes?: number;
  /** quanto as laterais entram no rosto */
  inset: number;
  /** linha da franja: y em função de x (relativo ao centro, normalizado -1…1) */
  fringe: (u: number, f: FaceShape) => number;
  /** cabelo de trás (longo); curly = borda de fora em cachos; flat = corte reto embaixo (chanel) */
  back?: { to: number; flare: number; wave: number; curly?: boolean; flat?: boolean };
}

const tri = (x: number) => Math.abs((((x % 1) + 1) % 1) - 0.5) * 2; // 1…0…1

/**
 * Banco de cabelos de vetor (pedido 82): 2 masculinos, 3 femininos, 2 neutros.
 * Os longos não fazem "V" na testa nem cobrem as bochechas: franja em arco suave e laterais
 * que só emolduram o rosto até a maçã do rosto (o resto cai por trás).
 */
export const HAIR_STYLES: HairStyle[] = [
  {
    id: 'social-repartido', name: 'Social repartido', sex: 'm', sideDown: 238, volume: 12, curls: 0, inset: 10,
    // risca do lado: a franja sobe da esquerda para a direita, com uma onda na frente
    fringe: (u, f) => f.top + 46 + 22 * (1 - u) / 2 - 10 * Math.sin((u + 1) * Math.PI) ,
  },
  {
    id: 'crespo-curto', name: 'Crespo curto', sex: 'm', sideDown: 232, volume: 13, curls: 5, inset: 12,
    // crespo baixinho, rente: linha da testa reta com pequenas ondas
    fringe: (u, f) => f.top + 40 + 5 * Math.abs(Math.sin(u * 9)),
  },
  {
    id: 'ondulado-longo', name: 'Ondulado longo', sex: 'f', sideDown: 236, volume: 12, curls: 0, inset: 8,
    // risca no meio em arco suave (sem bico): emoldura a testa e desce por trás das bochechas
    fringe: (u, f) => f.top + 30 + 58 * u * u,
    back: { to: 450, flare: 34, wave: 7 },
  },
  {
    id: 'chanel', name: 'Chanel com franja', sex: 'f', sideDown: 236, volume: 11, curls: 0, inset: 6,
    // franja reta acima das sobrancelhas; o corte reto fica na altura do queixo
    fringe: () => 176,
    back: { to: 356, flare: 10, wave: 0, flat: true },
  },
  {
    id: 'cacheado-volumoso', name: 'Cacheado volumoso', sex: 'f', sideDown: 246, volume: 30, curls: 11, inset: 12,
    fringe: (u, f) => f.top + 52 + 14 * Math.abs(Math.sin(u * 6)),
    back: { to: 336, flare: 38, wave: 0, curly: true },
  },
  {
    id: 'cacheado', name: 'Cacheado', sex: 'u', sideDown: 246, volume: 20, curls: 9, inset: 12,
    fringe: (u, f) => f.top + 54 + 10 * Math.abs(Math.sin(u * 7)),
  },
  {
    id: 'espetado', name: 'Espetado (anime)', sex: 'u', sideDown: 232, volume: 16, curls: 0, spikes: 26, inset: 10,
    // franja em mechas pontudas caindo na testa
    fringe: (u, f) => f.top + 66 + 22 * (1 - tri(u * 3 + 0.5)),
  },
];
export const hairById = (id: string) => HAIR_STYLES.find((h) => h.id === id);
export const hairCount = () => ({
  m: HAIR_STYLES.filter((h) => h.sex === 'm').length,
  u: HAIR_STYLES.filter((h) => h.sex === 'u').length,
  f: HAIR_STYLES.filter((h) => h.sex === 'f').length,
  total: HAIR_STYLES.length,
});

/**
 * Barbas (pedido 82): sólidas, com contorno. O topo fica ABAIXO da linha das bochechas (sobra pele
 * embaixo dos olhos) e a área da boca é aberta: bigode em cima, barba do queixo embaixo, e a boca
 * é desenhada por cima — sorriso, careta e boca aberta sempre aparecem.
 */
export interface BeardStyle { id: string; name: string; sex: Sex; from: number; pad: number; stubble?: boolean }
export const BEARD_STYLES: BeardStyle[] = [
  { id: 'cheia', name: 'Barba cheia', sex: 'm', from: 274, pad: 6 },
  { id: 'curta', name: 'Barba curta', sex: 'm', from: 288, pad: 2, stubble: true },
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
  const out = offset(C, (p, i) => h.volume + h.curls * Math.abs(Math.sin(i * 0.33)) + (h.spikes ? h.spikes * (1 - tri((p[0] - CX) / 46)) * (p[1] < 200 ? 1 : 0.45) : 0));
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
      const curl = h.back!.curly ? 9 * Math.abs(Math.sin(y / 11)) : 0;
      pts.push([CX + side * (wS + h.back!.flare * t + h.back!.wave * Math.sin(t * 9) + curl), y]);
    }
    return side < 0 ? pts.reverse() : pts;
  };
  const bottom: Pt[] = [];
  for (let k = 0; k <= 16; k++) {
    const x = CX + (wS + h.back.flare) * (1 - (2 * k) / 16);
    const dip = h.back.flat ? 0 : h.back.curly ? 14 * Math.abs(Math.sin((k / 16) * Math.PI * 5)) : 10 * Math.sin((k / 16) * Math.PI * 4) ** 2;
    bottom.push([x, h.back.to - dip]);
  }
  return [...down(-1), ...topL, ...topR, ...down(1), ...bottom];
}

export function beardPoly(f: FaceShape, b: BeardStyle): Pt[] {
  const C = contour(f);
  const out = offset(C, b.pad);
  const { right, left } = sides(C);
  const lower = [...right.filter((i) => C[i][1] >= b.from), ...left.filter((i) => C[i][1] >= b.from && i !== 0)].map((i) => out[i]);
  // borda de cima: desce da lateral (abaixo da bochecha) até o canto da boca e vira bigode embaixo do nariz
  const w = halfWidth(f, b.from) - 2;
  const top: Pt[] = [];
  for (let k = 0; k <= 28; k++) {
    const u = -1 + (2 * k) / 28; // esquerda → direita
    const ax = Math.abs(u);
    const y = ax > 0.42 ? b.from + ((1 - ax) / 0.58) ** 0.8 * (MOUTH_TOP - b.from) : MOUTH_TOP - 4 * (1 - ax / 0.42);
    top.push([CX + u * w, y]);
  }
  return [...lower, ...top];
}
/** Bigode vai de MOUTH_TOP até a abertura da boca; a abertura mostra pele/lábio. */
const MOUTH_TOP = 300;
export const MOUTH_HOLE = { cx: CX, cy: 326, rx: 38, ry: 17 };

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
  return `<path d="${h.spikes ? path(p) : smooth(p)}" fill="${color}" ${S}/>${lines}`;
}
export function beardSvg(f: FaceShape, b: BeardStyle, color: string, id = 'bd'): string {
  const p = beardPoly(f, b);
  const m = MOUTH_HOLE;
  const hole = `M${m.cx - m.rx} ${m.cy} A${m.rx} ${m.ry} 0 1 0 ${m.cx + m.rx} ${m.cy} A${m.rx} ${m.ry} 0 1 0 ${m.cx - m.rx} ${m.cy} Z`;
  const d = `${smooth(p)} ${hole}`;
  let tex = '';
  if (b.stubble) {
    // textura de traços curtos (mesma cor, mais clara), presa dentro da barba
    const ticks: string[] = [];
    for (let y = b.from + 6; y < f.chin + b.pad; y += 9)
      for (let x = CX - 140; x < CX + 140; x += 10) {
        const jx = x + ((y * 7) % 5) - 2;
        if (inside([jx, y], p) && !inside([jx, y], [[m.cx - m.rx, m.cy - m.ry], [m.cx + m.rx, m.cy - m.ry], [m.cx + m.rx, m.cy + m.ry], [m.cx - m.rx, m.cy + m.ry]]))
          ticks.push(`M${jx} ${y}l${(x % 3) - 1} 5`);
      }
    tex = `<path d="${ticks.join('')}" stroke="${lighten(color, 0.35)}" stroke-width="2.6" stroke-linecap="round" clip-path="url(#${id})"/>`;
  }
  return `<defs><clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath></defs><path d="${d}" fill="${color}" fill-rule="evenodd" ${S}/>${tex}`;
}
const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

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
