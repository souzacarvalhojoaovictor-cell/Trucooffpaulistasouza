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

const NINJA_GEAR = `
<g id="ninja-gear">
  <path d="M170 980 C200 880 300 840 410 840 L588 905 L770 840 C880 845 920 900 940 980 Z" fill="#1a1b21" stroke="#0a0a0d" stroke-width="10"/>
  <path d="M410 840 L588 905 L770 840" fill="none" stroke="#c3121e" stroke-width="14"/>
  <path d="M402 508 C480 540 700 540 775 505 C782 640 705 765 588 780 C468 765 396 650 402 508 Z" fill="#16171c" stroke="#050507" stroke-width="10" stroke-linejoin="round"/>
  <path d="M440 600 C520 625 660 625 740 595 M470 680 C540 700 640 700 710 675" fill="none" stroke="#3a3c46" stroke-width="8" stroke-linecap="round"/>
  <path d="M382 322 C480 292 690 292 792 318 L794 372 C690 348 480 348 380 378 Z" fill="#c3121e" stroke="#5a060c" stroke-width="10" stroke-linejoin="round"/>
  <circle cx="588" cy="342" r="24" fill="#e7e2d6" stroke="#5a060c" stroke-width="8"/>
  <path d="M588 324 L594 338 L606 342 L594 346 L588 360 L582 346 L570 342 L582 338 Z" fill="#c3121e"/>
  <path d="M790 340 C850 340 900 380 930 440 C890 420 850 400 800 372 Z M792 360 C840 390 870 440 880 500 C850 470 820 430 790 385 Z" fill="#c3121e" stroke="#5a060c" stroke-width="8" stroke-linejoin="round"/>
</g>`;
const WOLF_GEAR = `
<g id="wolf-gear">
  <defs>
    <linearGradient id="wf-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa0ad"/><stop offset="1" stop-color="#4a4e5c"/></linearGradient>
  </defs>
  <path d="M180 980 C200 880 300 835 400 830 C460 875 640 875 710 830 C810 835 890 890 910 980 Z" fill="url(#wf-fur)" stroke="#262833" stroke-width="10"/>
  <path d="M250 900 l20 -30 l12 32 l22 -34 l12 34 l24 -30 M620 880 l20 -32 l14 32 l22 -30 l14 32 l20 -28" fill="none" stroke="#d8dce6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
  <path d="M420 230 L455 40 L560 175 Z" fill="url(#wf-fur)" stroke="#262833" stroke-width="12" stroke-linejoin="round"/>
  <path d="M445 200 L462 95 L525 175 Z" fill="#d79aa6"/>
  <path d="M615 175 L720 40 L760 230 Z" fill="url(#wf-fur)" stroke="#262833" stroke-width="12" stroke-linejoin="round"/>
  <path d="M650 175 L712 95 L732 200 Z" fill="#d79aa6"/>
  <path d="M640 590 L670 650 M662 580 L692 640 M684 572 L712 626" stroke="#7a1a24" stroke-width="10" stroke-linecap="round" opacity=".85"/>
  <circle cx="805" cy="150" r="70" fill="#f3f1e2" opacity=".9"/>
  <circle cx="790" cy="140" r="12" fill="#d8d5bf"/><circle cx="830" cy="170" r="9" fill="#d8d5bf"/>
</g>`;
const PIRATE_GEAR = `
<g id="pirate-gear">
  <defs>
    <linearGradient id="pr-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#d4a640"/><stop offset="1" stop-color="#8a6a25"/></linearGradient>
  </defs>
  <path d="M190 980 C220 880 320 845 420 845 L588 920 L760 845 C860 850 900 900 920 980 Z" fill="#7a1a22" stroke="#3a0a0e" stroke-width="10"/>
  <path d="M420 845 L588 920 L760 845" fill="none" stroke="url(#pr-gold)" stroke-width="14"/>
  <circle cx="400" cy="600" r="30" fill="none" stroke="url(#pr-gold)" stroke-width="12"/>
  <path d="M420 400 L780 520" stroke="#141414" stroke-width="12"/>
  <path d="M612 438 C640 425 700 430 712 460 C722 500 690 525 655 522 C620 520 600 490 612 438 Z" fill="#141414" stroke="#000" stroke-width="6"/>
  <path d="M300 300 C360 250 420 110 588 100 C756 110 816 250 880 300 C780 270 700 290 588 290 C476 290 396 270 300 300 Z" fill="#17161a" stroke="#000" stroke-width="12" stroke-linejoin="round"/>
  <path d="M260 300 C380 240 500 330 588 330 C676 330 796 240 916 300 C880 360 720 350 588 368 C456 350 296 360 260 300 Z" fill="#1f1d22" stroke="#000" stroke-width="12" stroke-linejoin="round"/>
  <path d="M270 300 C380 250 500 336 588 336 C676 336 796 250 906 300" fill="none" stroke="url(#pr-gold)" stroke-width="10"/>
  <g transform="translate(588 205)">
    <circle r="40" fill="#f1ead8" stroke="#000" stroke-width="6"/>
    <circle cx="-14" cy="-4" r="10" fill="#17161a"/><circle cx="14" cy="-4" r="10" fill="#17161a"/>
    <path d="M-10 20 h20" stroke="#17161a" stroke-width="6"/>
    <path d="M-60 40 L60 -40 M-60 -40 L60 40" stroke="#f1ead8" stroke-width="12" stroke-linecap="round" opacity=".9"/>
  </g>
</g>`;
const ROYAL_GEAR = `
<g id="royal-gear">
  <defs>
    <linearGradient id="ry-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".5" stop-color="#e0b040"/><stop offset="1" stop-color="#8a6a20"/></linearGradient>
  </defs>
  <path d="M170 980 C200 870 300 830 410 830 C470 880 640 880 700 830 C820 835 900 880 930 980 Z" fill="#8a0f26" stroke="#3a0612" stroke-width="10"/>
  <path d="M330 850 C380 830 410 830 440 860 C470 900 450 980 450 980 L300 980 C300 930 310 870 330 850 Z M840 850 C790 830 760 830 730 860 C700 900 720 980 720 980 L870 980 C870 930 860 870 840 850 Z" fill="#f7f4ec" stroke="#b9b2a0" stroke-width="6"/>
  <g fill="#17161a">${[[350, 900], [400, 940], [380, 870], [800, 900], [760, 940], [790, 870]].map(([x, y]) => `<path d="M${x} ${y - 12} l6 12 l-6 14 l-6 -14 Z"/>`).join('')}</g>
  <path d="M450 860 C500 920 680 920 720 860" fill="none" stroke="url(#ry-gold)" stroke-width="10"/>
  <g>${[470, 515, 560, 605, 650, 695].map((x, i) => `<path d="M${x} ${878 + (i === 2 || i === 3 ? 22 : 10)} l14 18 l-14 22 l-14 -22 Z" fill="#dff4ff" stroke="#5a7a90" stroke-width="4"/>`).join('')}</g>
  <path d="M400 330 L380 140 L470 230 L530 110 L588 220 L646 110 L706 230 L796 140 L776 330 Z" fill="url(#ry-gold)" stroke="#5a3c0a" stroke-width="12" stroke-linejoin="round"/>
  <path d="M396 300 L780 300 L776 348 L400 348 Z" fill="url(#ry-gold)" stroke="#5a3c0a" stroke-width="10"/>
  <circle cx="588" cy="324" r="20" fill="#c3122e" stroke="#5a060c" stroke-width="6"/>
  <circle cx="480" cy="324" r="14" fill="#1f7ad1" stroke="#0a2a50" stroke-width="5"/>
  <circle cx="696" cy="324" r="14" fill="#1f9a5a" stroke="#0a3a20" stroke-width="5"/>
  ${[[380, 140], [530, 110], [646, 110], [796, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#fff6d8" stroke="#5a3c0a" stroke-width="6"/>`).join('')}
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
  { id: 'tema-ninja', seed: 'akane', opts: { hair: ['variant21'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, beardProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['3a0a10', 'b0302a'] }, overlay: NINJA_GEAR },
  { id: 'tema-lobisomem', seed: 'lupus', opts: { hair: ['variant04'], beard: ['variant01'], beardProbability: 100, mouth: ['happy06'], eyes: ['variant12'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['0e1430', '3a4a7a'] }, overlay: WOLF_GEAR },
  { id: 'tema-pirata', seed: 'morgana', opts: { hair: ['variant40'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, beardProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['0f3a4a', 'e0a050'] }, overlay: PIRATE_GEAR },
  { id: 'tema-realeza', seed: 'rex', opts: { hair: ['variant10'], beardProbability: 0, mouth: ['happy03'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['3a0612', 'c0405a'] }, overlay: ROYAL_GEAR },
];
for (const t of THEME_AVATARS) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, ...t.opts } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.overlay + svg.slice(i));
}
// prêmios exclusivos da Jornada (Lorelei + acessório desenhado por cima)
const BOTECO_GEAR = `
<g id="boteco-gear">
  <path d="M180 990 C210 880 320 840 420 838 L760 838 C860 845 920 900 940 990 Z" fill="#f4efe2" stroke="#3a2a12" stroke-width="10"/>
  <path d="M640 838 C700 900 720 960 712 990 L800 990 C800 930 770 870 720 842 Z" fill="#fff" stroke="#3a2a12" stroke-width="10"/>
  <path d="M655 868 L760 856 M668 905 L785 893 M682 942 L798 932" stroke="#b3202a" stroke-width="14" stroke-linecap="round"/>
  <path d="M480 610 C520 585 560 600 588 612 C616 600 656 585 696 610 C672 640 630 642 588 628 C546 642 504 640 480 610 Z" fill="#3a2414" stroke="#1a0f08" stroke-width="8"/>
  <path d="M392 318 C420 210 520 168 590 168 C680 168 770 215 790 318 C700 290 480 290 392 318 Z" fill="#5a3d22" stroke="#1a0f08" stroke-width="12" stroke-linejoin="round"/>
  <path d="M380 318 C480 292 700 292 802 318 L790 350 C690 328 490 328 392 350 Z" fill="#3a2414" stroke="#1a0f08" stroke-width="10"/>
</g>`;
const BANKER_GEAR = `
<g id="banker-gear">
  <path d="M190 990 C210 880 320 840 420 838 L588 920 L760 838 C860 845 920 900 940 990 Z" fill="#14161c" stroke="#050507" stroke-width="10"/>
  <path d="M420 838 L588 920 L760 838 L700 830 L588 880 L480 830 Z" fill="#f4f1ea"/>
  <path d="M540 880 L588 905 L636 880 L636 940 L588 915 L540 940 Z" fill="#8a1a2a" stroke="#3a0a10" stroke-width="8" stroke-linejoin="round"/>
  <rect x="440" y="40" width="300" height="250" rx="18" fill="#16171c" stroke="#050507" stroke-width="12"/>
  <rect x="440" y="230" width="300" height="40" fill="#c9a04a" stroke="#5a4210" stroke-width="8"/>
  <path d="M340 300 C420 270 760 270 840 300 L840 335 C760 312 420 312 340 335 Z" fill="#16171c" stroke="#050507" stroke-width="12" stroke-linejoin="round"/>
  <circle cx="680" cy="470" r="52" fill="rgba(220,240,255,.25)" stroke="#c9a04a" stroke-width="12"/>
  <path d="M730 490 C760 560 750 640 720 700" fill="none" stroke="#c9a04a" stroke-width="6"/>
</g>`;
const LEGEND_GEAR = `
<g id="legend-gear">
  <defs><linearGradient id="lg-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e0b040"/><stop offset="1" stop-color="#8a6a25"/></linearGradient></defs>
  <path d="M190 990 C210 880 320 840 420 838 L760 838 C860 845 920 900 940 990 Z" fill="#5a1220" stroke="#2a060c" stroke-width="10"/>
  <path d="M420 838 C500 880 680 880 760 838" fill="none" stroke="url(#lg-gold)" stroke-width="26"/>
  ${Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1.08 + i * 0.105);
    const x = 588 + Math.cos(a) * 250, y = 360 + Math.sin(a) * 210;
    const r = (a * 180) / Math.PI + 90;
    return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="26" ry="58" transform="rotate(${r.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="url(#lg-gold)" stroke="#5a4210" stroke-width="7"/>`;
  }).join('')}
  <circle cx="588" cy="150" r="30" fill="#ff5a6a" stroke="#5a4210" stroke-width="8"/>
