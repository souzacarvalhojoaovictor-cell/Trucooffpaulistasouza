/**
 * Pedido 79: o que a Primeira Dama leva para a partida inteira.
 * Pedido 82: o Fundador também (mesa e entrada), mas a Primeira Dama sempre ganha:
 * Primeira Dama > Fundador > Mítico > demais.
 */
import type { BotLook } from './cosmetics';

export const DAMA_TABLE = 'table:dama';
export const DAMA_TITLE = 'title:primeira-dama';
export const FUNDADOR_TABLE = 'table:fundador';
export const FUNDADOR_TITLES = ['title:fundador', 'title:desenvolvedor'];

type Look = Partial<Pick<BotLook, 'table' | 'title'>> | undefined;

/** Mesa mostrada na partida: Primeira Dama de alguém > Fundador de alguém > a minha. Não mexe nos equipados. */
export function matchTable(myTable: string, looks: Look[]): string {
  const all = [myTable, ...looks.map((l) => l?.table)];
  if (all.includes(DAMA_TABLE)) return DAMA_TABLE;
  if (all.includes(FUNDADOR_TABLE)) return FUNDADOR_TABLE;
  return myTable;
}

export const DAMA_BOARD = 'board:dama';

/** Pedido 105: placar mostrado na partida — com a mesa da Primeira Dama, o placar é o dela (sobressai); senão, o meu. */
export function matchBoard(myBoard: string, myTable: string, looks: Look[]): string {
  return matchTable(myTable, looks) === DAMA_TABLE ? DAMA_BOARD : myBoard;
}

/** Alguém da partida (eu incluído) está com o título Primeira Dama: chuva de pétalas no início. */
export const damaTitleInMatch = (myTitle: string, looks: Look[]) => myTitle === DAMA_TITLE || looks.some((l) => l?.title === DAMA_TITLE);

/** Efeito de entrada da partida: pétalas (Primeira Dama) ganham do selo (Fundador); sem nenhum, nada. */
export function matchEntrance(myTitle: string, looks: Look[]): 'dama' | 'fundador' | null {
  const titles = [myTitle, ...looks.map((l) => l?.title)];
  if (titles.includes(DAMA_TITLE)) return 'dama';
  if (titles.some((t) => t && FUNDADOR_TITLES.includes(t))) return 'fundador';
  return null;
}
