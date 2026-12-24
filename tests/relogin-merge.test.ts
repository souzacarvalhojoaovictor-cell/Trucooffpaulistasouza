import { describe, it, expect } from 'vitest';
import { mergeSaves } from '../src/state/cloud';
import { defaultSave } from '../src/state/store';

// pedido 199: refazer o login depois de sessão perdida nunca troca o progresso do aparelho pelo save antigo da nuvem
describe('junção depois de login perdido', () => {
  const prof = { name: 'Ni', avatar: 'av01', createdAt: '2026-01-01' };
  const old = () => {
    const s = { ...defaultSave(), profile: prof, coins: 300, owned: [...defaultSave().owned, 'kit:dama'] };
    s.stats = { ...s.stats, '2x2': { ...s.stats['2x2'], games: 10, wins: 6 } };
    s.achievements = { primeira: '2026-01-02' };
    return s;
  };
  const device = () => {
    const s = old();
    s.coins = 900;
    s.owned = [...s.owned, 'back:fogo', 'table:noite'];
    s.stats = { ...s.stats, '2x2': { ...s.stats['2x2'], games: 80, wins: 50 } };
    s.achievements = { ...s.achievements, cem: '2026-06-01' };
    s.equipped = { ...s.equipped, kit: 'kit:dama' };
    return s;
  };
  it('sem base: maior valor de cada lado e união dos itens', () => {
    const cloud = old();
    cloud.owned = [...cloud.owned, 'frame:so-na-nuvem'];
    const m = mergeSaves(null, device(), cloud);
    expect(m.coins).toBe(900);
    expect(m.stats['2x2'].wins).toBe(50);
    expect(m.stats['2x2'].games).toBe(80);
    for (const id of ['kit:dama', 'back:fogo', 'table:noite', 'frame:so-na-nuvem']) expect(m.owned).toContain(id);
    expect(Object.keys(m.achievements)).toEqual(expect.arrayContaining(['primeira', 'cem']));
    expect(m.equipped.kit).toBe('kit:dama');
    expect(m.profile?.name).toBe('Ni');
  });
  it('nuvem parada na última sincronização: fica tudo do aparelho', () => {
    const m = mergeSaves(old(), device(), old());
    expect(m.coins).toBe(900);
    expect(m.stats['2x2'].wins).toBe(50);
    expect(m.owned).toEqual(expect.arrayContaining(['back:fogo', 'table:noite']));
  });
});
