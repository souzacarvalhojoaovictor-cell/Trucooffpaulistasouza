/** Pedido 79: mesa Primeira Dama compartilhada e chuva de pétalas. */
import { describe, expect, it } from 'vitest';
import { damaTitleInMatch, DAMA_TABLE, DAMA_TITLE, matchTable } from '../src/state/damaShared';

describe('mesa da Primeira Dama compartilhada', () => {
  it('ela na sala: todos veem a mesa dela', () => {
    const looks = [{ table: 'table:verde' }, { table: DAMA_TABLE }, { table: 'table:azul' }];
    expect(matchTable('table:verde', looks)).toBe(DAMA_TABLE);
    expect(matchTable('table:azul', looks)).toBe(DAMA_TABLE);
  });
  it('sem ela na sala: cada um vê a própria mesa', () => {
    expect(matchTable('table:verde', [{ table: 'table:azul' }, { table: undefined }, undefined])).toBe('table:verde');
    expect(matchTable('table:azul', [])).toBe('table:azul');
  });
  it('ela mesma (offline contra bots): vê a mesa dela', () => {
    expect(matchTable(DAMA_TABLE, [{ table: 'table:verde' }])).toBe(DAMA_TABLE);
  });
  it('ela com o kit mas outra mesa equipada: ninguém vê a mesa dela', () => {
    expect(matchTable('table:verde', [{ table: 'table:azul', title: DAMA_TITLE }])).toBe('table:verde');
  });
  it('pétalas só com o título Primeira Dama na partida', () => {
    expect(damaTitleInMatch('title:nenhum', [{ title: DAMA_TITLE }])).toBe(true);
    expect(damaTitleInMatch(DAMA_TITLE, [])).toBe(true);
    expect(damaTitleInMatch('title:nenhum', [{ title: 'title:outro' }])).toBe(false);
  });
});
