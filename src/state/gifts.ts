import { isTestAccount } from '../avatar/v2/flag';
/**
 * Códigos de presente. O app guarda só o hash SHA-256 de cada código (com prefixo fixo);
 * o código em si não aparece no código-fonte nem no build.
 * Cada código vale uma vez por conta (o hash entra em save.redeemed).
 * Códigos "global" (pedido 57) valem UMA vez no jogo inteiro: a primeira conta trava o código na nuvem.
 */
import { noteAcq } from './acq';
import { claimed, record, rid } from './rewards';
import { ALL_ITEMS, CATEGORIES, DAMA_ITEMS, FUNDADOR_ITEMS, isDama, itemById, itemsOf, type ShopItem } from './catalog';
import { MYTHICS } from './mythic';
import type { SaveData } from './store';
import { TRAIL_LEVELS, TRAIL_PRIZES } from './event';
import { grantChest, type ChestTier } from './chests';

/** Pedido 272: todos os cosméticos do Natal no Boteco (prêmios da trilha, das fases e do chefão) + moedas e baús da trilha. */
export const NATAL_GIFT_ITEMS = (): string[] =>
  Array.from(new Set([...TRAIL_LEVELS.map((l) => l.reward.item), ...TRAIL_PRIZES.map((p) => p.item), ...ALL_ITEMS.filter((i) => (i as { event?: string }).event === 'natal').map((i) => i.id)].filter((x): x is string => !!x)));
export const NATAL_GIFT_COINS = (): number => TRAIL_PRIZES.reduce((a, p) => a + (p.coins ?? 0), 0) + TRAIL_LEVELS.reduce((a, l) => a + (l.reward.coins ?? 0), 0);
export const NATAL_GIFT_CHESTS = (): ChestTier[] => TRAIL_PRIZES.flatMap((p) => (p.chest ? [p.chest] : []));

/** Hash do usuário para os códigos de uma conta só (o nome não fica no código-fonte em claro). */
export async function hashGiftUser(u: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`truco-user:${u.trim().toLowerCase()}`));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface GiftDef {
  hash: string;
  /**
   * 'cat-each': 1 item aleatório de cada categoria da loja, de qualquer raridade.
   * 'pidao': 1 item Épico + 1 Raro de outra categoria + 100 moedas (pedido 54).
   */
  reward: 'cat-each' | 'pidao' | 'mythic-all' | 'mythic-each' | 'dama' | 'dono' | 'signals-all' | 'teste-avatares' | 'teste-kits' | 'natal-ni';
  /** Pedido 272: só vale para a conta com este usuário (hash de `truco-user:<usuário>`); para as outras é inválido. */
  onlyUser?: string;
  /** Pedido 227: só vale para a CONTA DE TESTE (para as outras contas é um código inválido). */
  onlyTest?: boolean;
  /* 'signals-all': todos os estilos de sinal, menos os exclusivos Fundador / Primeira Dama (pedido 200). */
  /* 'dono': todos os itens do jogo, menos os da Primeira Dama (pedido 76). */
  /** Vale uma vez só no jogo inteiro (todas as contas). */
  global?: boolean;
  /** Bilhete cifrado com o próprio código (AES-GCM, base64 de iv + texto). */
  note?: string;
}

