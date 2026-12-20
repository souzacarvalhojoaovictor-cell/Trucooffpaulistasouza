/**
 * Pedido 75 (badges): bolinha na Coleção só quando há item novo (ganho e ainda não visto).
 * Saves antigos: tudo o que já tinham conta como visto (sem bolinha falsa).
 */
import { FREE_ITEMS } from './catalog';
import type { SaveData } from './store';

export function newItems(s: SaveData): string[] {
  if (!s.collectionSeen) return [];
  const seen = new Set(s.collectionSeen);
  return s.owned.filter((id) => !seen.has(id) && !FREE_ITEMS.includes(id));
}

export function markCollectionSeen(s: SaveData): SaveData {
  if (s.collectionSeen && newItems(s).length === 0) return s;
  return { ...s, collectionSeen: [...s.owned] };
}
