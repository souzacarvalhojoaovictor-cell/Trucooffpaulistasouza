/**
 * Renderiza os ícones com Playwright (fontes do jogo embutidas).
 *   node scripts/icons/render.cjs preview <pasta>   → 3 opções avulsas + montagem numa tela de iPhone
 *   node scripts/icons/render.cjs final <variante>   → public/icons/*, telas de abertura (public/splash) e logo da abertura
 *   (npm run icons gera a escolhida: natalAzevinho no Natal de 2026, ficha no resto do ano; o favicon.svg vem de iconSvg('ficha', { full: false }))
 */
const { chromium } = require('playwright');
const { readFileSync, writeFileSync, mkdirSync } = require('fs');
const { join } = require('path');
const { iconSvg, chipSvg, splashHtml, VARIANTS } = require('./icon-art.cjs');

/** Telas de iPhone (pt e escala) para apple-touch-startup-image, em retrato. */
const IPHONES = [
  [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3],
  [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [360, 780, 3],
];

const root = join(__dirname, '..', '..');
const font = (pkg, file) => readFileSync(join(root, 'node_modules', '@fontsource', pkg, 'files', file)).toString('base64');
const FONTS = `
@font-face{font-family:'Playfair Display';font-weight:900;src:url(data:font/woff2;base64,${font('playfair-display', 'playfair-display-latin-900-normal.woff2')})}
@font-face{font-family:'Playfair Display';font-weight:700;src:url(data:font/woff2;base64,${font('playfair-display', 'playfair-display-latin-700-normal.woff2')})}
@font-face{font-family:'Manrope';font-weight:800;src:url(data:font/woff2;base64,${font('manrope', 'manrope-latin-800-normal.woff2')})}`;

async function png(page, svg, size, path, { bg = null } = {}) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>${FONTS} html,body{margin:0;background:${bg ?? 'transparent'}} svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path, omitBackground: !bg, clip: { x: 0, y: 0, width: size, height: size } });
}

