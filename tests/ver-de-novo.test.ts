import { describe, expect, it } from 'vitest';
import { claimFounderKit, replayPresents } from '../src/state/founders';
import { defaultSave } from '../src/state/store';

describe('hotfix v1.32.1: "Ver de novo" dos presentes especiais', () => {
  it('Kit Fundador aparece só depois de resgatado, e só para fundador', () => {
    const s = defaultSave();
    expect(replayPresents(s, 'souza')).toEqual([]);
    const after = claimFounderKit(s, 'souza').save;
    expect(replayPresents(after, 'souza').map((r) => r.key)).toEqual(['kit']);
    expect(replayPresents(after, 'fulano')).toEqual([]);
  });
  it('Primeira Dama aparece só para quem tem o título', () => {
    const s = defaultSave();
    expect(replayPresents({ ...s, owned: [...s.owned, 'title:primeira-dama'] }, 'x').map((r) => r.key)).toEqual(['dama']);
  });
  it('rever não entrega nada (replayPresents não muda o save)', () => {
    const s = claimFounderKit(defaultSave(), 'souza').save;
    const snap = JSON.stringify(s);
    replayPresents(s, 'souza');
    expect(JSON.stringify(s)).toBe(snap);
  });
});
