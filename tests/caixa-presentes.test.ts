// pedido 94: caixa de presentes (seleção, resgatados, apagar)
import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/state/cloud';
import { claimPresent, deleteInbox, inboxActions, inboxPresents } from '../src/state/founders';
import type { Gift } from '../src/state/presents';
import { defaultSave } from '../src/state/store';

const gift = (id: string): Gift => ({ id, from: 'amigo1', to: 'joana', kind: 'coins', amount: 50, created: '' });
const gifts = [gift('a'), gift('b')];

describe('caixa de presentes', () => {
  it('resgatado fica na caixa marcado até ser apagado', () => {
    let s = defaultSave();
    const [a] = inboxPresents(s, 'joana', gifts);
    s = claimPresent(s, 'joana', a).save;
    const box = inboxPresents(s, 'joana', gifts);
    expect(box.map((e) => [e.key, e.claimed])).toEqual([['presente:b', false], ['presente:a', true]]);
    s = deleteInbox(s, box);
    expect(inboxPresents(s, 'joana', gifts).map((e) => e.key)).toEqual(['presente:b']);
  });
  it('não resgatado nunca é apagado', () => {
    const s = defaultSave();
    const box = inboxPresents(s, 'joana', gifts);
    expect(deleteInbox(s, box)).toBe(s);
  });
  it('regras dos botões', () => {
    const s0 = defaultSave();
    const s = claimPresent(s0, 'joana', inboxPresents(s0, 'joana', gifts)[0]).save;
    const [pend, done] = inboxPresents(s, 'joana', gifts);
    expect(inboxActions([pend])).toMatchObject({ claim: true, del: false });
    expect(inboxActions([done])).toMatchObject({ claim: false, del: true });
    const mix = inboxActions([pend, done]);
    expect(mix.claim || mix.del).toBe(false);
    expect(mix.why).not.toBe('');
  });
  it('apagado sincroniza (união do registro)', () => {
    const s0 = defaultSave();
    const s1 = claimPresent(s0, 'joana', inboxPresents(s0, 'joana', gifts)[0]).save;
    const del = deleteInbox(s1, inboxPresents(s1, 'joana', gifts));
    const m = mergeSaves(s1, s1, del);
    expect(inboxPresents(m, 'joana', gifts).map((e) => e.key)).toEqual(['presente:b']);
  });
});
