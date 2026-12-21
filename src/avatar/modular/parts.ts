/**
 * Primeiro lote de peças de VETOR (pedido 80): rosto, olhos, sobrancelhas, nariz, boca, orelhas,
 * mais tronco básico (camiseta branca) e cabelos/barbas PROVISÓRIOS só para os exemplos.
 * Cores que o jogo pinta (nunca desenhadas): {skin} {shade} {eye} {hair} — trocadas em compose.ts.
 */
import { INK, LINE } from './anchors';
import type { SlotName } from './anchors';

export type Sex = 'm' | 'u' | 'f';
export interface Part {
  id: string;
  slot: SlotName;
  sex: Sex;
  /** SVG interno (sem <svg>), na tela de 512×512. */
  svg: string;
  /** Provisória: só para exemplos (cabelos e barbas virão da IA de imagem). */
  temp?: boolean;
}

const S = `stroke="${INK}" stroke-width="${LINE}" stroke-linecap="round" stroke-linejoin="round"`;
const T = `stroke="${INK}" stroke-width="${LINE - 2}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const mirror = (inner: string) => `${inner}<g transform="translate(512 0) scale(-1 1)">${inner}</g>`;

// ---------------------------------------------------------------- formato do rosto (com pescoço)
const neck = `<path d="M218 330 L218 402 Q256 420 294 402 L294 330 Z" fill="{shade}" ${S}/>`;
const face = (d: string) => `${neck}<path d="${d}" fill="{skin}" ${S}/>`;
const FACES: Part[] = [
  { id: 'rosto-oval', slot: 'face', sex: 'u', svg: face('M256 92 C330 92 358 150 358 222 C358 300 318 360 256 360 C194 360 154 300 154 222 C154 150 182 92 256 92 Z') },
  { id: 'rosto-redondo', slot: 'face', sex: 'u', svg: face('M256 96 C336 96 364 160 364 232 C364 306 320 352 256 352 C192 352 148 306 148 232 C148 160 176 96 256 96 Z') },
  { id: 'rosto-quadrado', slot: 'face', sex: 'm', svg: face('M256 92 C334 92 360 140 360 214 L358 286 C356 330 320 358 256 358 C192 358 156 330 154 286 L152 214 C152 140 178 92 256 92 Z') },
  { id: 'rosto-coracao', slot: 'face', sex: 'f', svg: face('M256 94 C336 94 362 150 360 214 C358 282 306 352 256 364 C206 352 154 282 152 214 C150 150 176 94 256 94 Z') },
  { id: 'rosto-longo', slot: 'face', sex: 'u', svg: face('M256 86 C324 86 352 140 352 214 C352 306 316 368 256 368 C196 368 160 306 160 214 C160 140 188 86 256 86 Z') },
];

// ---------------------------------------------------------------- orelhas (só a metade de fora do rosto)
const EARS: Part[] = [
  { id: 'orelha-redonda', slot: 'ears', sex: 'u', svg: mirror(`<path d="M158 222 C130 212 122 244 132 262 C140 278 152 282 162 276" fill="{skin}" ${S}/><path d="M146 238 C140 246 142 258 150 264" ${T}/>`) },
  { id: 'orelha-pequena', slot: 'ears', sex: 'u', svg: mirror(`<path d="M158 230 C138 224 134 248 140 260 C146 270 154 272 160 268" fill="{skin}" ${S}/>`) },
];

// ---------------------------------------------------------------- olhos ({eye} = íris)
const eye = (white: string, iris: string, lid: string) => mirror(`<g transform="translate(0 0)">${white}${iris}${lid}</g>`);
const EYES: Part[] = [
  {
    id: 'olho-amendoado', slot: 'eyes', sex: 'u',
    svg: eye('<path d="M188 228 Q214 208 240 228 Q214 244 188 228 Z" fill="#fff"/>', '<circle cx="214" cy="228" r="10" fill="{eye}"/><circle cx="214" cy="228" r="4.5" fill="#120c0c"/><circle cx="218" cy="224" r="2.6" fill="#fff"/>', `<path d="M188 228 Q214 208 240 228 Q214 244 188 228 Z" ${T}/>`),
  },
  {
    id: 'olho-redondo', slot: 'eyes', sex: 'u',
    svg: eye('<ellipse cx="214" cy="228" rx="21" ry="17" fill="#fff"/>', '<circle cx="214" cy="229" r="11" fill="{eye}"/><circle cx="214" cy="229" r="5" fill="#120c0c"/><circle cx="219" cy="224" r="3" fill="#fff"/>', `<ellipse cx="214" cy="228" rx="21" ry="17" ${T}/>`),
  },
  {
    id: 'olho-puxado', slot: 'eyes', sex: 'u',
    svg: eye('<path d="M190 230 Q214 216 240 224 Q218 240 190 230 Z" fill="#fff"/>', '<circle cx="215" cy="228" r="8.5" fill="{eye}"/><circle cx="215" cy="228" r="4" fill="#120c0c"/><circle cx="218" cy="225" r="2.2" fill="#fff"/>', `<path d="M186 230 Q214 212 244 222" ${T}/><path d="M192 232 Q216 240 238 226" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  },
  {
    id: 'olho-grande-cilios', slot: 'eyes', sex: 'f',
    svg: eye('<ellipse cx="214" cy="228" rx="22" ry="18" fill="#fff"/>', '<circle cx="214" cy="230" r="12" fill="{eye}"/><circle cx="214" cy="230" r="5.5" fill="#120c0c"/><circle cx="219" cy="225" r="3.2" fill="#fff"/>', `<path d="M192 226 Q214 204 238 222" ${S} fill="none"/><path d="M193 224 L184 218 M198 216 L192 208" ${T}/>`),
  },
  {
    id: 'olho-sereno', slot: 'eyes', sex: 'm',
    svg: eye('<path d="M190 230 Q214 214 238 230 Q214 240 190 230 Z" fill="#fff"/>', '<circle cx="214" cy="230" r="9" fill="{eye}"/><circle cx="214" cy="230" r="4" fill="#120c0c"/><circle cx="217" cy="227" r="2.2" fill="#fff"/>', `<path d="M188 228 Q214 214 240 228" ${S} fill="none"/><path d="M194 234 Q214 240 234 234" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  },
];

// ---------------------------------------------------------------- sobrancelhas ({hair})
const BROWS: Part[] = [
  { id: 'sobrancelha-reta', slot: 'brows', sex: 'm', svg: mirror('<path d="M188 198 L238 194 L238 202 L190 206 Z" fill="{hair}" stroke="{hair}" stroke-width="3" stroke-linejoin="round"/>') },
  { id: 'sobrancelha-arqueada', slot: 'brows', sex: 'f', svg: mirror('<path d="M188 202 Q212 184 240 196 Q212 192 190 206 Z" fill="{hair}" stroke="{hair}" stroke-width="3" stroke-linejoin="round"/>') },
  { id: 'sobrancelha-grossa', slot: 'brows', sex: 'u', svg: mirror('<path d="M186 200 Q212 186 240 194 L240 204 Q212 198 188 210 Z" fill="{hair}" stroke="{hair}" stroke-width="3" stroke-linejoin="round"/>') },
  { id: 'sobrancelha-fina', slot: 'brows', sex: 'u', svg: mirror('<path d="M190 202 Q214 190 238 198" stroke="{hair}" stroke-width="5" fill="none" stroke-linecap="round"/>') },
];

// ---------------------------------------------------------------- nariz
const NOSES: Part[] = [
  { id: 'nariz-botao', slot: 'nose', sex: 'u', svg: `<path d="M244 276 Q256 290 268 276" ${T}/><circle cx="246" cy="276" r="3" fill="${INK}"/><circle cx="266" cy="276" r="3" fill="${INK}"/>` },
  { id: 'nariz-reto', slot: 'nose', sex: 'm', svg: `<path d="M258 242 L262 276 Q256 284 246 280" ${T}/>` },
  { id: 'nariz-largo', slot: 'nose', sex: 'u', svg: `<path d="M240 270 Q234 286 250 286 Q256 292 262 286 Q278 286 272 270" fill="{shade}" ${T}/><path d="M256 246 L256 262" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'nariz-arrebitado', slot: 'nose', sex: 'f', svg: `<path d="M252 252 Q264 270 262 278 Q256 284 248 279" ${T}/>` },
];