</g>`;
const DISCIPLINE_GEAR = `
<g id="discipline-gear">
  <defs>
    <linearGradient id="dg-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#f0c040"/><stop offset="1" stop-color="#8a5a10"/></linearGradient>
    <radialGradient id="dg-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#ff9a1a" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="588" cy="420" r="470" fill="url(#dg-sun)" opacity=".35"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 12;
    const x1 = 588 + Math.cos(a) * 400, y1 = 430 + Math.sin(a) * 400, x2 = 588 + Math.cos(a) * 520, y2 = 430 + Math.sin(a) * 520;
    return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="#ffd76a" stroke-opacity=".45" stroke-width="22" stroke-linecap="round"/>`;
  }).join('')}
  <path d="M180 990 C200 880 320 840 420 838 L588 960 L760 838 C860 845 930 900 950 990 Z" fill="#141418" stroke="#050507" stroke-width="10"/>
  <path d="M420 838 L588 960 L760 838 L720 830 L588 920 L460 830 Z" fill="#f4f1ea" stroke="#c9c9d6" stroke-width="6"/>
  <path d="M380 950 C480 930 700 930 800 950 L800 990 L380 990 Z" fill="url(#dg-gold)" stroke="#5a4210" stroke-width="8"/>
  <path d="M560 940 L520 1000 M616 940 L660 1000" stroke="url(#dg-gold)" stroke-width="30" stroke-linecap="round"/>
  <path d="M332 312 C420 286 760 286 846 312 L840 372 C760 348 420 348 338 372 Z" fill="#c0102e" stroke="#5a0610" stroke-width="10" stroke-linejoin="round"/>
  <circle cx="588" cy="336" r="30" fill="url(#dg-gold)" stroke="#5a4210" stroke-width="6"/>
  <path d="M842 330 C900 360 930 420 920 480 M842 350 C880 400 880 470 860 520" fill="none" stroke="#c0102e" stroke-width="26" stroke-linecap="round"/>
</g>`;
const JOURNEY_AVATARS: { id: string; seed: string; opts: Record<string, unknown>; overlay: string }[] = [
  { id: 'jornada-dono-boteco', seed: 'valdir', opts: { hair: ['variant04'], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['7a4a1c', 'e8c070'] }, overlay: BOTECO_GEAR },
  { id: 'jornada-banqueiro', seed: 'banqueiro', opts: { hair: ['variant10'], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['0f3d2e', 'c9a04a'] }, overlay: BANKER_GEAR },
  { id: 'jornada-lenda', seed: 'lenda', opts: { hair: ['variant21'], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['3a0a14', 'ffd76a'] }, overlay: LEGEND_GEAR },
  // pedido 55: avatar mítico da conquista Disciplina de Ferro
  { id: 'mitico-disciplinado', seed: 'disciplina', opts: { hair: ['variant04'], beardProbability: 0, mouth: ['happy06'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['2a040c', 'c0102e'] }, overlay: DISCIPLINE_GEAR },
];
for (const t of JOURNEY_AVATARS) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, ...t.opts } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.overlay + svg.slice(i));
}
// evento de Natal: gorro de Noel com pompom e cachecol; o chefão ganha barba branca
const SANTA_HAT = `
  <path d="M300 330 C330 170 470 70 620 90 C760 110 860 200 900 330 C760 300 440 300 300 330 Z" fill="#c8141e" stroke="#5a0a0e" stroke-width="12" stroke-linejoin="round"/>
  <path d="M760 120 C860 120 960 190 1000 300" fill="none" stroke="#c8141e" stroke-width="80" stroke-linecap="round"/>
  <path d="M760 120 C860 120 960 190 1000 300" fill="none" stroke="#5a0a0e" stroke-width="12" stroke-dasharray="0" opacity=".25"/>
  <circle cx="1005" cy="320" r="62" fill="#fff" stroke="#c9c9d6" stroke-width="8"/>
  <path d="M270 330 C420 280 760 280 930 330 L920 400 C760 360 440 360 280 400 Z" fill="#fff" stroke="#c9c9d6" stroke-width="10" stroke-linejoin="round"/>`;
