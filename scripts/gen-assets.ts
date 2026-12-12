/**
 * Gera recursos na BUILD (sem chamada de API em tempo de execução):
 *  - avatares DiceBear Lorelei (CC0; o script verifica a licença e falha se não for);
 *  - recorte dos ícones game-icons.net (CC BY 3.0) usados nos kits de manilha e nomes de time.
 */
import { createAvatar } from '@dicebear/core';
import { lorelei } from '@dicebear/collection';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'public', 'avatars');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
mkdirSync(join(root, 'src', 'generated'), { recursive: true });

const meta = (lorelei as unknown as { meta: { title?: string; creator?: string; source?: string; license?: { name: string; url: string } } }).meta;
if (!meta?.license || meta.license.name !== 'CC0 1.0') throw new Error(`Lorelei não é CC0 (${meta?.license?.name}). Abortando.`);

type Tier = 'free' | 'comum' | 'incomum' | 'raro';
type Gender = 'm' | 'f' | 'u';
interface Batch {
  tier: Tier;
  ids: number[];
  opts: Record<string, unknown>;
}

/*
 * Classificação pelos traços do Lorelei (conferida numa folha com os 48 penteados):
 * curto, careca, espetado → masculino; longo, chanel, coque, chiquinhas, rabo → feminino;
 * curtos/médios ambíguos → neutro. Barba sempre torna masculino; brinco e enfeite de cabelo só em femininos.
 */
