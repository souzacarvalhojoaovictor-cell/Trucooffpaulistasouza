import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/engine/rng';
import { AVATAR_GENDER, AVATARS } from '../src/state/catalog';
import { botCosmetics } from '../src/state/cosmetics';
import { drawBotNames, FEMALE_NAMES, FEMALE_NICKNAMES, MALE_NAMES, MALE_NICKNAMES, SURNAMES, withSurname } from '../src/state/names';

describe('nomes dos bots', () => {
  it('nome + sobrenome acima de 14 caracteres vira inicial', () => {
    expect(withSurname('Ana', 'Silva')).toBe('Ana Silva');
    expect(withSurname('Sebastião', 'Carvalho')).toBe('Sebastião C.');
  });

  it('listas separadas por gênero, sem nome nas duas', () => {
    for (const n of MALE_NAMES) expect(FEMALE_NAMES).not.toContain(n);
    for (const n of MALE_NICKNAMES) expect(FEMALE_NICKNAMES).not.toContain(n);
    expect(MALE_NICKNAMES.length).toBeGreaterThanOrEqual(12);
    expect(FEMALE_NICKNAMES.length).toBeGreaterThanOrEqual(12);
  });

  it('formatos: apelido ~15%, tratamento + sobrenome, só sobrenome (unissex), nome com ou sem sobrenome', () => {
    const rng = makeRng(42);
    const c = { name: 0, fullName: 0, nickname: 0, title: 0, surname: 0 };
    let total = 0;
    for (let i = 0; i < 500; i++) {
      for (const b of drawBotNames(5, rng)) {
        total++;
        c[b.format]++;
        expect(b.name.length).toBeLessThanOrEqual(15);
        if (b.format === 'surname') {
          expect(SURNAMES).toContain(b.name);
          expect(b.gender).toBe('u');
        }
        if (b.format === 'title') expect(b.gender).toBe(/^(Seu|Sr\.) /.test(b.name) ? 'm' : 'f');
        if (b.format === 'nickname') expect(b.gender).toBe(MALE_NICKNAMES.includes(b.name) ? 'm' : 'f');
        if (b.format === 'name') expect(b.gender).toBe(MALE_NAMES.includes(b.name) ? 'm' : 'f');
      }
    }
    expect(c.nickname / total).toBeGreaterThan(0.1);
    expect(c.nickname / total).toBeLessThan(0.2);
    expect(c.surname / total).toBeGreaterThan(0.03);
    expect(c.title / total).toBeGreaterThan(0.05);
    expect(c.fullName / (c.fullName + c.name)).toBeGreaterThan(0.4);
    expect(c.fullName / (c.fullName + c.name)).toBeLessThan(0.6);
  });
});

describe('coerência entre nome e avatar', () => {
  it('há avatares suficientes de cada gênero', () => {
    const count = (g: string) => AVATARS.filter((a) => AVATAR_GENDER[a] === g).length;
    expect(count('m')).toBeGreaterThanOrEqual(12);
    expect(count('f')).toBeGreaterThanOrEqual(12);
    expect(count('u')).toBeGreaterThanOrEqual(4);
  });

  it('nenhum bot tem nome masculino com avatar feminino (nem o contrário), em todos os lobbies', () => {
    const rng = makeRng(7);
    for (const stake of [null, 5, 10, 25, 50, 100]) {
      for (let i = 0; i < 400; i++) {
        const names = drawBotNames(5, rng);
        const used = new Set<string>(['av01']);
        for (const nm of names) {
          const look = botCosmetics(stake, rng, used, nm.gender);
          used.add(look.avatar);
          const ag = AVATAR_GENDER[look.avatar];
          if (nm.gender === 'm') expect(ag, `${nm.name} → ${look.avatar}`).not.toBe('f');
          if (nm.gender === 'f') expect(ag, `${nm.name} → ${look.avatar}`).not.toBe('m');
        }
        expect(used.size).toBe(6); // avatares não se repetem na mesa
      }
    }
  });
});

import { ALL_ITEMS, SHOP_AVATAR_NAMES } from '../src/state/catalog';

describe('nomes dos avatares da loja', () => {
  it('combinam com o gênero do desenho e não se repetem', () => {
    // avatares das coleções temáticas têm nome próprio do tema (ex.: Jarl Ragnar)
    const av = ALL_ITEMS.filter((i) => i.kind === 'avatar' && !i.set && !i.exclusive);
    const names = new Set<string>();
    for (const it of av) {
      const g = AVATAR_GENDER[it.avatar!];
      expect(SHOP_AVATAR_NAMES[g], `${it.name} (${it.avatar}, ${g})`).toContain(it.name);
      expect(names.has(it.name), it.name).toBe(false);
      names.add(it.name);
    }
  });
});
