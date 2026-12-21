// Molde dos avatares modulares (pedido 81): npx vite-node scripts/gerar-molde-avatar.ts <molde.svg> <molde-limpo.svg> <contornos.json>
// Mostra os 5 formatos de rosto sobrepostos com as âncoras de contorno (topo, têmporas, bochechas, mandíbula, queixo)
// e as caixas de olhos/sobrancelhas/nariz/boca. O limpo traz só o rosto oval (base para a IA de imagem).
import { writeFileSync } from 'fs';
import { ANCHORS as A, SLOTS } from '../src/avatar/modular/anchors';
import { contour, CONTOUR_Y, CX, FACES, halfWidth, smooth } from '../src/avatar/modular/geometry';
import { NECK } from '../src/avatar/modular/hair';
const COL: Record<string, string> = { redondo: '#ef4444', oval: '#111827', longo: '#2563eb', quadrado: '#16a34a', coracao: '#c026d3' };
const ghost = `<path d="M34 512 L46 462 C54 434 104 420 198 394 Q256 470 314 394 C408 420 458 434 466 462 L478 512 Z" fill="#eee9e1"/><rect x="${CX - NECK.half}" y="300" width="${NECK.half * 2}" height="100" fill="#efe6dc"/>`;
const faces = FACES.map((f) => `<path d="${smooth(contour(f, 4))}" fill="none" stroke="${COL[f.id]}" stroke-width="${f.id === 'oval' ? 3 : 2}" ${f.id === 'oval' ? '' : 'stroke-dasharray="7 4"'}/>`).join('');
const dots = FACES.flatMap((f) => [f.top, CONTOUR_Y.temples, CONTOUR_Y.cheeks, CONTOUR_Y.jaw, f.chin].map((y) => {
  const w = halfWidth(f, y);
  return `<circle cx="${CX + w}" cy="${y}" r="3.5" fill="${COL[f.id]}"/><circle cx="${CX - w}" cy="${y}" r="3.5" fill="${COL[f.id]}"/>`;
})).join('');
const line = (y: number, label: string, op = 0.35) => `<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="#111" stroke-width="1" opacity="${op}"/><text x="508" y="${y - 3}" font-size="10" text-anchor="end" font-family="sans-serif" fill="#111" opacity=".75">${label}</text>`;
const lines = [line(CONTOUR_Y.temples, 'têmporas', 0.5), line(CONTOUR_Y.cheeks, 'bochechas', 0.5), line(CONTOUR_Y.jaw, 'mandíbula', 0.5), line(A.eyeLine.y, 'olhos', 0.2), `<line x1="256" y1="0" x2="256" y2="512" stroke="#111" opacity=".2"/>`].join('');
const box = (k: keyof typeof SLOTS, c: string, n: string) => { const b = SLOTS[k]; return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="4 3" opacity=".8"/><text x="${b.x + 3}" y="${b.y + 10}" font-size="9" font-family="sans-serif" font-weight="700" fill="${c}">${n}</text>`; };
const boxes = box('eyes', '#0ea5e9', 'olhos') + box('brows', '#22c55e', 'sobrancelhas') + box('nose', '#f59e0b', 'nariz') + box('mouth', '#ef4444', 'boca');
const legend = FACES.map((f, i) => `<rect x="8" y="${10 + i * 16}" width="12" height="4" fill="${COL[f.id]}"/><text x="25" y="${16 + i * 16}" font-size="11" font-family="sans-serif" font-weight="700" fill="${COL[f.id]}">${f.name} (${f.top}–${f.chin})</text>`).join('');
writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#fff"/>${ghost}${lines}${faces}${dots}${boxes}${legend}</svg>`);
const oval = FACES.find((f) => f.id === 'oval')!;
writeFileSync(process.argv[3], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#fff"/>${ghost}<path d="${smooth(contour(oval, 4))}" fill="#f3ece4" stroke="#c9c0b4" stroke-width="7"/></svg>`);
// âncoras numéricas (para o importador/IA): meia-largura de cada formato nas alturas-chave
const json = Object.fromEntries(FACES.map((f) => [f.id, { topo: f.top, queixo: f.chin, ...Object.fromEntries(Object.entries(CONTOUR_Y).map(([k, y]) => [k, { y, meiaLargura: Math.round(halfWidth(f, y)) }])) }]));
writeFileSync(process.argv[4], JSON.stringify(json, null, 2) + '\n');