const NATAL_GEAR = `
<g id="natal-gear">${SANTA_HAT}
  <path d="M200 990 C220 880 320 840 420 840 L760 840 C860 845 920 900 940 990 Z" fill="#1f6a3a" stroke="#0c2a16" stroke-width="10"/>
  <path d="M380 850 C480 900 700 900 800 850 L800 920 C700 960 480 960 380 920 Z" fill="#fff" stroke="#b3141e" stroke-width="10"/>
  <path d="M420 870 L420 940 M500 890 L500 955 M580 895 L580 960 M660 890 L660 955 M740 870 L740 940" stroke="#c8141e" stroke-width="22"/>
  <circle cx="430" cy="610" r="34" fill="#ff7a8a" opacity=".45"/><circle cx="750" cy="610" r="34" fill="#ff7a8a" opacity=".45"/>
</g>`;
const NOEL_GEAR = `
<g id="noel-gear">
  <path d="M330 560 C340 800 470 930 588 940 C706 930 840 800 850 560 C800 640 700 680 588 680 C476 680 380 640 330 560 Z" fill="#fbfbff" stroke="#c9c9d6" stroke-width="10"/>
  <path d="M470 650 C520 610 560 615 588 630 C616 615 656 610 706 650 C670 680 620 676 588 662 C556 676 506 680 470 650 Z" fill="#fff" stroke="#c9c9d6" stroke-width="8"/>
  <path d="M200 990 C220 880 320 860 420 860 L760 860 C860 865 920 900 940 990 Z" fill="#c8141e" stroke="#5a0a0e" stroke-width="10"/>
  <rect x="200" y="950" width="740" height="40" fill="#1a1a1a"/><rect x="540" y="940" width="100" height="56" rx="8" fill="none" stroke="#ffd27a" stroke-width="14"/>
  ${SANTA_HAT}
</g>`;
// pedido 70: Primeira Dama — vestido vinho com detalhes dourados e tiara delicada
const DAMA_GEAR = `
<g id="dama-gear">
  <path d="M190 990 C210 900 300 850 410 838 C470 880 530 900 588 900 C646 900 706 880 766 838 C876 850 950 900 970 990 Z" fill="#7a1035" stroke="#3a0618" stroke-width="10" stroke-linejoin="round"/>
  <path d="M410 838 C470 880 530 900 588 900 C646 900 706 880 766 838" fill="none" stroke="#cf7b63" stroke-width="14" stroke-linecap="round"/>
  <path d="M300 900 C330 930 350 960 360 990 M876 900 C846 930 826 960 816 990" fill="none" stroke="#cf7b63" stroke-width="8" stroke-linecap="round" opacity=".8"/>
  <path d="M588 918 C572 902 552 912 560 932 L588 958 L616 932 C624 912 604 902 588 918 Z" fill="#e79882" stroke="#86432e" stroke-width="5"/>
  <circle cx="588" cy="852" r="0" fill="none"/>
  <g transform="translate(565 255) rotate(-4)">
    <path d="M-150 34 C-80 6 80 6 150 34" fill="none" stroke="#cf7b63" stroke-width="14" stroke-linecap="round"/>
    <path d="M-120 24 L-104 -10 L-88 18 M-58 12 L-40 -28 L-22 8 M22 8 L40 -28 L58 12 M88 18 L104 -10 L120 24" fill="none" stroke="#e09f8d" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M0 8 C-14 -10 -36 -4 -30 16 L0 44 L30 16 C36 -4 14 -10 0 8 Z" transform="translate(0 -38)" fill="#ff5a8a" stroke="#cf7b63" stroke-width="7"/>
    <circle cx="-104" cy="-14" r="8" fill="#f7ded8"/><circle cx="104" cy="-14" r="8" fill="#f7ded8"/>
    <circle cx="-40" cy="-32" r="9" fill="#ffc0d6"/><circle cx="40" cy="-32" r="9" fill="#ffc0d6"/>
  </g>
  <circle cx="440" cy="620" r="28" fill="#ff7a9a" opacity=".35"/><circle cx="690" cy="640" r="24" fill="#ff7a9a" opacity=".3"/>
</g>`;
// pedido 82: Fundador — paletó esmeralda de lapela dourada, lenço dourado e selo de cera na lapela
const FUNDADOR_GEAR = `
<g id="fundador-gear">
  <path d="M190 990 C205 900 290 852 410 836 L588 960 L766 836 C886 852 960 900 975 990 Z" fill="#1a2547" stroke="#070b1a" stroke-width="10" stroke-linejoin="round"/>
  <path d="M470 846 L588 990 L706 846 C660 872 620 880 588 880 C556 880 516 872 470 846 Z" fill="#f6efd9" stroke="#070b1a" stroke-width="8" stroke-linejoin="round"/>
  <path d="M560 900 L588 880 L616 900 L600 990 L576 990 Z" fill="#c99a2e" stroke="#6a4a0c" stroke-width="6" stroke-linejoin="round"/>
  <path d="M410 836 L470 846 L540 940 L470 990 L430 990 L452 930 Z M766 836 L706 846 L636 940 L706 990 L746 990 L724 930 Z" fill="#24346a" stroke="#d1aa55" stroke-width="9" stroke-linejoin="round"/>
  <g transform="translate(408 930)"><path d="M0 -40 C22 -44 40 -26 40 -4 C44 18 26 40 4 40 C-18 44 -40 26 -40 4 C-44 -18 -26 -40 0 -40 Z" fill="#b3122c" stroke="#5a0614" stroke-width="6"/><circle r="22" fill="none" stroke="#e8a0a8" stroke-width="4" opacity=".7"/><path d="M-16 6 L-18 -12 L-8 -4 L0 -18 L8 -4 L18 -12 L16 6 Z" fill="#e0314d" stroke="#4a0410" stroke-width="4" stroke-linejoin="round"/><rect x="-14" y="10" width="11" height="15" rx="2" transform="rotate(-18 -8 17)" fill="#e0314d" stroke="#4a0410" stroke-width="3"/><rect x="3" y="10" width="11" height="15" rx="2" transform="rotate(18 8 17)" fill="#e0314d" stroke="#4a0410" stroke-width="3"/></g>
  <path d="M310 900 L322 990 M866 900 L854 990" stroke="#d1aa55" stroke-width="6" stroke-linecap="round" opacity=".6"/>
</g>`;
const EVENT_AVATARS: { id: string; seed: string; opts: Record<string, unknown>; overlay: string }[] = [
  { id: 'primeira-dama', seed: 'dama', opts: { hair: ['variant35'], hairColor: ['0b0b0d'], mouthColor: ['b02a55'], eyesColor: ['5a3214'], beardProbability: 0, glassesProbability: 0, earringsProbability: 100, earringsColor: ['cf7b63'], hairAccessoriesProbability: 0, frecklesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['5a0d28', 'e07aa0'] }, overlay: DAMA_GEAR },
  { id: 'fundador', seed: 'fundador', opts: { hair: ['variant12'], mouth: ['happy03'], hairColor: ['2c1b12'], eyesColor: ['3b2416'], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, frecklesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['070b1a', '2a3a6e'] }, overlay: FUNDADOR_GEAR },
  { id: 'natal-gorro', seed: 'natal', opts: { hair: ['variant21'], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['0f3420', '3a8a50'] }, overlay: NATAL_GEAR },
  { id: 'evento-noel', seed: 'noel', opts: { hair: ['variant04'], beardProbability: 0, mouth: ['happy03'], glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: ['5a0a0e', 'e0424a'] }, overlay: NOEL_GEAR },
];
for (const t of EVENT_AVATARS) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, ...t.opts } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.overlay + svg.slice(i));
}

