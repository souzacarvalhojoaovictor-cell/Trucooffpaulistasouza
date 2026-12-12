/**
 * Gera os avatares na BUILD (sem chamada de API em tempo de execução).
 * Só usa estilos DiceBear com licença CC0 — o script verifica a licença e falha se não for.
 */
import { createAvatar } from '@dicebear/core';
import { lorelei, pixelArt } from '@dicebear/collection';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'public', 'avatars');
mkdirSync(outDir, { recursive: true });
mkdirSync(join(root, 'src', 'generated'), { recursive: true });

const styles = [
  { name: 'lorelei', style: lorelei, count: 32, bg: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c1f4c5'] },
  { name: 'pixel-art', style: pixelArt, count: 16, bg: ['b6e3f4', 'c0aede', 'ffd5dc', 'ffdfbf', 'c1f4c5'] },
];

const list: { id: string; style: string; seed: string }[] = [];
const credits: Record<string, unknown> = {};
let i = 0;
for (const s of styles) {
  const meta = (s.style as unknown as { meta: { title?: string; creator?: string; source?: string; license?: { name: string; url: string } } }).meta;
  if (!meta?.license || meta.license.name !== 'CC0 1.0') {
    throw new Error(`Estilo ${s.name} não é CC0 (${meta?.license?.name}). Abortando.`);
  }
  credits[s.name] = { title: meta.title, creator: meta.creator, source: meta.source, license: meta.license };
  for (let k = 0; k < s.count; k++) {
    i++;
    const id = `av${String(i).padStart(2, '0')}`;
    const seed = `truco-${s.name}-${k}`;
    const svg = createAvatar(s.style as never, { seed, backgroundColor: s.bg, radius: 50, size: 128 } as never).toString();
    writeFileSync(join(outDir, `${id}.svg`), svg);
    list.push({ id, style: s.name, seed });
  }
}
writeFileSync(
  join(root, 'src', 'generated', 'avatars.json'),
  JSON.stringify({ avatars: list, credits }, null, 2),
);
console.log(`Gerados ${list.length} avatares em public/avatars`);
