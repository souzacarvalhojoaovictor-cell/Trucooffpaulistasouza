// Folhas de aprovação dos avatares modulares (pedido 82, B3).
// npx vite-node scripts/visual/folhas-avatares.ts <pasta-de-saída>
// Escreve HTMLs (SVG embutido) para fotografar com o Playwright.
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { composeSvg, generatePersonas, type Persona } from '../../src/avatar/modular/compose';
import { PERSONALITIES, REACTIONS, type ExprId } from '../../src/avatar/modular/features';
import { HAIR_STYLES, hairCount } from '../../src/avatar/modular/hair';
import conv from '../../src/generated/avatar-conversao.json';

const out = process.argv[2];
const page = (title: string, body: string, w = 1400) =>
  `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#0f1a14;color:#eee;font:600 14px system-ui;width:${w}px;padding:16px;box-sizing:border-box}h2{margin:6px 0 12px;font-size:18px}.g{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}.c{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.c small{color:#bbb;font-weight:500}.row{margin-bottom:18px}</style><h2>${title}</h2>${body}`;
const img = (svg: string, size: number) => `<div style="width:${size}px;height:${size}px">${svg.replace(/width="512" height="512"/, `width="${size}" height="${size}"`)}</div>`;
const cell = (svg: string, size: number, label: string, sub = '') => `<div class="c">${img(svg, size)}<div>${label}</div>${sub ? `<small>${sub}</small>` : ''}</div>`;

// mulberry32 com semente fixa (sempre os mesmos 6)
function seeded(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1) seis exemplos
let six = generatePersonas(6, seeded(82));
for (let sd = 1; sd < 2000; sd++) {
  const t = generatePersonas(6, seeded(sd));
  const f = t.filter((p) => p.sex === 'f').length;
  if (f === 3 && new Set(t.map((p) => p.name)).size === 6 && t.some((p) => p.beard) && new Set(t.map((p) => p.hair)).size >= 5 && new Set(t.map((p) => p.face)).size >= 4) { six = t.sort((a, b) => a.sex.localeCompare(b.sex)); break; }
}
writeFileSync(join(out, 'av-exemplos.html'), page('6 exemplos (cara padrão de cada um)', `<div class="g">${six.map((p, i) => cell(composeSvg(p, { bg: i }), 200, p.name, `${p.face} · ${p.hair}${p.beard ? ' · barba ' + p.beard : ''} · ${p.expr}`)).join('')}</div>`));

// 2) reações: Juca (barbudo) e Bia
const juca: Persona = { name: 'Juca Malandro', sex: 'm', expr: 'malandro', skin: 'medio-1', eyeColor: 'castanho', hairColor: 'castanho-escuro', face: 'quadrado', eyes: 'amendoado', brows: 'grossa', nose: 'largo', mouth: 'larga', ears: 'redonda', hair: 'social-repartido', beard: 'cheia' };
const bia: Persona = { name: 'Bia Risonha', sex: 'f', expr: 'sorridente', skin: 'medio-2', eyeColor: 'verde', hairColor: 'preto', face: 'redondo', eyes: 'grande-cilios', brows: 'fina-arqueada', nose: 'arrebitado', mouth: 'labios', ears: 'redonda', hair: 'cacheado-volumoso' };
const LABEL: Record<string, string> = { 'pediu-truco': 'pediu truco', 'recebeu-truco': 'recebeu truco', 'ganhou-rodada': 'ganhou rodada', 'perdeu-rodada': 'perdeu rodada', 'ganhou-partida': 'ganhou partida', 'perdeu-partida': 'perdeu partida', correu: 'correu' };
const reacRow = (p: Persona, size: number, symbol: boolean) =>
  `<div class="row"><div class="g">${cell(composeSvg(p, { bg: 2 }), size, size >= 100 ? 'cara padrão' : 'padrão')}${REACTIONS.map((r) => cell(composeSvg(p, { expr: r as ExprId, bg: 2, symbol }), size, size >= 100 ? LABEL[r] : LABEL[r].split(' ')[0])).join('')}</div></div>`;
for (const [p, tag] of [[juca, 'juca'], [bia, 'bia']] as const) {
  writeFileSync(join(out, `av-reacoes-${tag}.html`), page(`Reações — ${p.name}: sem símbolo (em cima) e com símbolo (embaixo)`, reacRow(p, 150, false) + reacRow(p, 150, true), 1400));
  writeFileSync(join(out, `av-reacoes-${tag}-real.html`), page(`${p.name} no tamanho real da mesa (48 px): sem e com símbolo`, reacRow(p, 48, false) + reacRow(p, 48, true), 640));
}

// 3) cabelos do banco
const hc = hairCount();
const base: Persona = { name: '', sex: 'f', expr: 'sorridente', skin: 'claro-2', eyeColor: 'castanho', hairColor: 'castanho-escuro', face: 'oval', eyes: 'amendoado', brows: 'media', nose: 'botao', mouth: 'media', ears: 'redonda', hair: '' };
const SEX: Record<string, string> = { m: 'masculino', f: 'feminino', u: 'unissex' };
writeFileSync(join(out, 'av-cabelos.html'), page(`Cabelos no banco: ${HAIR_STYLES.length} (masculino ${hc.m}, unissex ${hc.u}, feminino ${hc.f})`, `<div class="g">${HAIR_STYLES.map((h, i) => cell(composeSvg({ ...base, hair: h.id, sex: h.sex === 'm' ? 'm' : 'f' }, { bg: i }), 170, h.name, SEX[h.sex])).join('')}</div>`));

// 4) antes x depois (4 avatares, incluindo a Primeira Dama)
const PICK = ['avatar:av14', 'avatar:av65', 'avatar:natal-gorro', 'avatar:primeira-dama'];
const rows = (conv as { old: string; persona: Persona; wear: string[] }[]).filter((r) => PICK.includes(r.old));
const before = (old: string) => {
  const f = old.replace('avatar:', '');
  const svg = readFileSync(join('public/avatars', `${f}.svg`), 'utf8').replace(/<svg /, '<svg width="170" height="170" ');
  return `<div style="width:170px;height:170px;border-radius:50%;overflow:hidden">${svg}</div>`;
};
writeFileSync(join(out, 'av-antes-depois.html'), page('Antes (avatar atual) → depois (personagem + itens)', rows.map((r) => `<div class="row g" style="align-items:center"><div class="c">${before(r.old)}<small>antes</small></div><div style="font-size:30px">→</div>${cell(composeSvg(r.persona, { wear: r.wear }), 170, r.persona.name, r.wear.join(' · '))}${cell(composeSvg(r.persona, { wear: r.wear }), 48, 'mesa', '48 px')}</div>`).join(''), 1100));
console.log('ok');
void PERSONALITIES;
