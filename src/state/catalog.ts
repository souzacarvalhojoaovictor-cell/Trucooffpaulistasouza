import avatarData from '../generated/avatars.json';

export interface ShopItem {
  id: string;
  kind: 'back' | 'table' | 'avatar' | 'phrases' | 'frame' | 'team';
  name: string;
  price: number;
  /** CSS do verso / mesa / moldura. */
  css?: string;
  avatar?: string;
}

export const AVATARS: string[] = avatarData.avatars.map((a) => a.id);
/** 12 avatares liberados para o jogador desde o início. */
export const FREE_AVATARS = AVATARS.filter((_, i) => i < 8 || (i >= 32 && i < 36));
export const SHOP_AVATARS = AVATARS.filter((a) => !FREE_AVATARS.includes(a)).slice(0, 16);

export function avatarUrl(id: string): string {
  return `${import.meta.env.BASE_URL}avatars/${id}.svg`;
}

export const BACKS: ShopItem[] = [
  { id: 'back:classico', kind: 'back', name: 'Clássico vermelho', price: 0 },
  { id: 'back:azul', kind: 'back', name: 'Clássico azul', price: 200 },
  { id: 'back:vermelho', kind: 'back', name: 'Vermelho xadrez', price: 250, css: 'repeating-linear-gradient(45deg,#b3202a 0 6px,#d63a40 6px 12px)' },
  { id: 'back:preto', kind: 'back', name: 'Preto e dourado', price: 400, css: 'repeating-linear-gradient(135deg,#111 0 7px,#1d1d1d 7px 14px),#111' },
  { id: 'back:madeira', kind: 'back', name: 'Madeira', price: 350, css: 'repeating-linear-gradient(90deg,#7a4a22 0 3px,#8b5a2b 3px 9px,#6d3f1b 9px 11px)' },
  { id: 'back:verde', kind: 'back', name: 'Losangos verdes', price: 300, css: 'repeating-conic-gradient(#1f7a4a 0 25%,#2a9a5f 0 50%) 0 0/14px 14px' },
];

export const TABLES: ShopItem[] = [
  { id: 'table:verde', kind: 'table', name: 'Feltro verde', price: 0, css: 'radial-gradient(ellipse at center,#2f8f55 0%,#1d6b3d 60%,#134d2b 100%)' },
  { id: 'table:azul', kind: 'table', name: 'Feltro azul', price: 300, css: 'radial-gradient(ellipse at center,#2f6f9f 0%,#1d4f7b 60%,#123554 100%)' },
  { id: 'table:couro', kind: 'table', name: 'Couro', price: 450, css: 'radial-gradient(ellipse at center,#8a4b2a 0%,#6b3518 60%,#4a230e 100%)' },
  { id: 'table:bar', kind: 'table', name: 'Madeira de bar', price: 600, css: 'repeating-linear-gradient(0deg,rgba(0,0,0,.08) 0 2px,transparent 2px 22px),radial-gradient(ellipse at center,#a0703f 0%,#7b5128 65%,#553517 100%)' },
  { id: 'table:roxo', kind: 'table', name: 'Feltro vinho', price: 400, css: 'radial-gradient(ellipse at center,#7d2a4a 0%,#5c1a35 60%,#3d0f22 100%)' },
];

export const FRAMES: ShopItem[] = [
  { id: 'frame:nenhuma', kind: 'frame', name: 'Sem moldura', price: 0 },
  { id: 'frame:prata', kind: 'frame', name: 'Moldura de prata', price: 800, css: 'conic-gradient(#eee,#9aa,#fff,#889,#eee)' },
  { id: 'frame:ouro', kind: 'frame', name: 'Moldura de ouro', price: 1500, css: 'conic-gradient(#ffe27a,#b8860b,#fff3b0,#a87400,#ffe27a)' },
];

export const PHRASE_PACK: ShopItem = { id: 'phrases:extra', kind: 'phrases', name: 'Pacote de zoeira extra', price: 400 };

export const AVATAR_ITEMS: ShopItem[] = SHOP_AVATARS.map((a) => ({
  id: `avatar:${a}`,
  kind: 'avatar',
  name: 'Avatar',
  price: 150,
  avatar: a,
}));

export const ALL_ITEMS: ShopItem[] = [...BACKS, ...TABLES, ...FRAMES, PHRASE_PACK, ...AVATAR_ITEMS];

export function itemById(id: string): ShopItem | undefined {
  return ALL_ITEMS.find((i) => i.id === id);
}

export function ownedAvatars(owned: string[]): string[] {
  return [...FREE_AVATARS, ...SHOP_AVATARS.filter((a) => owned.includes(`avatar:${a}`))];
}

export const AVATAR_CREDITS = avatarData.credits;

/** Nome do time no placar ("Nós x Eles" é o padrão gratuito). */
export function teamName(id: string, fallback: string): string {
  const it = itemById(id);
  return it && it.kind !== 'team' ? fallback : it?.name.toUpperCase() ?? fallback;
}
