/**
 * Pedido 239: cada conjunto temático junta TUDO daquele tema — os itens da loja (cartas, mesa, verso…)
 * e, para contas no avatar novo, as peças de avatar do mesmo tema (faixa, máscara, traje…).
 * Conjuntos só de avatar (Banqueiro, Disciplinado) e os exclusivos (Fundador, Primeira Dama) entram também;
 * exclusivos ficam invisíveis para quem não tem nenhuma peça.
 */
import { THEMES, isOwned, ownedSecret, themeItems, type ShopItem, type ThemeDef } from './catalog';
import { isEquipped } from './themes';
import { AV2_SETS, type Av2Set } from '../avatar/v2/sets';
import type { SaveData } from './store';

/** Conjunto do avatar novo que pertence a cada tema da loja. */
export const THEME_OF_AV2: Record<string, string> = {
  'tema-viking': 'viking',
  'tema-ninja': 'ninja',
  'tema-lobisomem': 'lobisomem',
  'tema-pirata': 'pirata',
  'tema-realeza': 'realeza',
  'natal-gorro': 'natal',
  'jornada-lenda': 'lenda',
};
const EXCL: Record<string, 'fundador' | 'dama'> = { fundador: 'fundador', 'primeira-dama': 'dama' };

export interface Conjunto {
  id: string;
  name: string;
  color: string;
  theme?: ThemeDef;
  av2?: Av2Set;
  /** itens da loja (sem os avatares antigos, para quem está no avatar novo) */
  items: ShopItem[];
  /** peças do avatar novo */
  av2Items: string[];
  have: number;
  total: number;
  /** peças em uso agora */
  worn: number;
  exclusive?: boolean;
}

export function conjuntos(save: SaveData, v2: boolean): Conjunto[] {
  const own = (it: ShopItem) => isOwned(save.owned, it.id);
  const ownAv = (i: string) => !!save.av2?.items.includes(i);
  const wornAv = (i: string) => !!save.av2 && Object.values(save.av2.eq).includes(i);
  const make = (id: string, name: string, color: string, items: ShopItem[], av2Items: string[], extra: Partial<Conjunto>): Conjunto => ({
    id,
    name,
    color,
    items,
    av2Items,
    have: items.filter(own).length + av2Items.filter(ownAv).length,
    total: items.length + av2Items.length,
    worn: items.filter((i) => own(i) && i.kind !== 'phrases' && isEquipped(save, i)).length + av2Items.filter(wornAv).length,
    ...extra,
  });
  const out: Conjunto[] = [];
  for (const t of THEMES) {
    const items = themeItems(t.id).filter((i) => !v2 || i.kind !== 'avatar');
    const s = v2 ? AV2_SETS.find((x) => THEME_OF_AV2[x.id] === t.id) : undefined;
    out.push(make(t.id, t.name, t.color, items, s?.items ?? [], { theme: t, av2: s }));
  }
  for (const s of AV2_SETS) {
    if (THEME_OF_AV2[s.id]) continue;
    const ex = EXCL[s.id];
    const items = ex ? ownedSecret(save.owned).filter((i) => i.rarity === ex && (!v2 || i.kind !== 'avatar')) : [];
    const av = v2 ? s.items : [];
    if (ex && !items.length && !av.some(ownAv) && !save.av2?.chars.includes(s.char)) continue;
    if (!items.length && !av.length) continue;
    out.push(make(s.id, s.name, ex === 'fundador' ? '#e2b23c' : ex === 'dama' ? '#f08aa0' : '#b9a7e8', items, av, { av2: s, exclusive: !!ex }));
  }
  return out;
}

/** Conjunto "em uso": o que tem mais peças equipadas agora (null se nenhum). */
export function conjuntoEmUso(cs: Conjunto[]): Conjunto | null {
  const best = [...cs].sort((a, b) => b.worn - a.worn)[0];
  return best && best.worn > 0 ? best : null;
}

/** Pedido 241: sem conjunto em uso, o que está mais perto de completar (maior fração de peças; incompleto antes). */
export function conjuntoMaisPerto(cs: Conjunto[]): Conjunto | null {
  const vis = cs.filter((c) => c.total > 0 && c.have > 0);
  const inc = vis.filter((c) => c.have < c.total);
  const pool = inc.length ? inc : vis;
  return [...pool].sort((a, b) => b.have / b.total - a.have / a.total || b.have - a.have)[0] ?? null;
}
