/**
 * Avatares modulares (pedido 80, PREPARAÇÃO — ainda não ligado ao jogo).
 * Tela base fixa de 512×512 e âncoras fixas: toda peça é desenhada nesta mesma tela e encaixa sem ajuste.
 * Enquadramento: do começo das costelas (borda de baixo) para cima.
 */
export const CANVAS = 512;
/** Espessura única do traço preto em todas as peças (vetor e IA). */
export const LINE = 7;
export const INK = '#1b1414';

export const ANCHORS = {
  headTop: { x: 256, y: 78 },
  eyeLine: { y: 228, left: 214, right: 298 },
  browLine: { y: 196 },
  nose: { x: 256, y: 268 },
  mouth: { x: 256, y: 312 },
  chin: { x: 256, y: 356 },
  ears: { y: 250, left: 150, right: 362 },
  neck: { x: 256, top: 340, bottom: 410, halfWidth: 38 },
  shoulders: { y: 420, left: 70, right: 442 },
} as const;

/** Caixas de encaixe (x, y, largura, altura) usadas no molde, no script de importação e na validação. */
export const SLOTS = {
  hairBack: { x: 96, y: 40, w: 320, h: 360 },
  face: { x: 150, y: 90, w: 212, h: 276 },
  ears: { x: 124, y: 212, w: 264, h: 84 },
  eyes: { x: 186, y: 204, w: 140, h: 48 },
  brows: { x: 180, y: 176, w: 152, h: 36 },
  nose: { x: 232, y: 240, w: 48, h: 50 },
  mouth: { x: 216, y: 296, w: 80, h: 36 },
  hairFront: { x: 120, y: 40, w: 272, h: 200 },
  beard: { x: 160, y: 270, w: 192, h: 130 },
  makeup: { x: 170, y: 200, w: 172, h: 130 },
  glasses: { x: 166, y: 200, w: 180, h: 64 },
  hat: { x: 96, y: 0, w: 320, h: 190 },
  torso: { x: 0, y: 330, w: 512, h: 182 },
  background: { x: 0, y: 0, w: 512, h: 512 },
  frame: { x: 0, y: 0, w: 512, h: 512 },
} as const;
export type SlotName = keyof typeof SLOTS;

/** Ordem das camadas, de trás para a frente. */
export const LAYERS: SlotName[] = ['background', 'hairBack', 'torso', 'face', 'ears', 'mouth', 'nose', 'eyes', 'brows', 'hairFront', 'beard', 'makeup', 'glasses', 'hat', 'frame'];