export const GIFT_CODES: GiftDef[] = [
  { hash: '479fb845c53e751abadc4ff9aae4480e5f7aeab7b22b870c53d41a660105f645', reward: 'cat-each' },
  { hash: 'bd59a41dce5ea27067fdd9ac5536c510aa86dbeec5f44bdec9760ebe2c810a35', reward: 'pidao' },
  // pedido 57: todos os itens míticos, uma vez só no jogo inteiro
  { hash: '363c9e436a29712f465cdd335466bbbfef97b0e78ebcc8d643453e660dc66153', reward: 'mythic-all', global: true },
  // pedido 69: 1 item mítico aleatório de cada categoria (uso único por conta)
  { hash: 'a31843bb00bac3009480bbb731bd67a31e51107bac10354c9ca9a47a61feb2bd', reward: 'mythic-each' },
  // pedido 70: kit Primeira Dama, uma vez só no jogo inteiro
  { hash: 'dc1e38d6ed816d7744762d82b899dda668aa350c8d38e41788c456c0d3a87655', reward: 'dama', global: true, note: 'yQwYfyeGh0Ot6IVR83VIOFjgCP8t37kC/qqLbxotf5ybRuveK/K7tnPUWvsCQFwGeZ5mX85NRlXLURyOAIfjls9Im7wCGMMOOi/+576afgMpXSymTbKny3o53VBhLyspRUlP55mf5JBHMqSp7bgTMwC4VTTQUckZwlzCwHKGgVHSNIMUoIt5ljegR7J7sgtvWvpBJ3RAgA==' },
  // código dono (pedido 76): todos os itens menos os da Primeira Dama, uma vez no jogo inteiro
  { hash: '17ec7f004d998446b652f49e12332226289288b1843816194ee4f44ec8d8705c', reward: 'dono', global: true },
  // pedido 200: todos os sinais (uma vez por conta)
  { hash: '064243232f910c15e18b75025cbb0c9419fd1bee4e6cc6f1a1567e3bbf6a921e', reward: 'signals-all' },
  // pedido 227: avatares antigos para testar a migração do avatar v2 — só a conta de teste, uma vez só
  { hash: '0f487cdcb891452492d711f5d4ecdf70678eddc89d4c9e1d65f5093beb31b01f', reward: 'teste-avatares', global: true, onlyTest: true },
  // pedido 254: kits completos Fundador + Primeira Dama — só a conta de teste, uma vez só
  { hash: '6ce0012881834e5341ece9b2fb80d7a1ba71bcec61980073bbaf49788eeaf732', reward: 'teste-kits', global: true, onlyTest: true },
  // pedido 272/273: presentes do Natal no Boteco para a @nineiva (só a conta dela) — uma vez só, vale fora do evento
  { hash: '42bf3ee0f48b4d76cae843b2d200d3b0f919e0989b0c50af9a657bac8fa97b0a', reward: 'natal-ni', global: true, onlyUser: '9557731b176e7c70c4fb4b05b98df872a871f25ffc86fedb8a4d8cfd8677f1e4', note: '1GAWizosInp4cSq1F0pODTcSgwVHWaMzaQCCJzT08Cfni2xk143/xfckWRH4al9A17pibivK4Yln9BgPjREjBXh1i/y+niKDQI6g3xnnUf1Grcjw1nt8OhaNVBo0q5cMvKoSyIDFflPnlk8OEG/LvkMDsmfay2Ph169hUpmXDsgi0159IRacBZIo/GqCT08fHr5UwyKv+HcsJBuMWoeceTn/i6rDRhmiiq1zuL8v/HL4d8IpzGzreaFm2glIpauPDsLVujrWmBWxqzCKnl5PDoQMsR9l1E6G3B6D' },
  // pedido 273: o mesmo presente para conferir na conta de teste (uma vez só)
  { hash: '81371c55e45cc3c6ed901eaab60f91b5857934c95495f5a0129b97f8263197e3', reward: 'natal-ni', global: true, onlyTest: true, note: 'vXi5cKT/bSk+iYGHGeCNCJZQjjhtQBMN8JMbR8tXGKO6KKZWdvDRDAeD3l/PtFsexu7JF4b46k4G5F/ElgtAlKgs7vnsWUSeGNHB+NRC+THfw1WF4V+ZdKAHrhXROFs6ea+GGh1BQPNhQ++SyZR4o98skdTYCj4/TJCKLKqv3mlNF/DzgmrSQw6APH0dagzGyTsT93f4iy4bcmgvZIlP0vml9qZfmXPKGFpJdoQPUnu31EXVBva2kgomTu3itu9X3jhRb+O0uK1o0VKmdC49SeIL8iqRchl3vRHV' },
];
/** Mensagem do envelope do kit Primeira Dama (pedido 70). */
/** Pedido 80: o texto do bilhete fica cifrado com o próprio código (só quem digita o código consegue ler). */
export async function openNote(note: string, code: string): Promise<string | undefined> {
  try {
    const norm = code.trim().toUpperCase().replace(/\s+/g, '');
    const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`truco-bilhete:${norm}`));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const bytes = Uint8Array.from(atob(note), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
    return new TextDecoder().decode(plain);
  } catch {
    return undefined;
  }
}

