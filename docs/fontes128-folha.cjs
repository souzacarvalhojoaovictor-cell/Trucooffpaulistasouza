const { chromium } = require('playwright');
const save = require('./fsave.cjs');
const STY = [
  { id: 'A', name: 'Montserrat Black + Inter', d: 'Montserrat', dw: 900, b: 'Inter', faces: [['Montserrat', 'montserrat', [900, 700]], ['Inter', 'inter', [400, 600, 800]]] },
  { id: 'B', name: 'Bebas Neue + Barlow', d: 'Bebas Neue', dw: 400, b: 'Barlow', faces: [['Bebas Neue', 'bebas-neue', [400]], ['Barlow', 'barlow', [400, 600, 800]]] },
  { id: 'C', name: 'Lilita One + Nunito', d: 'Lilita One', dw: 400, b: 'Nunito', faces: [['Lilita One', 'lilita-one', [400]], ['Nunito', 'nunito', [400, 700, 900]]] },
  { id: 'D', name: 'Archivo Black + Archivo', d: 'Archivo Black', dw: 400, b: 'Archivo', faces: [['Archivo Black', 'archivo-black', [400]], ['Archivo', 'archivo', [400, 600, 800]]] },
];
const css = (s) => s.faces.map(([fam, file, ws]) => ws.map((w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url('/fonts-ui/${file}-latin-${w}-normal.woff2') format('woff2')}`).join('')).join('') + `
:root{--serif:'${s.d}',sans-serif;--sans:'${s.b}',sans-serif}
body,button,input{font-family:var(--sans)}
.pname,.pname *,[class*="nfx-"],.team-fundador,.team-dama{--serif:'Playfair Display',Georgia,serif;--sans:'Manrope',system-ui,sans-serif}
.gold-engrave{font-family:var(--serif)!important;font-weight:${s.dw}!important;font-style:normal!important;letter-spacing:.04em}
.logo-sub{font-family:var(--sans)!important;font-style:normal!important;text-transform:uppercase;letter-spacing:.35em;font-weight:700}
.header h2,.play-main,.menu-buttons .btn.big,.s-band,.screen h2,.screen h3,.tabs button,.inv-tabs button{font-family:var(--serif)!important;font-weight:${s.dw}!important;text-transform:uppercase;font-style:normal!important;letter-spacing:.06em}
.s-label,.s-onoff,.s-seg button,.s-link,.pause-tabs button,.news-ticker,.acc-who,.menu-row4 .btn,.btn{font-family:var(--sans)!important}
.s-onoff,.menu-row4 .btn{font-weight:800}
.score small:not(.team-fundador):not(.team-dama),.hand-value{font-family:var(--serif)!important;font-weight:${s.dw}!important;font-style:normal!important;text-transform:uppercase}
.score b{font-family:var(--serif)!important;font-weight:${s.dw}!important}`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', String(e).slice(0, 150)));
  await p.route(/firebase|googleapis/, r => r.abort());
  await p.goto('http://localhost:5173/'); await p.evaluate((s) => localStorage.setItem('truco-offline:save', s), JSON.stringify(save));
  for (const s of STY) {
    const inj = async () => { await p.addStyleTag({ content: css(s) }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); };
    await p.goto('http://localhost:5173/?debug'); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); await inj();
    await p.screenshot({ path: `F${s.id}-home.png` });
    await p.locator('.mt-gear').click(); await p.waitForTimeout(500); await inj();
    await p.screenshot({ path: `F${s.id}-ajustes.png` });
    await p.goto('http://localhost:5173/?debug'); await p.waitForTimeout(2000); await p.keyboard.press('Escape');
    await p.locator('.menu-row4 .btn', { hasText: 'Coleção' }).click(); await p.waitForTimeout(800); await inj();
    await p.screenshot({ path: `F${s.id}-colecao.png` });
    await p.goto('http://localhost:5173/?debug'); await p.waitForFunction(() => window.__start);
    await p.evaluate(() => window.__start.startGame({ mode: '2x2', level: 'medio', aggressive: false, stake: null, seed: 3 }));
    await p.waitForTimeout(7500); await inj();
    await p.screenshot({ path: `F${s.id}-placar.png`, clip: { x: 0, y: 0, width: 390, height: 120 } });
  }
  await b.close();
})();