// Trilha de Natal (pedido 37): adversários de cada fase
const ELF_HAT = (c: string, d: string) => `
  <path d="M300 360 C360 220 470 120 600 40 C640 160 760 260 880 360 C700 320 480 320 300 360 Z" fill="${c}" stroke="${d}" stroke-width="12" stroke-linejoin="round"/>
  <circle cx="600" cy="40" r="44" fill="#ffd27a" stroke="#8a5a10" stroke-width="8"/>
  <path d="M280 360 C440 320 740 320 900 360 L890 420 C740 390 440 390 290 420 Z" fill="#c8141e" stroke="#5a0a0e" stroke-width="10"/>
  <path d="M300 380 L330 420 L360 380 L390 420 L420 380 L450 420 L480 380 L510 420 L540 380 L570 420 L600 380 L630 420 L660 380 L690 420 L720 380 L750 420 L780 380 L810 420 L840 380 L870 420" fill="none" stroke="#ffd27a" stroke-width="8"/>
  <path d="M330 520 L200 420 L320 600 Z" fill="#f2c4a0" stroke="#9a6a50" stroke-width="8"/>
  <path d="M850 520 L980 420 L860 600 Z" fill="#f2c4a0" stroke="#9a6a50" stroke-width="8"/>`;
const SCARF = (c: string, s2: string) => `
  <path d="M370 850 C480 900 700 900 810 850 L810 930 C700 970 480 970 370 930 Z" fill="${c}" stroke="#222" stroke-width="8"/>
  <path d="M700 900 L740 1000 L660 1000 Z" fill="${c}" stroke="#222" stroke-width="8"/>
  <path d="M420 870 L420 940 M520 890 L520 955 M620 890 L620 955 M720 870 L720 940" stroke="${s2}" stroke-width="20"/>`;
