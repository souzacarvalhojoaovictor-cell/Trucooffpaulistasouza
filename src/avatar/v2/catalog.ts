/** Pedido 227: personagens, itens (51) e tabela de conversão do avatar v2 (dados gerados das maquetes aprovadas). */
import data from './data.gen.json';
/** Pedido 260: chefões, rivais e personagens do evento (só bots): desenhados no sistema novo, fora da Coleção. */
import bots from './bots.gen.json';
import type { Rarity } from '../../state/catalog';
import type { Slot } from './compose';

export interface CharDef {
  id: string;
  name: string;
  g: 'm' | 'f' | 'u';
  skin: string;
  top: number;
  tee: 'w' | 'b';
  special?: number;
  /** pedido 252: orelha visível [cx, cy, rx, ry] */
  ear?: number[] | null;
}
export interface ItemDef {
  id: string;
  name: string;
  slot: Slot;
  rarity: Rarity;
}

/** Itens exclusivos: só para os donos, invisíveis para quem não tem e nunca em bots. */
export const FUND_ITEMS = ['paletoFund', 'oculosFund', 'canetaFund'];
export const DAMA_ITEMS = ['tiara', 'blushPD', 'vestido'];
export const EXCLUSIVE_ITEMS = new Set([...FUND_ITEMS, ...DAMA_ITEMS]);
export const EXCLUSIVE_CHARS = new Set(['fundador', 'primeira-dama']);
/** Pedido 245: personagens não têm raridade, exceto os exclusivos (card no padrão Fundador / Primeira Dama). */
export const charRarity = (id: string | null | undefined): Rarity | null => (id === 'fundador' ? 'fundador' : id === 'primeira-dama' ? 'dama' : null);
/** Itens de evento: bots só usam na data (Natal até 30/12). */
export const NATAL_ITEMS = new Set(['gorroNoel', 'blushNoel', 'cachecol']);

const rarityOf = (id: string, r: string): Rarity => (r === 'exclusivo' ? (FUND_ITEMS.includes(id) ? 'fundador' : 'dama') : (r as Rarity));

export const CHARS: CharDef[] = (data.chars as CharDef[]).map((c) => ({ ...c }));
export const ITEMS: ItemDef[] = (data.items as { id: string; name: string; slot: Slot; rarity: string }[]).map((i) => ({ ...i, rarity: rarityOf(i.id, i.rarity) }));
export const CONV: Record<string, { char: string; items: string[] }> = data.conv as Record<string, { char: string; items: string[] }>;

/** Pedido 260: personagens/itens só de bots (chefões, evento): nunca aparecem na Coleção, na loja nem nas contagens. */
export const BOT_CHARS: CharDef[] = (bots.chars as CharDef[]).map((c) => ({ ...c }));
export const BOT_ITEMS: ItemDef[] = (bots.items as { id: string; name: string; slot: Slot; rarity: string }[]).map((i) => ({ ...i, rarity: i.rarity as Rarity }));
export const BOT_CONV: Record<string, { char: string; items: string[] }> = bots.conv as Record<string, { char: string; items: string[] }>;

const CHAR_BY = new Map([...CHARS, ...BOT_CHARS].map((c) => [c.id, c]));
const ITEM_BY = new Map([...ITEMS, ...BOT_ITEMS].map((i) => [i.id, i]));
export const charById = (id: string | null | undefined) => (id ? CHAR_BY.get(id) : undefined);
export const v2ItemById = (id: string | null | undefined) => (id ? ITEM_BY.get(id) : undefined);
