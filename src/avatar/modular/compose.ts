/** Monta o SVG de um personagem (pessoa + o que veste) na ordem das camadas, pintando pele/olhos/cabelo. */
import { CANVAS } from './anchors';
import { faceById, FACES } from './geometry';
import { BROW_STYLES, EAR_STYLES, EXPRESSIONS, EYE_SHAPES, featuresSvg, MOUTH_STYLES, NOSES, PERSONALITIES, ears, type ExprId } from './features';
import { BEARD_STYLES, beardById, beardSvg, faceSvg, HAIR_STYLES, hairBackSvg, hairById, hairFrontPoly, hairFrontSvg, neckSvg, torsoSvg } from './hair';
import { SYMBOL_OF, sweatSvg, symbolSvg } from './symbols';
import { wearById, type WearItem } from './wear';
import type { Sex } from './parts';

/** 6 tons de pele (Censo 2022): claros ~43%, médios ~45%, escuros ~12%. A sombra é sempre proporcional ao tom. */
export const SKINS = [
  { id: 'claro-1', base: '#f6d3bd', shade: '#e8bba2', w: 22 },
  { id: 'claro-2', base: '#eebf9f', shade: '#dfa98a', w: 21 },
  { id: 'medio-1', base: '#d9a079', shade: '#c88d68', w: 23 },
  { id: 'medio-2', base: '#bf8358', shade: '#ad744c', w: 22 },
  { id: 'escuro-1', base: '#8f5b3a', shade: '#825233', w: 7 },
  { id: 'escuro-2', base: '#64402a', shade: '#5a3925', w: 5 },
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
  { id: 'preto', c: '#211b19', w: 45 },
  { id: 'castanho-escuro', c: '#3e2a1e', w: 30 },
  { id: 'castanho', c: '#6a4630', w: 15 },
  { id: 'loiro', c: '#c9a05a', w: 6 },
  { id: 'ruivo', c: '#9c4a26', w: 4 },
] as const;

export interface Persona {
  name: string;
  sex: Exclude<Sex, 'u'>;
  skin: string;
  eyeColor: string;
  hairColor: string;
  face: string;
  eyes: string;
  brows: string;
  nose: string;
  mouth: string;
  ears: string;
  hair: string;
  beard?: string;
  /** cara padrão fixa (combina com o nome) */
  expr: ExprId;
}

const BG = ['#2b5d4a', '#6b2f3a', '#2c4a6e', '#6a5424', '#4b3567', '#2f5f63', '#5a3b22', '#3a3f6e'];
let seq = 0;

const darken = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * (1 - k)).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

