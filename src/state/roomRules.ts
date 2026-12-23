import { matchRules, MODIFIERS, type JourneyLevel, type ModifierId, type ModifierRef } from './journey';
import type { ModeKey } from './store';

/**
 * Pedido 173: regras opcionais da sala online (modificadores da Jornada). Até 3, sem combinações que quebram.
 * Ficam FORA: COMECA_PERDENDO (um time começa em desvantagem — injusto entre pessoas), MINHA_CARTA_ABERTA
 * (só uma cadeira abre a carta — injusto), MELHOR_DE_3 (série de partidas da Jornada; a sala joga uma partida)
 * e SORTEIO_DO_REI (regra do chefão da fase 100).
 */
export const ROOM_MODS: ModifierRef[] = [
  { id: 'TRUCO_DOBRADO' },
  { id: 'TRUCO_UNICO' },
  { id: 'SEM_TRUCO' },
  { id: 'SEM_CORRER' },
  { id: 'PARTIDA_CURTA', points: 6 },
  { id: 'TEMPO_CURTO', seconds: 8 },
  { id: 'TEMPO_RELAMPAGO', seconds: 5 },
  { id: 'SEM_MANILHA' },
  { id: 'TODOS_SAO_ZAP' },
  { id: 'MANILHA_FIXA', rank: '4' },
  { id: 'DUAS_VIRAS' },
  { id: 'VIRA_ESCONDIDA' },
  { id: 'VIRA_GIRATORIA' },
  { id: 'MUNDO_INVERTIDO' },
  { id: 'BARALHO_LIMPO' },
  { id: 'MAO_DE_4' },
  { id: 'CARTA_ABERTA' },
  { id: 'PRIMEIRA_SURPRESA' },
  { id: 'MAO_DE_FERRO_SEMPRE' },
  { id: 'PARCEIRO_MUDO' },
];
export const MAX_ROOM_MODS = 3;

/** Pares que não podem ficar juntos (um anula o outro, ou o baralho não dá). */
export const ROOM_CLASH: [ModifierId, ModifierId, string][] = [
  ['TRUCO_DOBRADO', 'TRUCO_UNICO', 'as duas mudam a escada do truco'],
  ['SEM_TRUCO', 'TRUCO_DOBRADO', 'sem truco não há o que dobrar'],
  ['SEM_TRUCO', 'TRUCO_UNICO', 'sem truco não há pedido'],
  ['SEM_TRUCO', 'SEM_CORRER', 'sem truco não há do que correr'],
  ['TEMPO_CURTO', 'TEMPO_RELAMPAGO', 'dois relógios diferentes'],
  ['SEM_MANILHA', 'TODOS_SAO_ZAP', 'sem manilha não há Zap'],
  ['SEM_MANILHA', 'MANILHA_FIXA', 'uma tira a manilha, a outra fixa'],
  ['SEM_MANILHA', 'DUAS_VIRAS', 'sem manilha a vira não vale'],
  ['SEM_MANILHA', 'VIRA_ESCONDIDA', 'sem manilha a vira não vale'],
  ['SEM_MANILHA', 'VIRA_GIRATORIA', 'sem manilha a vira não vale'],
  ['MANILHA_FIXA', 'DUAS_VIRAS', 'a manilha fixa ignora as viras'],
  ['MANILHA_FIXA', 'VIRA_ESCONDIDA', 'a manilha fixa ignora a vira'],
  ['MANILHA_FIXA', 'VIRA_GIRATORIA', 'a manilha fixa ignora a vira'],
  ['MANILHA_FIXA', 'BARALHO_LIMPO', 'o baralho limpo não tem o 4'],
  ['TODOS_SAO_ZAP', 'DUAS_VIRAS', 'as duas mudam o grupo das manilhas'],
  ['DUAS_VIRAS', 'VIRA_GIRATORIA', 'as duas mudam a vira'],
  ['BARALHO_LIMPO', 'MAO_DE_4', 'o baralho limpo não tem cartas para 4 por jogador'],
  ['MAO_DE_FERRO_SEMPRE', 'PRIMEIRA_SURPRESA', 'às cegas a surpresa não muda nada'],
  ['MAO_DE_FERRO_SEMPRE', 'CARTA_ABERTA', 'às cegas a carta aberta não vale'],
  ['MAO_DE_FERRO_SEMPRE', 'SEM_CORRER', 'na mão de ferro não tem truco'],
  ['MAO_DE_FERRO_SEMPRE', 'VIRA_ESCONDIDA', 'às cegas a vira já não ajuda'],
];

export const modLabel = (id: ModifierId) => MODIFIERS[id].label;
export const modInfo = (id: ModifierId) => MODIFIERS[id].short(ROOM_MODS.find((m) => m.id === id) ?? { id });

/** Com qual regra ativa esta conflita (null = pode). */
export function clashWith(id: ModifierId, active: ModifierId[]): ModifierId | null {
  for (const a of active) if (ROOM_CLASH.some(([x, y]) => (x === id && y === a) || (x === a && y === id))) return a;
  return null;
}

/** Normaliza o que veio da sala (ids válidos, sem conflito, no máx. 3). */
export function cleanMods(raw: unknown): ModifierId[] {
  const out: ModifierId[] = [];
  for (const id of Array.isArray(raw) ? raw : []) {
    if (out.length >= MAX_ROOM_MODS || !ROOM_MODS.some((m) => m.id === id) || out.includes(id) || clashWith(id, out)) continue;
    out.push(id);
  }
  return out;
}

/** Regras da partida online a partir dos modificadores da sala. */
export function roomMatchRules(mods: ModifierId[], _mode?: ModeKey) {
  const modifiers = cleanMods(mods).map((id) => ({ ...ROOM_MODS.find((m) => m.id === id)! }));
  return matchRules({ modifiers, target: 12 } as unknown as JourneyLevel);
}
