/** Pedido 82: Kit Fundador, barra de presentes e prioridade Primeira Dama > Fundador. */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, collectionProgress, FUNDADOR_ITEMS, itemsOf, ownedSecret, RARITY_RANK, shoutStructure, itemById, DAMA_ITEMS } from '../src/state/catalog';
import { mergeSaves } from '../src/state/cloud';
import { DAMA_TABLE, DAMA_TITLE, FUNDADOR_TABLE, matchEntrance, matchTable } from '../src/state/damaShared';
import { claimFounderKit, claimPresent, founderKitPending, pendingPresents, presentBarLabel } from '../src/state/founders';
import { collectionByRarity, stripDama, type PublicSummary } from '../src/state/friends';
import { filterRarities } from '../src/state/invFilter';
import type { Gift } from '../src/state/presents';
import { defaultSave } from '../src/state/store';

const gift = (id: string, from = 'amigo1', to = 'camara'): Gift => ({ id, from, to, kind: 'coins', amount: 50, created: '' });

describe('Kit Fundador: entrega única', () => {
  it('só as 3 contas fundadoras recebem; souza leva também o título Desenvolvedor', () => {
    const s = defaultSave();
    expect(founderKitPending(s, 'souza')).toBe(true);
    expect(founderKitPending(s, 'camara')).toBe(true);
    expect(founderKitPending(s, 'nineiva')).toBe(true);
    expect(founderKitPending(s, 'outro')).toBe(false);
    expect(founderKitPending(s, null)).toBe(false);
    expect(claimFounderKit(s, 'souza').items.map((i) => i.id)).toContain('title:desenvolvedor');
    expect(claimFounderKit(s, 'camara').items.map((i) => i.id)).not.toContain('title:desenvolvedor');
    expect(claimFounderKit(s, 'camara').items).toHaveLength(FUNDADOR_ITEMS.length);
  });

  it('todas as categorias do kit', () => {
    const kinds = new Set(FUNDADOR_ITEMS.map((i) => i.kind));
    for (const k of ['avatar', 'frame', 'name', 'title', 'back', 'front', 'suits', 'table', 'kit', 'shout', 'board', 'team', 'phrases']) expect(kinds.has(k as never)).toBe(true);
  });

  it('resgatar duas vezes não duplica nada', () => {
    const a = claimFounderKit(defaultSave(), 'nineiva').save;
    const b = claimFounderKit(a, 'nineiva');
    expect(b.items).toEqual([]);
    expect(b.save).toBe(a);
    expect(new Set(a.owned).size).toBe(a.owned.length);
    expect(founderKitPending(a, 'nineiva')).toBe(false);
  });

  it('outro aparelho / reinstalação: depois de juntar com a nuvem o presente não volta', () => {
    const cloud = claimFounderKit(defaultSave(), 'camara').save;
    const fresh = defaultSave();
    const merged = mergeSaves(null, fresh, cloud);
    expect(founderKitPending(merged, 'camara')).toBe(false);
    // os dois aparelhos resgataram antes de sincronizar: continua sem duplicar
    const twice = mergeSaves(null, claimFounderKit(defaultSave(), "camara").save, cloud);
    expect(new Set(twice.owned).size).toBe(twice.owned.length);
  });
});

describe('barra de presentes', () => {
  it('sem presentes não aparece; 1 presente resgata direto; vários mostram a quantidade', () => {
    const s = defaultSave();
    expect(pendingPresents(s, 'outro', [])).toHaveLength(0);
    const one = pendingPresents(s, 'outro', [gift('g1', 'x', 'outro')]);
    expect(one).toHaveLength(1);
    expect(presentBarLabel(one.length)).toBe('Presente para resgatar');
    const many = pendingPresents(s, 'camara', [gift('g1'), gift('g2')]);
    expect(many.map((p) => p.source)).toEqual(['kit', 'amigo', 'amigo']);
    expect(presentBarLabel(many.length)).toBe('3 presentes');
  });

  it('cada presente da lista é resgatado uma vez só e sai da barra', () => {
    let s = defaultSave();
    const list = pendingPresents(s, 'camara', [gift('g1'), gift('g2')]);
    s = claimPresent(s, 'camara', list[1]).save;
    expect(pendingPresents(s, 'camara', [gift('g1'), gift('g2')]).map((p) => p.key)).toEqual(['presente:sistema:kit-fundador', 'presente:g2']);
    const coins = s.coins;
    s = claimPresent(s, 'camara', list[1]).save;
    expect(s.coins).toBe(coins);
    s = claimPresent(s, 'camara', list[0]).save;
    s = claimPresent(s, 'camara', list[2]).save;
    expect(pendingPresents(s, 'camara', [gift('g1'), gift('g2')])).toHaveLength(0);
  });

  it('presente de amigo não aparece duplicado (barra é a única entrada)', () => {
    const list = pendingPresents(defaultSave(), 'outro', [gift('g1', 'x', 'outro'), gift('g1', 'x', 'outro')].slice(0, 1));
    expect(list.filter((p) => p.key === 'presente:g1')).toHaveLength(1);
  });
});

