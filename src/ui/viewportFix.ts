/**
 * Pedido 142: altura real da tela, recalculada no resize/orientação/teclado.
 * No app da tela de início do iPhone não existe barra do Safari: a altura certa é a da janela inteira
 * (window.innerHeight), não um valor guardado uma vez nem 100vh/100dvh.
 */
export function installViewportFix(): void {
  const root = document.documentElement;
  // pedido 155: no app da tela de início do iPhone o innerHeight às vezes vem sem a área segura de baixo
  // (sobrava uma faixa sem fundo). Em tela cheia o app ocupa a tela toda: usa a altura da tela.
  const standalone = () => matchMedia('(display-mode: standalone)').matches || !!(navigator as { standalone?: boolean }).standalone;
  const set = () => {
    let h = window.innerHeight;
    if (standalone()) {
      const portrait = window.innerHeight >= window.innerWidth;
      const sh = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
      if (sh > h && sh - h < 120) h = sh;
    }
    root.style.setProperty('--app-h', `${h}px`);
  };
  set();
  window.addEventListener('resize', set);
  window.addEventListener('orientationchange', () => setTimeout(set, 250));
  window.visualViewport?.addEventListener('resize', set);
  window.addEventListener('pageshow', set);
  if (localStorage.getItem('truco:diag-bg') === '1') showDiag();
}

/** Diagnóstico temporário: html vermelho, body azul e as medidas da tela por cima. */
export function toggleDiag(): boolean {
  const on = localStorage.getItem('truco:diag-bg') !== '1';
  if (on) localStorage.setItem('truco:diag-bg', '1');
  else localStorage.removeItem('truco:diag-bg');
  location.reload();
  return on;
}

function showDiag(): void {
  document.documentElement.classList.add('diag-bg');
  const probe = (h: string) => {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;top:0;left:0;width:1px;visibility:hidden;height:${h}`;
    document.body.appendChild(d);
    const v = Math.round(d.getBoundingClientRect().height);
    d.remove();
    return v;
  };
  const box = document.createElement('pre');
  box.className = 'diag-box';
  const draw = () => {
    const sa = document.createElement('div');
    sa.style.cssText = 'position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom);padding-top:env(safe-area-inset-top)';
    document.body.appendChild(sa);
    const cs = getComputedStyle(sa);
    const sb = cs.paddingBottom, st = cs.paddingTop;
    sa.remove();
    box.textContent = [
      `standalone: ${matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone ? 'sim' : 'não'}`,
      `screen: ${screen.width}x${screen.height}`,
      `innerHeight: ${window.innerHeight}  visual: ${Math.round(window.visualViewport?.height ?? 0)}`,
      `html clientH: ${document.documentElement.clientHeight}  body: ${document.body.clientHeight}`,
      `100vh: ${probe('100vh')}  100dvh: ${probe('100dvh')}  100lvh: ${probe('100lvh')}`,
      `safe top: ${st}  bottom: ${sb}`,
      'vermelho = html · azul = body (toque 5x na versão p/ desligar)',
    ].join('\n');
  };
  const add = () => { document.body.appendChild(box); draw(); };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
  addEventListener('resize', draw);
}
