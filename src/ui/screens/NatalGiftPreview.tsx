/** Só no servidor de desenvolvimento (?natalgift): prévia da abertura do presente de Natal, sem gastar código. */
import { useState } from 'react';
import { itemById, type ShopItem } from '../../state/catalog';
import { NATAL_GIFT_CHESTS, NATAL_GIFT_COINS, NATAL_GIFT_ITEMS } from '../../state/gifts';
import type { SaveData } from '../../state/store';
import { NatalGift } from './NatalGift';

export function NatalGiftPreview({ save }: { save: SaveData }) {
  const [on, setOn] = useState(true);
  if (!on) return null;
  const msg = localStorage.getItem('natalgift-msg') || 'Feliz Natal!\nPrévia da mensagem.\nTexto de exemplo para conferir o tamanho.\nAssinatura';
  const items = NATAL_GIFT_ITEMS().map((id) => itemById(id)).filter((i): i is ShopItem => !!i);
  return <NatalGift message={msg} items={items} coins={NATAL_GIFT_COINS()} chests={NATAL_GIFT_CHESTS()} save={save} onClose={() => setOn(false)} />;
}