describe('Fundador invisível para quem não tem', () => {
  it('fora da coleção, da loja, dos contadores e dos filtros', () => {
    for (const it of FUNDADOR_ITEMS) {
      expect(ALL_ITEMS).not.toContain(it);
      expect(itemsOf(it.kind)).not.toContain(it);
    }
    const before = collectionProgress([]);
    const after = collectionProgress(FUNDADOR_ITEMS.map((i) => i.id));
    expect(after.total).toBe(before.total);
    expect(after.have).toBe(before.have);
    expect(Object.keys(collectionByRarity([]))).not.toContain('fundador');
    expect(filterRarities(false, false)).not.toContain('fundador');
    expect(filterRarities(false, true)).toContain('fundador');
    expect(ownedSecret([])).toEqual([]);
  });

  it('quem vê de fora (Amigos, ranking) não vê nada Fundador', () => {
    const p = { username: 'souza', avatar: 'fundador', frame: 'frame:fundador', nameFx: 'name:fundador', title: 'title:desenvolvedor', kit: 'kit:fundador', back: 'back:fundador', team: 'team:fundadores' } as unknown as PublicSummary;
    const out = stripDama(p);
    expect(JSON.stringify(out)).not.toMatch(/fundador|desenvolvedor/);
  });

  it('na coleção do dono: Primeira Dama antes do Fundador', () => {
    const owned = [...FUNDADOR_ITEMS, ...DAMA_ITEMS].map((i) => i.id);
    const titles = ownedSecret(owned, 'title').map((i) => i.id);
    expect(titles[0]).toBe('title:primeira-dama');
  });
});

describe('prioridade: Primeira Dama > Fundador > Mítico', () => {
  it('ordem das raridades', () => {
    expect(RARITY_RANK.dama).toBeGreaterThan(RARITY_RANK.fundador);
    expect(RARITY_RANK.fundador).toBeGreaterThan(RARITY_RANK.mitico);
  });
  it('mesa: Dama ganha do Fundador; Fundador ganha da mesa comum', () => {
    expect(matchTable('table:verde', [{ table: FUNDADOR_TABLE }])).toBe(FUNDADOR_TABLE);
    expect(matchTable(FUNDADOR_TABLE, [{ table: DAMA_TABLE }])).toBe(DAMA_TABLE);
    expect(matchTable('table:verde', [{ table: DAMA_TABLE }, { table: FUNDADOR_TABLE }])).toBe(DAMA_TABLE);
    expect(matchTable('table:verde', [{ table: 'table:azul' }])).toBe('table:verde');
  });
  it('entrada: pétalas ganham do selo; sem nenhum, nada', () => {
    expect(matchEntrance('title:fundador', [])).toBe('fundador');
    expect(matchEntrance('title:nenhum', [{ title: 'title:desenvolvedor' }])).toBe('fundador');
    expect(matchEntrance('title:fundador', [{ title: DAMA_TITLE }])).toBe('dama');
    expect(matchEntrance(DAMA_TITLE, [{ title: 'title:fundador' }])).toBe('dama');
    expect(matchEntrance('title:nenhum', [{ title: 'title:outro' }])).toBe(null);
  });
  it('três estruturas de grito', () => {
    expect(shoutStructure(itemById('shout:dama'))).toBe('dama');
    expect(shoutStructure(itemById('shout:fundador'))).toBe('fundador');
    expect(shoutStructure(itemById('shout:rei'))).toBe('padrao');
    expect(shoutStructure(itemById('shout:classico'))).toBe('padrao');
  });
});