const ANTLER = (x: number, dir: number) => `
  <path d="M${x} 330 C${x + dir * 20} 240 ${x + dir * 60} 170 ${x + dir * 120} 110 M${x + dir * 40} 220 C${x + dir * 100} 200 ${x + dir * 150} 210 ${x + dir * 190} 180 M${x + dir * 80} 160 C${x + dir * 80} 110 ${x + dir * 60} 70 ${x + dir * 40} 40" fill="none" stroke="#7a4a1c" stroke-width="40" stroke-linecap="round"/>`;
const TRAIL_GEAR: Record<string, string> = {
  duende: `<g>${ELF_HAT('#1f8a3a', '#0c3a16')}</g>`,
  'chefe-duende': `<g>${ELF_HAT('#c8141e', '#5a0a0e')}${SCARF('#1f8a3a', '#ffd27a')}</g>`,
  rena: `<g>${ANTLER(420, -1)}${ANTLER(760, 1)}<circle cx="588" cy="600" r="46" fill="#e0242e" stroke="#7a0a10" stroke-width="8"/><circle cx="572" cy="584" r="12" fill="#fff" opacity=".7"/></g>`,
  boneco: `<g><rect x="390" y="120" width="400" height="230" rx="14" fill="#1a1a22" stroke="#000" stroke-width="10"/><rect x="390" y="290" width="400" height="50" fill="#c8141e"/><path d="M290 350 L890 350 L890 400 L290 400 Z" fill="#1a1a22" stroke="#000" stroke-width="10"/><path d="M588 590 L740 620 L588 640 Z" fill="#ff8a1e" stroke="#a04a00" stroke-width="8"/>${SCARF('#2a6ad8', '#fff')}</g>`,
  mamae: `<g><path d="M290 380 C320 200 450 120 588 120 C726 120 856 200 886 380 C760 340 420 340 290 380 Z" fill="#fff" stroke="#c9c9d6" stroke-width="10"/><path d="M280 380 C440 330 740 330 900 380 L890 430 C740 395 440 395 290 430 Z" fill="#c8141e" stroke="#5a0a0e" stroke-width="10"/><circle cx="480" cy="520" r="62" fill="none" stroke="#b08a2a" stroke-width="12"/><circle cx="700" cy="520" r="62" fill="none" stroke="#b08a2a" stroke-width="12"/><path d="M542 520 L638 520" stroke="#b08a2a" stroke-width="12"/>${SCARF('#c8141e', '#fff')}</g>`,
  coral: `<g><path d="M300 500 C300 260 876 260 876 500" fill="none" stroke="#c8141e" stroke-width="34"/><circle cx="300" cy="540" r="80" fill="#fff" stroke="#c9c9d6" stroke-width="10"/><circle cx="876" cy="540" r="80" fill="#fff" stroke="#c9c9d6" stroke-width="10"/>${SCARF('#7a3ad8', '#ffd27a')}</g>`,
};
const TRAIL_AVATARS: { id: string; seed: string; hair: string; bg: [string, string] }[] = [
  { id: 'natal-duende', seed: 'pimpao', hair: 'variant12', bg: ['0f3420', '6ac080'] },
  { id: 'natal-rena', seed: 'faisca', hair: 'variant30', bg: ['3a2410', 'c08a50'] },
  { id: 'natal-boneco', seed: 'neve', hair: 'variant05', bg: ['9ac8f0', 'eaf6ff'] },
  { id: 'natal-mamae', seed: 'mamae', hair: 'variant40', bg: ['5a0a0e', 'f0a0a8'] },
  { id: 'natal-coral', seed: 'coral', hair: 'variant25', bg: ['2a1050', '8a6ae0'] },
  { id: 'natal-chefe-duende', seed: 'chefeduende', hair: 'variant02', bg: ['5a0a0e', '1f8a3a'] },
];
for (const t of TRAIL_AVATARS) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, hair: [t.hair], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: t.bg } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + TRAIL_GEAR[t.id.replace('natal-', '')] + svg.slice(i));
}

