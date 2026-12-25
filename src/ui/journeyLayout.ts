/**
 * Pedido 265: lugar dos marcos de estrelas no mapa da Jornada.
 * O marco nunca encosta em nó, nome ou estrela de fase: entre os lugares livres perto do trecho do caminho
 * onde ele fica, vale o que não sobrepõe nada, depois o mais afastado da linha do caminho, depois o mais perto do meio do trecho.
 */
export interface Box { x: number; y: number; w: number; h: number } // centro + tamanho, em px
export interface MilestoneIn { key: number; w: number; h: number; a: { x: number; y: number }; b: { x: number; y: number } }

const GAP = 8;
const overlap = (p: Box, q: Box) => {
  const ox = Math.min(p.x + p.w / 2, q.x + q.w / 2) - Math.max(p.x - p.w / 2, q.x - q.w / 2) + GAP;
  const oy = Math.min(p.y + p.h / 2, q.y + q.h / 2) - Math.max(p.y - p.h / 2, q.y - q.h / 2) + GAP;
  return ox > 0 && oy > 0 ? ox * oy : 0;
};
const segDist = (p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};

export function placeMilestones(width: number, obstacles: Box[], ms: MilestoneIn[]): Record<number, { x: number; y: number }> {
  const out: Record<number, { x: number; y: number }> = {};
  const taken = [...obstacles];
  for (const m of ms) {
    const mid = { x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2 };
    let best: { s: number[]; x: number; y: number } | null = null;
    for (let dy = -60; dy <= 60; dy += 10) {
      for (let x = m.w / 2 + 6; x <= width - m.w / 2 - 6; x += 6) {
        const box = { x, y: mid.y + dy, w: m.w, h: m.h };
        const ov = taken.reduce((s, o) => s + overlap(box, o), 0);
        const clear = Math.min(segDist(box, m.a, m.b), m.w / 2 + 18); // longe da linha do caminho (até um limite)
        const s = [ov, -clear, Math.abs(x - mid.x) + Math.abs(dy) * 1.5];
        if (!best || s[0] < best.s[0] || (s[0] === best.s[0] && (s[1] < best.s[1] || (s[1] === best.s[1] && s[2] < best.s[2])))) best = { s, x, y: mid.y + dy };
      }
    }
    if (best) {
      out[m.key] = { x: best.x, y: best.y };
      taken.push({ x: best.x, y: best.y, w: m.w, h: m.h });
    }
  }
  return out;
}
