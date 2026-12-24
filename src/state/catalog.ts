import { makeRng } from '../engine/rng';
/**
 * Catálogo de cosméticos: 10 categorias, 5 raridades, cada item com nome próprio.
 * Nada aqui dá vantagem no jogo.
 */
import avatarData from '../generated/avatars.json';

export type Rarity = 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario' | 'mitico' | 'fundador' | 'dama';
export type ItemKind = 'avatar' | 'frame' | 'name' | 'back' | 'front' | 'suits' | 'table' | 'team' | 'phrases' | 'kit' | 'title' | 'shout' | 'board' | 'signal';

export const RARITY: Record<Rarity, { label: string; color: string; min: number; max: number }> = {
  comum: { label: 'Comum', color: '#9aa0a6', min: 50, max: 150 },
  incomum: { label: 'Incomum', color: '#3fb96b', min: 150, max: 400 },
  raro: { label: 'Raro', color: '#3d8bfd', min: 400, max: 900 },
  epico: { label: 'Épico', color: '#a259ff', min: 900, max: 2000 },
  lendario: { label: 'Lendário', color: '#e8b931', min: 2000, max: 5000 },
  // pedido 55: acima do Lendário; nunca à venda, em baú ou em código de presente
  mitico: { label: 'Mítico', color: '#ff3b5c', min: 0, max: 0 },
  // pedido 70: raridade exclusiva e invisível para quem não tem (só pelo código Primeira Dama)
  dama: { label: 'Primeira Dama', color: '#ff8fbf', min: 0, max: 0 },
  // pedido 82: kit dos fundadores (souza, camara, nineiva); abaixo só da Primeira Dama, invisível para quem não tem
  fundador: { label: 'Fundador', color: '#d6b25e', min: 0, max: 0 },
};
/** Raridades da loja, dos baús e dos filtros (o Mítico fica de fora: só Jornada e conquistas). */
export type ShopRarity = Exclude<Rarity, 'mitico' | 'dama' | 'fundador'>;
export const RARITY_ORDER: Rarity[] = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
export const ALL_RARITIES: Rarity[] = [...RARITY_ORDER, 'mitico'];
export const isMythic = (it: { rarity: Rarity } | undefined) => it?.rarity === 'mitico';
export const isDama = (it: { rarity: Rarity } | undefined) => it?.rarity === 'dama';
export const isFundador = (it: { rarity: Rarity } | undefined) => it?.rarity === 'fundador';
/** Pedido 82: estrutura de animação do grito de truco — Primeira Dama e Fundador têm a sua; o resto usa a padrão. */
export const shoutStructure = (it: { rarity: Rarity } | undefined): 'padrao' | 'fundador' | 'dama' => (isDama(it) ? 'dama' : isFundador(it) ? 'fundador' : 'padrao');
/** Raridades secretas (pedido 82): só existem para quem tem. */
export const isSecret = (it: { rarity: Rarity } | undefined) => isDama(it) || isFundador(it);
/** Ordem de prioridade dos efeitos (pedido 82): Primeira Dama > Fundador > Mítico > demais. */
export const RARITY_RANK: Record<Rarity, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5, fundador: 6, dama: 7 };

export const CATEGORIES: { kind: ItemKind; label: string }[] = [
  { kind: 'avatar', label: 'Avatares' },
  { kind: 'frame', label: 'Molduras' },
  { kind: 'name', label: 'Nomes' },
  { kind: 'back', label: 'Versos' },
  { kind: 'front', label: 'Frentes' },
  { kind: 'suits', label: 'Naipes' },
  { kind: 'table', label: 'Mesas' },
  { kind: 'team', label: 'Times' },
  { kind: 'phrases', label: 'Frases' },
  { kind: 'kit', label: 'Kits de manilha' },
  { kind: 'shout', label: 'Gritos de truco' },
  { kind: 'board', label: 'Placares' },
  { kind: 'signal', label: 'Sinais' },
];

export interface ShopItem {
  id: string;
  kind: ItemKind;
  name: string;
  rarity: Rarity;
  /** 0 = gratuito (sempre no inventário). */
  price: number;
  /** Fundo CSS estático (verso, mesa, moldura). */
  css?: string;
  /** Classe de efeito (animado ou com desenho próprio). */
  fx?: string;
  animated?: boolean;
  avatar?: string;
  /** Kits: 6 desenhos (ícones game-icons.net) e cores do tema. */
  designs?: string[];
  theme?: { bg: string; ring: string };
  /** Times: ícone. */
  icon?: string;
  desc?: string;
  /** Prêmio exclusivo (não sai na loja): diz como conseguir. */
  exclusive?: string;
  /** Prêmio exclusivo da Jornada: fase (ou marco de estrelas) onde se ganha. */
  journey?: { level?: number; stars?: number };
  /** Coleção temática a que pertence (ex.: 'viking'). */
  set?: string;
  /** Peça de evento sazonal (só se ganha nas missões do evento). */
  event?: 'natal' | 'reveillon';
  /** Mítico/título: conquista (ou prêmio da Jornada) que dá o item; ver state/mythic.ts. */
  from?: string;
  /** Grito de truco: som próprio (raro ou acima). */
  sfx?: string;
  /** Peça avulsa ligada a uma coleção temática (não conta nas 10 peças do conjunto). */
  collection?: string;
}

// ------------------------------------------------------------- avatares
type AvatarRow = { id: string; tier: 'free' | 'comum' | 'incomum' | 'raro'; gender: 'm' | 'f' | 'u' };
const AV_ROWS = (avatarData.avatars as AvatarRow[]).filter((a) => a.id);
export const AVATARS: string[] = AV_ROWS.map((a) => a.id);
/** Gênero de cada avatar, classificado pelos traços na geração (barba, cabelo…). */
export const AVATAR_GENDER: Record<string, 'm' | 'f' | 'u'> = Object.fromEntries(AV_ROWS.map((a) => [a.id, a.gender]));
export const FREE_AVATARS = AV_ROWS.filter((a) => a.tier === 'free').map((a) => a.id);
/** Nomes dos avatares da loja, separados pelo gênero do desenho (mesma regra dos bots). */
const SHOP_AVATAR_NAMES_RAW: Record<'m' | 'f' | 'u', string> = {
  m: `Seu Tonico, Rafa Sortudo, Caio Mão Leve, Beto Vira, Léo Copas, Rui Sereno, Vavá, Dedé, Juca Blefe, Tião Nove,
Chico Baralho, Nando Pé, Zeca Espadilha, Capitão Seis, Doutor Truco, Barão do Zap, Conde Coringa, Duque de Ouros,
Rei de Copas, Marquês da Vira, Lorde Manilha, Mestre Truqueiro, Sultão do Baralho, Imperador`,
  f: `Bia Malandra, Lia do Bar, Dona Zefa, Nina Blefe, Mila Truqueira, Fafá Nove, Juju Pica-fumo, Tita Espadilha, Lulu Seis,
Rosa dos Ventos, Marina Bruma, Iara do Rio, Helena Vinho, Tereza Mar, Flora Noite, Ana Brasa, Bela Ouro, Dama Dourada,
Rainha de Copas, Lady Zap, Princesa Vira, Condessa, Baronesa, Madame Sorte, Diva do Truco, Imperatriz`,
  u: `Duda Zap, Gabi Coringa, Cacá, Dani Sorte, Sasha, Kim Copas, Ariel, Alex Vira, Estrela, Cometa, Sombra, Trovão`,
};
const splitNames = (t: string) => t.split(',').map((x) => x.trim());
export const SHOP_AVATAR_NAMES: Record<'m' | 'f' | 'u', string[]> = {
  m: splitNames(SHOP_AVATAR_NAMES_RAW.m),
  f: splitNames(SHOP_AVATAR_NAMES_RAW.f),
  u: splitNames(SHOP_AVATAR_NAMES_RAW.u),
};
const nameUse = { m: 0, f: 0, u: 0 };
const avatarItems: ShopItem[] = AV_ROWS.filter((a) => a.tier !== 'free').map((a, i) => {
  const list = SHOP_AVATAR_NAMES[a.gender];
  const name = list[nameUse[a.gender]++] ?? `Avatar ${i + 1}`;
  const rarity: Rarity = a.tier === 'free' ? 'comum' : a.tier;
  const r = RARITY[rarity];
  return {
    id: `avatar:${a.id}`,
    kind: 'avatar',
    name,
    rarity,
    price: Math.round((r.min + ((i * 37) % (r.max - r.min))) / 10) * 10,
    avatar: a.id,
  };
});
/** Avatares padrão: você ganha só o que escolher no início; os outros se desbloqueiam (comuns, baratos). */
const STARTER_NAMES: Record<'m' | 'f' | 'u', string[]> = {
  m: ['Zé Novato', 'Tonho Calmo', 'Lucas Primeira Mão', 'Edu Cartinha', 'Paulinho', 'Gui Aprendiz', 'Mano Truco', 'Seu Lino'],
  f: ['Cida Novata', 'Lara Calma', 'Bruna Primeira Mão', 'Duda Cartinha', 'Paulinha', 'Gi Aprendiz', 'Mana Truco', 'Dona Lina'],
  u: ['Novato', 'Curinga', 'Aprendiz', 'Cartinha', 'Estreante', 'Calouro', 'Iniciante', 'Ficha'],
};
const starterUse = { m: 0, f: 0, u: 0 };
for (const g of ['m', 'f', 'u'] as const) SHOP_AVATAR_NAMES[g].push(...STARTER_NAMES[g]);
avatarItems.push(
  ...AV_ROWS.filter((a) => a.tier === 'free').map((a, i): ShopItem => ({
    id: `avatar:${a.id}`,
    kind: 'avatar',
    name: STARTER_NAMES[a.gender][starterUse[a.gender]++] ?? `Padrão ${i + 1}`,
    rarity: 'comum',
    price: 60 + ((i * 3) % 5) * 10,
    avatar: a.id,
    desc: 'Avatar padrão.',
  })),
);
/** Avatares das coleções temáticas (Lorelei com acessórios do tema, gerados em gen-assets). */
const THEME_AVATARS: ShopItem[] = [
  { id: 'avatar:tema-viking', kind: 'avatar', name: 'Jarl Ragnar', rarity: 'epico', price: 1350, avatar: 'tema-viking', set: 'viking', desc: 'Elmo de chifres, barba de inverno e manto de pele.' },
  { id: 'avatar:tema-ninja', kind: 'avatar', name: 'Sombra Akane', rarity: 'epico', price: 1350, avatar: 'tema-ninja', set: 'ninja', desc: 'Máscara negra, faixa carmesim e olhar de lâmina.' },
  { id: 'avatar:tema-lobisomem', kind: 'avatar', name: 'Uivo de Prata', rarity: 'epico', price: 1400, avatar: 'tema-lobisomem', set: 'lobisomem', desc: 'Orelhas de lobo, gola de pelo e marcas de garra sob a lua cheia.' },
  { id: 'avatar:tema-pirata', kind: 'avatar', name: 'Capitã Morgana', rarity: 'epico', price: 1350, avatar: 'tema-pirata', set: 'pirata', desc: 'Tricórnio, tapa-olho e argola de ouro.' },
  { id: 'avatar:tema-realeza', kind: 'avatar', name: 'Rei do Cassino', rarity: 'epico', price: 1500, avatar: 'tema-realeza', set: 'realeza', desc: 'Coroa cravejada, manto de veludo e colar de diamantes.' },
];
avatarItems.push(...THEME_AVATARS);
AVATAR_GENDER['tema-viking'] = 'm';
AVATAR_GENDER['tema-ninja'] = 'f';
AVATAR_GENDER['tema-lobisomem'] = 'm';
AVATAR_GENDER['tema-pirata'] = 'f';
AVATAR_GENDER['tema-realeza'] = 'm';
export const SHOP_AVATARS = avatarItems.map((a) => a.avatar!);
const JOURNEY_AVATARS = ['jornada-dono-boteco', 'jornada-banqueiro', 'jornada-lenda', 'natal-gorro', 'mitico-disciplinado'];

export function avatarUrl(id: string): string {
  return `${import.meta.env.BASE_URL}avatars/${id}.svg`;
}

