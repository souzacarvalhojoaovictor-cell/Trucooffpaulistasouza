import { makeRng, type Rng } from '../engine/rng';
import { avatarFits, type Gender } from './names';
import { AVATAR_GENDER, AVATARS, itemsOf, RARITY_ORDER, type Rarity, type ShopItem } from './catalog';

/** Cosméticos visíveis de um jogador na mesa. */
export interface BotLook {
  avatar: string;
  frame: string;
  nameFx: string;
  kit: string;
  /** Desenho do kit em cada manilha (ouros, espadas, copas, paus). */
  kitMap: [number, number, number, number] | null;
  /** Verso do baralho deste bot (cada jogador tem o seu). */
  back?: string;
  /** Título equipado (pedido 55), mostrado embaixo do nome. */
  title?: string;
  /** Grito de truco (pedido 61): animação dos pedidos deste jogador. */
  shout?: string;
  /** Mesa equipada (pedido 79: a mesa Primeira Dama aparece para todos da partida). */
  table?: string;
  /** Online (pedido 110): baralho e naipes do jogador — a manilha com kit dele aparece como ele vê. */
  front?: string;
  suits?: string;
}

/** Raridades sorteadas para os bots em cada lobby (com peso). */
export function lobbyRarities(stake: number | null): [Rarity, number][] {
  if (stake === null || stake < 10) return [['comum', 0.6], ['incomum', 0.4]]; // Normal e Apostado 5
  if (stake < 25) return [['incomum', 0.55], ['raro', 0.45]];
  if (stake < 50) return [['raro', 0.8], ['epico', 0.2]];
  if (stake < 100) return [['epico', 0.75], ['lendario', 0.25]];
  if (stake < 250) return [['epico', 0.5], ['lendario', 0.5]];
  if (stake < 500) return [['epico', 0.3], ['lendario', 0.7]];
  return [['lendario', 1]]; // 500 e 1000: mesa de lendários
}

function drawRarity(stake: number | null, rng: Rng): Rarity {
  const table = lobbyRarities(stake);
  let r = rng();
  for (const [rar, w] of table) {
    if ((r -= w) <= 0) return rar;
  }
  return table[table.length - 1][0];
}

/** Item de uma categoria na raridade pedida (ou na mais próxima abaixo, se não houver). */
function pickOf(kind: ShopItem['kind'], rarity: Rarity, rng: Rng, avoid: Set<string> = new Set(), ok: (it: ShopItem) => boolean = () => true): ShopItem | undefined {
  for (let i = RARITY_ORDER.indexOf(rarity); i >= 0; i--) {
    const pool = itemsOf(kind).filter((it) => it.rarity === RARITY_ORDER[i] && !avoid.has(it.avatar ?? it.id) && !it.exclusive && ok(it));
    if (pool.length) return pool[Math.floor(rng() * pool.length)];
  }
  return undefined;
}

function shuffled4(rng: Rng): [number, number, number, number] {
  const a = [0, 1, 2, 3, 4, 5];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return [a[0], a[1], a[2], a[3]];
}

/**
 * Cosméticos dos bots conforme o lobby: lobbies mais caros têm bots mais raros
 * (nomes e molduras animados a partir do Apostado 50).
 */
export function botCosmetics(stake: number | null, rng: Rng, used: Set<string>, gender: Gender = 'u'): BotLook {
  const fits = (a: string) => avatarFits(gender, AVATAR_GENDER[a] ?? 'u');
  const free = AVATARS.filter((a) => !used.has(a) && fits(a));
  const avItem = pickOf('avatar', drawRarity(stake, rng), rng, used, (it) => fits(it.avatar!));
  const avatar = avItem?.avatar ?? free[Math.floor(rng() * free.length)] ?? AVATARS.find(fits) ?? AVATARS[0];
  // no lobby comum, parte dos bots fica sem moldura e com nome padrão
  const plain = (stake === null || stake === 5) && rng() < 0.35;
  const frame = plain ? 'frame:nenhuma' : (pickOf('frame', drawRarity(stake, rng), rng)?.id ?? 'frame:nenhuma');
  const nameFx = plain || rng() < 0.3 ? 'name:padrao' : (pickOf('name', drawRarity(stake, rng), rng)?.id ?? 'name:padrao');
  const kitRar = drawRarity(stake, rng);
  const kit = (stake === null || stake === 5) && rng() < 0.5 ? 'kit:classico' : (pickOf('kit', kitRar, rng)?.id ?? 'kit:classico');
  const kitMap = kit === 'kit:classico' ? null : shuffled4(rng);
  // verso sorteado num gerador próprio (não muda o resto do sorteio da partida)
  let h = 2166136261;
  for (const ch of avatar + kit + frame) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r2 = makeRng(h >>> 0);
  const back = (stake === null || stake === 5) && r2() < 0.4 ? 'back:classico' : (pickOf('back', drawRarity(stake, r2), r2)?.id ?? 'back:classico');
  // grito pela raridade do lobby; no lobby comum, metade fica no Clássico
  const shout = (stake === null || stake === 5) && r2() < 0.5 ? 'shout:classico' : (pickOf('shout', drawRarity(stake, r2), r2)?.id ?? 'shout:classico');
  return { avatar, frame, nameFx, kit, kitMap, back, shout };
}
