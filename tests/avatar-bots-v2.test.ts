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
    expect(lookForId('clube-rosa')).toEqual({ char: 'clube-rosa', head: 'chefe-head-clube-rosa', outfit: 'chefe-outfit-clube-rosa' });
  });
  it('pedido 261: trajes viram itens de verdade, cada um no seu encaixe (cabeça / rosto / roupa)', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt & { slot: string }>;
    for (const [id, c] of Object.entries(BOT_CONV)) {
      const slots = c.items.map((i) => v2ItemById(i)!.slot);
      expect(new Set(slots).size, id).toBe(slots.length);
      for (const i of c.items) {
        expect(art[i], i).toBeTruthy();
        expect(art[i].slot ?? v2ItemById(i)!.slot).toBe(v2ItemById(i)!.slot);
      }
    }
    // peças do catálogo onde já existe uma equivalente (encaixe e recorte prontos)
    expect(BOT_CONV['lendas-rei'].items).toContain('coroa');
    expect(BOT_CONV['natal-boneco'].items).toContain('cartola');
    expect(BOT_CONV['evento-noel'].items).toContain('gorroNoel');
    // pedido 262: versões de bots de peças do catálogo (mesmo molde): cartola de faixa dourada, óculos redondo dourado
    expect(BOT_CONV['salao-comendador'].items).toContain('cartolaOuro');
    expect(BOT_CONV['natal-mamae'].items).toContain('oculosRedondoOuroMamae');
    expect(art.cartolaOuro.clip).toBe(art.cartola.clip);
    expect(art.oculosRedondoOuro.ear).toBe(art.oculosRedondo.ear);
    // duendes: duas orelhas (a de trás atrás da cabeça) e gorro no molde do gorro de Noel
    for (const d of ['natal-duende', 'natal-chefe-duende']) {
      const ears = art[`chefe-face-${d}`];
      expect(ears.under && ears.over).toBeTruthy();
      expect(art[`chefe-head-${d}`].clip).toBe(art.gorroNoel.clip);
    }
    // narizes, orelhas e brincos em peça própria de rosto
    for (const b of ['natal-rena', 'natal-boneco', 'natal-duende', 'natal-chefe-duende', 'cassino-coringa', 'salao-comendador']) expect(BOT_CONV[b].items).toContain(`chefe-face-${b}`);
    // nada passa do círculo (0..980) nas peças novas
    for (const it of BOT_ITEMS.filter((i) => /^chefe-(head|face)-/.test(i.id))) {
      const o = String(art[it.id].over);
      if (o.includes('scale(')) continue;
      for (const m of o.matchAll(/(?:cx|x)="(-?\d+)"|(?:cy|y)="(-?\d+)"/g)) expect(Number(m[1] ?? m[2]), it.id).toBeGreaterThanOrEqual(0);
    }
  });
  it('pedido 263: máscara do Coringa sem haste até a orelha; boneco com roupa própria e cenoura maior', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    const mask = art['chefe-face-cassino-coringa'];
    expect(mask.ear).toBeUndefined();
    expect(String(mask.over)).not.toMatch(/L300 474/);
    expect(BOT_CONV['natal-boneco'].items).toContain('chefe-outfit-natal-boneco');
    expect(art['chefe-outfit-natal-boneco'].mid).toBeTruthy();
    // pedido 264: cenoura ~2x mais comprida (base no meio do rosto, ponta para o lado)
    const xs = [...String(art['chefe-face-natal-boneco'].over).matchAll(/[ML](\d+) \d+/g)].map((m) => Number(m[1]));
    expect(Math.max(...xs) - 600).toBeGreaterThan(250);
    // pedido 264: chapéu de bobo com base de tecido atrás das pontas (não aparece couro cabeludo)
    expect(String(art['chefe-head-cassino-coringa'].over).startsWith('<path d="M234 334')).toBe(true);
    // máscara dominó: peça única com dois furos (evenodd), sem nada até a orelha
    expect(String(mask.over)).toMatch(/fill-rule="evenodd"/);
    expect((String(mask.over).match(/<path/g) ?? []).length).toBe(1);
  });
  it('pedido 266: nenhum chefão com traje antigo inteiro; Barão com cartola do molde do catálogo; roupas sem a camiseta padrão', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    for (const c of Object.values(BOT_CONV)) for (const i of c.items) expect(i).not.toMatch(/^chefe-(clube|cassino|salao|lendas|natal|evento)-/);
    expect(BOT_CONV['clube-barao'].items).toContain('cartolaBarao');
    expect(art.cartolaBarao.clip).toBe(art.cartola.clip);
    for (const b of ['clube-rosa', 'lendas-sem-nome']) expect(art[`chefe-outfit-${b}`].mid, b).toBeTruthy();
  });
  it('pedido 267: Sem Nome sem tarja, com capuz e faixa; Mamãe com óculos menor; monóculo do Barão no olho', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    expect(BOT_CONV['lendas-sem-nome'].items).toEqual(['chefe-head-lendas-sem-nome', 'chefe-face-lendas-sem-nome', 'chefe-outfit-lendas-sem-nome']);
    expect(art['chefe-head-lendas-sem-nome'].over).not.toContain('#0c0c12');
    expect(BOT_CONV['natal-mamae'].items).toContain('oculosRedondoOuroMamae');
    expect(art.oculosRedondoOuroMamae.ear).toBe('clip');
    expect(art['chefe-face-clube-barao'].over).toContain('cx="664" cy="462"');
  });
  it('pedido 268: Barão com fraque no molde do terno (colarinho ligado ao pescoço) e bigode guidão grisalho', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    const o = art['chefe-outfit-clube-barao'];
    expect(o.mid).toContain('fill="SKIN"');
    expect(o.over ?? '').toBe('');
    expect(o.mid).toContain('#7a1426');
    expect(art['chefe-face-clube-barao'].over).toContain('#d6d6d2');
    expect(art['chefe-face-clube-barao'].over).not.toContain('#2a1a10');
  });
  it('pedido 269: capuz do Mestre em duas camadas (trás + frente) e faixa no molde da máscara ninja; Barão sem língua de fora', () => {
    const art = JSON.parse(fs.readFileSync('public/avatars-v2/items.json', 'utf8')) as Record<string, ItemArt>;
    const h = art['chefe-head-lendas-sem-nome'];
    expect(h.under).toBeTruthy();
    expect(h.over).toBeTruthy();
    expect(h.over).not.toContain('linearGradient');
    expect(art['chefe-face-lendas-sem-nome'].over).toContain(String(art.mascara.over).split('"')[1]);
    expect(fs.readFileSync('public/avatars-v2/clube-barao.svg', 'utf8')).not.toMatch(/#(e0707c)/i);
  });
  it('pedido 261: av12 com os óculos escuros do desenho antigo', () => {
    expect(lookFromLegacy('av12')?.face).toBe('oculosSol');
  });
  it('personagens e itens de chefe ficam fora da Coleção, da loja e das contagens', () => {
    expect(CHARS.some((c) => BOT_CHARS.some((b) => b.id === c.id))).toBe(false);
    expect(ITEMS.some((i) => BOT_ITEMS.some((b) => b.id === i.id))).toBe(false);
    expect(CHARS.length).toBe(72);
  });
});
