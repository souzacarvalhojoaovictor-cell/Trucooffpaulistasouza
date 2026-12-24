import { makeRng, type Rng } from '../engine/rng';
import { avatarFits, type Gender } from './names';
import { ALL_ITEMS, ALL_RARITIES, AVATAR_GENDER, AVATARS, isSecret, itemsOf, type Rarity, type ShopItem } from './catalog';
import type { Level } from '../bots/ai';

/** Cosméticos visíveis de um jogador na mesa. */
export interface BotLook {
  avatar: string;
  /** Pedido 227: visual do avatar v2 ("v2:personagem.cabeça.rosto.roupa"); versões antigas ignoram. */
  av2?: string;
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
  /** Estilo da bolinha de sinal (pedido 192). */
  signal?: string;
  /** Online (pedido 110): baralho e naipes do jogador — a manilha com kit dele aparece como ele vê. */
  front?: string;
  suits?: string;
  /** Pedido 125: nome de time equipado (teamUs) e exclusivos que o jogador TEM (dev = Desenvolvedor, dama, fund),
   *  para o placar mostrar o mesmo nome de cada lado para todos. Bots não têm. */
  team?: string;
  exc?: ('dev' | 'dama' | 'fund')[];
  /** Pedido 208: placar e pacotes de frases do jogador (o fantasma fala com as frases dele). */
  board?: string;
  phrases?: string[];
}

/** Raridades sorteadas para os bots em cada lobby (com peso). */
export function lobbyRarities(stake: number | null): [Rarity, number][] {
  if (stake === null || stake < 10) return [['comum', 0.6], ['incomum', 0.4]]; // Normal e Apostado 5
  if (stake < 25) return [['incomum', 0.55], ['raro', 0.45]];
  if (stake < 50) return [['raro', 0.8], ['epico', 0.2]];
  if (stake < 100) return [['epico', 0.75], ['lendario', 0.25]];
  if (stake < 250) return [['epico', 0.5], ['lendario', 0.5]];
  if (stake < 500) return [['epico', 0.3], ['lendario', 0.7]];
  return [['lendario', 0.8], ['mitico', 0.2]]; // 500 e 1000: mesa de lendários (pedido 111: com chance de mítico)
}

/** Pedido 111: raridades dos bots pela dificuldade (Jornada e partidas normais seguem o nível dos bots). */
/** 'lenda' aqui é só o visual dos bots do Mundo 5 (não é mais um nível de força). */
export type LookTier = Level | 'lenda';
export function levelRarities(level: LookTier | undefined): [Rarity, number][] {
  switch (level) {
    case 'facil': return [['comum', 1]];
    case 'dificil': return [['incomum', 0.4], ['raro', 0.45], ['epico', 0.15]];
    case 'mestre': return [['raro', 0.3], ['epico', 0.45], ['lendario', 0.25]];
    case 'lenda': return [['epico', 0.3], ['lendario', 0.5], ['mitico', 0.2]];
    default: return [['comum', 0.6], ['incomum', 0.4]];
  }
}
const topRank = (t: [Rarity, number][]) => Math.max(...t.map(([r]) => ALL_RARITIES.indexOf(r)));

function drawRarity(stake: number | null, rng: Rng, level?: LookTier): Rarity {
  // vale a tabela mais alta entre a do lobby (aposta) e a da dificuldade (Mestre/Lenda, Jornada)
  const a = lobbyRarities(stake);
  const b = levelRarities(level);
  const table = stake === null ? b : topRank(b) > topRank(a) ? b : a;
  let r = rng();
  for (const [rar, w] of table) {
    if ((r -= w) <= 0) return rar;
  }
  return table[table.length - 1][0];
}

/** Item de uma categoria na raridade pedida (ou na mais próxima abaixo, se não houver). */
/** Mítico que é prêmio de conquista (Invicto, Grito do Rei…): só com quem conquistou. */
const conquestMythic = (it: ShopItem) => it.rarity === 'mitico' && !!it.from && !it.journey;

