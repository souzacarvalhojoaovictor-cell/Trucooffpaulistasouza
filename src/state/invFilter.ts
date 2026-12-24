/**
 * Filtros do inventário (pedido 36): quais raridades aparecem, como ordenar e de que grupo
 * (coleção temática, evento, Jornada ou avulsos da loja).
 */
import { RARITY_ORDER, RARITY_RANK, THEMES, type Rarity, type ShopItem } from './catalog';

export type SortKey = 'padrao' | 'raridade-desc' | 'raridade-asc' | 'preco-desc' | 'preco-asc' | 'nome' | 'faltam' | 'tema';

export const SORTS: { id: SortKey; label: string }[] = [
  { id: 'padrao', label: 'Meus primeiro' },
  { id: 'faltam', label: 'Faltando primeiro' },
  { id: 'raridade-desc', label: 'Raridade: maior → menor' },
  { id: 'raridade-asc', label: 'Raridade: menor → maior' },
  { id: 'preco-desc', label: 'Preço: maior → menor' },
  { id: 'preco-asc', label: 'Preço: menor → maior' },
  { id: 'nome', label: 'Nome (A–Z)' },
];

export interface GroupDef {
  id: string;
  label: string;
  color?: string;
  match: (it: ShopItem) => boolean;
}

export const GROUPS: GroupDef[] = [
  { id: 'todos', label: 'Todos', match: () => true },
  ...THEMES.map((t) => ({ id: t.id, label: t.name, color: t.color, match: (it: ShopItem) => it.set === t.id })),
  { id: 'reveillon', label: 'Réveillon', color: '#ffd76a', match: (it) => it.event === 'reveillon' },
  { id: 'jornada', label: 'Prêmios da Jornada', color: '#7ad8a0', match: (it) => !!it.journey || (!!it.exclusive && /Jornada/.test(it.exclusive) && !it.set) },
  { id: 'avulsos', label: 'Avulsos da loja', match: (it) => !it.set && !it.event && !it.journey && !it.exclusive },
];

export interface InvFilter {
  /** Raridades que aparecem (vazio = todas). */
  rarities: Rarity[];
  sort: SortKey;
  group: string;
}

export const DEFAULT_FILTER: InvFilter = { rarities: [], sort: 'padrao', group: 'todos' };

/** Quantos filtros estão mudados em relação ao padrão (para o selo do botão). */
export function activeFilters(f: InvFilter): number {
  return Number(f.rarities.length > 0) + Number(f.sort !== 'padrao') + Number(f.group !== 'todos');
}

export function applyFilter(items: ShopItem[], f: InvFilter, has: (it: ShopItem) => boolean): ShopItem[] {
  const g = GROUPS.find((x) => x.id === f.group) ?? GROUPS[0];
  const r = (it: ShopItem) => RARITY_RANK[it.rarity];
  const own = (it: ShopItem) => Number(has(it));
  const cmp: Record<SortKey, (a: ShopItem, b: ShopItem) => number> = {
    padrao: (a, b) => own(b) - own(a) || r(a) - r(b) || a.price - b.price,
    faltam: (a, b) => own(a) - own(b) || r(a) - r(b) || a.price - b.price,
    'raridade-desc': (a, b) => r(b) - r(a) || b.price - a.price,
    'raridade-asc': (a, b) => r(a) - r(b) || a.price - b.price,
    'preco-desc': (a, b) => b.price - a.price || r(b) - r(a),
    'preco-asc': (a, b) => a.price - b.price || r(a) - r(b),
    nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
    tema: () => 0,
  };
  return items.filter((it) => (!f.rarities.length || f.rarities.includes(it.rarity)) && g.match(it)).sort(cmp[f.sort] ?? cmp.padrao);
}

/** Opções do filtro de Raridade: as da loja + Mítico; Fundador e Primeira Dama só para quem tem algum item deles. */
export const filterRarities = (hasDama: boolean, hasFundador = false): Rarity[] => [
  ...RARITY_ORDER,
  'mitico',
  ...(hasFundador ? (['fundador'] as Rarity[]) : []),
  ...(hasDama ? (['dama'] as Rarity[]) : []),
];

// ---------------------------------------------------------------- pedido 191: aba Cartas (linhas Frente | Naipe)

/** Ordens da aba Cartas: por tema (padrão), raridade, nome e "tenho primeiro". */
export const CARD_SORTS: { id: SortKey; label: string }[] = [
  { id: 'tema', label: 'Por tema (padrão)' },
  { id: 'raridade-desc', label: 'Raridade (mais rara primeiro)' },
  { id: 'nome', label: 'Nome (A–Z)' },
  { id: 'padrao', label: 'Tenho primeiro' },
];
export const DEFAULT_CARD_FILTER: InvFilter = { rarities: [], sort: 'tema', group: 'todos' };

/** Mítico e exclusivos (Fundador/Primeira Dama) ficam no mesmo degrau, acima do Lendário. */
const rowRank = (r: Rarity) => (r === 'fundador' || r === 'dama' ? RARITY_RANK.mitico : RARITY_RANK[r]);

export interface CardRow {
  name: string;
  front?: ShopItem;
  suits?: ShopItem;
}

/** Filtra (linha entra se tiver ao menos uma peça de raridade marcada) e ordena as linhas da aba Cartas. */
export function applyCardFilter(rows: CardRow[], f: InvFilter, has: (it: ShopItem) => boolean): CardRow[] {
  const pieces = (r: CardRow) => [r.front, r.suits].filter((x): x is ShopItem => !!x);
  const ranks = (r: CardRow) => pieces(r).map((p) => rowRank(p.rarity)).sort((a, b) => b - a);
  // peça mais rara primeiro; empate → mais peças nessa raridade; persistindo → próxima peça mais rara
  const byRarity = (a: CardRow, b: CardRow) => {
    const ra = ranks(a), rb = ranks(b);
    for (let i = 0; i < Math.max(ra.length, rb.length); i++) {
      const d = (rb[i] ?? -1) - (ra[i] ?? -1);
      if (d) return d;
    }
    return 0;
  };
  const owned = (r: CardRow) => pieces(r).filter(has).length;
  const name = (a: CardRow, b: CardRow) => a.name.localeCompare(b.name, 'pt-BR');
  const idx = new Map(rows.map((r, i) => [r, i]));
  const cmp: Partial<Record<SortKey, (a: CardRow, b: CardRow) => number>> = {
    tema: (a, b) => idx.get(a)! - idx.get(b)!,
    'raridade-desc': (a, b) => byRarity(a, b) || idx.get(a)! - idx.get(b)!,
    nome: name,
    padrao: (a, b) => owned(b) - owned(a) || idx.get(a)! - idx.get(b)!,
  };
  return rows
    .filter((r) => !f.rarities.length || pieces(r).some((p) => f.rarities.includes(p.rarity)))
    .sort(cmp[f.sort] ?? cmp.tema!);
}
