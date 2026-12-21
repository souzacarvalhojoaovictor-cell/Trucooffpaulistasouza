/** Monta o SVG de um personagem a partir das peças, na ordem das camadas, pintando pele/olhos/cabelo. */
import { CANVAS, LAYERS, type SlotName } from './anchors';
import { partById, PARTS, type Part, type Sex } from './parts';

/** 6 tons de pele com o peso aproximado do público (Censo 2022): claros ~43%, médios ~45%, escuros ~10%, resto variado. */
export const SKINS = [
  { id: 'claro-1', base: '#f6d3bd', shade: '#e2b39a', w: 22 },
  { id: 'claro-2', base: '#eebf9f', shade: '#d6a07f', w: 21 },
  { id: 'medio-1', base: '#d9a079', shade: '#bf845e', w: 23 },
  { id: 'medio-2', base: '#bf8358', shade: '#a26a43', w: 22 },
  { id: 'escuro-1', base: '#8f5b3a', shade: '#74472b', w: 7 },
  { id: 'escuro-2', base: '#5f3a25', shade: '#4a2c1b', w: 5 },
] as const;
/** Olhos: ~80% castanhos/escuros, ~10% mel, ~5% verdes, ~5% azuis. */
export const EYE_COLORS = [
  { id: 'castanho-escuro', c: '#3b2416', w: 50 },
  { id: 'castanho', c: '#6b4226', w: 30 },
  { id: 'mel', c: '#a8742c', w: 10 },
  { id: 'verde', c: '#5f8a4c', w: 5 },
  { id: 'azul', c: '#4f86c0', w: 5 },
] as const;
export const HAIR_COLORS = [
  { id: 'preto', c: '#1f1a18', w: 45 },
  { id: 'castanho-escuro', c: '#3e2a1e', w: 30 },
  { id: 'castanho', c: '#6a4630', w: 15 },
  { id: 'loiro', c: '#c9a05a', w: 6 },
  { id: 'ruivo', c: '#9c4a26', w: 4 },
] as const;

export interface Persona {
  sex: Exclude<Sex, 'u'>;
  skin: string;
  eyeColor: string;
  hairColor: string;
  /** id da peça em cada camada da PESSOA (o que ela veste fica à parte). */
  parts: Partial<Record<SlotName, string>>;
}

const BG = ['#2b5d4a', '#6b2f3a', '#2c4a6e', '#6a5424', '#4b3567', '#2f5f63'];

export function composeSvg(p: Persona, bgIndex = 0): string {
  const skin = SKINS.find((s) => s.id === p.skin) ?? SKINS[0];
  const eye = EYE_COLORS.find((e) => e.id === p.eyeColor)?.c ?? EYE_COLORS[0].c;
  const hair = HAIR_COLORS.find((h) => h.id === p.hairColor)?.c ?? HAIR_COLORS[0].c;
  const paint = (svg: string) => svg.replaceAll('{skin}', skin.base).replaceAll('{shade}', skin.shade).replaceAll('{eye}', eye).replaceAll('{hair}', hair);
  const layers = LAYERS.map((slot) => {
    if (slot === 'background') return `<circle cx="256" cy="256" r="256" fill="${BG[bgIndex % BG.length]}"/>`;
    const part = p.parts[slot] ? partById(p.parts[slot]!) : undefined;
    return part ? `<g data-slot="${slot}" data-part="${part.id}">${paint(part.svg)}</g>` : '';
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}" width="${CANVAS}" height="${CANVAS}"><clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath><g clip-path="url(#c)">${layers}</g></svg>`;
}

// ---------------------------------------------------------------- montagem em lote
const pick = <T extends { w: number }>(list: readonly T[], r: number): T => {
  let x = r * list.reduce((a, b) => a + b.w, 0);
  for (const it of list) if ((x -= it.w) < 0) return it;
  return list[list.length - 1];
};
const of = (slot: SlotName, sex: Persona['sex']): Part[] => PARTS.filter((p) => p.slot === slot && (p.sex === 'u' || p.sex === sex));

/** Gera N personagens diferentes (nenhuma combinação repetida), seguindo as distribuições acima. */
export function generatePersonas(n: number, rand: () => number = Math.random): Persona[] {
  const seen = new Set<string>();
  const out: Persona[] = [];
  for (let guard = 0; out.length < n && guard < n * 200; guard++) {
    const sex: Persona['sex'] = rand() < 0.5 ? 'f' : 'm';
    const one = (slot: SlotName) => {
      const l = of(slot, sex);
      return l[Math.floor(rand() * l.length)]?.id;
    };
    const parts: Persona['parts'] = { face: one('face'), ears: one('ears'), eyes: one('eyes'), brows: one('brows'), nose: one('nose'), mouth: one('mouth'), torso: 'camiseta-branca' };
    const front = one('hairFront');
    parts.hairFront = front;
    if (front === 'cabelo-longo-liso-franja') parts.hairBack = 'cabelo-longo-liso-tras';
    else if (front === 'cabelo-cacheado' && rand() < 0.4) parts.hairBack = 'cabelo-black';
    if (sex === 'm' && rand() < 0.3) parts.beard = one('beard');
    const p: Persona = { sex, skin: pick(SKINS, rand()).id, eyeColor: pick(EYE_COLORS, rand()).id, hairColor: pick(HAIR_COLORS, rand()).id, parts };
    const key = JSON.stringify(p);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
