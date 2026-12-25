/** Pedido 260: chefões, rivais, bots e personagens do evento no avatar novo; nada deles na Coleção. */
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { lookFromLegacy } from '../src/avatar/v2/save';
import { BOT_CHARS, BOT_CONV, BOT_ITEMS, CHARS, ITEMS, charById, v2ItemById } from '../src/avatar/v2/catalog';
import { composeSvg, type ItemArt } from '../src/avatar/v2/compose';
import { setAv2FlagsForTest } from '../src/avatar/v2/flag';
import { lookForId } from '../src/avatar/v2/render';

const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
/** Todo id de avatar citado no código e nos dados (fases, chefões, rivais, bots, eventos). */
function avatarIds(): Set<string> {
  const ids = new Set<string>();
  for (const f of walk('src').filter((f) => /\.(ts|tsx|json)$/.test(f) && !f.includes('avatar/v2/') && !f.includes('generated'))) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/["']?avatar["']?\s*:\s*["']([a-z][\w-]+)["']/g)) ids.add(m[1]);
  }
  return ids;
}
afterEach(() => setAv2FlagsForTest({}));

describe('pedido 260: ninguém fica com o desenho antigo', () => {
  it('todo avatar usado no jogo vira personagem + itens', () => {
    const ids = [...avatarIds()].filter((id) => fs.existsSync(`public/avatars/${id}.svg`));
    expect(ids.length).toBeGreaterThan(30);
    expect(ids).toEqual(expect.arrayContaining(["clube-rosa", "chefe-ze", "lendas-rei", "natal-mamae"]));
    expect(ids.filter((id) => !lookFromLegacy(id))).toEqual([]);
  });
  it('todo desenho antigo da pasta tem versão nova', () => {
    const files = fs.readdirSync('public/avatars').map((x) => x.replace(/\.\w+$/, ''));
    expect(files.filter((id) => !lookFromLegacy(id))).toEqual([]);
  });
  it('Dona Rosa e os outros chefões montam no sistema novo (com o traje)', () => {
    setAv2FlagsForTest({ forAll: true });
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    for (const c of BOT_CHARS) {
      const look = lookForId(c.id)!;
      expect(look.char).toBe(c.id);
      const svg = composeSvg(fs.readFileSync(`public/avatars-v2/${c.id}.svg`, 'utf8'), charById(c.id)!, look, art);
      expect(svg).not.toMatch(/__[A-Z]+__/);
      for (const i of BOT_CONV[c.id].items) expect(v2ItemById(i)).toBeTruthy();
    }
    expect(lookForId('clube-rosa')).toEqual({ char: 'clube-rosa', outfit: 'chefe-clube-rosa' });
  });
  it('personagens e itens de chefe ficam fora da Coleção, da loja e das contagens', () => {
    expect(CHARS.some((c) => BOT_CHARS.some((b) => b.id === c.id))).toBe(false);
    expect(ITEMS.some((i) => BOT_ITEMS.some((b) => b.id === i.id))).toBe(false);
    expect(CHARS.length).toBe(72);
  });
});