// ---------------------------------------------------------------- boca
const MOUTHS: Part[] = [
  { id: 'boca-sorriso', slot: 'mouth', sex: 'u', svg: `<path d="M226 306 Q256 334 286 306" ${S} fill="none"/>` },
  { id: 'boca-sorriso-aberto', slot: 'mouth', sex: 'u', svg: `<path d="M224 304 Q256 344 288 304 Z" fill="#7a1f2b" ${S}/><path d="M232 308 L280 308 L276 316 L236 316 Z" fill="#fff"/>` },
  { id: 'boca-neutra', slot: 'mouth', sex: 'm', svg: `<path d="M234 314 Q256 318 278 312" ${S} fill="none"/>` },
  { id: 'boca-labios', slot: 'mouth', sex: 'f', svg: `<path d="M228 310 Q244 298 256 304 Q268 298 284 310 Q256 334 228 310 Z" fill="#c0505e" ${T}/><path d="M230 310 Q256 316 282 310" stroke="${INK}" stroke-width="3" fill="none"/>` },
  { id: 'boca-de-lado', slot: 'mouth', sex: 'u', svg: `<path d="M232 314 Q262 320 284 302" ${S} fill="none"/>` },
];

// ---------------------------------------------------------------- tronco: camiseta branca básica (todo personagem novo vem com ela)
const TORSO: Part[] = [
  {
    id: 'camiseta-branca', slot: 'torso', sex: 'u',
    svg: `<path d="M40 512 L52 452 C60 424 110 410 200 398 Q256 432 312 398 C402 410 452 424 460 452 L472 512 Z" fill="#f7f5f0" ${S}/><path d="M204 400 Q256 444 308 400" ${T}/><path d="M112 470 L120 512 M400 470 L392 512" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".35"/>`,
  },
];