(async () => {
  const [mode, arg] = process.argv.slice(2);
  const b = await chromium.launch();
  const page = await b.newPage();
  if (mode === 'final') {
    const out = join(root, 'public', 'icons');
    mkdirSync(out, { recursive: true });
    const full = iconSvg(arg, { full: true });
    const rounded = iconSvg(arg, { full: false });
    await png(page, full, 180, join(out, 'apple-touch-icon.png'), { bg: '#0f3d2e' });
    await png(page, full, 192, join(out, 'icon-192.png'), { bg: '#0f3d2e' });
    await png(page, full, 512, join(out, 'icon-512.png'), { bg: '#0f3d2e' });
    // maskable: zona segura de 80%, sobra preenchida com o feltro
    const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0b2a1e"/><g transform="translate(51.2 51.2) scale(0.8)">${full.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`;
    await png(page, mask, 512, join(out, 'icon-maskable-512.png'), { bg: '#0b2a1e' });
    // ficha avulsa (tela de carregamento e boas-vindas), em PNG transparente
    await png(page, chipSvg(512, arg), 512, join(out, 'ficha.png'));
    // logo da abertura (ficha + TRUCO) transparente, para a tela de carregamento do app (u = 390)
    {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
      const pg = await ctx.newPage();
      await pg.setContent(splashHtml(390, 844, FONTS, arg) + '<style>body{background:transparent!important}</style>');
      await pg.evaluate(() => document.fonts.ready);
      const box = await pg.evaluate(() => {
        const r = [...document.body.children].filter((e) => e.tagName === 'DIV').map((e) => e.getBoundingClientRect());
        const x0 = Math.min(...r.map((q) => q.left)), y0 = Math.min(...r.map((q) => q.top)) - 6;
        const x1 = Math.max(...r.map((q) => q.right)), y1 = Math.max(...r.map((q) => q.bottom)) + 10;
        return { x: Math.floor(x0), y: Math.floor(y0), width: Math.ceil(x1 - x0), height: Math.ceil(y1 - y0) };
      });
      await pg.screenshot({ path: join(out, 'abertura-logo.png'), omitBackground: true, clip: box });
      console.log('logo da abertura', box);
      await ctx.close();
    }
    // telas de abertura do iOS
    const sp = join(root, 'public', 'splash');
    mkdirSync(sp, { recursive: true });
    const links = [];
    for (const [w, h, d] of IPHONES) {
      const name = `splash-${w * d}x${h * d}.jpg`;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d });
      const pg = await ctx.newPage();
      await pg.setContent(splashHtml(w, h, FONTS, arg));
      await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: join(sp, name), type: 'jpeg', quality: 86 });
      await ctx.close();
      links.push(`    <link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)" href="splash/${name}" />`);
    }
    writeFileSync(join(sp, '..', '..', 'scripts', 'icons', 'splash-links.html'), links.join('\n') + '\n');
    writeFileSync(join(root, 'public', 'favicon.svg'), iconSvg(arg, { full: false }));
    console.log('ícones gerados:', arg);
  } else {
    const dir = arg;
    mkdirSync(dir, { recursive: true });
    const LIST = (process.argv[4] || 'leque,monograma,ficha').split(',');
    for (const v of LIST) await png(page, iconSvg(v, { full: true }), 512, join(dir, `icone-${v}.png`), { bg: '#000' });
    // tela de início de iPhone (390×844 pt, @3x): ícones de 60 pt com cantos do iOS
    const rnd = (seed) => { let x = seed; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
    const r = rnd(7);
    const others = ['#3a7bd5', '#f2994a', '#27ae60', '#9b51e0', '#eb5757', '#2d9cdb', '#f2c94c', '#6fcf97', '#bb6bd9', '#56ccf2', '#219653', '#828282'];
    const glyphs = ['◐', '✉', '☂', '♫', '✎', '☏', '☀', '✈', '⌂', '✚', '☰', '⚙'];
    const labels = ['Tempo', 'Correio', 'Clima', 'Música', 'Notas', 'Telefone', 'Fotos', 'Viagens', 'Casa', 'Saúde', 'Lista', 'Ajustes'];
    const fake = (i) => `<div class="app"><div class="ic" style="background:linear-gradient(160deg,${others[i]},${others[(i + 3) % 12]})"><span>${glyphs[i]}</span></div><small>${labels[i]}</small></div>`;
    const ours = (v, name) => `<div class="app ours"><div class="ic">${iconSvg(v, { full: true })}</div><small>${name}</small></div>`;
    const LABEL = { leque: 'Leque', monograma: 'Monograma', ficha: 'Ficha', zap: 'Zap', manilhas: 'Manilhas', grito: 'Truco!', natalGorro: 'Gorro', natalAzevinho: 'Azevinho', natalBola: 'Bola' };
    const names = Object.fromEntries(LIST.map((v, i) => [v, `${i + 1} · ${LABEL[v] ?? v}`]));
    const html = `<style>${FONTS}
      *{box-sizing:border-box} body{margin:0;width:390px;height:844px;font-family:-apple-system,'Manrope',sans-serif;color:#fff;
      background:radial-gradient(120% 80% at 20% 10%,#5b6bd8,transparent 60%),radial-gradient(120% 80% at 90% 90%,#d8577a,transparent 55%),linear-gradient(160deg,#1c2350,#3b1f45);overflow:hidden}
      .status{display:flex;justify-content:space-between;padding:16px 30px 0;font-weight:700;font-size:16px}
      .grid{display:grid;grid-template-columns:repeat(4,60px);justify-content:space-between;row-gap:26px;padding:44px 27px 0}
      .app{display:flex;flex-direction:column;align-items:center;gap:6px} .app small{font-size:11.5px;text-shadow:0 1px 2px rgba(0,0,0,.5);white-space:nowrap}
      .ic{width:60px;height:60px;border-radius:13.5px;overflow:hidden;display:grid;place-items:center;font-size:30px;box-shadow:0 2px 6px rgba(0,0,0,.25)}
      .ic svg{width:60px;height:60px;display:block}
      .ours small{font-weight:700}
      .dock{position:absolute;left:12px;right:12px;bottom:12px;height:94px;border-radius:32px;background:rgba(255,255,255,.22);backdrop-filter:blur(20px);display:flex;justify-content:space-around;align-items:center;padding:0 14px}
      .dock .app small{display:none}
      .title{margin:22px 0 0;text-align:center;font:700 13px 'Manrope';opacity:.85}
      .small{display:flex;justify-content:center;gap:26px;margin-top:10px;align-items:flex-end}
      .small div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px}
      .small svg{display:block}
    </style>
    <div class="status"><span>9:41</span><span>●●● ▮</span></div>
    <div class="grid">${[0, 1, 2, 3, 4].map(fake).join('')}${ours(LIST[0], names[LIST[0]])}${fake(5)}${fake(6)}${ours(LIST[1], names[LIST[1]])}${fake(7)}${fake(8)}${fake(9)}${ours(LIST[2], names[LIST[2]])}${fake(10)}</div>
    <p class="title">Tamanhos pequenos (Ajustes 29 pt · Spotlight 40 pt)</p>
    <div class="small">${LIST.map((v) => `<div>${[29, 40].map((s) => `<span style="width:${s}px;height:${s}px;border-radius:${s * 0.225}px;overflow:hidden;display:block">${iconSvg(v).replace('width="512" height="512"', `width="${s}" height="${s}"`)}</span>`).join('')}${names[v]}</div>`).join('')}</div>
    <div class="dock">${[1, 5, 6].map((i) => `<div class="app"><div class="ic" style="background:linear-gradient(160deg,${others[i]},${others[(i + 3) % 12]})"><span>${glyphs[i]}</span></div></div>`).join('')}<div class="app ours"><div class="ic">${iconSvg(LIST[0])}</div></div></div>`;
    await page.setViewportSize({ width: 390, height: 844 });
    const p3 = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
    await p3.setContent(html);
    await p3.evaluate(() => document.fonts.ready);
    await p3.waitForTimeout(200);
    await p3.screenshot({ path: join(dir, 'iphone-tela-inicio.png') });
    void r;
  }
  await b.close();
})();