// Mundo 2 "Clube do Truco": chefões Dona Rosa e Barão Carteado
const ROSA_GEAR = `<g>
  <circle cx="330" cy="330" r="70" fill="#c8141e" stroke="#5a0a0e" stroke-width="10"/>
  <path d="M330 290 C360 300 370 340 330 360 C300 350 295 315 330 290 Z M300 320 C330 330 345 360 330 380" fill="none" stroke="#7a0a10" stroke-width="10"/>
  <path d="M270 380 L230 430 L300 400 Z M380 380 L420 430 L350 400 Z" fill="#1f6a3a"/>
  <path d="M400 880 C470 930 710 930 780 880" fill="none" stroke="#f4f0e8" stroke-width="26" stroke-dasharray="2 34" stroke-linecap="round"/>
  <path d="M200 990 C220 900 320 870 420 870 L760 870 C860 875 920 905 940 990 Z" fill="#5a0a2a" stroke="#2a0414" stroke-width="10"/>
</g>`;
const BARAO_GEAR = `<g>
  <rect x="400" y="60" width="380" height="270" rx="16" fill="#14141a" stroke="#000" stroke-width="10"/>
  <rect x="400" y="260" width="380" height="50" fill="#7a5a10"/>
  <path d="M290 330 L890 330 L890 390 L290 390 Z" fill="#14141a" stroke="#000" stroke-width="10"/>
  <circle cx="700" cy="520" r="62" fill="rgba(255,255,255,.12)" stroke="#d8b450" stroke-width="12"/>
  <path d="M760 545 C800 640 790 720 770 780" fill="none" stroke="#d8b450" stroke-width="6"/>
  <path d="M470 660 C520 620 560 625 588 640 C616 625 656 620 706 660 C740 690 760 670 770 650 C760 700 700 705 650 690 C620 685 600 676 588 670 C576 676 556 685 526 690 C476 705 416 700 406 650 C416 670 436 690 470 660 Z" fill="#2a1a10"/>
  <path d="M200 990 C220 880 320 860 420 860 L760 860 C860 865 920 900 940 990 Z" fill="#14141a" stroke="#000" stroke-width="10"/>
  <path d="M520 860 L588 960 L656 860 Z" fill="#f4f0e8"/><path d="M560 880 L588 905 L616 880 L588 940 Z" fill="#7a0a10"/>
</g>`;
for (const t of [
  { id: 'clube-rosa', seed: 'dona-rosa', hair: 'variant37', bg: ['3a0a1a', 'c8506a'] as [string, string], gear: ROSA_GEAR },
  { id: 'clube-barao', seed: 'barao', hair: 'variant03', bg: ['0f1a14', '7a5a10'] as [string, string], gear: BARAO_GEAR },
]) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, hair: [t.hair], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: t.bg } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.gear + svg.slice(i));
}
// Mundo 3 "Cassino Clandestino": chefões Madame Roleta e O Coringa Mascarado
const ROLETA_GEAR = `<g>
  <path d="M300 360 C360 250 480 210 588 210 C696 210 816 250 876 360 C760 320 420 320 300 360 Z" fill="#8a0a14" stroke="#3a0208" stroke-width="10"/>
  <circle cx="588" cy="300" r="58" fill="#141414" stroke="#d8b450" stroke-width="10"/>
  <circle cx="588" cy="300" r="40" fill="none" stroke="#c8141e" stroke-width="16" stroke-dasharray="12 12"/>
  <circle cx="588" cy="300" r="14" fill="#d8b450"/>
  <path d="M588 240 C560 150 600 90 650 60 C640 120 630 170 600 240 Z" fill="#141414" stroke="#3a0208" stroke-width="6"/>
  <circle cx="330" cy="660" r="20" fill="#d8b450"/><circle cx="846" cy="660" r="20" fill="#d8b450"/>
  <path d="M200 990 C220 900 320 870 420 870 L760 870 C860 875 920 905 940 990 Z" fill="#8a0a14" stroke="#3a0208" stroke-width="10"/>
  <path d="M440 880 C500 940 676 940 736 880" fill="none" stroke="#d8b450" stroke-width="14"/>
</g>`;
const CORINGA_GEAR = `<g>
  <path d="M330 380 C300 250 220 170 140 150 C210 230 250 300 300 400 Z" fill="#7a1ad8" stroke="#2a0a50" stroke-width="10"/>
  <path d="M588 330 C560 200 560 110 588 40 C616 110 616 200 588 330 Z" fill="#c8141e" stroke="#5a0a0e" stroke-width="10"/>
  <path d="M846 380 C876 250 956 170 1036 150 C966 230 926 300 876 400 Z" fill="#1f8a3a" stroke="#0c3a16" stroke-width="10"/>
  <path d="M290 400 C420 300 756 300 886 400 L870 440 C740 360 436 360 306 440 Z" fill="#14141a" stroke="#000" stroke-width="8"/>
  <circle cx="140" cy="150" r="28" fill="#ffd27a" stroke="#8a6420" stroke-width="6"/>
  <circle cx="588" cy="40" r="28" fill="#ffd27a" stroke="#8a6420" stroke-width="6"/>
  <circle cx="1036" cy="150" r="28" fill="#ffd27a" stroke="#8a6420" stroke-width="6"/>
  <path d="M380 500 C430 450 540 460 588 500 C636 460 746 450 796 500 C800 560 760 590 700 590 C650 590 620 560 588 545 C556 560 526 590 476 590 C416 590 376 560 380 500 Z" fill="#14141a" stroke="#d8b450" stroke-width="8"/>
  <ellipse cx="480" cy="525" rx="40" ry="22" fill="#2a2a34"/><ellipse cx="696" cy="525" rx="40" ry="22" fill="#2a2a34"/>
  <path d="M200 990 C220 880 320 860 420 860 L760 860 C860 865 920 900 940 990 Z" fill="#2a0a50" stroke="#000" stroke-width="10"/>
  <path d="M420 860 L470 920 L520 860 L570 920 L620 860 L670 920 L720 860 L760 900" fill="none" stroke="#ffd27a" stroke-width="12"/>
</g>`;
for (const t of [
  { id: 'cassino-roleta', seed: 'madame-roleta', hair: 'variant41', bg: ['1c0408', 'a01020'] as [string, string], gear: ROLETA_GEAR },
  { id: 'cassino-coringa', seed: 'coringa-mascarado', hair: 'variant08', bg: ['0c0410', '5a1a8a'] as [string, string], gear: CORINGA_GEAR },
]) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, hair: [t.hair], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: t.bg } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.gear + svg.slice(i));
}
// Mundo 4 "Grande Salão": chefões Comendador Valente e A Banqueira
const COMENDADOR_GEAR = `<g>
  <rect x="410" y="70" width="360" height="260" rx="16" fill="#14141a" stroke="#000" stroke-width="10"/>
  <rect x="410" y="260" width="360" height="46" fill="#c9a24a"/>
  <path d="M290 330 L890 330 L890 390 L290 390 Z" fill="#14141a" stroke="#000" stroke-width="10"/>
  <path d="M460 650 C520 610 570 620 588 640 C606 620 656 610 716 650 C690 690 640 690 588 668 C536 690 486 690 460 650 Z" fill="#e8e8f0" stroke="#9a9aa8" stroke-width="6"/>
  <path d="M200 990 C220 880 320 860 420 860 L760 860 C860 865 920 900 940 990 Z" fill="#7a0a14" stroke="#2a0206" stroke-width="10"/>
  <path d="M300 900 L880 900" stroke="#c9a24a" stroke-width="22"/>
  <circle cx="700" cy="930" r="34" fill="#f3d98b" stroke="#8a6420" stroke-width="8"/><path d="M700 905 L708 925 L730 925 L712 938 L720 958 L700 945 L680 958 L688 938 L670 925 L692 925 Z" fill="#c8141e"/>
</g>`;
const BANQUEIRA_GEAR = `<g>
  <path d="M320 300 L380 180 L460 270 L588 140 L716 270 L796 180 L856 300 Z" fill="#f3d98b" stroke="#8a6420" stroke-width="10"/>
  <circle cx="588" cy="200" r="22" fill="#2ad8c8" stroke="#0a5a50" stroke-width="6"/>
  <circle cx="420" cy="250" r="14" fill="#c8141e"/><circle cx="756" cy="250" r="14" fill="#c8141e"/>
  <circle cx="330" cy="660" r="22" fill="#2ad8c8" stroke="#f3d98b" stroke-width="6"/><circle cx="846" cy="660" r="22" fill="#2ad8c8" stroke="#f3d98b" stroke-width="6"/>
  <path d="M200 990 C220 900 320 870 420 870 L760 870 C860 875 920 905 940 990 Z" fill="#0f3a34" stroke="#04140f" stroke-width="10"/>
  <path d="M430 880 C500 950 676 950 746 880" fill="none" stroke="#f3d98b" stroke-width="16" stroke-dasharray="4 26" stroke-linecap="round"/>
</g>`;
for (const t of [
  { id: 'salao-comendador', seed: 'comendador-valente', hair: 'variant04', bg: ['1a1408', 'c9a24a'] as [string, string], gear: COMENDADOR_GEAR },
  { id: 'salao-banqueira', seed: 'a-banqueira', hair: 'variant44', bg: ['04140f', '2a8a7a'] as [string, string], gear: BANQUEIRA_GEAR },
]) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, hair: [t.hair], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: t.bg } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.gear + svg.slice(i));
}
// Mundo 5 "Mesa dos Lendários": O Mestre Sem Nome e O Rei do Truco
const SEM_NOME_GEAR = `<g>
  <path d="M250 520 C220 260 380 90 588 90 C796 90 956 260 926 520 C900 380 800 260 588 250 C376 260 276 380 250 520 Z" fill="#2a2a34" stroke="#0a0a10" stroke-width="10"/>
  <path d="M250 520 C240 700 300 880 380 990 L200 990 C190 840 200 660 250 520 Z" fill="#2a2a34" stroke="#0a0a10" stroke-width="10"/>
  <path d="M926 520 C936 700 876 880 796 990 L976 990 C986 840 976 660 926 520 Z" fill="#2a2a34" stroke="#0a0a10" stroke-width="10"/>
  <path d="M380 470 C470 430 706 430 796 470 L790 560 C700 530 476 530 386 560 Z" fill="#0c0c12" opacity=".9"/>
  <path d="M200 990 C220 880 320 860 420 860 L760 860 C860 865 920 900 940 990 Z" fill="#1a1a22" stroke="#000" stroke-width="10"/>
</g>`;
const REI_GEAR = `<g>
  <path d="M300 330 L340 120 L450 250 L588 60 L726 250 L836 120 L876 330 Z" fill="#f3d98b" stroke="#8a6420" stroke-width="12"/>
  <path d="M300 330 L876 330 L870 390 L306 390 Z" fill="#c9a24a" stroke="#8a6420" stroke-width="10"/>
  <circle cx="588" cy="180" r="30" fill="#c8141e" stroke="#5a0a0e" stroke-width="6"/>
  <circle cx="450" cy="290" r="20" fill="#2a6ad8" stroke="#0f2a5a" stroke-width="5"/><circle cx="726" cy="290" r="20" fill="#1f8a3a" stroke="#0c3a16" stroke-width="5"/>
  <circle cx="340" cy="120" r="16" fill="#fff3cf"/><circle cx="836" cy="120" r="16" fill="#fff3cf"/><circle cx="588" cy="60" r="18" fill="#fff3cf"/>
  <path d="M200 990 C220 870 320 850 420 850 L760 850 C860 855 920 890 940 990 Z" fill="#7a0a14" stroke="#2a0206" stroke-width="10"/>
  <path d="M260 880 C300 860 340 860 380 880 M800 880 C840 860 880 860 920 880" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-dasharray="1 30"/>
  <path d="M520 850 L588 960 L656 850" fill="none" stroke="#f3d98b" stroke-width="18"/>
</g>`;
for (const t of [
  { id: 'lendas-sem-nome', seed: 'mestre-sem-nome', hair: 'variant10', bg: ['0a0a10', '4a4a5a'] as [string, string], gear: SEM_NOME_GEAR },
  { id: 'lendas-rei', seed: 'rei-do-truco', hair: 'variant06', bg: ['3a2808', 'f3d98b'] as [string, string], gear: REI_GEAR },
]) {
  const svg = createAvatar(lorelei as never, { seed: t.seed, radius: 50, size: 128, hair: [t.hair], beardProbability: 0, glassesProbability: 0, earringsProbability: 0, hairAccessoriesProbability: 0, backgroundType: ['gradientLinear'], backgroundColor: t.bg } as never).toString();
  const i = svg.lastIndexOf('</g>');
  writeFileSync(join(outDir, `${t.id}.svg`), svg.slice(0, i) + t.gear + svg.slice(i));
}
const count = (g: Gender) => list.filter((a) => a.gender === g).length;
if (count('m') < 12 || count('f') < 12 || count('u') < 4) throw new Error('Avatares insuficientes de algum gênero');
const credits = { lorelei: { title: meta.title, creator: meta.creator, source: meta.source, license: meta.license } };
writeFileSync(join(root, 'src', 'generated', 'avatars.json'), JSON.stringify({ avatars: list, credits }, null, 2));

