// Pedido 82 (B2): tabela "avatar antigo → personagem + itens".
// npx vite-node scripts/gerar-conversao-avatares.ts
// Lê os traços de cada avatar Lorelei (mesmas opções do gen-assets) e escreve:
//  - src/generated/avatar-conversao.json (usado pela migração, quando aprovada)
//  - docs/avatares-modulares/conversao.md (tabela para aprovação)
// NÃO mexe em save nenhum.
import { writeFileSync } from 'fs';
import { createAvatar } from '@dicebear/core';
import { lorelei } from '@dicebear/collection';
import { ALL_ITEMS, DAMA_ITEMS, FUNDADOR_ITEMS } from '../src/state/catalog';
import { EYE_COLORS, HAIR_COLORS, SKINS, type Persona } from '../src/avatar/modular/compose';
import { FACES } from '../src/avatar/modular/geometry';
import { wearById } from '../src/avatar/modular/wear';

type Tier = 'free' | 'comum' | 'incomum' | 'raro';
const HAIR: Record<'m' | 'f' | 'u', number[]> = {
  m: [1, 2, 3, 4, 6, 7, 8, 9, 12, 22, 25, 27, 28, 34, 39, 44, 47],
  f: [10, 13, 14, 15, 16, 19, 21, 23, 24, 26, 29, 31, 32, 33, 35, 38, 40, 41, 42, 45, 46, 48],
  u: [5, 11, 17, 18, 20, 30, 36, 37, 43],
};
const variant = (n: number) => `variant${String(n).padStart(2, '0')}`;
function genderOpts(g: 'm' | 'f' | 'u', k: number) {
  return {
    hair: [variant(HAIR[g][(k * 7 + 3) % HAIR[g].length])],
    beardProbability: g === 'm' ? (k % 3 === 0 ? 100 : 0) : 0,
    earringsProbability: g === 'f' ? (k % 2 === 0 ? 100 : 0) : 0,
    hairAccessoriesProbability: g === 'f' && k % 4 === 1 ? 100 : 0,
  };
}
const TIER_OPTS: Record<Tier, Record<string, unknown>> = {
  free: { backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'] },
  comum: { backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'] },
  incomum: { backgroundType: ['gradientLinear'], backgroundColor: ['1f7a4d', '0f3d2e', '7a1f2b', '2b4a7a', '4a2511'], frecklesProbability: 40 },
  raro: { backgroundType: ['gradientLinear'], backgroundColor: ['f3d98b', 'c9a04a', '8a6a25'], glassesProbability: 60 },
};
const BG_NAMES: Record<string, string> = {
  b6e3f4: 'Céu', c0aede: 'Lavanda', d1d4f9: 'Névoa', ffd5dc: 'Rosado', ffdfbf: 'Pêssego', c1f4c5: 'Menta',
  '1f7a4d': 'Feltro', '0f3d2e': 'Mesa Escura', '7a1f2b': 'Vinho', '2b4a7a': 'Noite', '4a2511': 'Mogno',
  f3d98b: 'Champanhe', c9a04a: 'Ouro', '8a6a25': 'Ouro Velho',
};

// hash determinístico por id → números de 0 a 1
function rnd(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
const pickW = <T extends { w: number }>(l: readonly T[], r: number) => {
  let x = r * l.reduce((a, b) => a + b.w, 0);
  for (const it of l) if ((x -= it.w) < 0) return it;
  return l[l.length - 1];
};
const pick = <T,>(l: readonly T[], r: number) => l[Math.floor(r * l.length) % l.length];

const HAIR_NEW = { m: ['social-repartido', 'crespo-curto', 'espetado'], f: ['ondulado-longo', 'chanel', 'cacheado-volumoso'], u: ['cacheado', 'espetado', 'chanel'] } as const;
const itemName = (id: string) => ALL_ITEMS.find((i) => i.id === id)?.name ?? [...DAMA_ITEMS, ...FUNDADOR_ITEMS].find((i) => i.id === id)?.name ?? id;

interface Row { old: string; name: string; rarity: string; where: string; persona: Persona; wear: { id: string; rarity: string; name: string; desenhado: boolean }[] }
const rows: Row[] = [];
const rarityOf = (t: Tier) => (t === 'free' ? 'comum' : t);

let k = 0;
const batches: [Tier, number[]][] = [['free', range(1, 12)], ['comum', range(13, 32)], ['incomum', range(49, 64)], ['raro', range(65, 76)]];
function range(a: number, b: number) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
const PATTERN = ['m', 'f', 'm', 'f', 'u', 'f', 'm', 'f', 'm', 'u'] as const;
for (const [tier, ids] of batches) {
  ids.forEach((n, j) => {
    const id = `av${String(n).padStart(2, '0')}`;
    const g = PATTERN[j % PATTERN.length];
    const opts = { seed: `truco-lorelei-${n}`, ...TIER_OPTS[tier], ...genderOpts(g, k++) };
    const ex = (createAvatar(lorelei as never, opts as never) as unknown as { toJson: () => { extra: Record<string, string> } }).toJson().extra;
    const r = rnd(id);
    const sex: 'm' | 'f' = g === 'u' ? (r() < 0.5 ? 'm' : 'f') : g;
    const happy = /happy/.test(ex.mouth ?? '');
    const persona: Persona = {
      name: itemName(`avatar:${id}`),
      sex,
      expr: happy ? pick(['sorridente', 'malandro', 'convencido'] as const, r()) : pick(['desconfiado', 'serio'] as const, r()),
      skin: pickW(SKINS, r()).id,
      eyeColor: pickW(EYE_COLORS, r()).id,
      hairColor: pickW(HAIR_COLORS, r()).id,
      face: pick(FACES, r()).id,
      eyes: sex === 'f' ? pick(['amendoado', 'grande-cilios', 'redondo'], r()) : pick(['redondo', 'amendoado', 'caido'], r()),
      brows: sex === 'f' ? pick(['fina-arqueada', 'media'], r()) : pick(['grossa', 'reta-grossa', 'media'], r()),
      nose: sex === 'f' ? pick(['arrebitado', 'botao'], r()) : pick(['reto', 'largo', 'botao'], r()),
      mouth: sex === 'f' ? pick(['labios', 'labios-cheios', 'media'], r()) : pick(['media', 'larga'], r()),
      ears: 'redonda',
      hair: pick(HAIR_NEW[g], r()),
      ...(ex.beard ? { beard: (ex.beard === 'variant01' ? 'cheia' : 'curta') } : {}),
    };
    const rar = rarityOf(tier);
    const wear: Row['wear'] = [];
    const bgc = String(ex.primaryBackgroundColor ?? '').replace('#', '');
    wear.push({ id: `fundo:${bgc}`, rarity: rar, name: `Fundo ${BG_NAMES[bgc] ?? bgc}`, desenhado: true });
    if (ex.glasses) wear.push({ id: 'oculos:redondo', rarity: rar, name: 'Óculos redondos', desenhado: true });
    if (ex.earrings) { const bid = tier === 'raro' ? 'brinco:argola-rubi' : tier === 'incomum' ? 'brinco:argola-ouro' : 'brinco:argola'; wear.push({ id: bid, rarity: rar, name: wearById(bid)!.name, desenhado: true }); }
    if (ex.hairAccessories) { const fid = tier === 'raro' ? 'chapeu:flor-dourada' : tier === 'incomum' ? 'chapeu:flor-azul' : 'chapeu:flor-cabelo'; wear.push({ id: fid, rarity: rar, name: wearById(fid)!.name, desenhado: true }); }
    if (ex.freckles && tier === 'incomum') wear.push({ id: 'maquiagem:sardas', rarity: rar, name: 'Sardas', desenhado: true });
    rows.push({ old: `avatar:${id}`, name: persona.name, rarity: tier === 'free' ? 'grátis (inicial)' : tier, where: tier === 'free' ? 'escolha inicial / loja' : 'loja e baús', persona, wear });
  });
}

// especiais: personagem + roupa/acessórios desenhados à parte (mantêm a raridade do avatar)
const P = (o: Partial<Persona> & Pick<Persona, 'name' | 'sex' | 'hair' | 'expr'>): Persona => ({
  skin: 'claro-2', eyeColor: 'castanho', hairColor: 'castanho-escuro', face: 'oval', eyes: o.sex === 'f' ? 'grande-cilios' : 'amendoado', brows: o.sex === 'f' ? 'fina-arqueada' : 'grossa', nose: o.sex === 'f' ? 'arrebitado' : 'reto', mouth: o.sex === 'f' ? 'labios' : 'media', ears: 'redonda', ...o,
});
const W = (id: string, rarity: string, name: string) => ({ id, rarity, name, desenhado: !!wearById(id) });
const SPECIAL: Row[] = [
  { old: 'avatar:tema-viking', name: 'Jarl Ragnar', rarity: 'épico', where: 'coleção Viking (loja)', persona: P({ name: 'Jarl Ragnar', sex: 'm', hair: 'social-repartido', hairColor: 'ruivo', beard: 'cheia', expr: 'convencido', face: 'quadrado' }), wear: [W('chapeu:elmo-viking', 'épico', 'Elmo do Jarl'), W('roupa:peles-viking', 'épico', 'Peles do Jarl'), W('fundo:viking', 'épico', 'Fundo Fiorde')] },
  { old: 'avatar:tema-ninja', name: 'Sombra Akane', rarity: 'épico', where: 'coleção Ninja (loja)', persona: P({ name: 'Sombra Akane', sex: 'f', hair: 'chanel', hairColor: 'preto', expr: 'serio' }), wear: [W('chapeu:faixa-ninja', 'épico', 'Faixa Ninja'), W('roupa:ninja', 'épico', 'Traje Ninja'), W('fundo:ninja', 'épico', 'Fundo Lua Vermelha')] },
  { old: 'avatar:tema-lobisomem', name: 'Uivo de Prata', rarity: 'épico', where: 'coleção Lobisomem (loja)', persona: P({ name: 'Uivo de Prata', sex: 'm', hair: 'espetado', hairColor: 'castanho', beard: 'cheia', expr: 'malandro' }), wear: [W('chapeu:orelhas-lobo', 'épico', 'Orelhas de Lobo'), W('roupa:camisa-rasgada', 'épico', 'Camisa Rasgada'), W('fundo:lobisomem', 'épico', 'Fundo Lua Cheia')] },
  { old: 'avatar:tema-pirata', name: 'Capitã Morgana', rarity: 'épico', where: 'coleção Pirata (loja)', persona: P({ name: 'Capitã Morgana', sex: 'f', hair: 'ondulado-longo', hairColor: 'ruivo', expr: 'malandro' }), wear: [W('chapeu:tricornio', 'épico', 'Tricórnio da Capitã'), W('roupa:casaca-pirata', 'épico', 'Casaca Pirata'), W('fundo:pirata', 'épico', 'Fundo Mar Aberto')] },
  { old: 'avatar:tema-realeza', name: 'Rei do Cassino', rarity: 'épico', where: 'coleção Realeza (loja)', persona: P({ name: 'Rei do Cassino', sex: 'm', hair: 'social-repartido', expr: 'convencido' }), wear: [W('chapeu:coroa-rei', 'épico', 'Coroa do Rei'), W('roupa:manto-real', 'épico', 'Manto Real'), W('fundo:realeza', 'épico', 'Fundo Veludo Real')] },
  { old: 'avatar:jornada-dono-boteco', name: 'Dono do Boteco', rarity: 'raro', where: 'Jornada · Fase 20', persona: P({ name: 'Dono do Boteco', sex: 'm', hair: 'crespo-curto', skin: 'medio-1', beard: 'curta', expr: 'sorridente', face: 'redondo' }), wear: [W('roupa:avental-boteco', 'raro', 'Avental do Boteco'), W('chapeu:bone-boteco', 'raro', 'Boné do Boteco'), W('fundo:boteco', 'raro', 'Fundo Balcão')] },
  { old: 'avatar:jornada-banqueiro', name: 'Banqueiro', rarity: 'épico', where: 'Jornada · Fase 70', persona: P({ name: 'Banqueiro', sex: 'm', hair: 'social-repartido', hairColor: 'preto', expr: 'convencido', face: 'longo' }), wear: [W('roupa:terno-banqueiro', 'épico', 'Terno do Banqueiro'), W('oculos:monoculo', 'épico', 'Monóculo'), W('fundo:banqueiro', 'épico', 'Fundo Cofre')] },
  { old: 'avatar:jornada-lenda', name: 'Lenda do Truco', rarity: 'mítico', where: 'Jornada · Fase 100', persona: P({ name: 'Lenda do Truco', sex: 'm', hair: 'espetado', hairColor: 'preto', expr: 'convencido' }), wear: [W('chapeu:louros-lenda', 'mítico', 'Louros da Lenda'), W('roupa:capa-lenda', 'mítico', 'Capa da Lenda'), W('fundo:lenda', 'mítico', 'Fundo Lendário')] },
  { old: 'avatar:mitico-disciplinado', name: 'O Disciplinado', rarity: 'mítico', where: 'conquista Disciplina de Ferro', persona: P({ name: 'O Disciplinado', sex: 'm', hair: 'crespo-curto', skin: 'medio-2', expr: 'serio', face: 'quadrado' }), wear: [W('chapeu:faixa-disciplina', 'mítico', 'Faixa da Disciplina'), W('roupa:kimono-disciplina', 'mítico', 'Kimono de Ferro'), W('fundo:disciplina', 'mítico', 'Fundo Rubro')] },
  { old: 'avatar:natal-gorro', name: 'Gorro de Noel', rarity: 'épico', where: 'Evento de Natal · missão', persona: P({ name: 'Natalina', sex: 'f', hair: 'chanel', hairColor: 'preto', expr: 'malandro', face: 'redondo' }), wear: [W('chapeu:gorro-noel', 'épico', 'Gorro de Noel'), W('roupa:casaco-noel', 'épico', 'Casaco de Noel'), W('fundo:natal', 'épico', 'Fundo Pinheiros')] },
  { old: 'avatar:primeira-dama', name: 'Primeira Dama', rarity: 'Primeira Dama (exclusivo)', where: 'kit Primeira Dama (só nineiva)', persona: P({ name: 'Primeira Dama', sex: 'f', hair: 'ondulado-longo', hairColor: 'preto', eyeColor: 'castanho-escuro', skin: 'claro-2', mouth: 'labios-cheios', expr: 'sorridente', face: 'coracao' }), wear: [W('chapeu:tiara-dama', 'Primeira Dama', 'Tiara da Dama'), W('roupa:vestido-dama', 'Primeira Dama', 'Vestido Vinho da Dama'), W('maquiagem:dama', 'Primeira Dama', 'Maquiagem da Dama'), W('brinco:gota-dama', 'Primeira Dama', 'Brinco Gota Rosé'), W('fundo:dama', 'Primeira Dama', 'Fundo Rosé')] },
  { old: 'avatar:fundador', name: 'Fundador', rarity: 'Fundador (exclusivo)', where: 'kit Fundador (souza, camara, nineiva)', persona: P({ name: 'Fundador', sex: 'm', hair: 'social-repartido', hairColor: 'castanho-escuro', eyeColor: 'castanho-escuro', expr: 'convencido' }), wear: [W('roupa:fraque-fundador', 'Fundador', 'Fraque da Fundação'), W('chapeu:cartola-fundador', 'Fundador', 'Cartola da Fundação'), W('fundo:fundador', 'Fundador', 'Fundo Noite da Fundação')] },
];
rows.push(...SPECIAL);

writeFileSync('src/generated/avatar-conversao.json', JSON.stringify(rows.map((r) => ({ old: r.old, persona: r.persona, wear: r.wear.map((w) => w.id) })), null, 1) + '\n');

const md: string[] = [
  '# Conversão dos avatares (pedido 82, B2) — PARA APROVAÇÃO, nada migrado ainda',
  '',
  'Regra: quem tem o avatar antigo recebe o **personagem** (sem raridade) e **todos os itens** da linha, com a raridade do avatar de onde saíram.',
  'Onde o avatar era recompensa (Jornada, evento, conquista, loja, baú), a recompensa passa a ser o personagem + esses itens, no mesmo lugar.',
  'Os 60 avatares de loja eram desenhos em preto e branco (cabelo, barba, óculos, brinco, flor, sardas e cor de fundo); cor de pele, olhos e cabelo seguem a distribuição do sistema novo, fixas por avatar.',
  'Itens repetidos (ex.: Óculos redondos em vários raros) são o mesmo item: ter qualquer um desses avatares dá o item.',
  '',
  '| Avatar antigo | Nome | Raridade | Onde se ganha | Personagem (cabelo · barba · cara) | Itens que recebe |',
  '|---|---|---|---|---|---|',
  ...rows.map((r) => `| \`${r.old}\` | ${r.name} | ${r.rarity} | ${r.where} | ${r.persona.hair}${r.persona.beard ? ` · barba ${r.persona.beard}` : ''} · ${r.persona.expr} | ${r.wear.map((w) => `${w.name} (${w.rarity}${w.desenhado ? '' : ', a desenhar'})`).join(', ')} |`),
  '',
  `Total: ${rows.length} avatares → ${rows.length} personagens; ${new Set(rows.flatMap((r) => r.wear.map((w) => w.id))).size} itens de vestir/fundo diferentes.`,
];
writeFileSync('docs/avatares-modulares/conversao.md', md.join('\n') + '\n');
console.log('linhas', rows.length, 'itens', new Set(rows.flatMap((r) => r.wear.map((w) => w.id))).size, 'a desenhar', new Set(rows.flatMap((r) => r.wear.filter((w) => !w.desenhado).map((w) => w.id))).size);
