/**
 * Baús sorteados (pedido 28): 1 item cosmético da loja (nunca exclusivo da Jornada)
 * com raridade pela tabela do baú, mais moedas. Repetido (pedido 34): sem novo sorteio,
 * vira direto 50% do preço do item em moedas.
 */
import { noteAcq } from './acq';
import { ALL_ITEMS, isOwned, RARITY_ORDER, type Rarity, type ShopItem } from './catalog';
import type { SaveData } from './store';
import { claimed, record, rid } from './rewards';

/** Baús nunca têm Mítico (pedido 55). */
export type ChestTier = Rarity;

/** Chances (%) de cada raridade do item, por tipo de baú. */
export const CHEST_ODDS: Record<ChestTier, Record<Rarity, number>> = {
  comum: { comum: 60, incomum: 30, raro: 9, epico: 1, lendario: 0, mitico: 0, fundador: 0, dama: 0 },
  incomum: { comum: 35, incomum: 40, raro: 18, epico: 6, lendario: 1, mitico: 0, fundador: 0, dama: 0 },
  raro: { comum: 10, incomum: 30, raro: 40, epico: 16, lendario: 4, mitico: 0, fundador: 0, dama: 0 },
  epico: { comum: 0, incomum: 10, raro: 30, epico: 50, lendario: 10, mitico: 0, fundador: 0, dama: 0 },
  lendario: { comum: 0, incomum: 1, raro: 9, epico: 30, lendario: 60, mitico: 0, fundador: 0, dama: 0 },
  // não existe baú mítico; só para completar a tabela
  mitico: { comum: 0, incomum: 1, raro: 9, epico: 30, lendario: 60, mitico: 0, fundador: 0, dama: 0 },
  dama: { comum: 0, incomum: 1, raro: 9, epico: 30, lendario: 60, mitico: 0, fundador: 0, dama: 0 },
  fundador: { comum: 0, incomum: 1, raro: 9, epico: 30, lendario: 60, mitico: 0, fundador: 0, dama: 0 },
};
export const CHEST_COINS: Record<ChestTier, number> = { comum: 20, incomum: 50, raro: 100, epico: 200, lendario: 400, mitico: 0, fundador: 0, dama: 0 };
export const CHEST_LABEL: Record<ChestTier, string> = { comum: 'Baú Comum', incomum: 'Baú Incomum', raro: 'Baú Raro', epico: 'Baú Épico', lendario: 'Baú Lendário', mitico: 'Baú Lendário', fundador: 'Baú Lendário', dama: 'Baú Lendário' };

export interface OwnedChest {
  id: string;
  tier: ChestTier;
  /** De onde veio (ex.: "Fase 5", "Marco de 15 estrelas"). */
  from: string;
  at: string;
}

export interface ChestResult {
  tier: ChestTier;
  /** Raridade sorteada (do item que saiu). */
  rarity: Rarity;
  /** Item novo ganho (ausente quando repetiu duas vezes). */
  item?: string;
  /** Item repetido que virou moedas. */
  repeated?: string;
  repeatedCoins: number;
  coins: number;
}

/** Itens que podem sair em baú: os da loja (com preço), nunca os exclusivos. */
function pool(rarity: Rarity): ShopItem[] {
  return ALL_ITEMS.filter((i) => i.rarity === rarity && i.price > 0 && !i.exclusive && !i.journey);
}

export function rollRarity(tier: ChestTier, rand: () => number): Rarity {
  let r = rand() * 100;
  for (const k of RARITY_ORDER) {
    r -= CHEST_ODDS[tier][k];
    if (r < 0) return k;
  }
  return tier;
}

export function rollChest(tier: ChestTier, owned: string[], rand: () => number = Math.random): ChestResult {
  let rarity = rollRarity(tier, rand);
  let list = pool(rarity);
  // raridade sem itens no catálogo (não deve ocorrer): cai para a mais próxima abaixo
  while (!list.length && RARITY_ORDER.indexOf(rarity) > 0) {
    rarity = RARITY_ORDER[RARITY_ORDER.indexOf(rarity) - 1];
    list = pool(rarity);
  }
  const pick = () => list[Math.floor(rand() * list.length)];
  const it = pick();
  const coins = CHEST_COINS[tier];
  if (isOwned(owned, it.id)) {
    const repeatedCoins = Math.round(it.price * 0.5);
    return { tier, rarity, repeated: it.id, repeatedCoins, coins };
  }
  return { tier, rarity, item: it.id, repeatedCoins: 0, coins };
}

export function grantChest(save: SaveData, tier: ChestTier, from: string): SaveData {
  const id = `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  return { ...save, chests: [...save.chests, { id, tier, from, at: new Date().toISOString() }] };
}

/** Aplica um resultado já sorteado (a animação sorteia antes e grava depois). */
export function applyChestResult(save: SaveData, chestId: string, result: ChestResult): SaveData {
  if (!save.chests.some((x) => x.id === chestId) || claimed(save, rid.chest(chestId))) return save;
  const s0 = result.item && !save.owned.includes(result.item) ? noteAcq(save, [result.item], 'bau') : save;
  return record({
    ...s0,
    chests: save.chests.filter((x) => x.id !== chestId),
    coins: save.coins + result.coins + result.repeatedCoins,
    owned: result.item && !save.owned.includes(result.item) ? [...save.owned, result.item] : save.owned,
  }, rid.chest(chestId), result.coins + result.repeatedCoins);
}

export function openChest(save: SaveData, chestId: string, rand: () => number = Math.random): { save: SaveData; result: ChestResult } | null {
  const c = save.chests.find((x) => x.id === chestId);
  if (!c) return null;
  const result = rollChest(c.tier, save.owned, rand);
  return { result, save: applyChestResult(save, chestId, result) };
}

export const CHEST_COLOR: Record<ChestTier, string> = { comum: '#b9bec4', incomum: '#3fb96b', raro: '#4a8ef0', epico: '#b066ff', lendario: '#ffc94a', mitico: '#ff3b5c', fundador: '#d6b25e', dama: '#ff8fbf' };