// ------------------------------------------------------------- molduras
const FRAMES: ShopItem[] = [
  { id: 'frame:nenhuma', kind: 'frame', name: 'Sem moldura', rarity: 'comum', price: 0 },
  { id: 'frame:madeira', kind: 'frame', name: 'Lasca de Ipê', rarity: 'comum', price: 60, css: 'repeating-linear-gradient(45deg,#6b3d1c 0 3px,#8b5a2b 3px 7px,#5a3215 7px 9px)' },
  // molduras de temporada do Ranqueado (pedido 32.3): só pela maior divisão da temporada
  { id: 'frame:rank-bronze', kind: 'frame', name: 'Temporada Bronze', rarity: 'comum', price: 0, exclusive: 'Ranqueado · chegar ao Bronze numa temporada', css: 'conic-gradient(#d08a4a,#5a3215,#f0b070,#5a3215,#d08a4a)' },
  { id: 'frame:rank-prata', kind: 'frame', name: 'Temporada Prata', rarity: 'incomum', price: 0, exclusive: 'Ranqueado · chegar à Prata numa temporada', css: 'conic-gradient(#f4f6fa,#6a7280,#d8dde6,#4a5260,#f4f6fa)' },
  { id: 'frame:rank-ouro', kind: 'frame', name: 'Temporada Ouro', rarity: 'raro', price: 0, exclusive: 'Ranqueado · chegar ao Ouro numa temporada', css: 'conic-gradient(#fff2b0,#b08a2a,#ffd76a,#7a5a10,#fff2b0)' },
  { id: 'frame:rank-platina', kind: 'frame', name: 'Temporada Platina', rarity: 'raro', price: 0, exclusive: 'Ranqueado · chegar à Platina numa temporada', css: 'conic-gradient(#d0fff6,#12524a,#7ae0d0,#1a8a7a,#d0fff6)' },
  { id: 'frame:rank-diamante', kind: 'frame', name: 'Temporada Diamante', rarity: 'epico', price: 0, exclusive: 'Ranqueado · chegar ao Diamante numa temporada', css: 'conic-gradient(#e0ecff,#1a2f7a,#8ab8ff,#3a5ad8,#e0ecff,#1a2f7a)' },
  { id: 'frame:rank-lenda', kind: 'frame', name: 'Temporada Lenda', rarity: 'lendario', price: 0, exclusive: 'Ranqueado · chegar à Lenda numa temporada', css: 'conic-gradient(#ffd76a,#ff7a9a,#5a0a2a,#ffd76a,#ff7a9a,#5a0a2a,#ffd76a)' },
  { id: 'frame:bronze', kind: 'frame', name: 'Bronze de Boteco', rarity: 'comum', price: 110, css: 'conic-gradient(#cd7f32,#7a4a1c,#e9a96b,#7a4a1c,#cd7f32)' },
  { id: 'frame:cobre', kind: 'frame', name: 'Cobre Velho', rarity: 'comum', price: 140, css: 'conic-gradient(#b87333,#5e3a1a,#d9905a,#5e3a1a,#b87333)' },
  { id: 'frame:prata', kind: 'frame', name: 'Prata da Casa', rarity: 'incomum', price: 220, css: 'conic-gradient(#eee,#9aa,#fff,#889,#eee)' },
  { id: 'frame:esmeralda', kind: 'frame', name: 'Anel de Esmeralda', rarity: 'incomum', price: 340, css: 'conic-gradient(#1f7a4d,#6fe0a4,#0f3d2e,#6fe0a4,#1f7a4d)' },
  { id: 'frame:safira', kind: 'frame', name: 'Safira Noturna', rarity: 'raro', price: 520, css: 'conic-gradient(#1b3f8f,#7fb0ff,#0b1e4a,#7fb0ff,#1b3f8f)' },
  { id: 'frame:rubi', kind: 'frame', name: 'Coração de Rubi', rarity: 'raro', price: 680, css: 'conic-gradient(#7a1f2b,#ff5a6e,#3a0a12,#ff5a6e,#7a1f2b)' },
  { id: 'frame:ouro', kind: 'frame', name: 'Ouro Velho', rarity: 'raro', price: 850, css: 'conic-gradient(#f3d98b,#8a6a25,#fff3b0,#c9a04a,#f3d98b)' },
  { id: 'frame:rgb', kind: 'frame', name: 'Arco-íris Elétrico', rarity: 'epico', price: 1200, fx: 'fr-rgb', animated: true },
  { id: 'frame:raios', kind: 'frame', name: 'Tempestade', rarity: 'epico', price: 1500, fx: 'fr-raios', animated: true },
  { id: 'frame:fumaca', kind: 'frame', name: 'Fumaça de Charuto', rarity: 'epico', price: 1800, fx: 'fr-fumaca', animated: true },
  { id: 'frame:chamas', kind: 'frame', name: 'Labareda', rarity: 'lendario', price: 2600, fx: 'fr-chamas', animated: true },
  { id: 'frame:diamantes', kind: 'frame', name: 'Coroa de Diamantes', rarity: 'lendario', price: 3800, fx: 'fr-diamantes', animated: true },
  { id: 'frame:viking', kind: 'frame', name: 'Escudo do Jarl', rarity: 'epico', price: 1450, fx: 'fr-viking', animated: true, set: 'viking', desc: 'Escudo de tábuas com cravos de ferro e runas que acendem.' },
  { id: 'frame:ninja', kind: 'frame', name: 'Lâmina Carmesim', rarity: 'epico', price: 1450, fx: 'fr-ninja', animated: true, set: 'ninja', desc: 'Laca negra com um corte carmesim que gira como shuriken.' },
  { id: 'frame:lobisomem', kind: 'frame', name: 'Lua de Sangue', rarity: 'epico', price: 1500, fx: 'fr-lobisomem', animated: true, set: 'lobisomem', desc: 'Aro de prata com marcas de garra e brilho de lua que pulsa.' },
  { id: 'frame:pirata', kind: 'frame', name: 'Corda do Capitão', rarity: 'epico', price: 1450, fx: 'fr-pirata', animated: true, set: 'pirata', desc: 'Corda de navio, cravos de latão e um dobrão girando.' },
  { id: 'frame:realeza', kind: 'frame', name: 'Aro do Soberano', rarity: 'epico', price: 1600, fx: 'fr-realeza', animated: true, set: 'realeza', desc: 'Ouro maciço cravejado, com brilho de diamante correndo.' },
  { id: 'frame:cartas', kind: 'frame', name: 'Baralho Orbital', rarity: 'lendario', price: 4800, fx: 'fr-cartas', animated: true },
  // prêmio exclusivo da Jornada (fase 10): não sai na loja
  { id: 'frame:desbravador', kind: 'frame', name: 'Desbravador', rarity: 'epico', price: 0, fx: 'fr-desbravador', animated: true, exclusive: 'Prêmio da fase 10 da Jornada' },
];

// ------------------------------------------------------------- nomes
const NAMES: ShopItem[] = [
  { id: 'name:padrao', kind: 'name', name: 'Marfim', rarity: 'comum', price: 0 },
  { id: 'name:vermelho', kind: 'name', name: 'Vermelho Copas', rarity: 'comum', price: 60, fx: 'nfx-vermelho' },
  { id: 'name:azul', kind: 'name', name: 'Azul Anil', rarity: 'comum', price: 60, fx: 'nfx-azul' },
  { id: 'name:verde', kind: 'name', name: 'Verde Feltro', rarity: 'comum', price: 80, fx: 'nfx-verde' },
  { id: 'name:dourado', kind: 'name', name: 'Dourado Fosco', rarity: 'incomum', price: 250, fx: 'nfx-dourado' },
  { id: 'name:por-do-sol', kind: 'name', name: 'Pôr do Sol', rarity: 'raro', price: 480, fx: 'nfx-por-do-sol' },
  { id: 'name:oceano', kind: 'name', name: 'Maré Alta', rarity: 'raro', price: 560, fx: 'nfx-oceano' },
  { id: 'name:rgb', kind: 'name', name: 'Arco-íris', rarity: 'epico', price: 1100, fx: 'nfx-rgb', animated: true },
  { id: 'name:neon', kind: 'name', name: 'Neon de Boate', rarity: 'epico', price: 1400, fx: 'nfx-neon', animated: true },
  { id: 'name:gelo', kind: 'name', name: 'Cristal de Gelo', rarity: 'epico', price: 1700, fx: 'nfx-gelo', animated: true },
  { id: 'name:viking', kind: 'name', name: 'Aço Nórdico', rarity: 'raro', price: 520, fx: 'nfx-viking', set: 'viking', desc: 'Aço escovado com reflexo de gelo.' },
  { id: 'name:ninja', kind: 'name', name: 'Tinta Carmesim', rarity: 'raro', price: 520, fx: 'nfx-ninja', set: 'ninja', desc: 'Pincelada de nanquim com fio vermelho.' },
  { id: 'name:lobisomem', kind: 'name', name: 'Luar Prateado', rarity: 'raro', price: 540, fx: 'nfx-lobisomem', set: 'lobisomem', desc: 'Prata fria com halo violeta de lua cheia.' },
  { id: 'name:pirata', kind: 'name', name: 'Ouro de Pirata', rarity: 'raro', price: 520, fx: 'nfx-pirata', set: 'pirata', desc: 'Latão envelhecido e dobrões.' },
  { id: 'name:realeza', kind: 'name', name: 'Ouro e Rubi', rarity: 'raro', price: 580, fx: 'nfx-realeza', set: 'realeza', desc: 'Ouro polido com reflexo de rubi.' },
  { id: 'name:ouro', kind: 'name', name: 'Brilho de Ouro', rarity: 'lendario', price: 2400, fx: 'nfx-ouro', animated: true },
  { id: 'name:fogo', kind: 'name', name: 'Nome em Chamas', rarity: 'lendario', price: 3200, fx: 'nfx-fogo', animated: true },
];

// ------------------------------------------------------------- versos
export const BACKS: ShopItem[] = [
  { id: 'back:classico', kind: 'back', name: 'Clássico Vermelho', rarity: 'comum', price: 0 },
  { id: 'back:azul', kind: 'back', name: 'Clássico Azul', rarity: 'comum', price: 90 },
  { id: 'back:vermelho', kind: 'back', name: 'Xadrez de Quermesse', rarity: 'comum', price: 130, css: 'repeating-linear-gradient(45deg,#b3202a 0 6px,#d63a40 6px 12px)' },
  { id: 'back:verde', kind: 'back', name: 'Losango Verde', rarity: 'incomum', price: 180, css: 'repeating-conic-gradient(#1f7a4a 0 25%,#2a9a5f 0 50%) 0 0/14px 14px' },
  { id: 'back:madeira', kind: 'back', name: 'Tábua de Bar', rarity: 'incomum', price: 260, css: 'repeating-linear-gradient(90deg,#7a4a22 0 3px,#8b5a2b 3px 9px,#6d3f1b 9px 11px)' },
  { id: 'back:preto', kind: 'back', name: 'Smoking', rarity: 'raro', price: 600, css: 'repeating-linear-gradient(135deg,#111 0 7px,#1d1d1d 7px 14px),#111' },
  { id: 'back:vinho', kind: 'back', name: 'Veludo Vinho', rarity: 'raro', price: 780, css: 'radial-gradient(circle at 50% 50%,#c9a04a 0 9%,transparent 10%) 0 0/22px 22px,linear-gradient(160deg,#7a1f2b,#3a0a12)' },
  { id: 'back:lava', kind: 'back', name: 'Rio de Lava', rarity: 'epico', price: 1300, fx: 'bk-lava', animated: true },
  { id: 'back:oceano', kind: 'back', name: 'Fundo do Oceano', rarity: 'epico', price: 1500, fx: 'bk-oceano', animated: true },
  { id: 'back:aurora', kind: 'back', name: 'Aurora Boreal', rarity: 'epico', price: 1800, fx: 'bk-aurora', animated: true },
  { id: 'back:naipes', kind: 'back', name: 'Chuva de Naipes', rarity: 'lendario', price: 2500, fx: 'bk-naipes', animated: true },
  { id: 'back:viking', kind: 'back', name: 'Drakkar na Tempestade', rarity: 'lendario', price: 3000, fx: 'bk-viking', animated: true, set: 'viking', desc: 'O barco viking enfrenta ondas e relâmpagos numa moldura de nós dourados.' },
  { id: 'back:ninja', kind: 'back', name: 'Noite do Sol Vermelho', rarity: 'lendario', price: 3000, fx: 'bk-ninja', animated: true, set: 'ninja', desc: 'Bambus ao vento, sol carmesim, pétalas caindo e uma shuriken cortando o céu.' },
  { id: 'back:lobisomem', kind: 'back', name: 'Lua Cheia', rarity: 'lendario', price: 3200, fx: 'bk-lobisomem', animated: true, set: 'lobisomem', desc: 'Nuvens passam pela lua enquanto o lobo uiva e olhos piscam na mata.' },
  { id: 'back:pirata', kind: 'back', name: 'Galeão ao Pôr do Sol', rarity: 'lendario', price: 3000, fx: 'bk-pirata', animated: true, set: 'pirata', desc: 'O galeão balança nas ondas douradas do fim de tarde.' },
  { id: 'back:realeza', kind: 'back', name: 'Veludo Real', rarity: 'lendario', price: 3400, fx: 'bk-realeza', animated: true, set: 'realeza', desc: 'Veludo carmesim, arabescos de ouro, coroa e diamantes faiscando.' },
  { id: 'back:galaxia', kind: 'back', name: 'Galáxia', rarity: 'lendario', price: 3400, fx: 'bk-galaxia', animated: true },
  { id: 'back:ouro', kind: 'back', name: 'Ouro Líquido', rarity: 'lendario', price: 4500, fx: 'bk-ouro', animated: true },
];

