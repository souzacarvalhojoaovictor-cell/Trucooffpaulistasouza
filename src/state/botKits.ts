/**
 * Pedido 211: kits completos dos chefões e rivais (manilha, verso, frente, naipes, mesa, placar,
 * grito, sinal e frases), sempre com itens que existem no catálogo. Nunca entram míticos de conquista
 * (só quem conquistou tem) nem Fundador/Primeira Dama. Itens de evento nos bots só durante o evento.
 */
import type { BotLook } from './cosmetics';

export type BotKit = Omit<Partial<BotLook>, 'avatar' | 'frame' | 'nameFx'>;
const K = (kit: string, back: string, front: string, suits: string, table: string, board: string, shout: string, signal: string, phrases?: string[]): BotKit => ({
  kit, kitMap: kit === 'kit:classico' ? null : [0, 1, 2, 3], back, front, suits, table, board, shout, signal, ...(phrases ? { phrases } : {}),
});

/** Chefões da Jornada (Mundo 1 boteco → 5 lendas) e do evento. */
export const BOSS_KITS: Record<string, BotKit> = {
  'ze-do-zap': K('kit:bichos', 'back:madeira', 'front:classica', 'suits:classicos', 'table:bar', 'board:madeira', 'shout:boteco', 'signal:tampinha', ['phrases:boteco']),
  valdir: K('kit:fichas', 'back:verde', 'front:marfim', 'suits:vinho', 'table:bar', 'board:lousa', 'shout:giz', 'signal:giz', ['phrases:boteco']),
  'dona-rosa': K('kit:medieval', 'back:vinho', 'front:real', 'suits:vinho', 'table:veludo', 'board:bilhar', 'shout:faisca', 'signal:ficha-vermelha', ['phrases:realeza']),
  barao: K('kit:realeza', 'back:ouro', 'front:realeza', 'suits:realeza', 'table:esmeralda', 'board:realeza', 'shout:realeza', 'signal:ouro', ['phrases:realeza']),
  'madame-roleta': K('kit:lobisomem', 'back:lava', 'front:deco', 'suits:deco', 'table:cassino', 'board:vegas', 'shout:fichas', 'signal:brasa', ['phrases:provocacao']),
  coringa: K('kit:ninja', 'back:naipes', 'front:holo', 'suits:neon', 'table:cassino', 'board:cassino', 'shout:arena', 'signal:holo', ['phrases:provocacao']),
  comendador: K('kit:viking', 'back:realeza', 'front:real', 'suits:geometricos', 'table:marmore', 'board:bilhar', 'shout:tempestade', 'signal:safira', ['phrases:realeza']),
  banqueira: K('kit:espacial', 'back:preto', 'front:deco', 'suits:deco', 'table:veludo', 'board:led', 'shout:fichas', 'signal:ouro', ['phrases:provocacao']),
  'sem-nome': K('kit:pirata', 'back:galaxia', 'front:holo', 'suits:contorno', 'table:estrelas', 'board:neon', 'shout:fumaca', 'signal:neon', ['phrases:lenda']),
  rei: K('kit:mitologia', 'back:ouro', 'front:holo', 'suits:lenda', 'table:vulcao', 'board:lenda', 'shout:vulcao', 'signal:holo', ['phrases:lenda']),
  // evento de Natal / Réveillon
  duende: K('kit:natal', 'back:natal', 'front:natal', 'suits:natal', 'table:natal', 'board:madeira', 'shout:quermesse', 'signal:ficha-verde', ['phrases:natal']),
  rena: K('kit:natal', 'back:natal-treno', 'front:natal', 'suits:natal', 'table:natal', 'board:neon', 'shout:faisca', 'signal:ficha-vermelha', ['phrases:natal']),
  boneco: K('kit:natal', 'back:natal', 'front:natal', 'suits:natal', 'table:natal', 'board:metal', 'shout:tempestade', 'signal:prata', ['phrases:natal']),
  mamae: K('kit:natal', 'back:natal', 'front:natal', 'suits:natal', 'table:natal', 'board:madeira', 'shout:natal', 'signal:ficha-vermelha', ['phrases:natal']),
  coral: K('kit:natal', 'back:natal-treno', 'front:natal', 'suits:natal', 'table:natal', 'board:lousa', 'shout:quermesse', 'signal:ficha-verde', ['phrases:natal']),
  'chefe-duende': K('kit:natal', 'back:natal-treno', 'front:natal', 'suits:natal', 'table:natal', 'board:led', 'shout:natal', 'signal:ouro', ['phrases:natal']),
  noel: K('kit:natal', 'back:natal', 'front:natal', 'suits:natal', 'table:natal', 'board:vegas', 'shout:natal', 'signal:ouro', ['phrases:natal']),
  champanhe: K('kit:fichas', 'back:virada', 'front:deco', 'suits:deco', 'table:cassino', 'board:vegas', 'shout:tempestade', 'signal:ouro', ['phrases:provocacao']),
};

/** Rivais fixos: o kit combina com a personalidade de cada um. */
export const RIVAL_KITS: Record<string, BotKit> = {
  blefador: K('kit:ninja', 'back:preto', 'front:moderna', 'suits:contorno', 'table:cassino', 'board:neon', 'shout:fumaca', 'signal:neon', ['phrases:provocacao']),
  medroso: K('kit:classico', 'back:azul', 'front:gigante', 'suits:classicos', 'table:azul', 'board:madeira', 'shout:classico', 'signal:classico'),
  pavio: K('kit:lobisomem', 'back:lava', 'front:moderna', 'suits:vinho', 'table:vulcao', 'board:led', 'shout:vulcao', 'signal:brasa', ['phrases:provocacao']),
  calculista: K('kit:espacial', 'back:oceano', 'front:moderna', 'suits:geometricos', 'table:marmore', 'board:metal', 'shout:neon', 'signal:safira'),
  tagarela: K('kit:bichos', 'back:aurora', 'front:marfim', 'suits:vinho', 'table:roxo', 'board:bilhar', 'shout:quermesse', 'signal:ficha-vermelha', ['phrases:extra']),
  sortudo: K('kit:mar', 'back:verde', 'front:classica', 'suits:classicos', 'table:esmeralda', 'board:bilhar', 'shout:faisca', 'signal:ficha-verde'),
  professora: K('kit:medieval', 'back:madeira', 'front:marfim', 'suits:contorno', 'table:couro', 'board:lousa', 'shout:giz', 'signal:giz'),
  zoeiro: K('kit:pirata', 'back:galaxia', 'front:moderna', 'suits:neon', 'table:roxo', 'board:led', 'shout:arena', 'signal:neon', ['phrases:provocacao']),
  vovo: K('kit:classico', 'back:madeira', 'front:gigante', 'suits:classicos', 'table:bar', 'board:madeira', 'shout:boteco', 'signal:tampinha', ['phrases:boteco']),
  novato: K('kit:classico', 'back:classico', 'front:classica', 'suits:classicos', 'table:verde', 'board:madeira', 'shout:classico', 'signal:classico'),
};
