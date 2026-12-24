import { isOwned, isSecret, shopAvailability, type ShopItem } from './catalog';
import type { SaveData } from './store';

/** Equipa um item (mesma regra da Coleção). */
export function applyEquip(s: SaveData, it: ShopItem, side?: 'us' | 'them'): SaveData {
  const e = { ...s.equipped };
  if (it.kind === 'avatar') return { ...s, profile: s.profile ? { ...s.profile, avatar: it.avatar! } : s.profile };
  if (it.kind === 'name') e.nameFx = it.id;
  else if (it.kind === 'team') {
    if (side === 'them') e.teamThem = it.id;
    else e.teamUs = it.id;
  } else if (it.kind !== 'phrases') (e as unknown as Record<string, string>)[it.kind] = it.id;
  return { ...s, equipped: e };
}

/** Pedido 111.5/6: como conseguir um item que a pessoa não tem (null = exclusivo, não se consegue). */
export function howToGet(it: ShopItem, now = new Date()): string[] | null {
  if (isSecret(it)) return null;
  const out: string[] = [];
  if (it.journey) out.push(it.journey.level ? `Jornada: vencer a fase ${it.journey.level}` : `Jornada: juntar ${it.journey.stars}★`);
  if (it.event) out.push(`Evento de ${it.event === 'natal' ? 'Natal' : 'Réveillon'} (prêmio do evento)`);
  if (it.exclusive && !it.journey && !it.event) out.push(it.exclusive);
  if (!out.length) {
    const w = shopAvailability(it.id, now);
    if (w) out.push(`Na loja ${w.kind === 'dia' ? 'diária' : 'semanal'} agora · ${it.price} moedas`);
    else if (it.price > 0) out.push(`Loja (quando entrar na rotação) · ${it.price} moedas`);
    out.push('Pode sair em baús');
  }
  return out;
}

export const ownsItem = (s: SaveData, it: ShopItem) => isOwned(s.owned, it.id) || (it.kind === 'avatar' && s.profile?.avatar === it.avatar);