// ------------------------------------------------------------- frentes (figuras e números)
const FRONTS: ShopItem[] = [
  { id: 'front:classica', kind: 'front', name: 'Clássica Ilustrada', rarity: 'comum', price: 0, desc: 'Figuras tradicionais desenhadas à mão.' },
  { id: 'front:moderna', kind: 'front', name: 'Moderna', rarity: 'comum', price: 120, desc: 'Números grossos e figuras minimalistas.' },
  { id: 'front:gigante', kind: 'front', name: 'Índice Gigante', rarity: 'incomum', price: 200, desc: 'Números enormes, fáceis de ler na tela pequena.' },
  { id: 'front:marfim', kind: 'front', name: 'Marfim Antigo', rarity: 'incomum', price: 320, desc: 'Papel envelhecido e números com serifa.' },
  { id: 'front:real', kind: 'front', name: 'Corte Real', rarity: 'raro', price: 700, desc: 'Borda dourada dupla e figuras com coroa.' },
  { id: 'front:viking', kind: 'front', name: 'Saga Nórdica', rarity: 'raro', price: 760, set: 'viking', desc: 'Pergaminho, moldura de nós e figuras guerreiras: Rei de elmo, Dama escudeira, Valete do machado.' },
  { id: 'front:ninja', kind: 'front', name: 'Clã das Sombras', rarity: 'raro', price: 760, set: 'ninja', desc: 'Papel de arroz e figuras do clã: Rei Shogun, Dama Kunoichi, Valete Shinobi.' },
  { id: 'front:lobisomem', kind: 'front', name: 'Alcateia', rarity: 'raro', price: 780, set: 'lobisomem', desc: 'Papel cinza-lua e figuras da alcateia: Rei Alfa, Dama Lua, Valete Caçador.' },
  { id: 'front:pirata', kind: 'front', name: 'Mapa do Tesouro', rarity: 'raro', price: 760, set: 'pirata', desc: 'Pergaminho de mapa e a tripulação: Rei Capitão, Dama Imediata, Valete Grumete.' },
  { id: 'front:realeza', kind: 'front', name: 'Corte do Cassino', rarity: 'raro', price: 820, set: 'realeza', desc: 'Marfim com filete de ouro e a corte: Rei coroado, Rainha, Valete do diamante.' },
  { id: 'front:deco', kind: 'front', name: 'Art Déco', rarity: 'epico', price: 1250, set: 'deco', desc: 'Cantoneiras geométricas douradas.' },
  { id: 'front:holo', kind: 'front', name: 'Holográfica', rarity: 'lendario', price: 3000, animated: true, fx: 'holo', desc: 'Reflexo de arco-íris que corre pela carta.' },
];

// ------------------------------------------------------------- naipes (♦♥ vermelhos, ♠♣ escuros)
const SUITS: ShopItem[] = [
  { id: 'suits:classicos', kind: 'suits', name: 'Tradicionais', rarity: 'comum', price: 0 },
  { id: 'suits:vinho', kind: 'suits', name: 'Vinho e Grafite', rarity: 'comum', price: 100 },
  { id: 'suits:contorno', kind: 'suits', name: 'Traço Fino', rarity: 'incomum', price: 240 },
  { id: 'suits:viking', kind: 'suits', name: 'Runas Talhadas', rarity: 'incomum', price: 300, set: 'viking', desc: 'Naipes entalhados como pedra rúnica: vermelho-sangue e ferro.' },
  { id: 'suits:ninja', kind: 'suits', name: 'Corte de Lâmina', rarity: 'incomum', price: 300, set: 'ninja', desc: 'Naipes facetados como aço: carmesim e nanquim.' },
  { id: 'suits:lobisomem', kind: 'suits', name: 'Lua de Sangue', rarity: 'incomum', price: 320, set: 'lobisomem', desc: 'Vermelho-sangue e azul-noite com halo de luar.' },
  { id: 'suits:pirata', kind: 'suits', name: 'Dobrões', rarity: 'incomum', price: 300, set: 'pirata', desc: 'Naipes com filete de ouro: vermelho-vela e madeira escura.' },
  { id: 'suits:realeza', kind: 'suits', name: 'Joias da Coroa', rarity: 'incomum', price: 340, set: 'realeza', desc: 'Rubi e ônix lapidados com aro de ouro.' },
  { id: 'suits:geometricos', kind: 'suits', name: 'Geométricos', rarity: 'raro', price: 560 },
  { id: 'suits:deco', kind: 'suits', name: 'Filete de Ouro', rarity: 'epico', price: 1150, set: 'deco' },
  { id: 'suits:neon', kind: 'suits', name: 'Neon', rarity: 'epico', price: 1600, animated: true },
];

// ------------------------------------------------------------- mesas
export const TABLES: ShopItem[] = [
  { id: 'table:verde', kind: 'table', name: 'Feltro Verde', rarity: 'comum', price: 0, css: 'radial-gradient(ellipse at center,#1a5a40 0%,#0f3d2e 55%,#0a2a20 100%)' },
  { id: 'table:azul', kind: 'table', name: 'Feltro Azul', rarity: 'comum', price: 120, css: 'radial-gradient(ellipse at center,#2f6f9f 0%,#1d4f7b 60%,#123554 100%)' },
  { id: 'table:roxo', kind: 'table', name: 'Feltro Vinho', rarity: 'comum', price: 140, css: 'radial-gradient(ellipse at center,#7d2a4a 0%,#5c1a35 60%,#3d0f22 100%)' },
  { id: 'table:couro', kind: 'table', name: 'Couro Curtido', rarity: 'incomum', price: 280, css: 'radial-gradient(ellipse at center,#8a4b2a 0%,#6b3518 60%,#4a230e 100%)' },
  { id: 'table:bar', kind: 'table', name: 'Balcão de Bar', rarity: 'incomum', price: 380, css: 'repeating-linear-gradient(0deg,rgba(0,0,0,.08) 0 2px,transparent 2px 22px),radial-gradient(ellipse at center,#a0703f 0%,#7b5128 65%,#553517 100%)' },
  { id: 'table:esmeralda', kind: 'table', name: 'Esmeralda Imperial', rarity: 'raro', price: 650, css: 'radial-gradient(ellipse at center,#2fbf7a 0%,#1f7a4d 50%,#0b3a24 100%)' },
  { id: 'table:veludo', kind: 'table', name: 'Veludo Noturno', rarity: 'raro', price: 880, fx: 'tb-porao', css: 'radial-gradient(circle at 50% 50%,rgba(255,190,110,.07),transparent 55%),radial-gradient(circle at 0 0,rgba(0,0,0,.45) 0 2px,transparent 2.5px) 0 0/28px 28px,radial-gradient(circle at 14px 14px,rgba(140,160,220,.16) 0 1.5px,transparent 2px) 0 0/28px 28px,repeating-linear-gradient(45deg,rgba(0,0,0,.16) 0 1px,transparent 1px 20px),repeating-linear-gradient(-45deg,rgba(0,0,0,.16) 0 1px,transparent 1px 20px),radial-gradient(ellipse at center,#2a3658 0%,#151c30 60%,#0a0e1a 100%)' },
  { id: 'table:marmore', kind: 'table', name: 'Mármore Carrara', rarity: 'epico', price: 1400, css: 'linear-gradient(115deg,transparent 40%,rgba(120,120,130,.25) 41%,transparent 43%),linear-gradient(35deg,transparent 60%,rgba(120,120,130,.2) 61%,transparent 62%),radial-gradient(ellipse at center,#f4f1ec 0%,#d9d4cc 70%,#b9b2a7 100%)' },
  { id: 'table:cassino', kind: 'table', name: 'Cassino Real', rarity: 'lendario', price: 2800, fx: 'tb-cassino', animated: true, css: 'radial-gradient(ellipse at center,#1a5a40 0%,#0f3d2e 55%,#0a2a20 100%)' },
  { id: 'table:viking', kind: 'table', name: 'Salão de Valhalla', rarity: 'lendario', price: 3300, fx: 'tb-viking', animated: true, set: 'viking', css: 'radial-gradient(ellipse at 50% 45%,rgba(255,170,80,.22),transparent 60%),repeating-linear-gradient(90deg,rgba(0,0,0,.28) 0 2px,transparent 2px 46px),repeating-linear-gradient(90deg,#5a3a22 0 23px,#4d311c 23px 46px)', desc: 'Mesa de tábuas do salão dos deuses, luz de fogueira e um anel de runas girando.' },
  { id: 'table:ninja', kind: 'table', name: 'Dojo ao Luar', rarity: 'lendario', price: 3300, fx: 'tb-ninja', animated: true, set: 'ninja', css: 'radial-gradient(ellipse at 50% 45%,rgba(255,90,90,.14),transparent 60%),repeating-linear-gradient(90deg,rgba(0,0,0,.25) 0 2px,transparent 2px 60px),repeating-linear-gradient(0deg,#5e6b33 0 3px,#6c7a3b 3px 6px)', desc: 'Tatame do dojo com pétalas de cerejeira caindo sobre a mesa.' },
  { id: 'table:lobisomem', kind: 'table', name: 'Clareira da Lua', rarity: 'lendario', price: 3400, fx: 'tb-lobisomem', animated: true, set: 'lobisomem', css: 'radial-gradient(ellipse at 50% 40%,rgba(200,215,255,.22),transparent 55%),radial-gradient(ellipse at 20% 90%,#1b2b22,transparent 60%),linear-gradient(160deg,#1d2d2a,#0e1a1a)', desc: 'Musgo da floresta, feixe de luar pulsando e névoa passando rente à mesa.' },
  { id: 'table:pirata', kind: 'table', name: 'Convés do Galeão', rarity: 'lendario', price: 3300, fx: 'tb-pirata', animated: true, set: 'pirata', css: 'radial-gradient(ellipse at 50% 45%,rgba(255,200,120,.18),transparent 60%),repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 2px,transparent 2px 40px),repeating-linear-gradient(0deg,#7a5232 0 20px,#6b462a 20px 40px)', desc: 'Tábuas do convés, luz de lampião e uma rosa dos ventos girando.' },
  { id: 'table:realeza', kind: 'table', name: 'Salão Real', rarity: 'lendario', price: 3600, fx: 'tb-realeza', animated: true, set: 'realeza', css: 'radial-gradient(ellipse at 50% 45%,rgba(255,80,110,.25),transparent 60%),repeating-linear-gradient(45deg,rgba(243,201,105,.10) 0 1px,transparent 1px 22px),repeating-linear-gradient(-45deg,rgba(243,201,105,.10) 0 1px,transparent 1px 22px),linear-gradient(160deg,#6a0f22,#3a0612)', desc: 'Veludo carmesim com losangos de ouro, brilho correndo e coroa de joias.' },
  { id: 'table:estrelas', kind: 'table', name: 'Noite Estrelada', rarity: 'lendario', price: 3600, fx: 'tb-estrelas', animated: true, css: 'radial-gradient(ellipse at center,#3a1240 0%,#1a0a2e 55%,#07020e 100%)' },
  { id: 'table:vulcao', kind: 'table', name: 'Vulcão', rarity: 'lendario', price: 4600, fx: 'tb-vulcao', animated: true, css: 'radial-gradient(ellipse at center,#5a1a0a 0%,#2e0c05 60%,#140502 100%)' },
];