// ---------------------------------------------------------------- PROVISÓRIOS (só para os exemplos): cabelos e barbas virão da IA
const H = `fill="{hair}" ${S}`;
const HAIR: Part[] = [
  { id: 'cabelo-curto', slot: 'hairFront', sex: 'm', temp: true, svg: `<path d="M150 210 C142 118 196 70 262 74 C330 78 370 124 362 210 C350 168 330 150 300 146 C260 158 210 150 176 140 C160 160 154 186 150 210 Z" ${H}/>` },
  { id: 'cabelo-raspado', slot: 'hairFront', sex: 'm', temp: true, svg: `<path d="M156 196 C152 120 200 86 256 86 C312 86 360 120 356 196 C340 150 306 128 256 128 C206 128 172 150 156 196 Z" fill="{hair}" opacity=".85" stroke="${INK}" stroke-width="${LINE - 3}" stroke-linejoin="round"/>` },
  { id: 'cabelo-cacheado', slot: 'hairFront', sex: 'u', temp: true, svg: `<path d="M146 214 C120 190 128 150 150 138 C140 100 184 70 214 82 C234 56 286 56 304 82 C340 70 378 104 364 140 C390 156 392 196 366 214 C352 180 336 164 300 160 C270 170 230 168 200 156 C176 166 156 186 146 214 Z" ${H}/>` },
  { id: 'cabelo-black', slot: 'hairBack', sex: 'u', temp: true, svg: `<path d="M256 34 C356 34 418 96 414 186 C412 252 380 290 358 300 L356 210 C340 160 300 140 256 140 C212 140 172 160 156 210 L154 300 C132 290 100 252 98 186 C94 96 156 34 256 34 Z" ${H}/>` },
  { id: 'cabelo-longo-liso-tras', slot: 'hairBack', sex: 'f', temp: true, svg: `<path d="M150 200 C140 110 196 72 256 72 C316 72 372 110 362 200 L374 400 C340 420 300 410 296 380 L216 380 C212 410 172 420 138 400 Z" ${H}/>` },
  { id: 'cabelo-longo-liso-franja', slot: 'hairFront', sex: 'f', temp: true, svg: `<path d="M150 222 C140 128 192 80 256 80 C322 80 370 128 362 222 C352 182 336 150 300 138 C268 160 214 170 172 166 C160 180 154 200 150 222 Z" ${H}/>` },
  { id: 'cabelo-coque', slot: 'hairFront', sex: 'f', temp: true, svg: `<circle cx="256" cy="66" r="42" ${H}/><path d="M152 206 C146 120 196 88 256 88 C316 88 366 120 360 206 C346 160 316 136 256 134 C196 136 166 160 152 206 Z" ${H}/>` },
];
const BEARDS: Part[] = [
  { id: 'barba-cheia', slot: 'beard', sex: 'm', temp: true, svg: `<path d="M156 252 C160 330 206 372 256 374 C306 372 352 330 356 252 C344 290 320 300 300 300 Q256 286 212 300 C192 300 168 290 156 252 Z M232 318 Q256 336 280 318 Q256 326 232 318 Z" fill="{hair}" fill-rule="evenodd" ${S}/>` },
  { id: 'barba-cavanhaque', slot: 'beard', sex: 'm', temp: true, svg: `<path d="M228 330 Q256 344 284 330 L280 356 Q256 370 232 356 Z" fill="{hair}" ${S}/><path d="M226 300 Q256 290 286 300 L282 306 Q256 298 230 306 Z" fill="{hair}" stroke="{hair}" stroke-width="2"/>` },
];

export const PARTS: Part[] = [...FACES, ...EARS, ...EYES, ...BROWS, ...NOSES, ...MOUTHS, ...TORSO, ...HAIR, ...BEARDS];
export const partById = (id: string) => PARTS.find((p) => p.id === id);
