import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/engine/rng';
import { drawBotNames, NICKNAMES, SURNAMES, withSurname } from '../src/state/names';

describe('nomes dos bots', () => {
  it('nome + sobrenome acima de 14 caracteres vira inicial', () => {
    expect(withSurname('Ana', 'Silva')).toBe('Ana Silva');
    expect(withSurname('Sebastião', 'Carvalho')).toBe('Sebastião C.');
  });

  it('cerca de metade tem sobrenome, ~15% apelido, todos com até 14 caracteres', () => {
    const rng = makeRng(42);
    let total = 0;
    let surname = 0;
    let nick = 0;
    for (let i = 0; i < 400; i++) {
      for (const n of drawBotNames(5, rng)) {
        total++;
        expect(n.length).toBeLessThanOrEqual(14);
        if (NICKNAMES.includes(n)) nick++;
        else if (n.includes(' ')) {
          const last = n.split(' ').pop()!;
          if (SURNAMES.includes(last) || /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]\.$/.test(last)) surname++;
        }
      }
    }
    expect(nick / total).toBeGreaterThan(0.08);
    expect(nick / total).toBeLessThan(0.22);
    const nonNick = total - nick;
    expect(surname / nonNick).toBeGreaterThan(0.4);
    expect(surname / nonNick).toBeLessThan(0.6);
  });
});
