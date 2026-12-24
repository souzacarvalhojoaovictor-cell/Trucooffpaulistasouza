import { describe, it, expect } from 'vitest';
import { sideTeam, matchTable, matchEntrance, exclusivesOf, DAMA_TABLE, FUNDADOR_TABLE } from '../src/state/damaShared';
import { ghostFromSummary } from '../src/state/ghost';

const dev = { exc: exclusivesOf(['title:desenvolvedor', 'title:fundador', 'title:primeira-dama']), team: 'team:fundadores' };
const dama = { exc: exclusivesOf(['title:primeira-dama']), team: 'team:casal-20' };
const fund = { exc: exclusivesOf(['title:fundador']) };
const plain = { team: 'team:nos', exc: [] as ('dev' | 'dama' | 'fund')[] };

describe('pedido 206: nome dos times', () => {
  it('Desenvolvedor com peças da Primeira Dama não vira Primeira Dama', () => {
    expect(dev.exc).toEqual(['dev', 'fund']);
  });
  it('1x1 adversários: cada lado o seu nome', () => {
    expect(sideTeam([dev])).toEqual({ special: 'fund' });
    expect(sideTeam([dama])).toEqual({ special: 'dama' });
  });
  it('2x2 e 3x3: Casal 20 só como parceiros', () => {
    expect(sideTeam([dev, dama])).toEqual({ special: 'casal' });
    expect(sideTeam([dev, plain])).toEqual({ special: 'fund' });
    expect(sideTeam([dama, plain, plain])).toEqual({ special: 'dama' });
    expect(sideTeam([dev, dama, plain])).toEqual({ special: 'casal' });
  });
  it('a plaquinha Casal 20 sozinha nunca dá o nome', () => {
    expect(sideTeam([{ team: 'team:casal-20' }])).toEqual({ special: null, team: null });
  });
});

describe('pedido 206: mesa e abertura iguais para todos', () => {
  it('Primeira Dama na partida ganha, em qualquer time', () => {
    expect(matchTable(FUNDADOR_TABLE, [dev, dama])).toBe(DAMA_TABLE);
    expect(matchEntrance('title:fundador', [dev, dama])).toBe('dama');
  });
  it('sem Primeira Dama, Fundador', () => {
    expect(matchTable('table:verde', [plain, fund])).toBe(FUNDADOR_TABLE);
    expect(matchEntrance('title:nenhum', [plain, fund])).toBe('fundador');
  });
  it('sem nenhum dos dois, a própria mesa', () => {
    expect(matchTable('table:verde', [plain, { table: 'table:azul' }])).toBe('table:verde');
    expect(matchEntrance('title:nenhum', [plain])).toBe(null);
  });
  it('fantasma de resumo antigo (sem exc) é reconhecido pelo que veste', () => {
    const g = ghostFromSummary({ username: 'ni', name: 'Ni', avatar: 'primeira-dama', frame: 'frame:dama', nameFx: 'name:dama', rankPoints: 0, team: 'team:casal-20' });
    expect(g.exc).toEqual(['dama']);
    const look = { title: g.title, table: g.table, team: g.team, exc: g.exc };
    expect(matchTable(FUNDADOR_TABLE, [dev, look])).toBe(DAMA_TABLE);
    expect(sideTeam([look])).toEqual({ special: 'dama' });
  });
});