// ------------------------------------------------------------- nomes de time
const TEAMS: ShopItem[] = [
  { id: 'team:nos', kind: 'team', name: 'Nós', rarity: 'comum', price: 0, icon: 'person' },
  { id: 'team:eles', kind: 'team', name: 'Eles', rarity: 'comum', price: 0, icon: 'person' },
  { id: 'team:cachorros', kind: 'team', name: 'Cachorros', rarity: 'comum', price: 70, icon: 'sitting-dog' },
  { id: 'team:gatos', kind: 'team', name: 'Gatos', rarity: 'comum', price: 70, icon: 'cat' },
  { id: 'team:humanos', kind: 'team', name: 'Humanos', rarity: 'comum', price: 90, icon: 'person' },
  { id: 'team:robos', kind: 'team', name: 'Robôs', rarity: 'incomum', price: 180, icon: 'robot-antennas' },
  { id: 'team:aliens', kind: 'team', name: 'Aliens', rarity: 'incomum', price: 200, icon: 'alien-skull' },
  { id: 'team:piratas', kind: 'team', name: 'Piratas', rarity: 'incomum', price: 220, icon: 'pirate-flag', set: 'pirata' },
  { id: 'team:ninjas', kind: 'team', name: 'Ninjas', rarity: 'incomum', price: 240, icon: 'ninja-head', set: 'ninja' },
  { id: 'team:caubois', kind: 'team', name: 'Caubóis', rarity: 'incomum', price: 260, icon: 'cowboy-boot' },
  { id: 'team:vikings', kind: 'team', name: 'Vikings', rarity: 'incomum', price: 230, icon: 'viking-helmet', set: 'viking' },
  { id: 'team:alcateia', kind: 'team', name: 'Alcateia', rarity: 'incomum', price: 250, icon: 'wolf-howl', set: 'lobisomem' },
  { id: 'team:realeza', kind: 'team', name: 'Realeza', rarity: 'incomum', price: 260, icon: 'imperial-crown', set: 'realeza' },
  { id: 'team:boemios', kind: 'team', name: 'Boêmios', rarity: 'raro', price: 450, icon: 'beer-stein' },
  { id: 'team:leoes', kind: 'team', name: 'Leões', rarity: 'comum', price: 80, icon: 'lion' },
  { id: 'team:galos', kind: 'team', name: 'Galos', rarity: 'comum', price: 70, icon: 'rooster' },
  { id: 'team:sapos', kind: 'team', name: 'Sapos', rarity: 'comum', price: 70, icon: 'frog' },
  { id: 'team:abelhas', kind: 'team', name: 'Abelhas', rarity: 'comum', price: 80, icon: 'bee' },
  { id: 'team:pinguins', kind: 'team', name: 'Pinguins', rarity: 'comum', price: 90, icon: 'penguin' },
  { id: 'team:macacos', kind: 'team', name: 'Macacos', rarity: 'comum', price: 90, icon: 'monkey' },
  { id: 'team:aguias', kind: 'team', name: 'Águias', rarity: 'incomum', price: 190, icon: 'eagle-head' },
  { id: 'team:tubaroes', kind: 'team', name: 'Tubarões', rarity: 'incomum', price: 210, icon: 'shark-jaws' },
  { id: 'team:touros', kind: 'team', name: 'Touros', rarity: 'incomum', price: 200, icon: 'bull-horns' },
  { id: 'team:cavalos', kind: 'team', name: 'Cavalos', rarity: 'incomum', price: 180, icon: 'horse-head' },
  { id: 'team:escorpioes', kind: 'team', name: 'Escorpiões', rarity: 'incomum', price: 220, icon: 'scorpion' },
  { id: 'team:gorilas', kind: 'team', name: 'Gorilas', rarity: 'incomum', price: 230, icon: 'gorilla' },
  { id: 'team:dragoes', kind: 'team', name: 'Dragões', rarity: 'raro', price: 520, icon: 'dragon-head' },
  { id: 'team:fantasmas', kind: 'team', name: 'Fantasmas', rarity: 'raro', price: 460, icon: 'ghost' },
  { id: 'team:magos', kind: 'team', name: 'Magos', rarity: 'raro', price: 480, icon: 'wizard-face' },
  { id: 'team:vampiros', kind: 'team', name: 'Vampiros', rarity: 'raro', price: 540, icon: 'vampire-dracula' },
  { id: 'team:ciborgues', kind: 'team', name: 'Ciborgues', rarity: 'raro', price: 560, icon: 'cyborg-face' },
  { id: 'team:astronautas', kind: 'team', name: 'Astronautas', rarity: 'raro', price: 500, icon: 'astronaut-helmet' },
  { id: 'team:unicornios', kind: 'team', name: 'Unicórnios', rarity: 'epico', price: 1100, icon: 'unicorn' },
  { id: 'team:dinossauros', kind: 'team', name: 'Dinossauros', rarity: 'epico', price: 1000, icon: 'dinosaur-rex' },
  { id: 'team:vulcanicos', kind: 'team', name: 'Vulcânicos', rarity: 'epico', price: 1200, icon: 'volcano' },
];

// ------------------------------------------------------------- frases
export const PHRASE_PACKS: ShopItem[] = [
  { id: 'phrases:boteco', kind: 'phrases', name: 'Boteco', rarity: 'comum', price: 120, desc: '"Desce mais uma!", "Pendura na conta"…' },
  { id: 'phrases:extra', kind: 'phrases', name: 'Zoeira Extra', rarity: 'incomum', price: 300, desc: '"Marreco!", "Caiu como um pato"…' },
  { id: 'phrases:viking', kind: 'phrases', name: 'Grito Viking', rarity: 'comum', price: 140, set: 'viking', desc: '"Por Odin!", "Skål!", "Rumo a Valhalla!"…' },
  { id: 'phrases:ninja', kind: 'phrases', name: 'Silêncio Ninja', rarity: 'comum', price: 140, set: 'ninja', desc: '"Nem me viu chegar", "Golpe nas sombras"…' },
  { id: 'phrases:lobisomem', kind: 'phrases', name: 'Uivo da Alcateia', rarity: 'comum', price: 150, set: 'lobisomem', desc: '"Auuuuu!", "Lua cheia, mão cheia"…' },
  { id: 'phrases:pirata', kind: 'phrases', name: 'Grito Pirata', rarity: 'comum', price: 140, set: 'pirata', desc: '"Arrr!", "Ao tesouro!"…' },
  { id: 'phrases:realeza', kind: 'phrases', name: 'Etiqueta Real', rarity: 'comum', price: 150, set: 'realeza', desc: '"Curvem-se!", "Isso é digno da coroa"…' },
  { id: 'phrases:provocacao', kind: 'phrases', name: 'Provocação', rarity: 'raro', price: 480, desc: '"Chora não!", "Pede música no Fantástico"…' },
];

// ------------------------------------------------------------- kits de manilha
export const KITS: ShopItem[] = [
  { id: 'kit:classico', kind: 'kit', name: 'Clássico', rarity: 'comum', price: 0, desc: 'As manilhas aparecem como cartas normais.' },
  { id: 'kit:bichos', kind: 'kit', name: 'Bichos', rarity: 'incomum', price: 320, designs: ['wolf-head', 'bear-head', 'owl', 'fox-head', 'snake', 'tiger-head'], theme: { bg: 'linear-gradient(160deg,#f3f0df,#d9e8c8)', ring: '#3d7a3a' } },
  { id: 'kit:viking', kind: 'kit', name: 'Viking', rarity: 'raro', price: 560, set: 'viking', designs: ['horned-helm', 'viking-helmet', 'battle-axe', 'drakkar', 'rune-stone', 'thor-hammer'], theme: { bg: 'linear-gradient(160deg,#eef1f4,#c9d3dc)', ring: '#4a5a6a' } },
  { id: 'kit:mar', kind: 'kit', name: 'Fundo do Mar', rarity: 'raro', price: 680, designs: ['octopus', 'shark-fin', 'sea-turtle', 'jellyfish', 'seahorse', 'anchor'], theme: { bg: 'linear-gradient(160deg,#e6f6fb,#b8e0ec)', ring: '#1f6f8b' } },
  { id: 'kit:medieval', kind: 'kit', name: 'Medieval', rarity: 'raro', price: 820, designs: ['crossed-swords', 'castle', 'crown', 'black-knight-helm', 'dragon-head', 'shield'], theme: { bg: 'linear-gradient(160deg,#f6efe0,#e2d2b0)', ring: '#7a5a25' } },
  { id: 'kit:espacial', kind: 'kit', name: 'Espacial', rarity: 'epico', price: 1500, designs: ['rocket', 'ringed-planet', 'alien-skull', 'astronaut-helmet', 'ufo', 'satellite'], theme: { bg: 'linear-gradient(160deg,#eceaf8,#cfcaf0)', ring: '#4b3fa0' } },
  { id: 'kit:ninja', kind: 'kit', name: 'Ninja', rarity: 'epico', price: 1700, animated: true, set: 'ninja', designs: ['ninja-head', 'ninja-mask', 'ninja-star', 'katana', 'running-ninja', 'ninja-heroic-stance'], theme: { bg: 'linear-gradient(160deg,#fff4f0,#f4d3c8)', ring: '#b0302a' } },
  { id: 'kit:pirata', kind: 'kit', name: 'Pirata', rarity: 'epico', price: 1800, animated: true, set: 'pirata', designs: ['pirate-captain', 'pirate-skull', 'parrot-head', 'pirate-hook', 'treasure-map', 'galleon'], theme: { bg: 'linear-gradient(160deg,#f7efe0,#e6cfa6)', ring: '#5a3a1a' } },
  { id: 'kit:mitologia', kind: 'kit', name: 'Mitologia', rarity: 'lendario', price: 4400, animated: true, designs: ['trident', 'pegasus', 'medusa-head', 'minotaur', 'lightning-trio', 'spartan-helmet'], theme: { bg: 'linear-gradient(160deg,#fffaf0,#f0dfb0)', ring: '#a07a20' } },
  { id: 'kit:lobisomem', kind: 'kit', name: 'Lobisomem', rarity: 'lendario', price: 4200, animated: true, set: 'lobisomem', designs: ['werewolf', 'wolf-howl', 'direwolf', 'moon-claws', 'claw-slashes', 'moon-bats'], theme: { bg: 'linear-gradient(160deg,#eef0f8,#c9cde6)', ring: '#2b2d4a' } },
  { id: 'kit:realeza', kind: 'kit', name: 'Cassino Real', rarity: 'lendario', price: 4600, animated: true, set: 'realeza', designs: ['imperial-crown', 'cut-diamond', 'queen-crown', 'crowned-heart', 'poker-hand', 'gem-necklace'], theme: { bg: 'linear-gradient(160deg,#fffaf0,#f0dfb0)', ring: '#8a1a2a' } },
];

// ------------------------------------------------------------- gritos de truco (pedido 61)
/** Mudam a animação do TRUCO/SEIS/NOVE/DOZE de quem pede. Incomum: fonte e cores; Raro: + efeito e som;
 *  Épico: animação própria nos 4 níveis; Lendário: + cena de DOZE em tela cheia e efeito na mesa. */
export const SHOUTS: ShopItem[] = [
  { id: 'shout:classico', kind: 'shout', name: 'Truco Clássico', rarity: 'comum', price: 0, desc: 'O tapa na mesa, as fichas, a tempestade e a loucura do doze.' },
  { id: 'shout:boteco', kind: 'shout', name: 'Letreiro de Boteco', rarity: 'incomum', price: 220, desc: 'Letras de placa pintada à mão, vermelho e amarelo de boteco.' },
  { id: 'shout:neon', kind: 'shout', name: 'Neon da Madrugada', rarity: 'incomum', price: 300, desc: 'Tubo de neon rosa e azul de bar aberto até tarde.' },
  { id: 'shout:giz', kind: 'shout', name: 'Giz de Bilhar', rarity: 'incomum', price: 260, desc: 'Escrito a giz azul, do jeito do placar da mesa de sinuca.' },
  { id: 'shout:faisca', kind: 'shout', name: 'Faísca', rarity: 'raro', price: 520, sfx: 'spark', desc: 'Faíscas elétricas saltando das letras, com estalo próprio.' },
  { id: 'shout:fumaca', kind: 'shout', name: 'Fumaça de Bar', rarity: 'raro', price: 600, sfx: 'smoke', desc: 'O grito sai de uma nuvem de fumaça subindo devagar.' },
  { id: 'shout:quermesse', kind: 'shout', name: 'Confete de Quermesse', rarity: 'raro', price: 680, sfx: 'party', desc: 'Bandeirinhas e confete colorido com apito de festa.' },
  { id: 'shout:tempestade', kind: 'shout', name: 'Tempestade', rarity: 'epico', price: 1300, animated: true, sfx: 'thunder', desc: 'Vento, chuva e raios que crescem do truco ao doze.' },
  { id: 'shout:fichas', kind: 'shout', name: 'Fichas Voando', rarity: 'epico', price: 1500, animated: true, sfx: 'allin', desc: 'Fichas de cassino em pilhas, cascatas e explosão no doze.' },
  { id: 'shout:arena', kind: 'shout', name: 'Arena', rarity: 'epico', price: 1700, animated: true, sfx: 'arena', desc: 'Gongo, holofotes e torcida: cada pedido é um round.' },
  { id: 'shout:vulcao', kind: 'shout', name: 'Vulcão', rarity: 'lendario', price: 3600, animated: true, sfx: 'meteor', desc: 'Lava subindo a cada pedido até a erupção do doze em tela cheia.' },
  { id: 'shout:viking', kind: 'shout', name: 'Trovão Viking', rarity: 'lendario', price: 3800, animated: true, sfx: 'zeus', collection: 'viking', desc: 'Martelo de Thor, runas e o céu de Valhalla se abrindo no doze.' },
  { id: 'shout:ninja', kind: 'shout', name: 'Golpe Ninja', rarity: 'lendario', price: 3800, animated: true, sfx: 'katana', collection: 'ninja', desc: 'Cortes de katana, shurikens e a lua vermelha no doze.' },
  { id: 'shout:lobisomem', kind: 'shout', name: 'Uivo da Lua', rarity: 'lendario', price: 4000, animated: true, sfx: 'howl', collection: 'lobisomem', desc: 'Garras, lua cheia e o uivo da alcateia tomando a tela no doze.' },
  { id: 'shout:pirata', kind: 'shout', name: 'Bala de Canhão', rarity: 'lendario', price: 3900, animated: true, sfx: 'cannon', collection: 'pirata', desc: 'Tiros de canhão, dobrões e o galeão cruzando a tela no doze.' },
  { id: 'shout:realeza', kind: 'shout', name: 'Decreto Real', rarity: 'lendario', price: 4200, animated: true, sfx: 'royal', collection: 'realeza', desc: 'Trombetas, diamantes e a coroa descendo sobre a mesa no doze.' },
];