function pickOf(kind: ShopItem['kind'], rarity: Rarity, rng: Rng, avoid: Set<string> = new Set(), ok: (it: ShopItem) => boolean = () => true): ShopItem | undefined {
  // pedido 211: item de evento só aparece em bot durante o próprio evento (ver eventSwap)
  const base = ok;
  ok = (it) => !it.event && base(it);
  // pedido 111: até mítico (de loja/coleção e da Jornada); NUNCA míticos de conquista nem Fundador/Primeira Dama
  for (let i = ALL_RARITIES.indexOf(rarity); i >= 0; i--) {
    const pool = itemsOf(kind).filter((it) => it.rarity === ALL_RARITIES[i] && !avoid.has(it.avatar ?? it.id) && !isSecret(it) && !conquestMythic(it) && ok(it));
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
/** Pedido 211: durante o evento, parte dos itens do bot vira item do evento (sorteio próprio, não mexe no resto). */
function eventSwap(look: BotLook, phase: 'natal' | 'reveillon', gender: Gender): BotLook {
  let h = 2166136261;
  for (const ch of look.avatar + look.kit + look.frame + phase) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = makeRng(h >>> 0);
  const out: BotLook = { ...look };
  const evItems = ALL_ITEMS.filter((it) => it.event === phase && !isSecret(it));
  const slots: [ShopItem['kind'], keyof BotLook][] = [['frame', 'frame'], ['name', 'nameFx'], ['kit', 'kit'], ['back', 'back'], ['shout', 'shout'], ['front', 'front'], ['suits', 'suits'], ['table', 'table']];
  for (const [kind, key] of slots) {
    const it = evItems.find((i) => i.kind === kind);
    if (it && r() < 0.35) (out as unknown as Record<string, unknown>)[key] = it.id;
  }
  if (out.kit !== look.kit) out.kitMap = [0, 1, 2, 3];
  const av = evItems.find((i) => i.kind === 'avatar' && i.avatar && avatarFits(gender, AVATAR_GENDER[i.avatar] ?? 'u'));
  if (av && r() < 0.15) out.avatar = av.avatar!;
  const ph = evItems.find((i) => i.kind === 'phrases');
  if (ph && r() < 0.5) out.phrases = [ph.id];
  return out;
}

export function botCosmetics(stake: number | null, rng: Rng, used: Set<string>, gender: Gender = 'u', level?: LookTier, phase?: 'natal' | 'reveillon'): BotLook {
  const look = baseCosmetics(stake, rng, used, gender, level);
  return phase ? eventSwap(look, phase, gender) : look;
}
function baseCosmetics(stake: number | null, rng: Rng, used: Set<string>, gender: Gender, level?: LookTier): BotLook {
  const fits = (a: string) => avatarFits(gender, AVATAR_GENDER[a] ?? 'u');
  const free = AVATARS.filter((a) => !used.has(a) && fits(a));
  const avItem = pickOf('avatar', drawRarity(stake, rng, level), rng, used, (it) => fits(it.avatar!));
  const avatar = avItem?.avatar ?? free[Math.floor(rng() * free.length)] ?? AVATARS.find(fits) ?? AVATARS[0];
  // no lobby comum, parte dos bots fica sem moldura e com nome padrão
  // lobby comum com bots fáceis/médios: parte fica sem itens (Difícil, Mestre e Lenda sempre equipados)
  const low = (stake === null || stake === 5) && level !== 'dificil' && level !== 'mestre' && level !== 'lenda';
  const plain = low && rng() < 0.35;
  const frame = plain ? 'frame:nenhuma' : (pickOf('frame', drawRarity(stake, rng, level), rng)?.id ?? 'frame:nenhuma');
  const nameFx = plain || rng() < 0.3 ? 'name:padrao' : (pickOf('name', drawRarity(stake, rng, level), rng)?.id ?? 'name:padrao');
  const kitRar = drawRarity(stake, rng, level);
  const kit = low && rng() < 0.5 ? 'kit:classico' : (pickOf('kit', kitRar, rng)?.id ?? 'kit:classico');
  const kitMap = kit === 'kit:classico' ? null : shuffled4(rng);
  // verso sorteado num gerador próprio (não muda o resto do sorteio da partida)
  let h = 2166136261;
  for (const ch of avatar + kit + frame) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r2 = makeRng(h >>> 0);
  const back = low && r2() < 0.4 ? 'back:classico' : (pickOf('back', drawRarity(stake, r2, level), r2)?.id ?? 'back:classico');
  // grito pela raridade do lobby; no lobby comum, metade fica no Clássico
  const shout = low && r2() < 0.5 ? 'shout:classico' : (pickOf('shout', drawRarity(stake, r2, level), r2)?.id ?? 'shout:classico');
  const signal = low && r2() < 0.5 ? 'signal:classico' : (pickOf('signal', drawRarity(stake, r2, level), r2)?.id ?? 'signal:classico');
  return { avatar, frame, nameFx, kit, kitMap, back, shout, signal };
}
