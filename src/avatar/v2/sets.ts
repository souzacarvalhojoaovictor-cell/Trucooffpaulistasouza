/** Conjuntos de itens do avatar novo (as peças que vinham juntas num avatar antigo de tema / Jornada / evento). */
import { CONV } from './catalog';

/** Conjuntos: as peças que vinham juntas num avatar antigo de tema / Jornada / evento (2 ou mais itens). */
const SET_NAMES: Record<string, string> = {
  'tema-viking': 'Viking',
  'tema-ninja': 'Ninja',
  'tema-lobisomem': 'Lobisomem',
  'tema-pirata': 'Pirata',
  'tema-realeza': 'Realeza',
  'jornada-banqueiro': 'Banqueiro',
  'mitico-disciplinado': 'Disciplinado',
  'natal-gorro': 'Natal',
  fundador: 'Fundador',
  'primeira-dama': 'Primeira Dama',
};
export interface Av2Set {
  id: string;
  name: string;
  char: string;
  items: string[];
}
export const AV2_SETS: Av2Set[] = Object.entries(SET_NAMES)
  .map(([id, name]) => ({ id, name, char: CONV[id]?.char ?? id, items: CONV[id]?.items ?? [] }))
  .filter((s) => s.items.length >= 2);
export const SET_OF = new Map<string, Av2Set>();
for (const s of AV2_SETS) for (const i of s.items) SET_OF.set(i, s);