// ------------------------------------------------------------- placares (pedido 63)
/** Visual do placar de cima (fundo, números, moldura) e animação ao pontuar. Os nomes vêm dos Times. */
export const BOARDS: ShopItem[] = [
  // pedido 192: estilos da bolinha de sinal (o parceiro vê o estilo de quem fez o sinal)
  { id: 'signal:classico', kind: 'signal', name: 'Bolinha Clássica', rarity: 'comum', price: 0, fx: 'sgs-classico', desc: 'A bolinha creme de sempre, com borda dourada.' },
  { id: 'signal:ficha-verde', kind: 'signal', name: 'Ficha Verde', rarity: 'comum', price: 120, fx: 'sgs-ficha-verde', desc: 'Ficha de cassino verde com listras na borda.' },
  { id: 'signal:giz', kind: 'signal', name: 'Lousa de Giz', rarity: 'comum', price: 140, fx: 'sgs-giz', desc: 'Bolinha de lousa com o contorno riscado a giz.' },
  { id: 'signal:ficha-vermelha', kind: 'signal', name: 'Ficha de Pôquer', rarity: 'incomum', price: 260, fx: 'sgs-ficha-vermelha', desc: 'Ficha vermelha de pôquer com faixas brancas.' },
  { id: 'signal:tampinha', kind: 'signal', name: 'Tampinha de Boteco', rarity: 'incomum', price: 280, fx: 'sgs-tampinha', desc: 'Tampinha de garrafa com a borda serrilhada.' },
  { id: 'signal:prata', kind: 'signal', name: 'Moeda de Prata', rarity: 'raro', price: 560, fx: 'sgs-prata', desc: 'Moeda de prata com a borda serrilhada e brilho frio.' },
  { id: 'signal:neon', kind: 'signal', name: 'Néon do Bar', rarity: 'raro', price: 620, fx: 'sgs-neon', desc: 'Anel de néon rosa que acende em volta do sinal.' },
  { id: 'signal:ouro', kind: 'signal', name: 'Moeda de Ouro', rarity: 'epico', price: 1400, animated: true, fx: 'sgs-ouro', desc: 'Moeda de ouro com um reflexo que gira na borda.' },
  { id: 'signal:safira', kind: 'signal', name: 'Safira Lapidada', rarity: 'epico', price: 1500, animated: true, fx: 'sgs-safira', desc: 'Pedra azul lapidada que cintila em volta do sinal.' },
  { id: 'signal:holo', kind: 'signal', name: 'Holográfica', rarity: 'lendario', price: 3600, animated: true, fx: 'sgs-holo', desc: 'Anel iridescente que gira com as cores do arco-íris.' },
  { id: 'signal:brasa', kind: 'signal', name: 'Brasa', rarity: 'lendario', price: 3700, animated: true, fx: 'sgs-brasa', desc: 'Bolinha em brasa, com um calor que pulsa em volta.' },
  { id: 'board:madeira', kind: 'board', name: 'Letreiro de Madeira', rarity: 'comum', price: 0, fx: 'bd-madeira', desc: 'O letreiro de madeira com números dourados de sempre.' },
  { id: 'board:lousa', kind: 'board', name: 'Lousa de Giz de Boteco', rarity: 'incomum', price: 240, fx: 'bd-lousa', desc: 'Quadro-negro com moldura de madeira e números a giz.' },
  { id: 'board:metal', kind: 'board', name: 'Placa de Metal', rarity: 'incomum', price: 300, fx: 'bd-metal', desc: 'Chapa escovada com rebites e números estampados.' },
  { id: 'board:neon', kind: 'board', name: 'Neon do Bar', rarity: 'raro', price: 560, fx: 'bd-neon', desc: 'Números em neon que piscam quando o time pontua.' },
  { id: 'board:bilhar', kind: 'board', name: 'Placar de Bilhar', rarity: 'raro', price: 640, fx: 'bd-bilhar', desc: 'Feltro verde e bolas numeradas que rolam a cada ponto.' },
  { id: 'board:led', kind: 'board', name: 'Painel de Estádio LED', rarity: 'epico', price: 1400, animated: true, fx: 'bd-led', desc: 'Telão de LED: números viram a cada ponto e o painel pisca na mão de 11.' },
  { id: 'board:cassino', kind: 'board', name: 'Cassino', rarity: 'epico', price: 1600, animated: true, fx: 'bd-cassino', desc: 'Roleta gira a cada ponto; fichas acendem na mão de 11.' },
  { id: 'board:vegas', kind: 'board', name: 'Letreiro de Las Vegas', rarity: 'lendario', price: 3600, animated: true, fx: 'bd-vegas', desc: 'Lâmpadas correndo em volta o tempo todo e show de luzes na vitória.' },
  { id: 'board:viking', kind: 'board', name: 'Pergaminho Viking', rarity: 'lendario', price: 3800, animated: true, fx: 'bd-viking', collection: 'viking', desc: 'Pergaminho com runas que brilham; a vitória abre o céu de Valhalla.' },
  { id: 'board:ninja', kind: 'board', name: 'Placar Ninja', rarity: 'lendario', price: 3800, animated: true, fx: 'bd-ninja', collection: 'ninja', desc: 'Pergaminho laqueado com pétalas caindo; corte de katana na vitória.' },
  { id: 'board:lobisomem', kind: 'board', name: 'Placar da Lua Cheia', rarity: 'lendario', price: 3900, animated: true, fx: 'bd-lobisomem', collection: 'lobisomem', desc: 'A lua passa atrás dos números; uivo de luz na vitória.' },
  { id: 'board:pirata', kind: 'board', name: 'Mapa do Tesouro', rarity: 'lendario', price: 3900, animated: true, fx: 'bd-pirata', collection: 'pirata', desc: 'Mapa antigo com bússola girando; baú de moedas na vitória.' },
  { id: 'board:realeza', kind: 'board', name: 'Placar Real', rarity: 'lendario', price: 4200, animated: true, fx: 'bd-realeza', collection: 'realeza', desc: 'Veludo vinho, ouro e brilho de diamante; coroa na vitória.' },
];

export const ALL_ITEMS: ShopItem[] = [
  ...avatarItems,
  ...FRAMES,
  ...NAMES,
  ...BACKS,
  ...FRONTS,
  ...SUITS,
  ...TABLES,
  ...TEAMS,
  ...PHRASE_PACKS,
  ...KITS,
  ...SHOUTS,
  ...BOARDS,
];

// ------------------------------------------------------------- prêmios exclusivos da Jornada
/** Itens novos que só existem como prêmio da Jornada. */
const JOURNEY_NEW: ShopItem[] = [
  { id: 'avatar:jornada-dono-boteco', kind: 'avatar', name: 'Dono do Boteco', rarity: 'raro', price: 0, avatar: 'jornada-dono-boteco', desc: 'O bigode do Seu Valdir e o pano de prato no ombro.' },
  { id: 'avatar:jornada-banqueiro', kind: 'avatar', name: 'Banqueiro', rarity: 'epico', price: 0, avatar: 'jornada-banqueiro', desc: 'Cartola, gravata-borboleta e cofre cheio.' },
  { id: 'avatar:jornada-lenda', kind: 'avatar', name: 'Lenda do Truco', rarity: 'lendario', price: 0, avatar: 'jornada-lenda', desc: 'Coroa de louros dourada de quem venceu a Mesa dos Lendários.' },
  { id: 'team:estrela-boteco', kind: 'team', name: 'Estrela do Boteco', rarity: 'raro', price: 0, icon: 'star-medal' },
  { id: 'frame:estrela-suprema', kind: 'frame', name: 'Estrela Suprema', rarity: 'lendario', price: 0, fx: 'fr-suprema', animated: true, desc: 'Estrelas douradas girando em volta do avatar. Só para quem juntou as 300 estrelas da Jornada.' },
  { id: 'team:lendas', kind: 'team', name: 'Lendas', rarity: 'lendario', price: 0, icon: 'laurel-crown' },
  { id: 'kit:fichas', kind: 'kit', name: 'Fichas Marcadas', rarity: 'epico', price: 0, animated: true, designs: ['poker-hand', 'rolling-dices', 'money-stack', 'ace', 'two-coins', 'pocket-watch'], theme: { bg: 'linear-gradient(160deg,#eafff2,#a8d8b8)', ring: '#0f4a30' } },
];
ALL_ITEMS.push(...JOURNEY_NEW);