// ---------------------------------------------------------------- ícones
const ICONS = `banging-gavel gavel star-medal glass-celebration laurels-trophy top-hat ribbon-medal
wolf-head bear-head owl fox-head snake tiger-head
horned-helm viking-helmet battle-axe drakkar rune-stone thor-hammer
octopus shark-fin sea-turtle jellyfish seahorse anchor
crossed-swords castle crown black-knight-helm dragon-head shield
poker-hand rolling-dices money-stack jester-hat pocket-watch ace
rocket ringed-planet alien-skull astronaut-helmet ufo satellite
pirate-skull pirate-hat treasure-map parrot-head cannon pirate-flag
katana samurai-helmet oni handheld-fan lotus-flower ninja-star
trident pegasus medusa-head minotaur lightning-trio spartan-helmet
sitting-dog cat person robot-antennas pirate-flag ninja-head cowboy-boot beer-stein
viking-shield raven crossed-axes viking-head round-shield
ninja-mask running-ninja ninja-heroic-stance bamboo werewolf wolf-howl direwolf moon-claws claw-slashes moon-bats paw
pirate-captain pirate-hook galleon two-coins compass imperial-crown cut-diamond queen-crown crowned-heart gem-necklace jewel-crown
laurel-crown star-formation star-medal locked-chest open-chest wooden-door portal top-hat bow-tie
lion rooster frog bee penguin monkey eagle-head shark-jaws bull-horns horse-head scorpion gorilla ghost wizard-face vampire-dracula cyborg-face unicorn dinosaur-rex volcano
santa-hat present snowman gingerbread-man candy-canes deer-head snowflake-1 elf-helmet pine-tree ringing-bell firework-rocket champagne-cork party-popper polar-star
gold-bar bank diamond-ring crown-coin cash laurels-trophy greek-temple fire-ring checked-shield flame black-belt
sparkles smoke-bomb tornado lightning-storm boxing-glove trophy eight-ball electric thunderball fire
hearts heart-wings love-letter heart-key rose cupidon-arrow lovers tiara shining-heart candles
wax-seal quill-ink scroll-unfurled skeleton-key emerald oak acorn ancient-columns fountain-pen stamper ribbon-medal shaking-hands keyring laptop gears`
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
