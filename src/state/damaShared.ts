/** Pedido 79: o que a Primeira Dama leva para a partida inteira. */
import type { BotLook } from './cosmetics';

export const DAMA_TABLE = 'table:dama';
export const DAMA_TITLE = 'title:primeira-dama';

type Look = Partial<Pick<BotLook, 'table' | 'title'>> | undefined;

/** Mesa mostrada na partida: a da Primeira Dama, se alguém da partida estiver com ela; senão a minha. Não mexe nos equipados. */
export function matchTable(myTable: string, looks: Look[]): string {
  if (myTable === DAMA_TABLE) return myTable;
  return looks.some((l) => l?.table === DAMA_TABLE) ? DAMA_TABLE : myTable;
}

/** Alguém da partida (eu incluído) está com o título Primeira Dama: chuva de pétalas no início. */
export const damaTitleInMatch = (myTitle: string, looks: Look[]) => myTitle === DAMA_TITLE || looks.some((l) => l?.title === DAMA_TITLE);