// ------------------------------------------------------------- míticos e títulos (pedido 55)
const MYTH = (from: string) => ({ rarity: 'mitico' as const, price: 0, from, animated: true });
/** Peças míticas novas (fora o conjunto Lenda do Truco e a Estrela Suprema, que viraram míticos). */
export const MYTHIC_NEW: ShopItem[] = [
  { id: 'suits:lenda', kind: 'suits', name: 'Naipes da Lenda', rarity: 'mitico', price: 0, desc: 'Carmim e ouro com brilho prismático e filete dourado.' },
  { id: 'phrases:lenda', kind: 'phrases', name: 'Voz da Lenda', rarity: 'mitico', price: 0, desc: '"Curvem-se à Lenda!", "Essa mesa é minha"…' },
  { id: 'kit:cofre-magnata', kind: 'kit', name: 'Cofre do Magnata', ...MYTH('mitico-magnata'), exclusive: 'Conquista mítica O Magnata', designs: ['gold-bar', 'bank', 'money-stack', 'diamond-ring', 'two-coins', 'cash'], theme: { bg: 'linear-gradient(160deg,#fff8e0,#e8c870)', ring: '#7a0a1e' }, desc: 'Zap: chuva de barras de ouro e o cofre explodindo no meio da mesa.' },
  { id: 'frame:invicto', kind: 'frame', name: 'Invicto', ...MYTH('mitico-invicto'), fx: 'fr-invicto', exclusive: 'Conquista mítica Invicto', desc: 'Anel de lâminas carmim e ouro girando em volta de um escudo de luz.' },
  { id: 'name:coroa-fogo', kind: 'name', name: 'Coroa de Fogo', ...MYTH('mitico-topo'), fx: 'nfx-coroa-fogo', exclusive: 'Conquista mítica Topo da Tabela', desc: 'Letras em brasa carmim e ouro com uma coroa de chamas por cima.' },
  { id: 'table:galeria-lendas', kind: 'table', name: 'Galeria das Lendas', ...MYTH('mitico-colecionador'), fx: 'tb-galeria', exclusive: 'Conquista mítica Colecionador Supremo', css: 'radial-gradient(ellipse at 50% 0%,rgba(255,236,190,.10),transparent 55%),radial-gradient(ellipse at 30% 70%,rgba(60,52,44,.35),transparent 60%),radial-gradient(ellipse at 75% 30%,rgba(48,42,36,.4),transparent 55%),linear-gradient(160deg,#16130f,#0a0908 55%,#030303)', desc: 'Mármore negro com veios de ouro, moldura dourada com friso de naipes, brasão da Lenda apagado no centro e facho de luz de cima.' },
  { id: 'back:panteao-rivais', kind: 'back', name: 'Panteão dos Rivais', ...MYTH('mitico-rivais'), fx: 'bk-panteao', exclusive: 'Conquista mítica Senhor dos Rivais', desc: 'Os 10 rivais derrotados em medalhões girando em volta de uma coroa de louros.' },
  { id: 'board:lenda', kind: 'board', name: 'Placar da Lenda', rarity: 'mitico', price: 0, animated: true, fx: 'bd-lenda', collection: 'lenda', desc: 'Mármore negro e ouro, louros em volta e coroa acesa na vitória.' },
  { id: 'signal:constelacao', kind: 'signal', name: 'Constelação', ...MYTH('mitico-dupla'), animated: true, fx: 'sgs-constelacao', exclusive: 'Conquista mítica Dupla Afinada', desc: 'Céu de veludo com estrelas em órbita e uma moldura que gira devagar.' },
  { id: 'shout:rei', kind: 'shout', name: 'Grito do Rei', ...MYTH('mitico-rei-doze'), sfx: 'king', exclusive: 'Conquista mítica Rei do Doze', desc: 'Trono de ouro, coroa carmim e o salão inteiro se curvando no doze.' },
  { id: 'avatar:mitico-disciplinado', kind: 'avatar', name: 'O Disciplinado', ...MYTH('mitico-disciplina'), avatar: 'mitico-disciplinado', exclusive: 'Conquista mítica Disciplina de Ferro', desc: 'Faixa carmim na testa, quimono negro e faixa dourada de quem nunca falta.' },
];
/** Títulos (embaixo do nome na mesa, no perfil e para os amigos). */
export const TITLES: ShopItem[] = [
  { id: 'title:nenhum', kind: 'title', name: 'Sem título', rarity: 'comum', price: 0 },
  { id: 'title:estreante', kind: 'title', name: 'Estreante', rarity: 'comum', price: 0, from: 'primeira', exclusive: 'Conquista Primeira vitória' },
  { id: 'title:conectado', kind: 'title', name: 'Conectado', rarity: 'incomum', price: 0, from: 'online-1', exclusive: 'Conquista Primeira partida online' },
  { id: 'title:truqueiro', kind: 'title', name: 'Truqueiro de Respeito', rarity: 'raro', price: 0, from: 'vitorias50', exclusive: 'Conquista Truqueiro de respeito' },
  { id: 'title:duelista', kind: 'title', name: 'Duelista', rarity: 'raro', price: 0, from: 'duelo10', exclusive: 'Conquista Duelista' },
  { id: 'title:rei-boteco', kind: 'title', name: 'Rei do Boteco', rarity: 'epico', price: 0, from: 'vitorias200', exclusive: 'Conquista Rei do boteco' },
  { id: 'title:lenda-do-truco', kind: 'title', name: 'Lenda do Truco', ...MYTH('mitico-lenda'), fx: 'tt-lenda', exclusive: 'Jornada · vencer a fase 100' },
  { id: 'title:perfeicao', kind: 'title', name: 'Perfeição', ...MYTH('mitico-perfeicao'), fx: 'tt-perfeicao', exclusive: 'Jornada · 300 estrelas' },
  { id: 'title:magnata', kind: 'title', name: 'O Magnata', ...MYTH('mitico-magnata'), fx: 'tt-magnata', exclusive: 'Conquista mítica O Magnata' },
  { id: 'title:invicto', kind: 'title', name: 'Invicto', ...MYTH('mitico-invicto'), fx: 'tt-invicto', exclusive: 'Conquista mítica Invicto' },
  { id: 'title:lenda-ranqueado', kind: 'title', name: 'Lenda do Ranqueado', ...MYTH('mitico-topo'), fx: 'tt-ranqueado', exclusive: 'Conquista mítica Topo da Tabela' },
  { id: 'title:colecionador', kind: 'title', name: 'Colecionador Supremo', ...MYTH('mitico-colecionador'), fx: 'tt-colecionador', exclusive: 'Conquista mítica Colecionador Supremo' },
  { id: 'title:senhor-rivais', kind: 'title', name: 'Senhor dos Rivais', ...MYTH('mitico-rivais'), fx: 'tt-rivais', exclusive: 'Conquista mítica Senhor dos Rivais' },
  { id: 'title:rei-doze', kind: 'title', name: 'Rei do Doze', ...MYTH('mitico-rei-doze'), fx: 'tt-rei-doze', exclusive: 'Conquista mítica Rei do Doze' },
  { id: 'title:disciplina', kind: 'title', name: 'Disciplina de Ferro', ...MYTH('mitico-disciplina'), fx: 'tt-disciplina', exclusive: 'Conquista mítica Disciplina de Ferro' },
];
ALL_ITEMS.push(...MYTHIC_NEW, ...TITLES);
AVATAR_GENDER['mitico-disciplinado'] = 'u';
AVATAR_GENDER['jornada-dono-boteco'] = 'm';
AVATAR_GENDER['jornada-banqueiro'] = 'm';
AVATAR_GENDER['jornada-lenda'] = 'u';

// ------------------------------------------------------------- evento de Natal e Réveillon (pedido 32.1)
const EV_NATAL = 'Evento de Natal · missão do evento';
const EV_REV = 'Réveillon · fase Contagem Regressiva';
/** Coleção "Natal no Boteco" (10 peças) e peças do Réveillon: nunca na loja nem nos baús. */
export const EVENT_ITEMS: ShopItem[] = [
  { id: 'avatar:natal-gorro', kind: 'avatar', name: 'Gorro de Noel', rarity: 'epico', price: 0, avatar: 'natal-gorro', set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: 'Gorro vermelho de pompom, cachecol listrado e bochecha corada.' },
  { id: 'frame:natal', kind: 'frame', name: 'Pisca-Pisca', rarity: 'epico', price: 0, fx: 'fr-natal', animated: true, set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: 'Fio de luzinhas coloridas que acendem em sequência.' },
  { id: 'name:natal', kind: 'name', name: 'Nome Nevado', rarity: 'epico', price: 0, fx: 'nfx-natal', animated: true, set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: 'Letras vermelho-natal com neve acumulada em cima.' },
  { id: 'back:natal', kind: 'back', name: 'Noite Feliz', rarity: 'lendario', price: 0, fx: 'bk-natal', animated: true, set: 'natal', event: 'natal', exclusive: 'Evento de Natal · Trilha de Natal, 21 biscoitos', desc: 'Pinheiro iluminado, presentes e neve caindo sem parar.' },
  { id: 'front:natal', kind: 'front', name: 'Cartão de Natal', rarity: 'raro', price: 0, set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: 'Papel de cartão com faixa de bastão doce: Rei Noel, Dama Mamãe Noel e Valete Duende.' },
  { id: 'suits:natal', kind: 'suits', name: 'Naipes de Bala', rarity: 'incomum', price: 0, set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: 'Vermelho-bala e verde-pinheiro com filete dourado.' },
  { id: 'table:natal', kind: 'table', name: 'Mesa de Natal', rarity: 'lendario', price: 0, fx: 'tb-natal', animated: true, set: 'natal', event: 'natal', exclusive: 'Evento de Natal · Trilha de Natal, 15 biscoitos', css: 'radial-gradient(ellipse at 50% 45%,rgba(255,220,140,.2),transparent 60%),repeating-linear-gradient(0deg,transparent 0 22px,rgba(243,201,105,.22) 22px 23px,transparent 23px 34px,rgba(200,20,40,.35) 34px 44px,transparent 44px 56px),repeating-linear-gradient(90deg,transparent 0 22px,rgba(243,201,105,.22) 22px 23px,transparent 23px 34px,rgba(200,20,40,.35) 34px 44px,transparent 44px 56px),linear-gradient(160deg,#1f5a34,#0f3420)', desc: 'Toalha xadrez verde e vermelha, luz de vela e neve caindo sobre a mesa.' },
  { id: 'team:duendes', kind: 'team', name: 'Duendes', rarity: 'raro', price: 0, icon: 'elf-helmet', set: 'natal', event: 'natal', exclusive: EV_NATAL },
  { id: 'phrases:natal', kind: 'phrases', name: 'Feliz Natal', rarity: 'comum', price: 0, set: 'natal', event: 'natal', exclusive: EV_NATAL, desc: '"Ho ho ho!", "Presente pra mim?"…' },
  { id: 'shout:natal', kind: 'shout', name: 'Sino de Natal', rarity: 'lendario', price: 0, animated: true, sfx: 'sleigh', collection: 'natal', event: 'natal', exclusive: 'Evento de Natal · Trilha de Natal, 15 biscoitos', desc: 'Sinos, neve e o trenó do Noel cruzando o céu no doze.' },
  { id: 'kit:natal', kind: 'kit', name: 'Natal do Zap', rarity: 'lendario', price: 0, animated: true, set: 'natal', event: 'natal', exclusive: 'Prêmio do Chefão de Natal: Noel do Zap', designs: ['santa-hat', 'present', 'snowman', 'gingerbread-man', 'candy-canes', 'deer-head'], theme: { bg: 'linear-gradient(160deg,#fff6f2,#f2d0c8)', ring: '#b3141e' }, desc: 'Zap do Papai Noel: o trenó cruza a mesa puxado pelas renas.' },
  // pedido 64: peças de Natal no lugar das de Ano Novo na Trilha de Natal
  { id: 'title:ajudante-noel', kind: 'title', name: 'Ajudante do Noel', rarity: 'raro', price: 0, fx: 'tt-natal', collection: 'natal', event: 'natal', exclusive: 'Evento de Natal · Trilha de Natal, 9 biscoitos' },
  { id: 'back:natal-treno', kind: 'back', name: 'Trenó na Lua', rarity: 'lendario', price: 0, fx: 'bk-treno', animated: true, collection: 'natal', event: 'natal', exclusive: 'Evento de Natal · Trilha de Natal, 18 biscoitos', desc: 'O trenó do Noel cruzando a lua cheia sobre a neve.' },
  // Réveillon (31/12 a 06/01): saem da fase especial Contagem Regressiva
  { id: 'frame:fogos', kind: 'frame', name: 'Fogos da Virada', rarity: 'epico', price: 0, fx: 'fr-fogos', animated: true, event: 'reveillon', exclusive: EV_REV, desc: 'Fogos de artifício estourando em volta do avatar.' },
  { id: 'back:virada', kind: 'back', name: 'Virada', rarity: 'lendario', price: 0, fx: 'bk-virada', animated: true, event: 'reveillon', exclusive: EV_REV, desc: 'Meia-noite na praia: relógio no 12, taças e fogos no céu.' },
  { id: 'name:reveillon', kind: 'name', name: 'Dourado da Virada', rarity: 'epico', price: 0, fx: 'nfx-reveillon', animated: true, event: 'reveillon', exclusive: EV_REV, desc: 'Ouro brilhante com faíscas de fogos.' },
];
ALL_ITEMS.push(...EVENT_ITEMS);
AVATAR_GENDER['natal-gorro'] = 'u';
AVATAR_GENDER['evento-noel'] = 'm';

/**
 * Tabela de prêmios da Jornada (pedido 27). Itens que já existiam viram exclusivos:
 * saem da loja, do sorteio dos bots e do código de presente; quem já tinha continua com eles.
 */
