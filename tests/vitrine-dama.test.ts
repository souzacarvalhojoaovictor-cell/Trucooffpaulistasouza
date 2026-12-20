import { describe, expect, it } from 'vitest';
import { defaultSave, type SaveData } from '../src/state/store';
import { collectionByRarity, stripDama, summarize } from '../src/state/friends';
import { DAMA_ITEMS } from '../src/state/catalog';
import { lookGlowClass, mythicGlowClass } from '../src/ui/mythicShowcase';
import { shareCardData } from '../src/ui/shareVictory';

const nicole = (): SaveData => {
  const s = defaultSave();
  return {
    ...s,
    profile: { name: 'Nicole', avatar: 'primeira-dama', createdAt: '2026-01-01' },
    owned: [...s.owned, ...DAMA_ITEMS.map((i) => i.id)],
    equipped: { ...s.equipped, frame: 'frame:dama', title: 'title:primeira-dama', back: 'back:dama' },
  };
};

describe('vitrine (v1.27) e Primeira Dama', () => {
  it('perfil visto por outros não leva nenhuma peça da Primeira Dama', () => {
    const p = stripDama(summarize('Nicole', nicole(), '2026-12-01'));
    const txt = JSON.stringify(p);
    for (const it of DAMA_ITEMS) expect(txt).not.toContain(it.id);
    expect(txt).not.toContain('primeira-dama');
  });

  it('coleção por raridade não conta Primeira Dama (ninguém fica "incompleto" por ela)', () => {
    const a = collectionByRarity(defaultSave().owned);
    const b = collectionByRarity(nicole().owned);
    const tot = (x: Record<string, { total: number; have: number }>) => Object.values(x).map((r) => r.total);
    expect(tot(b)).toEqual(tot(a));
    expect(Object.values(b).map((r) => r.have)).toEqual(Object.values(a).map((r) => r.have));
    expect(Object.keys(b)).not.toContain('dama');
  });

  it('brilho: Primeira Dama tem o próprio, mítico o seu, comum nenhum', () => {
    expect(mythicGlowClass(['frame:dama'])).toContain('showcase-dama');
    expect(lookGlowClass({ frame: 'frame:classica' }, 'av01')).toBe('');
  });

  it('imagem de vitória só leva dados públicos do jogo', () => {
    const s = { ...nicole(), account: { user: 'segredo', token: 'tok123' } } as unknown as SaveData;
    const c = shareCardData(s, { won: true, scores: [12, 8], highlights: ['Zap na última mão'], stats: {}, aborted: false, events: { handsWon: 3, trucadaWon: 1, bestHandWon: 3, signals: 0 } }, { mode: '1x1', stake: null }, ['NÓS', 'ELES']);
    const txt = JSON.stringify(c);
    expect(txt).not.toContain('segredo');
    expect(txt).not.toContain('tok123');
    expect(c.score).toEqual([12, 8]);
    expect(c.highlight).toBe('Zap na última mão');
  });
});
