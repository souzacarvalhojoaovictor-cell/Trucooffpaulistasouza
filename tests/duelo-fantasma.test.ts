import { describe, expect, it } from 'vitest';
import { EMPTY_PROFILE } from '../src/engine/types';
import { ghostFromSummary, ghostStyle, NEUTRAL_STYLE, styleText } from '../src/state/ghost';
import { summarize } from '../src/state/friends';
import { DEFAULT_SETTINGS, defaultSave } from '../src/state/store';
import { MatchController } from '../src/state/controller';

describe('duelo: fantasma do amigo (pedido 53)', () => {
  it('pouca amostra = estilo neutro; muitas amostras viram o estilo do jogador', () => {
    expect(ghostStyle({ ...EMPTY_PROFILE, hands: 3, trucoCalls: 3 })).toEqual(NEUTRAL_STYLE);
    const truqueiro = ghostStyle({ ...EMPTY_PROFILE, hands: 100, trucoCalls: 45, knownCalls: 20, weakTrucoCalls: 12, trucoFaced: 30, runs: 2, sigHands: 40, sigSent: 10 });
    expect(truqueiro.truco).toBeLessThan(0);
    expect(truqueiro.bluff).toBeGreaterThan(1.4);
    expect(truqueiro.accept).toBeLessThan(0);
    expect(truqueiro.signals).toBeLessThan(0.5);
    expect(styleText(truqueiro)).toContain('truca muito');
    const medroso = ghostStyle({ ...EMPTY_PROFILE, hands: 100, trucoCalls: 5, knownCalls: 10, weakTrucoCalls: 0, trucoFaced: 30, runs: 25 });
    expect(medroso.truco).toBeGreaterThan(0);
    expect(medroso.bluff).toBe(0.3);
    expect(medroso.accept).toBeGreaterThan(0);
    // limites
    expect(truqueiro.truco).toBeGreaterThanOrEqual(-0.08);
    expect(medroso.accept).toBeLessThanOrEqual(0.06);
  });

  it('o resumo público leva só a aparência e as taxas (nunca a leitura crua nem dados privados)', () => {
    const sv = defaultSave();
    sv.profile = { name: 'Souza', avatar: 'av09' } as typeof sv.profile;
    sv.equipped = { ...sv.equipped, frame: 'frame:rubi', nameFx: 'name:fogo', teamUs: 'team:gatos' };
    sv.humanProfile = { ...EMPTY_PROFILE, hands: 80, trucoCalls: 30 };
    const pub = summarize('souza', sv, '2026-12-15');
    expect(pub.team).toBe('team:gatos');
    expect(pub.style?.truco).toBeLessThan(0);
    const json = JSON.stringify(pub);
    expect(json).not.toContain('trucoCalls');
    expect(json).not.toContain('humanProfile');
    expect(json).not.toContain('coins');
    const g = ghostFromSummary(pub);
    expect(g).toMatchObject({ name: 'Souza', avatar: 'av09', frame: 'frame:rubi', nameFx: 'name:fogo', team: 'team:gatos' });
  });

  it('o adversário principal vira o fantasma; as cartas e os outros bots continuam iguais', () => {
    const base = {
      mode: '2x2' as const, level: 'dificil' as const, aggressive: false, stake: null, playerName: 'Primo', playerAvatar: 'av02',
      settings: { ...DEFAULT_SETTINGS }, humanProfile: { ...EMPTY_PROFILE }, seed: 4242,
    };
    const ghost = ghostFromSummary({ username: 'souza', name: 'Souza', avatar: 'av09', frame: 'frame:rubi', nameFx: 'name:fogo', rankPoints: 900, team: 'team:gatos' });
    const a = new MatchController(base);
    const b = new MatchController({ ...base, ghost });
    expect(b.players[1]).toMatchObject({ name: 'Souza', avatar: 'av09', ghost: 'Souza', rankPoints: 900, human: false, team: 1 });
    expect(b.players[1].look.frame).toBe('frame:rubi');
    expect(b.players[2].name).toBe(a.players[2].name);
    expect(b.players[3].name).toBe(a.players[3].name);
    expect(b.engine.getViewFor(0).hand).toEqual(a.engine.getViewFor(0).hand);
    expect(b.engine.getViewFor(0).vira).toEqual(a.engine.getViewFor(0).vira);
    a.dispose();
    b.dispose();
  });
});