export const JOURNEY_PRIZES: { id: string; level?: number; stars?: number; name?: string; rarity?: Rarity; set?: string }[] = [
  { id: 'frame:desbravador', level: 10, rarity: 'incomum' },
  { id: 'phrases:boteco', level: 15, name: 'Boteco Raiz', rarity: 'incomum' },
  { id: 'avatar:jornada-dono-boteco', level: 20 },
  { id: 'team:boemios', level: 20, name: 'Turma do Boteco' },
  { id: 'back:verde', level: 30, name: 'Feltro do Clube', rarity: 'raro' },
  { id: 'frame:fumaca', level: 40, name: 'Sócio do Clube' },
  { id: 'name:ouro', level: 40, name: 'Ouro do Clube' },
  { id: 'table:veludo', level: 50, name: 'Porão Secreto', rarity: 'epico' },
  { id: 'kit:fichas', level: 60 },
  { id: 'avatar:jornada-banqueiro', level: 70 },
  { id: 'back:ouro', level: 80, name: 'Cofre de Ouro' },
  { id: 'frame:diamantes', level: 90, name: 'Coroa da Mesa' },
  // conjunto "Lenda do Truco" (fase 100): MÍTICO desde o pedido 55
  { id: 'avatar:jornada-lenda', level: 100, set: 'lenda', rarity: 'mitico' },
  { id: 'frame:cartas', level: 100, name: 'Aura da Lenda', set: 'lenda', rarity: 'mitico' },
  { id: 'name:fogo', level: 100, name: 'Chama da Lenda', set: 'lenda', rarity: 'mitico' },
  { id: 'back:naipes', level: 100, name: 'Chuva de Naipes da Lenda', set: 'lenda', rarity: 'mitico' },
  { id: 'front:holo', level: 100, name: 'Corte Lendária', set: 'lenda', rarity: 'mitico' },
  { id: 'suits:lenda', level: 100, set: 'lenda', rarity: 'mitico' },
  { id: 'table:estrelas', level: 100, name: 'Mesa dos Lendários', set: 'lenda', rarity: 'mitico' },
  { id: 'team:lendas', level: 100, set: 'lenda', rarity: 'mitico' },
  { id: 'phrases:lenda', level: 100, set: 'lenda', rarity: 'mitico' },
  { id: 'kit:mitologia', level: 100, name: 'Panteão da Lenda', set: 'lenda', rarity: 'mitico' },
  { id: 'board:lenda', level: 100, rarity: 'mitico' },
  // marcos de estrelas
  { id: 'team:estrela-boteco', stars: 30 },
  { id: 'frame:estrela-suprema', stars: 300, rarity: 'mitico' },
];
for (const p of JOURNEY_PRIZES) {
  const it = ALL_ITEMS.find((i) => i.id === p.id);
  if (!it) throw new Error(`Prêmio da Jornada inexistente: ${p.id}`);
  it.price = 0;
  it.journey = { level: p.level, stars: p.stars };
  it.exclusive = p.level ? `Exclusivo da Jornada · Fase ${p.level}` : `Exclusivo da Jornada · ${p.stars} estrelas`;
  if (p.name) it.name = p.name;
  if (p.rarity) it.rarity = p.rarity;
  if (p.set) it.set = p.set;
}

/** Prêmios de uma fase (para a tela de vitória e o mapa). */
export function journeyPrizesOf(level: number): ShopItem[] {
  return ALL_ITEMS.filter((i) => i.journey?.level === level);
}
// ------------------------------------------------------------- coleções temáticas
export interface ThemeDef {
  id: string;
  name: string;
  /** Cor de destaque do tema (cartões da coleção). */
  color: string;
  icon: string;
  /** Nome do efeito ativado com as 10 peças equipadas. */
  bonus: string;
  /** Conquista de coleção completa. */
  achv: string;
  /** Faixa da vitória com o bônus ativo e ícones que caem na tela. */
  win: string;
  rain: string[];
  /** Cores do brilho da chuva/banner. */
  glow: string;
  /** Conjunto que só se ganha na Jornada (nunca vira pacote da loja). */
  journey?: boolean;
  /** Coleção de evento sazonal (nunca vira pacote da loja). */
  event?: boolean;
}
export const THEMES: ThemeDef[] = [
  { id: 'viking', name: 'Viking', color: '#8fb3cf', icon: 'viking-helmet', achv: 'Filho de Odin', win: 'Vitória em Valhalla!', rain: [], glow: '#8cd2ff', bonus: 'Vitória em Valhalla: chuva de runas ao vencer e brilho gelado no seu avatar.' },
  { id: 'ninja', name: 'Ninja', color: '#e0525a', icon: 'ninja-head', achv: 'Mestre das Sombras', win: 'Vitória nas Sombras!', rain: ['ninja-star', 'lotus-flower'], glow: '#ff6b75', bonus: 'Vitória nas Sombras: chuva de shurikens e pétalas ao vencer e aura carmesim no seu avatar.' },
  { id: 'lobisomem', name: 'Lobisomem', color: '#a9b4e8', icon: 'wolf-howl', achv: 'Líder da Alcateia', win: 'A alcateia uivou!', rain: ['moon-claws', 'paw'], glow: '#c9d2ff', bonus: 'Uivo da Vitória: garras e luas caindo ao vencer e brilho de lua cheia no seu avatar.' },
  { id: 'pirata', name: 'Pirata', color: '#e0b45a', icon: 'pirate-flag', achv: 'Rei dos Sete Mares', win: 'Tesouro conquistado!', rain: ['two-coins', 'pirate-skull'], glow: '#ffd27a', bonus: 'Tesouro Conquistado: chuva de dobrões ao vencer e reflexo dourado no seu avatar.' },
  { id: 'realeza', name: 'Cassino Real', color: '#f08aa0', icon: 'imperial-crown', achv: 'Sangue Real', win: 'Vitória da Realeza!', rain: ['cut-diamond', 'imperial-crown'], glow: '#ffd98a', bonus: 'Vitória da Realeza: diamantes e coroas caindo ao vencer e aura de ouro e rubi no seu avatar.' },
  { id: 'lenda', name: 'Lenda do Truco', color: '#ffd76a', icon: 'laurel-crown', achv: 'Lenda do Truco', win: 'Lenda da Mesa!', rain: ['laurel-crown', 'star-formation'], glow: '#ffe08a', bonus: 'Coroa da Lenda: louros e estrelas caindo ao vencer e brilho dourado no seu avatar.', journey: true },
  { id: 'natal', name: 'Natal no Boteco', color: '#e0424a', icon: 'santa-hat', achv: 'Espírito de Natal', win: 'Feliz Natal, campeão!', rain: ['present', 'snowflake-1'], glow: '#ffd0d0', bonus: 'Noite Feliz: presentes e flocos de neve caindo ao vencer e brilho de pisca-pisca no seu avatar.', event: true },
];

export function themeItems(theme: string): ShopItem[] {
  return ALL_ITEMS.filter((i) => i.set === theme);
}

/** Pacote completo: ~20% de desconto sobre a soma; peças que o jogador já tem saem do preço. */
export function packPrice(theme: string, owned: string[]): { full: number; price: number; missing: ShopItem[] } {
  const items = themeItems(theme);
  const missing = items.filter((i) => !isOwned(owned, i.id));
  const full = missing.reduce((a, i) => a + i.price, 0);
  return { full, price: Math.round((full * 0.8) / 10) * 10, missing };
}

/** Visual dos chefões da Jornada: nunca aparecem na loja, no inventário ou na coleção. */
export const BOSS_ITEMS: ShopItem[] = [
  { id: 'frame:chefe-ze', kind: 'frame', name: 'Moldura do Zé do Zap', rarity: 'lendario', price: 0, fx: 'fr-chefe-ze', animated: true },
  { id: 'frame:chefe-valdir', kind: 'frame', name: 'Moldura do Seu Valdir', rarity: 'lendario', price: 0, fx: 'fr-chefe-valdir', animated: true },
];
// ------------------------------------------------------------- Primeira Dama (pedido 70)
const DAMA = { rarity: 'dama' as const, price: 0, exclusive: 'Presente exclusivo · Primeira Dama' };
/**
 * Kit Primeira Dama: fora de ALL_ITEMS de propósito. Só existe para quem resgatou o código:
 * não aparece na coleção, na loja, nos baús, em outros códigos, nos pacotes nem nos bots.
 */
export const DAMA_ITEMS: ShopItem[] = [
  { id: 'avatar:primeira-dama', kind: 'avatar', name: 'Primeira Dama', ...DAMA, avatar: 'primeira-dama', desc: 'Cabelo preto ondulado, olhos castanhos, vestido vinho com detalhes em ouro rosé e tiara delicada.' },
  { id: 'frame:dama', kind: 'frame', name: 'Laço de Corações', ...DAMA, fx: 'fr-dama', animated: true, desc: 'Aro de ouro rosé com filigrana de corações, colar de pérolas, tiara de diamantes, pingente de rubi e corações girando.' },
  { id: 'name:dama', kind: 'name', name: 'Chuva de Pétalas', ...DAMA, fx: 'nfx-dama', animated: true, desc: 'Nome em ouro rosé com brilho correndo, coração de rubi e pétalas de rosa caindo.' },
  { id: 'title:primeira-dama', kind: 'title', name: 'Primeira Dama', ...DAMA, fx: 'tt-dama', animated: true },
  { id: 'back:dama', kind: 'back', name: 'Corações Entrelaçados', ...DAMA, fx: 'bk-dama', animated: true, desc: 'Veludo vinho adamascado com borda de pérolas e rosas; medalhão com corações entrelaçados em ouro rosé e tiara de rubi.' },
  { id: 'front:dama', kind: 'front', name: 'Corte dos Namorados', ...DAMA, desc: 'Rei, Dama e Valete apaixonados: a realeza do casal.' },
  { id: 'suits:dama', kind: 'suits', name: 'Naipes Apaixonados', ...DAMA, desc: 'Copas em destaque com brilho rosé e filete de ouro rosé.' },
  { id: 'table:dama', kind: 'table', name: 'Jantar à Luz de Velas', ...DAMA, fx: 'tb-dama', animated: true, css: 'radial-gradient(ellipse at 50% 50%,rgba(255,200,170,.16),transparent 58%),radial-gradient(ellipse at 50% 120%,rgba(255,150,120,.22),transparent 55%),linear-gradient(160deg,#5a1730,#3a0d1f 55%,#22060f)', desc: 'Luz de velas, pétalas na borda e o centro livre para as cartas.' },
  { id: 'kit:dama', kind: 'kit', name: 'Flecha do Cupido', ...DAMA, animated: true, designs: ['cupidon-arrow', 'heart-wings', 'love-letter', 'rose', 'heart-key', 'diamond-ring'], theme: { bg: 'linear-gradient(160deg,#fff0f5,#f6c6d8)', ring: '#8a1538' }, desc: 'Manilha: a flecha crava no coração e a tiara aparece. Zap: três flechas, coração gigante, colar de diamantes, coroação e fogos de corações.' },
  { id: 'shout:dama', kind: 'shout', name: 'Grito Apaixonado', ...DAMA, animated: true, sfx: 'party', desc: 'Truco: a flecha do cupido. Seis: a cortina de veludo. Nove: a coroação no espelho. Doze: o grande baile.' },
  { id: 'board:dama', kind: 'board', name: 'Placar de Corações', ...DAMA, animated: true, fx: 'bd-dama', desc: 'Veludo vinho com pérolas, rosas e brasão de rubi; números em ouro rosé.' },
  { id: 'team:casal-20', kind: 'team', name: 'Casal 20', ...DAMA, icon: 'hearts' },
  { id: 'phrases:dama', kind: 'phrases', name: 'Coração na Mesa', ...DAMA, desc: '"Tá comigo, amor", "Fofinha não corre"…' },
  { id: 'signal:dama', kind: 'signal', name: 'Sinal da Rosa', ...DAMA, animated: true, fx: 'sgs-dama', desc: 'Bolinha em rose gold com uma rosa no topo e pétalas que caem devagar.' },
];
AVATAR_GENDER['primeira-dama'] = 'f';

