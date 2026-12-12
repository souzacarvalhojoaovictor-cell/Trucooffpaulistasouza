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
sitting-dog cat person robot-antennas pirate-flag ninja-head cowboy-boot beer-stein`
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
