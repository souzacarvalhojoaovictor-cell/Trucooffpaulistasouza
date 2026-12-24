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

type Look = (Partial<Pick<BotLook, 'table' | 'title'>> & { exc?: string[] }) | undefined;

/** Pedido 206: quem está na partida com o kit (exclusivo) — Primeira Dama > Fundador (o Desenvolvedor conta como Fundador). */
export function matchExclusive(looks: Look[]): 'dama' | 'fundador' | null {
  if (looks.some((l) => l?.exc?.includes('dama'))) return 'dama';
  if (looks.some((l) => l?.exc?.includes('fund') || l?.exc?.includes('dev'))) return 'fundador';
  return null;
}

/** Mesa mostrada na partida: Primeira Dama de alguém > Fundador de alguém > a minha. Não mexe nos equipados. */
export function matchTable(myTable: string, looks: Look[]): string {
  const all = [myTable, ...looks.map((l) => l?.table)];
  const ex = matchExclusive(looks);
  if (ex === 'dama' || all.includes(DAMA_TABLE)) return DAMA_TABLE;
  if (ex === 'fundador') return FUNDADOR_TABLE;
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

/** Pedido 125: nome do time de UM LADO da mesa, igual para todos os jogadores (online sincronizado).
 *  Casal 20 (Primeira Dama + Desenvolvedor no mesmo time) > Primeira Dama > Fundadores > nome equipado por quem está no lado. */
export type SideLook = { team?: string; exc?: string[]; title?: string } | undefined;
export type SideTeam = { special: 'casal' | 'dama' | 'fund' } | { special: null; team: string | null };
export function sideTeam(looks: SideLook[]): SideTeam {
  const has = (k: string) => looks.some((l) => l?.exc?.includes(k) || (k === 'dama' && l?.title === DAMA_TITLE) || (k === 'fund' && !!l?.title && FUNDADOR_TITLES.includes(l.title)));
  const dama = has('dama');
  if (dama && has('dev')) return { special: 'casal' };
  if (dama) return { special: 'dama' };
  if (has('fund') || has('dev')) return { special: 'fund' };
  // pedido 206: "Casal 20" só com a Primeira Dama e o Desenvolvedor no mesmo time; a plaquinha sozinha não vale
  const t = looks.find((l) => l?.team && l.team !== 'team:nos' && l.team !== 'team:eles' && l.team !== 'team:casal-20')?.team ?? null;
  return { special: null, team: t };
}
/** Exclusivos que o jogador tem (vão no visual mandado para a mesa). */
export function exclusivesOf(owned: string[]): ('dev' | 'dama' | 'fund')[] {
  const out: ('dev' | 'dama' | 'fund')[] = [];
  if (owned.includes('title:desenvolvedor')) out.push('dev');
  // pedido 206: a conta do Desenvolvedor pode ter peças da Primeira Dama (testes), mas não é a Primeira Dama
  if (owned.includes(DAMA_TITLE) && !out.includes('dev')) out.push('dama');
  if (owned.includes('title:fundador')) out.push('fund');
  return out;
}

/** Efeito de entrada da partida: pétalas (Primeira Dama) ganham do selo (Fundador); sem nenhum, nada. */
export function matchEntrance(myTitle: string, looks: Look[]): 'dama' | 'fundador' | null {
  const titles = [myTitle, ...looks.map((l) => l?.title)];
  const ex = matchExclusive(looks);
  if (ex === 'dama' || titles.includes(DAMA_TITLE)) return 'dama';
  if (ex === 'fundador') return 'fundador';
  if (titles.some((t) => t && FUNDADOR_TITLES.includes(t))) return 'fundador';
  return null;
}