/** Trava global do código: 'ok' (é seu), 'taken' (outra conta já usou), 'offline' (sem conta ou sem internet). */
export type GlobalClaim = (hash: string) => Promise<'ok' | 'taken' | 'offline'>;

/** Todos os itens míticos (com os títulos) que o jogador ainda não tem. */
export const mythicAllGift = (owned: string[]): ShopItem[] => ALL_ITEMS.filter((i) => i.rarity === 'mitico' && !owned.includes(i.id));

/** Pedido 200: todos os sinais que faltam, sem os exclusivos (Fundador / Primeira Dama só pelos kits). */
export const signalsGift = (owned: string[]): ShopItem[] =>
  ALL_ITEMS.filter((i) => i.kind === 'signal' && i.rarity !== 'fundador' && i.rarity !== 'dama' && !owned.includes(i.id));

export const PIDAO_COINS = 100;

/** Pedido 227: avatares ANTIGOS do código de teste (comuns, incomuns, raros e especiais, só a parte de avatar). */
export const TEST_GIFT_AVATARS = [
  'av13', 'av18', 'av23', 'av26',
  'av49', 'av51', 'av53', 'av61',
  'av66', 'av67', 'av69', 'av73',
  'tema-viking', 'tema-pirata', 'jornada-banqueiro', 'natal-gorro', 'jornada-lenda', 'mitico-disciplinado', 'fundador', 'primeira-dama',
];

/** Pedido 254: kits completos do código de teste (sem o título Desenvolvedor, que não faz parte do kit). */
export const TEST_GIFT_KITS = (): ShopItem[] => [...FUNDADOR_ITEMS, ...DAMA_ITEMS];

/** Mensagens do código "Pidão", sorteadas antes de abrir o presente. */
export const PIDAO_MESSAGES = [
  'Pidão detectado. Liberando o presente para acabar com o pedido de código diário.',
  "Esse presente foi patrocinado por alguém que cansou de ouvir 'me passa um código aí'.",
  'Código aceito. Pidão, pode respirar.',
  'Sim, é mais um presente. Não, não vai ter outro amanhã.',
  'Sistema anti-pidão falhou com sucesso. Pode levar.',
];

