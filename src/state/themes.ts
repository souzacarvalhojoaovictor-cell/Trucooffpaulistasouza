/**
 * Coleções temáticas: progresso, "Equipar conjunto" e bônus de conjunto completo.
 */
import { isOwned, itemById, THEMES, themeItems, type ShopItem, type ThemeDef } from './catalog';
import type { SaveData } from './store';

export function themeProgress(save: SaveData, theme: string): { have: number; total: number; items: ShopItem[] } {
  const items = themeItems(theme);
  return { have: items.filter((i) => isOwned(save.owned, i.id)).length, total: items.length, items };
}

/** A peça está em uso? (frases contam como em uso quando liberadas: aparecem sempre no chat). */
export function isEquipped(save: SaveData, it: ShopItem): boolean {
  const e = save.equipped;
  switch (it.kind) {
    case 'avatar':
      return save.profile?.avatar === it.avatar;
    case 'name':
      return e.nameFx === it.id;
    case 'team':
      return e.teamUs === it.id;
    case 'phrases':
      return isOwned(save.owned, it.id);
    default:
      return (e as unknown as Record<string, string>)[it.kind] === it.id;
  }
}

/** Equipa uma lista de itens que o jogador tem (ex.: prêmios da Jornada). */
export function equipItems(save: SaveData, ids: string[]): SaveData {
  const e = { ...save.equipped };
  let profile = save.profile;
  for (const id of ids) {
    const it = itemById(id);
    if (!it || !isOwned(save.owned, it.id)) continue;
    if (it.kind === 'avatar') profile = profile ? { ...profile, avatar: it.avatar! } : profile;
    else if (it.kind === 'name') e.nameFx = it.id;
    else if (it.kind === 'team') e.teamUs = it.id;
    else if (it.kind !== 'phrases') (e as unknown as Record<string, string>)[it.kind] = it.id;
  }
  return { ...save, equipped: e, profile };
}

/** Equipa todas as peças que o jogador tem do tema. */
export function equipTheme(save: SaveData, theme: string): SaveData {
  const e = { ...save.equipped };
  let profile = save.profile;
  for (const it of themeItems(theme)) {
    if (!isOwned(save.owned, it.id)) continue;
    if (it.kind === 'avatar') profile = profile ? { ...profile, avatar: it.avatar! } : profile;
    else if (it.kind === 'name') e.nameFx = it.id;
    else if (it.kind === 'team') e.teamUs = it.id;
    else if (it.kind !== 'phrases') (e as unknown as Record<string, string>)[it.kind] = it.id;
  }
  return { ...save, equipped: e, profile };
}

/** Tema com as 10 peças equipadas ao mesmo tempo (ativa o bônus de conjunto). */
export function activeSetBonus(save: SaveData): ThemeDef | null {
  for (const t of THEMES) {
    const items = themeItems(t.id);
    if (items.length && items.every((i) => isOwned(save.owned, i.id) && isEquipped(save, i))) return t;
  }
  return null;
}
