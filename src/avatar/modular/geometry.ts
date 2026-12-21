/**
 * Geometria dos avatares modulares (pedido 81): cada formato de rosto define o próprio CONTORNO
 * (topo, têmporas, bochechas, mandíbula, queixo). Cabelo, barba, orelhas e pescoço são gerados a
 * partir desse contorno, então encaixam em qualquer formato sem vão.
 */
export type Pt = [number, number];
export const CX = 256;

export interface FaceShape {
  id: string;
  name: string;
  top: number;
  chin: number;
  /** meia-largura nas âncoras de contorno (y → meia-largura), de cima para baixo */
  keys: Pt[];
  /** queixo: 2 = redondo, < 2 = mais pontudo, > 2 = mais reto */
  chinPow: number;
}

/** Âncoras de contorno (y) usadas no molde e nas checagens. */
export const CONTOUR_Y = { temples: 196, cheeks: 258, jaw: 318 } as const;

export const FACES: FaceShape[] = [
  { id: 'redondo', name: 'Redondo', top: 98, chin: 350, keys: [[132, 86], [196, 116], [258, 122], [300, 112], [326, 88]], chinPow: 2 },
  { id: 'oval', name: 'Oval', top: 88, chin: 362, keys: [[130, 82], [196, 98], [258, 100], [306, 88], [338, 58]], chinPow: 2 },
  { id: 'longo', name: 'Longo', top: 72, chin: 374, keys: [[116, 72], [196, 86], [258, 86], [318, 82], [348, 54]], chinPow: 1.8 },
  { id: 'quadrado', name: 'Quadrado', top: 90, chin: 356, keys: [[118, 96], [196, 110], [258, 112], [318, 110], [340, 96]], chinPow: 3.2 },
  { id: 'coracao', name: 'Coração', top: 88, chin: 366, keys: [[124, 98], [196, 118], [258, 106], [306, 72], [338, 36]], chinPow: 1.3 },
];
export const faceById = (id: string) => FACES.find((f) => f.id === id) ?? FACES[1];

/** Meia-largura do rosto na altura y (0 fora do rosto). */
export function halfWidth(f: FaceShape, y: number): number {
  if (y <= f.top || y >= f.chin) return 0;
  const k = f.keys;
  const [y0, w0] = k[0];
  if (y < y0) return w0 * Math.sqrt(1 - ((y0 - y) / (y0 - f.top)) ** 2); // calota do topo
  const [yn, wn] = k[k.length - 1];
  if (y > yn) return wn * Math.pow(Math.max(0, 1 - ((y - yn) / (f.chin - yn)) ** f.chinPow), 1 / f.chinPow); // queixo
  for (let i = 0; i < k.length - 1; i++) {
    const [ya, wa] = k[i];
    const [yb, wb] = k[i + 1];
    if (y >= ya && y <= yb) {
      const t = (y - ya) / (yb - ya);
      const s = t * t * (3 - 2 * t); // suave
      return wa + (wb - wa) * s;
    }
  }
  return wn;
}

/** Contorno fechado (sentido horário a partir do topo), denso o bastante para desenhar e checar. */
export function contour(f: FaceShape, step = 2): Pt[] {
  const right: Pt[] = [];
  for (let y = f.top; y <= f.chin; y += step) right.push([CX + halfWidth(f, y), y]);
  right.push([CX, f.chin]);
  const left = right.slice(1, -1).reverse().map(([x, y]) => [2 * CX - x, y] as Pt);
  return [[CX, f.top], ...right.slice(1), ...left];
}

/** Desloca um polígono ao longo das normais (d > 0 para fora). */
export function offset(poly: Pt[], d: number | ((p: Pt, i: number) => number)): Pt[] {
  const n = poly.length;
  // orientação: área com sinal
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % n];
    area += x1 * y2 - x2 * y1;
  }
  const sgn = area > 0 ? 1 : -1;
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n];
    const b = poly[(i + 1) % n];
    let nx = b[1] - a[1];
    let ny = -(b[0] - a[0]);
    const len = Math.hypot(nx, ny) || 1;
    nx = (nx / len) * sgn;
    ny = (ny / len) * sgn;
    const dd = typeof d === 'number' ? d : d(p, i);
    return [p[0] + nx * dd, p[1] + ny * dd];
  });
}

export function inside(pt: Pt, poly: Pt[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export const path = (poly: Pt[], close = true) => 'M' + poly.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + (close ? ' Z' : '');
/** Caminho suave (Catmull-Rom) por pontos; bom para traço bonito. */
export function smooth(poly: Pt[], close = true): string {
  const n = poly.length;
  if (n < 3) return path(poly, close);
  const P = (i: number) => (close ? poly[(i + n) % n] : poly[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(0)[0].toFixed(1)} ${P(0)[1].toFixed(1)}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (close ? ' Z' : '');
}