/** Normaliza (maiúsculas, sem espaços) e calcula o hash. */
export async function hashGiftCode(code: string): Promise<string> {
  const norm = code.trim().toUpperCase().replace(/\s+/g, '');
  const data = new TextEncoder().encode(`truco-offline:${norm}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Sorteia 1 item que o jogador ainda não tem em cada categoria (pula a categoria se já tem tudo). */
export function rollCategoryGift(owned: string[], rand: () => number = Math.random): ShopItem[] {
  const out: ShopItem[] = [];
  for (const c of CATEGORIES) {
    const pool = itemsOf(c.kind).filter((i) => i.price > 0 && !owned.includes(i.id));
    if (pool.length) out.push(pool[Math.floor(rand() * pool.length)]);
  }
  return out;
}

/** 1 item mítico aleatório de cada categoria que tem mítico, entre os que o jogador ainda não tem (pedido 69). */
export function rollMythicEachGift(owned: string[], rand: () => number = Math.random): ShopItem[] {
  const out: ShopItem[] = [];
  for (const c of CATEGORIES) {
    const pool = ALL_ITEMS.filter((i) => i.kind === c.kind && i.rarity === 'mitico' && !owned.includes(i.id));
    if (pool.length) out.push(pool[Math.floor(rand() * pool.length)]);
  }
  return out;
}

/** 1 item Épico + 1 Raro de outra categoria, que o jogador ainda não tem (pedido 54). */
export function rollPidaoGift(owned: string[], rand: () => number = Math.random): ShopItem[] {
  const pool = (r: string, skip?: string) => CATEGORIES.filter((c) => c.kind !== skip).flatMap((c) => itemsOf(c.kind)).filter((i) => i.price > 0 && i.rarity === r && !owned.includes(i.id));
  const out: ShopItem[] = [];
  const ep = pool('epico');
  if (ep.length) out.push(ep[Math.floor(rand() * ep.length)]);
  const ra = pool('raro', out[0]?.kind);
  if (ra.length) out.push(ra[Math.floor(rand() * ra.length)]);
  return out;
}

export type RedeemResult =
  | { ok: true; items: ShopItem[]; hash: string; coins: number; message?: string; stamp?: [string, string]; mythicAll?: boolean; dama?: boolean; natal?: boolean; chests?: ChestTier[] }
  | { ok: false; error: string };

export async function checkGiftCode(save: SaveData, code: string, rand?: () => number, claim?: GlobalClaim, username?: string): Promise<RedeemResult> {
  if (!code.trim()) return { ok: false, error: 'Digite o código.' };
  const hash = await hashGiftCode(code);
  const r = await checkGiftHash(save, hash, rand, claim, username);
  const note = GIFT_CODES.find((g) => g.hash === hash)?.note;
  if (r.ok && note) {
    const msg = await openNote(note, code);
    if (msg) return { ...r, message: msg };
  }
  return r;
}

export async function checkGiftHash(save: SaveData, hash: string, rand?: () => number, claim?: GlobalClaim, username?: string): Promise<RedeemResult> {
  const gift = GIFT_CODES.find((g) => g.hash === hash);
  // pedido 272: código de uma conta só — para as outras contas é um código inválido
  if (gift?.onlyUser && (!username || (await hashGiftUser(username)) !== gift.onlyUser)) return { ok: false, error: 'Código inválido.' };
  // pedido 227: a conta de teste só resgata o código de teste; o código de teste não existe para as outras contas
  if (!gift || (gift.onlyTest && !isTestAccount())) return { ok: false, error: 'Código inválido.' };
  if (isTestAccount() && !gift.onlyTest) return { ok: false, error: 'Conta de teste: só o código de teste pode ser resgatado.' };
  if (save.redeemed.includes(hash) || claimed(save, rid.code(hash))) return { ok: false, error: 'Este código já foi usado nesta conta.' };
  if (gift.global) {
    // trava na nuvem ANTES de entregar: só a primeira conta do jogo leva
    const c = claim ? await claim(hash).catch(() => 'offline' as const) : 'offline';
    if (c === 'offline') return { ok: false, error: 'Este código vale uma vez só no jogo inteiro. Entre na sua conta (Perfil) e conecte-se à internet para resgatar.' };
    if (c === 'taken') return { ok: false, error: 'Este código já foi usado por outro jogador. Ele valia uma vez só no jogo inteiro.' };
    if (gift.reward === 'teste-avatares') {
      const items = TEST_GIFT_AVATARS.map((a) => itemById(`avatar:${a}`)).filter((i): i is ShopItem => !!i && !save.owned.includes(i.id));
      return { ok: true, items, hash, coins: 0, stamp: ['TESTE', 'AVATARES ANTIGOS'], message: 'Avatares antigos para testar a migração para personagem + itens.' };
    }
    if (gift.reward === 'teste-kits') {
      // pedido 254: tudo o que os donos reais recebem (o personagem vira personagem + itens no avatar novo)
      const items = TEST_GIFT_KITS().filter((i) => !save.owned.includes(i.id));
      return { ok: true, items, hash, coins: 0, stamp: ['TESTE', 'FUNDADOR + PRIMEIRA DAMA'], message: 'Kits completos do Fundador e da Primeira Dama para testar.' };
    }
    if (gift.reward === 'natal-ni') {
      const items = NATAL_GIFT_ITEMS().map((id) => itemById(id)).filter((i): i is ShopItem => !!i && !save.owned.includes(i.id));
      return { ok: true, items, hash, coins: NATAL_GIFT_COINS(), chests: NATAL_GIFT_CHESTS(), natal: true };
    }
    if (gift.reward === 'dama') return { ok: true, items: [...DAMA_ITEMS], hash, coins: 0, dama: true, stamp: ['PRIMEIRA DAMA', 'ÚNICO NO JOGO'] };
    if (gift.reward === 'dono') return {
      ok: true,
      items: ALL_ITEMS.filter((i) => !isDama(i) && !save.owned.includes(i.id)),
      hash,
      coins: 0,
      mythicAll: true,
      stamp: ['DONO', 'ÚNICO NO JOGO'],
      message: 'Código do dono: todos os itens do jogo agora são seus.',
    };
    return {
      ok: true,
      items: mythicAllGift(save.owned),
      hash,
      coins: 0,
      mythicAll: true,
      stamp: ['MÍTICO', 'ÚNICO NO JOGO'],
      message: 'Você é a única pessoa do jogo com este código: todos os itens míticos são seus.',
    };
  }
  if (gift.reward === 'mythic-each') {
    return { ok: true, items: rollMythicEachGift(save.owned, rand), hash, coins: 0, stamp: ['MÍTICO', 'PRESENTE ESPECIAL'], message: 'Um presente lendário: um item mítico de cada categoria, só pra você.' };
  }
  if (gift.reward === 'signals-all') {
    const items = signalsGift(save.owned);
    if (!items.length) return { ok: false, error: 'Você já tem todos os sinais.' };
    return { ok: true, items, hash, coins: 0, stamp: ['SINAIS', 'COLEÇÃO COMPLETA'], message: 'Todos os estilos de sinal para combinar com o parceiro.' };
  }
  if (gift.reward === 'pidao') {
    const r = rand ?? Math.random;
    return { ok: true, items: rollPidaoGift(save.owned, r), hash, coins: PIDAO_COINS, message: PIDAO_MESSAGES[Math.floor(r() * PIDAO_MESSAGES.length)] };
  }
  return { ok: true, items: rollCategoryGift(save.owned, rand), hash, coins: 0 };
}

export function applyGift(save: SaveData, r: { items: ShopItem[]; hash: string; coins?: number; mythicAll?: boolean; chests?: ChestTier[] }): SaveData {
  const coins = r.coins ?? 0;
  // pedido 272: baús do presente vão para "Meus baús"
  if (r.chests?.length) save = r.chests.reduce((s, t) => grantChest(s, t, 'Presente de Natal'), save);
  // presente com todos os míticos: sem as 8 cenas de desbloqueio em sequência (o presente já é a cena)
  // pedido 200: mítico que chega por código (ex.: Constelação no código dos sinais) também não abre a cena de conquista
  const viaCode = MYTHICS.filter((m) => m.items.some((id) => r.items.some((i) => i.id === id))).map((m) => m.id);
  const mythicSeen = r.mythicAll ? Array.from(new Set([...(save.mythicSeen ?? []), ...MYTHICS.map((m) => m.id)])) : viaCode.length ? Array.from(new Set([...(save.mythicSeen ?? []), ...viaCode])) : save.mythicSeen;
  return record({ ...noteAcq(save, r.items.map((i) => i.id).filter((id) => !save.owned.includes(id)), 'codigo'), coins: save.coins + coins, owned: Array.from(new Set([...save.owned, ...r.items.map((i) => i.id)])), redeemed: [...save.redeemed, r.hash], mythicSeen }, rid.code(r.hash), coins);
}