const HAIR: Record<Gender, number[]> = {
  m: [1, 2, 3, 4, 6, 7, 8, 9, 12, 22, 25, 27, 28, 34, 39, 44, 47],
  f: [10, 13, 14, 15, 16, 19, 21, 23, 24, 26, 29, 31, 32, 33, 35, 38, 40, 41, 42, 45, 46, 48],
  u: [5, 11, 17, 18, 20, 30, 36, 37, 43],
};
/** Ordem de gênero dentro de cada lote (garante masculinos, femininos e neutros suficientes). */
const PATTERN: Gender[] = ['m', 'f', 'm', 'f', 'u', 'f', 'm', 'f', 'm', 'u'];
const variant = (n: number) => `variant${String(n).padStart(2, '0')}`;
function genderOpts(g: Gender, k: number): Record<string, unknown> {
  const hair = HAIR[g][(k * 7 + 3) % HAIR[g].length];
  return {
    hair: [variant(hair)],
    beardProbability: g === 'm' ? (k % 3 === 0 ? 100 : 0) : 0,
    earringsProbability: g === 'f' ? (k % 2 === 0 ? 100 : 0) : 0,
    hairAccessoriesProbability: g === 'f' && k % 4 === 1 ? 100 : 0,
  };
}
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// av33–av48 eram Pixel Art (removido); os ids não são reutilizados, o save migra para av49–av64.
const batches: Batch[] = [
  { tier: 'free', ids: range(1, 12), opts: { backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'] } },
  { tier: 'comum', ids: range(13, 32), opts: { backgroundColor: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'] } },
  {
    tier: 'incomum',
    ids: range(49, 64),
    opts: { backgroundType: ['gradientLinear'], backgroundColor: ['1f7a4d', '0f3d2e', '7a1f2b', '2b4a7a', '4a2511'], frecklesProbability: 40 },
  },
  {
    tier: 'raro',
    ids: range(65, 76),
    opts: { backgroundType: ['gradientLinear'], backgroundColor: ['f3d98b', 'c9a04a', '8a6a25'], glassesProbability: 60 },
  },
];

const list: { id: string; style: string; seed: string; tier: Tier; gender: Gender }[] = [];
let k = 0;
for (const b of batches) {
  b.ids.forEach((n, j) => {
    const id = `av${String(n).padStart(2, '0')}`;
    const seed = `truco-lorelei-${n}`;
    const gender = PATTERN[j % PATTERN.length];
    const svg = createAvatar(lorelei as never, { seed, radius: 50, size: 128, ...b.opts, ...genderOpts(gender, k++) } as never).toString();
    writeFileSync(join(outDir, `${id}.svg`), svg);
    list.push({ id, style: 'lorelei', seed, tier: b.tier, gender });
  });
}
// chefões da Jornada: avatar exclusivo (não sai na loja)
const BOSSES: { id: string; seed: string; opts: Record<string, unknown> }[] = [
  {
    id: 'chefe-ze',
    seed: 'chefe-ze-do-zap',
    opts: {
      hair: ['variant04'],
      beard: ['variant02'],
      beardProbability: 100,
      glasses: ['variant04'],
      glassesProbability: 100,
      earringsProbability: 0,
      hairAccessoriesProbability: 0,
      backgroundType: ['gradientLinear'],
      backgroundColor: ['7a1f2b', 'c9a04a'],
    },
  },
];
for (const b of BOSSES) {
  const svg = createAvatar(lorelei as never, { seed: b.seed, radius: 50, size: 128, ...b.opts } as never).toString();
  writeFileSync(join(outDir, `${b.id}.svg`), svg);
}

// avatares das coleções temáticas: Lorelei + acessórios do tema desenhados por cima (dentro do círculo)
const VIKING_GEAR = `
<g id="viking-gear">
  <defs>
    <linearGradient id="vk-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eef2"/><stop offset=".45" stop-color="#9aa8b4"/><stop offset="1" stop-color="#4c5865"/></linearGradient>
    <linearGradient id="vk-horn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8dcc0"/><stop offset=".7" stop-color="#f7f0de"/><stop offset="1" stop-color="#b9a57a"/></linearGradient>
    <linearGradient id="vk-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6240"/><stop offset="1" stop-color="#4a301c"/></linearGradient>
    <linearGradient id="vk-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#d4a640"/><stop offset="1" stop-color="#8a6a25"/></linearGradient>
  </defs>
  <!-- manto de pele nos ombros -->
  <path d="M190 980 C210 880 300 840 400 835 C460 880 640 880 700 835 C800 840 880 900 900 980 Z" fill="url(#vk-fur)" stroke="#2b1a0e" stroke-width="10"/>
  <path d="M260 900 l18 -22 l14 26 l20 -24 l12 26 l22 -22 M640 880 l18 -24 l14 26 l20 -22 l14 26 l18 -20" fill="none" stroke="#c9a27a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
  <circle cx="560" cy="905" r="34" fill="url(#vk-gold)" stroke="#5a4210" stroke-width="8"/>
  <path d="M560 880 L572 905 L560 930 L548 905 Z" fill="#7a1f2b"/>
  <!-- chifres -->
  <path d="M410 300 C330 290 260 230 250 130 C300 190 350 215 420 228 Z" fill="url(#vk-horn)" stroke="#2b1a0e" stroke-width="12" stroke-linejoin="round"/>
  <path d="M760 290 C840 275 905 210 905 110 C860 175 810 205 745 218 Z" fill="url(#vk-horn)" stroke="#2b1a0e" stroke-width="12" stroke-linejoin="round"/>
  <path d="M300 205 l22 -14 M330 228 l18 -18 M860 185 l-22 -12 M830 208 l-18 -18" stroke="#8a7650" stroke-width="8" stroke-linecap="round"/>
  <!-- elmo -->
  <path d="M390 330 C385 180 480 120 585 120 C690 120 780 180 775 325 Z" fill="url(#vk-steel)" stroke="#1d242c" stroke-width="14" stroke-linejoin="round"/>
  <path d="M580 124 L590 124 L592 330 L578 330 Z" fill="url(#vk-gold)" stroke="#1d242c" stroke-width="6"/>
  <path d="M378 312 C470 340 700 340 790 306 L792 352 C700 388 470 388 376 356 Z" fill="url(#vk-gold)" stroke="#1d242c" stroke-width="12" stroke-linejoin="round"/>
  <g fill="#5a4210">${[420, 480, 540, 640, 700, 750].map((x) => `<circle cx="${x}" cy="${340 + (Math.abs(585 - x) < 120 ? 10 : 0)}" r="9"/>`).join('')}</g>
  <!-- nasal -->
  <path d="M572 352 L600 352 L594 440 L578 440 Z" fill="url(#vk-steel)" stroke="#1d242c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M470 180 C500 150 540 140 570 140" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".6"/>
</g>`;
const THEME_AVATARS: { id: string; seed: string; opts: Record<string, unknown>; overlay: string }[] = [
  {
    id: 'tema-viking',
    seed: 'jarl',
    opts: {
      hair: ['variant35'],
      beard: ['variant01'],
      beardProbability: 100,
      glassesProbability: 0,
      earringsProbability: 0,
      hairAccessoriesProbability: 0,
      backgroundType: ['gradientLinear'],
      backgroundColor: ['2c4a6b', '9fc3d8'],
    },
    overlay: VIKING_GEAR,
  },
];
for (const t of THEME_AVATARS) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, ...t.opts } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.overlay + svg.slice(i));
}
const count = (g: Gender) => list.filter((a) => a.gender === g).length;
if (count('m') < 12 || count('f') < 12 || count('u') < 4) throw new Error('Avatares insuficientes de algum gênero');
const credits = { lorelei: { title: meta.title, creator: meta.creator, source: meta.source, license: meta.license } };
writeFileSync(join(root, 'src', 'generated', 'avatars.json'), JSON.stringify({ avatars: list, credits }, null, 2));

// ---------------------------------------------------------------- ícones
const ICONS = `wolf-head bear-head owl fox-head snake tiger-head
horned-helm viking-helmet battle-axe drakkar rune-stone thor-hammer
octopus shark-fin sea-turtle jellyfish seahorse anchor
crossed-swords castle crown black-knight-helm dragon-head shield
poker-hand rolling-dices money-stack jester-hat pocket-watch ace
rocket ringed-planet alien-skull astronaut-helmet ufo satellite
pirate-skull pirate-hat treasure-map parrot-head cannon pirate-flag
katana samurai-helmet oni handheld-fan lotus-flower ninja-star
trident pegasus medusa-head minotaur lightning-trio spartan-helmet
sitting-dog cat person robot-antennas pirate-flag ninja-head cowboy-boot beer-stein
viking-shield raven crossed-axes viking-head round-shield`
  .split(/\s+/)
  .filter(Boolean);
const require = createRequire(import.meta.url);
const set = JSON.parse(readFileSync(require.resolve('@iconify-json/game-icons/icons.json'), 'utf8')) as {
  icons: Record<string, { body: string; width?: number; height?: number }>;
  width?: number;
  height?: number;
};
const info = JSON.parse(readFileSync(require.resolve('@iconify-json/game-icons/info.json'), 'utf8')) as { license: { title: string; url: string } };
if (!info.license.title.startsWith('CC BY')) throw new Error(`game-icons com licença inesperada: ${info.license.title}`);
const icons: Record<string, string> = {};
for (const name of ICONS) {
  const ic = set.icons[name];
  if (!ic) throw new Error(`Ícone não encontrado: ${name}`);
  // remove o fundo quadrado preto que vem em alguns ícones
  icons[name] = ic.body.replace(/<path d="M0 0h512v512H0z"\/>/g, '').replace(/fill="#fff"/g, 'fill="currentColor"');
}
writeFileSync(join(root, 'src', 'generated', 'icons.json'), JSON.stringify({ size: set.width ?? 512, icons, license: info.license }));
console.log(`Gerados ${list.length} avatares Lorelei (${count('m')} M, ${count('f')} F, ${count('u')} neutros) e ${Object.keys(icons).length} ícones`);