// ------------------------------------------------------------- Fundador (pedido 82)
const FUND = { rarity: 'fundador' as const, price: 0, exclusive: 'Kit Fundador · edição beta' };
/** Kit Fundador: fora de ALL_ITEMS, como a Primeira Dama. Entregue uma vez às contas fundadoras (state/founders.ts). */
export const FUNDADOR_ITEMS: ShopItem[] = [
  { id: 'avatar:fundador', kind: 'avatar', name: 'Sócio Fundador', ...FUND, avatar: 'fundador', desc: 'Paletó azul-meia-noite de lapela dourada.' },
  { id: 'frame:fundador', kind: 'frame', name: 'Selo de Fundação', ...FUND, fx: 'fr-fundador', animated: true, desc: 'Aro de ouro ornamentado com filete gravado, folhagem dourada, brilho passando e o selo de cera embaixo.' },
  { id: 'name:fundador', kind: 'name', name: 'Tinta de Ata', ...FUND, fx: 'nfx-fundador', animated: true, desc: 'Escrito à pena em tinta dourada, com gota de lacre no fim e brilho correndo pelas letras.' },
  { id: 'title:fundador', kind: 'title', name: 'Fundador', ...FUND, fx: 'tt-fundador', animated: true },
  { id: 'back:fundador', kind: 'back', name: 'Ata de Fundação', ...FUND, fx: 'bk-fundador', animated: true, desc: 'Ata envelhecida em capa azul-meia-noite: guilhoché de ouro, louros, roseta girando atrás do selo, assinaturas se desenhando e poeira de ouro.' },
  { id: 'front:fundador', kind: 'front', name: 'Clube dos Fundadores', ...FUND, desc: 'Papel de ata e a diretoria do clube: Presidente (faixa com medalha), Madrinha (taças de brinde), Sócio (aperto de mão).' },
  { id: 'suits:fundador', kind: 'suits', name: 'Naipes do Estatuto', ...FUND, desc: 'Naipes de sempre com filete dourado, leve relevo e uma gota de lacre.' },
  { id: 'table:fundador', kind: 'table', name: 'Noite da Fundação', ...FUND, fx: 'tb-fundador', animated: true, css: 'radial-gradient(ellipse at 50% 42%,rgba(255,220,150,.10),transparent 62%),linear-gradient(160deg,#1c2954,#0f1834 55%,#070b1a)', desc: 'Noite da fundação: céu de meia-noite onde o selo do clube se traça em constelação — Presidente, Madrinha e Sócio nomeados e a estrela principal em lacre — numa moldura de ébano com estrelas e fases da lua em ouro.' },
  { id: 'kit:fundador', kind: 'kit', name: 'Selo do Clube', ...FUND, animated: true, designs: ['gavel', 'shaking-hands', 'star-medal', 'glass-celebration', 'laurels-trophy', 'top-hat'], theme: { bg: 'linear-gradient(160deg,#1c2954,#070b1a)', ring: '#d1aa55' }, desc: 'Manilha: as fitas se cruzam e o lacre carimba a carta. Zap: o decreto se abre, quatro selos e o selo gigante carimbam a mesa.' },
  { id: 'shout:fundador', kind: 'shout', name: 'Brado do Fundador', ...FUND, animated: true, sfx: 'royal', desc: 'Truco: a ata se desenrola. Seis: a pena escreve. Nove: a medalha gira. Doze: o selo gigante carimba a tela.' },
  { id: 'board:fundador', kind: 'board', name: 'Placar da Ata', ...FUND, animated: true, fx: 'bd-fundador', desc: 'Pergaminho com moldura azul-meia-noite e números em dourado.' },
  { id: 'team:fundadores', kind: 'team', name: 'Fundadores', ...FUND, icon: 'wax-seal' },
  { id: 'phrases:fundador', kind: 'phrases', name: 'Ata do Clube', ...FUND, desc: '"Eu tava aqui na beta", "Assina a ata e desce"…' },
  { id: 'signal:fundador', kind: 'signal', name: 'Lacre da Ata', ...FUND, animated: true, fx: 'sgs-fundador', desc: 'Lacre de cera vermelho com coroa e borda de ouro, como o selo do kit.' },
];
/** Título exclusivo do souza (mesma raridade do Fundador). */
export const DEV_TITLE: ShopItem = { id: 'title:desenvolvedor', kind: 'title', name: 'Desenvolvedor', ...FUND, exclusive: 'Exclusivo · quem fez o jogo', fx: 'tt-fundador tt-dev', animated: true };
AVATAR_GENDER['fundador'] = 'u';
/** Todos os itens secretos (Primeira Dama e Fundador). */
export const SECRET_ITEMS: ShopItem[] = [...DAMA_ITEMS, ...FUNDADOR_ITEMS, DEV_TITLE];

const BY_ID = new Map([...ALL_ITEMS, ...BOSS_ITEMS, ...SECRET_ITEMS].map((i) => [i.id, i]));
/** Itens Primeira Dama que a conta tem, de uma categoria (só eles podem vê-los). */
export function ownedDama(owned: string[], kind?: ItemKind): ShopItem[] {
  return DAMA_ITEMS.filter((i) => owned.includes(i.id) && (!kind || i.kind === kind));
}
/** Itens secretos (Primeira Dama primeiro, depois Fundador) que a conta tem: só ela os vê. */
export function ownedSecret(owned: string[], kind?: ItemKind): ShopItem[] {
  return SECRET_ITEMS.filter((i) => owned.includes(i.id) && (!kind || i.kind === kind));
}
export const hasFundador = (owned: string[]) => SECRET_ITEMS.some((i) => isFundador(i) && owned.includes(i.id));

export function itemById(id: string): ShopItem | undefined {
  return BY_ID.get(id);
}

export function itemsOf(kind: ItemKind): ShopItem[] {
  return ALL_ITEMS.filter((i) => i.kind === kind);
}

/** Itens gratuitos: sempre no inventário. */
export const FREE_ITEMS = ALL_ITEMS.filter((i) => i.price === 0 && !i.exclusive).map((i) => i.id);

export function isOwned(owned: string[], id: string): boolean {
  return owned.includes(id) || FREE_ITEMS.includes(id);
}

export function ownedAvatars(owned: string[]): string[] {
  return [...SHOP_AVATARS, ...JOURNEY_AVATARS, 'primeira-dama', 'fundador'].filter((a) => owned.includes(`avatar:${a}`));
}

/** Progresso da coleção: por categoria e total (todos os itens do jogo). */
export function collectionProgress(owned: string[]) {
  const byKind = CATEGORIES.map((c) => {
    const all = itemsOf(c.kind).filter((i) => !isMythic(i));
    return { kind: c.kind, label: c.label, have: all.filter((i) => isOwned(owned, i.id)).length, total: all.length };
  });
  return { byKind, have: byKind.reduce((a, k) => a + k.have, 0), total: byKind.reduce((a, k) => a + k.total, 0) };
}

/** Nome do time no placar ("Nós x Eles" é o padrão gratuito). */
export function teamName(id: string, fallback: string): string {
  const it = itemById(id);
  if (!it || it.kind !== 'team') return fallback;
  // pedido 119: nomes em fonte de assinatura (Fundador, Primeira Dama) ficam com a grafia original — em maiúsculas a cursiva fica ilegível
  return it.rarity === 'fundador' || it.rarity === 'dama' ? it.name : it.name.toUpperCase();
}

/** Montagem padrão de um kit: desenhos 0–3 em ♦ ♠ ♥ ♣. */
export const DEFAULT_KIT_MAP: [number, number, number, number] = [0, 1, 2, 3];

// ------------------------------------------------------------- loja rotativa

/** Chance relativa de cada raridade no sorteio (quanto mais raro, menor). */
export const RARITY_WEIGHT: Record<Rarity, number> = { comum: 50, incomum: 28, raro: 14, epico: 6, lendario: 2, mitico: 0, fundador: 0, dama: 0 };
export type ShopRotation = 'dia' | 'semana';
/** Quantidade de itens: diária 4–6, semanal 8–10 (sorteada junto com os itens). */
export const ROTATION_SIZE: Record<ShopRotation, [number, number]> = { dia: [4, 6], semana: [8, 10] };

const pad2 = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/** Início do período (meia-noite local de hoje, ou da segunda-feira desta semana). */
export function rotationStart(kind: ShopRotation, now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (kind === 'semana') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** Próxima troca: meia-noite local (dia) ou segunda-feira à meia-noite (semana). */
export function nextRotation(kind: ShopRotation, now = new Date()): Date {
  const d = rotationStart(kind, now);
  d.setDate(d.getDate() + (kind === 'dia' ? 1 : 7));
  return d;
}

function seedOf(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Itens à venda no período, sorteados com semente fixa pela data (iguais o dia/semana
 * inteiro, mesmo offline). Peso por raridade; itens já possuídos também podem vir;
 * nunca o mesmo item duas vezes na mesma loja. A da semana favorece kits e animados
 * e tem pelo menos 1 épico ou lendário.
 */
export function rotatingShop(kind: ShopRotation, now = new Date()): ShopItem[] {
  const rng = makeRng(seedOf(`${kind}:${ymd(rotationStart(kind, now))}`));
  const pool = ALL_ITEMS.filter((i) => i.price > 0);
  const weight = (i: ShopItem) => RARITY_WEIGHT[i.rarity] * (kind === 'semana' && (i.kind === 'kit' || i.animated) ? 3 : 1);
  // o peso é da raridade: escolhe a raridade e depois um item dela
  const pickFrom = (items: ShopItem[]) => {
    const byRarity = RARITY_ORDER.map((r) => items.filter((i) => i.rarity === r)).filter((l) => l.length);
    const w = byRarity.map((l) => l.reduce((a, i) => a + weight(i), 0) / l.length);
    let x = rng() * w.reduce((a, b) => a + b, 0);
    let k = 0;
    while (k < w.length - 1 && x >= w[k]) x -= w[k++];
    const list = byRarity[k];
    let y = rng() * list.reduce((a, i) => a + weight(i), 0);
    for (const it of list) if ((y -= weight(it)) < 0) return it;
    return list[list.length - 1];
  };
  const out: ShopItem[] = [];
  const left = () => pool.filter((i) => !out.includes(i));
  if (kind === 'semana') out.push(pickFrom(left().filter((i) => i.rarity === 'epico' || i.rarity === 'lendario')));
  const [lo, hi] = ROTATION_SIZE[kind];
  const size = lo + Math.floor(rng() * (hi - lo + 1));
  while (out.length < size) out.push(pickFrom(left()));
  // mostra do mais raro para o mais comum
  return out.sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || b.price - a.price);
}

/**
 * Oferta temática da loja da semana (de vez em quando): o "Pacote completo" de um tema
 * ou um "Destaque do tema" com 3–4 peças. Sorteio com semente pela semana.
 */
export function weeklyThemeOffer(now = new Date()): { theme: ThemeDef; kind: 'pacote' | 'destaque'; items: ShopItem[] } | null {
  const rng = makeRng(seedOf(`tema:${ymd(rotationStart('semana', now))}`));
  const shopThemes = THEMES.filter((t) => !t.journey && !t.event);
  if (!shopThemes.length || rng() < 0.25) return null; // ~3 de cada 4 semanas têm oferta temática
  const theme = shopThemes[Math.floor(rng() * shopThemes.length)];
  const all = themeItems(theme.id);
  if (rng() < 0.5) return { theme, kind: 'pacote', items: all };
  const pool = all.slice();
  const n = 3 + Math.floor(rng() * 2);
  const items: ShopItem[] = [];
  while (items.length < n && pool.length) items.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return { theme, kind: 'destaque', items: items.sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)) };
}

export const AVATAR_CREDITS = avatarData.credits;

/** Onde o item está à venda agora (loja do dia, da semana ou destaque/pacote do tema). */
export function shopAvailability(id: string, now = new Date()): { kind: ShopRotation; ends: Date } | null {
  if (rotatingShop('dia', now).some((i) => i.id === id)) return { kind: 'dia', ends: nextRotation('dia', now) };
  if (rotatingShop('semana', now).some((i) => i.id === id) || weeklyThemeOffer(now)?.items.some((i) => i.id === id)) return { kind: 'semana', ends: nextRotation('semana', now) };
  return null;
}

/** Pedido 186: conjuntos de cartas por tema — frente, naipe e (quando existe) kit de manilha, com raridades independentes. */
export interface CardSet {
  id: string;
  name: string;
  front: string;
  suits: string;
  kit?: string;
}
export const CARD_SETS: CardSet[] = [
  { id: 'viking', name: 'Saga Nórdica', front: 'front:viking', suits: 'suits:viking', kit: 'kit:viking' },
  { id: 'ninja', name: 'Clã das Sombras', front: 'front:ninja', suits: 'suits:ninja', kit: 'kit:ninja' },
  { id: 'deco', name: 'Art Déco', front: 'front:deco', suits: 'suits:deco' },
  { id: 'lobisomem', name: 'Alcateia', front: 'front:lobisomem', suits: 'suits:lobisomem', kit: 'kit:lobisomem' },
  { id: 'pirata', name: 'Mapa do Tesouro', front: 'front:pirata', suits: 'suits:pirata', kit: 'kit:pirata' },
  { id: 'realeza', name: 'Corte do Cassino', front: 'front:realeza', suits: 'suits:realeza', kit: 'kit:realeza' },
  { id: 'natal', name: 'Cartão de Natal', front: 'front:natal', suits: 'suits:natal', kit: 'kit:natal' },
  { id: 'dama', name: 'Corte dos Namorados', front: 'front:dama', suits: 'suits:dama', kit: 'kit:dama' },
  { id: 'fundador', name: 'Clube dos Fundadores', front: 'front:fundador', suits: 'suits:fundador', kit: 'kit:fundador' },
];

/** Peças de um conjunto visíveis para o jogador: exclusivos (Fundador/Primeira Dama) só aparecem se ele tiver. */
export function cardSetPieces(set: CardSet, owned: string[]): { item: ShopItem; own: boolean }[] {
  return [set.front, set.suits, set.kit]
    .filter((id): id is string => !!id)
    .map((id) => itemById(id))
    .filter((it): it is ShopItem => !!it)
    .map((item) => ({ item, own: isOwned(owned, item.id) }))
    .filter((p) => p.own || !SECRET_ITEMS.includes(p.item));
}
