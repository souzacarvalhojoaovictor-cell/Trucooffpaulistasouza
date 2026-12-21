// Gera o molde dos avatares modulares: npx vite-node scripts/gerar-molde-avatar.ts <molde.svg> <molde-limpo.svg> (depois converter para PNG).
import { writeFileSync } from 'fs';
import { ANCHORS as A, SLOTS } from '../src/avatar/modular/anchors';
import { partById } from '../src/avatar/modular/parts';
const paint = (s: string) => s.replaceAll('{skin}', '#f3ece4').replaceAll('{shade}', '#e6dccf').replaceAll('{eye}', '#c9c0b4').replaceAll('{hair}', '#c9c0b4');
const ghost = ['camiseta-branca', 'rosto-oval', 'orelha-redonda', 'olho-amendoado', 'sobrancelha-fina', 'nariz-reto', 'boca-neutra'].map((id) => paint(partById(id)!.svg)).join('');
const col: Record<string, string> = { hairBack: '#8a5cf6', face: '#9ca3af', ears: '#14b8a6', eyes: '#0ea5e9', brows: '#22c55e', nose: '#f59e0b', mouth: '#ef4444', hairFront: '#a855f7', beard: '#78350f', makeup: '#ec4899', glasses: '#2563eb', hat: '#dc2626', torso: '#64748b' };
const PT: Record<string, [string, 'tl' | 'tr' | 'bl' | 'br']> = { hairBack: ['cabelo de trás', 'br'], face: ['rosto', 'tl'], ears: ['orelhas', 'bl'], eyes: ['olhos', 'br'], brows: ['sobrancelhas', 'tl'], nose: ['nariz', 'tr'], mouth: ['boca', 'br'], hairFront: ['cabelo da frente', 'tr'], beard: ['barba', 'bl'], makeup: ['maquiagem', 'bl'], glasses: ['óculos', 'tr'], hat: ['chapéu', 'tl'], torso: ['tronco/roupa', 'tl'] };
const boxes = Object.entries(SLOTS).filter(([k]) => col[k]).map(([k, b]) => {
  const [name, at] = PT[k];
  const x = at.endsWith('l') ? b.x + 4 : b.x + b.w - 4;
  const y = at.startsWith('t') ? b.y + 12 : b.y + b.h - 4;
  return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${col[k]}" stroke-width="2" stroke-dasharray="6 4"/><text x="${x}" y="${y}" text-anchor="${at.endsWith('l') ? 'start' : 'end'}" font-size="10" font-weight="700" font-family="sans-serif" fill="${col[k]}" paint-order="stroke" stroke="#fff" stroke-width="3">${name}</text>`;
}).join('');
const line = (y: number, label: string) => `<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="#111" stroke-width="1" opacity=".35"/><text x="506" y="${y - 3}" font-size="10" text-anchor="end" font-family="sans-serif" fill="#111" opacity=".7">${label}</text>`;
const lines = [line(A.headTop.y, 'topo da cabeça'), line(A.browLine.y, 'sobrancelhas'), line(A.eyeLine.y, 'linha dos olhos'), line(A.nose.y, 'nariz'), line(A.mouth.y, 'boca'), line(A.chin.y, 'queixo'), line(A.shoulders.y, 'ombros'), `<line x1="256" y1="0" x2="256" y2="512" stroke="#111" opacity=".25"/>`].join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#ffffff"/>${ghost}${lines}${boxes}</svg>`;
writeFileSync(process.argv[2], svg);
// versão limpa (sem caixas), para anexar na IA de imagem
writeFileSync(process.argv[3], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#ffffff"/>${ghost}</svg>`);
