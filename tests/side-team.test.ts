import { describe, expect, it } from 'vitest';
import { sideTeam } from '../src/state/damaShared';

const souza = { team: 'team:fundadores', exc: ['dev', 'fund'] };
const nineiva = { team: 'team:casal-20', exc: ['dama', 'fund'] };
const amigo = { team: 'team:dinossauros', exc: [] };
const bot = { title: 'title:x' };

describe('pedido 125: nome do time por lado da mesa', () => {
  it('Casal 20 > Primeira Dama > Fundadores > equipado', () => {
    expect(sideTeam([souza, nineiva])).toEqual({ special: 'casal' });
    expect(sideTeam([nineiva, bot])).toEqual({ special: 'dama' });
    expect(sideTeam([souza])).toEqual({ special: 'fund' });
    expect(sideTeam([amigo])).toEqual({ special: null, team: 'team:dinossauros' });
    expect(sideTeam([bot, bot])).toEqual({ special: null, team: null });
  });
});