export function composeSvg(p: Persona, opts: { expr?: ExprId; bg?: number; wear?: string[]; symbol?: boolean } = {}): string {
  const worn = (opts.wear ?? []).map((w) => wearById(w)).filter((w): w is WearItem => !!w);
  const slot = (k: WearItem['slot']) => worn.find((w) => w.slot === k);
  const skin = SKINS.find((s) => s.id === p.skin) ?? SKINS[0];
  const iris = EYE_COLORS.find((e) => e.id === p.eyeColor)?.c ?? EYE_COLORS[0].c;
  const hairC = HAIR_COLORS.find((h) => h.id === p.hairColor)?.c ?? HAIR_COLORS[0].c;
  const face = faceById(p.face);
  const hair = hairById(p.hair);
  const beard = p.beard ? beardById(p.beard) : undefined;
  const id = `av${++seq}`;
  const exprId = opts.expr ?? p.expr;
  const hairTop = hair ? Math.min(...hairFrontPoly(face, hair).map((q) => q[1])) : face.top;
  const fundo = slot('fundo');
  const sym = opts.symbol ? SYMBOL_OF[exprId] : undefined;
  const layers = [
    fundo?.bg
      ? `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${fundo.bg[0]}"/><stop offset="1" stop-color="${fundo.bg[1]}"/></linearGradient></defs><circle cx="256" cy="256" r="256" fill="url(#${id}g)"/>`
      : `<circle cx="256" cy="256" r="256" fill="${BG[(opts.bg ?? 0) % BG.length]}"/>`,
    hair ? `<g data-slot="hairBack">${hairBackSvg(face, hair, hairC)}</g>` : '',
    `<g data-slot="torso">${slot('roupa')?.svg(face, hairTop) ?? torsoSvg()}</g>`,
    `<g data-slot="neck">${neckSvg(face, skin.base, skin.shade, `${id}n`)}</g>`,
    `<g data-slot="face">${faceSvg(face, skin.base)}</g>`,
    `<g data-slot="ears">${ears(face, EAR_STYLES.find((e) => e.id === p.ears)?.size ?? 1, skin.base)}${slot('brinco')?.svg(face, hairTop) ?? ''}</g>`,
    featuresSvg({
      eyes: EYE_SHAPES.find((e) => e.id === p.eyes) ?? EYE_SHAPES[0],
      brows: BROW_STYLES.find((b) => b.id === p.brows) ?? BROW_STYLES[0],
      nose: { ...(NOSES.find((n) => n.id === p.nose) ?? NOSES[0]) },
      mouth: MOUTH_STYLES.find((m) => m.id === p.mouth) ?? MOUTH_STYLES[0],
      expr: EXPRESSIONS[exprId],
      iris,
      skin: skin.base,
      browColor: darken(hairC, 0.15),
      face,
    }).replaceAll('{shade}', skin.shade).replaceAll('#b8475a', slot('maquiagem')?.lip ?? '#b8475a'),
    slot('maquiagem') ? `<g data-slot="makeup">${slot('maquiagem')!.svg(face, hairTop)}</g>` : '',
    hair ? `<g data-slot="hairFront">${hairFrontSvg(face, hair, hairC)}</g>` : '',
    beard ? `<g data-slot="beard">${beardSvg(face, beard, hairC)}</g>` : '',
    slot('oculos') ? `<g data-slot="glasses">${slot('oculos')!.svg(face, hairTop)}</g>` : '',
    slot('chapeu') ? `<g data-slot="hat">${slot('chapeu')!.svg(face, hairTop)}</g>` : '',
    // pedido 82: a gota do "correu" fica por cima de tudo (nunca atrás do cabelo); símbolo de mangá opcional, fora do rosto
    (EXPRESSIONS[exprId] as { sweat?: boolean }).sweat ? sweatSvg() : '',
    sym ? symbolSvg(sym) : '',
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}" width="${CANVAS}" height="${CANVAS}"><defs><clipPath id="${id}c"><circle cx="256" cy="256" r="256"/></clipPath></defs><g clip-path="url(#${id}c)">${layers}</g></svg>`;
}

// ---------------------------------------------------------------- montagem em lote
const pick = <T extends { w: number }>(list: readonly T[], r: number): T => {
  let x = r * list.reduce((a, b) => a + b.w, 0);
  for (const it of list) if ((x -= it.w) < 0) return it;
  return list[list.length - 1];
};
const NAMES = {
  f: { malandro: 'Rita Malandra', desconfiado: 'Dona Cida', convencido: 'Madame Lu', sorridente: 'Bia Risonha', serio: 'Tia Zefa' },
  m: { malandro: 'Juca Malandro', desconfiado: 'Seu Zé', convencido: 'Doutor Rui', sorridente: 'Kauã', serio: 'Tonhão' },
} as const;

/** Gera N personagens diferentes (nenhuma combinação repetida), seguindo as distribuições acima. */
export function generatePersonas(n: number, rand: () => number = Math.random): Persona[] {
  const seen = new Set<string>();
  const out: Persona[] = [];
  const one = <T extends { id: string; sex: Sex }>(l: readonly T[], sex: Sex) => {
    const ok = l.filter((x) => x.sex === 'u' || x.sex === sex);
    return ok[Math.floor(rand() * ok.length)].id;
  };
  for (let guard = 0; out.length < n && guard < n * 200; guard++) {
    const sex: Persona['sex'] = rand() < 0.5 ? 'f' : 'm';
    const expr = PERSONALITIES[Math.floor(rand() * PERSONALITIES.length)];
    const p: Persona = {
      name: NAMES[sex][expr],
      sex,
      expr,
      skin: pick(SKINS, rand()).id,
      eyeColor: pick(EYE_COLORS, rand()).id,
      hairColor: pick(HAIR_COLORS, rand()).id,
      face: FACES[Math.floor(rand() * FACES.length)].id,
      eyes: one(EYE_SHAPES, sex),
      brows: one(BROW_STYLES, sex),
      nose: one(NOSES, sex),
      mouth: one(MOUTH_STYLES, sex),
      ears: one(EAR_STYLES, sex),
      hair: one(HAIR_STYLES, sex),
      ...(sex === 'm' && rand() < 0.35 ? { beard: one(BEARD_STYLES, sex) } : {}),
    };
    const key = JSON.stringify({ ...p, name: '' });
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
