import { describe, expect, it } from 'vitest';
import { ghostFromSummary } from '../src/state/ghost';
import { summarize } from '../src/state/friends';
import { defaultSave, DEFAULT_SETTINGS } from '../src/state/store';
import { EMPTY_PROFILE } from '../src/engine/types';
import { MatchController } from '../src/state/controller';

describe('pedido 208: o fantasma leva todos os itens equipados', () => {
  it('perfil da Primeira Dama → fantasma → visual na mesa, item por item', () => {
    const sv = defaultSave();
    const eq = {
      frame: 'frame:dama', nameFx: 'name:dama', title: 'title:primeira-dama', shout: 'shout:dama', signal: 'signal:dama',
      back: 'back:dama', front: 'front:dama', suits: 'suits:dama', kit: 'kit:dama', table: 'table:dama', board: 'board:dama', teamUs: 'team:casal-20',
    };
    sv.equipped = { ...sv.equipped, ...eq };
    sv.owned = [...sv.owned, ...Object.values(eq), 'phrases:dama', 'avatar:primeira-dama'];
    sv.profile = { ...sv.profile!, name: 'Ni', avatar: 'primeira-dama' };
    const g = ghostFromSummary(summarize('nineiva', sv, '2026-12-24'));
    const c = new MatchController({ mode: '1x1', level: 'dificil', aggressive: false, stake: null, playerName: 'Souza', playerAvatar: 'av02', settings: { ...DEFAULT_SETTINGS }, humanProfile: { ...EMPTY_PROFILE }, seed: 7, ghost: g });
    const look = c.players[1].look;
    expect(c.players[1].avatar).toBe('primeira-dama');
    expect(look).toMatchObject({
      avatar: 'primeira-dama', frame: eq.frame, nameFx: eq.nameFx, title: eq.title, shout: eq.shout, signal: eq.signal,
      back: eq.back, front: eq.front, suits: eq.suits, kit: eq.kit, table: eq.table, board: eq.board, team: eq.teamUs, exc: ['dama'],
    });
    expect(look.phrases).toContain('phrases:dama');
  });
});
