/**
 * Teste visual (Playwright): todos os efeitos de nome × todas as molduras, desenhados
 * como na mesa (/dev/estilo), e as 4 manilhas na mão.
 *
 * Uso: com `npm run dev` rodando na porta 5173,
 *   node scripts/visual/nomes-e-manilhas.cjs [url] [pasta-dos-prints]
 *
 * Nome: tira um print da etiqueta com o texto e outro com o texto escondido. Se forem
 * idênticos, o texto não aparece (era o bug do fundo da pílula apagando o gradiente).
 * Manilha: confere a borda dourada calculada pelo navegador em cada carta.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const url = process.argv[2] || 'http://localhost:5173/dev/estilo';
const outDir = process.argv[3] || null;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 1 });
  await p.goto(url);
  await p.waitForSelector('#nomes-molduras .sg-seat');
  // congela as animações para prints estáveis
  await p.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}' });
  await p.waitForTimeout(800);
  const seats = await p.$$('#nomes-molduras .sg-seat');
  const fails = [];
  for (const s of seats) {
    const pname = await s.$('.pname');
    const shown = await pname.screenshot();
    await s.$eval('.pname-text', (t) => (t.style.visibility = 'hidden'));
    const hidden = await pname.screenshot();
    await s.$eval('.pname-text', (t) => (t.style.visibility = ''));
    if (Buffer.compare(shown, hidden) === 0) fails.push(`nome invisível: ${await s.getAttribute('data-name')} + ${await s.getAttribute('data-frame')}`);
  }
  const shadows = await p.$$eval('#manilhas-mao .card', (cs) => cs.map((c) => ({ cls: c.className, shadow: getComputedStyle(c).boxShadow })));
  for (const c of shadows) if (!/manilha/.test(c.cls) || !/rgb\((243, 217, 139|227, 196, 122)\)/.test(c.shadow)) fails.push(`manilha sem borda dourada: ${c.cls} | ${c.shadow}`);
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    await (await p.$('#nomes-molduras')).screenshot({ path: `${outDir}/nomes-x-molduras.png` });
    await (await p.$('#manilhas-mao')).screenshot({ path: `${outDir}/manilhas-na-mao.png` });
  }
  console.log(`${seats.length} combinações de nome × moldura; ${shadows.length} manilhas na mão`);
  console.log(fails.length ? fails.join('\n') : 'OK: todos os nomes visíveis e todas as manilhas com borda dourada');
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
