import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { installSwipeBack } from './ui/swipeBack';
import { App } from './ui/App';
import './ui/styles.css';
import './ui/theme.css';
import './ui/mythic.css';
import './ui/mythic-lenda.css';
import './ui/shouts.css';
import './ui/boards.css';
import './ui/dama.css';
import './ui/dama25.css';
import './ui/fundador.css';
import './ui/v127.css';
import './ui/av2.css';
import './ui/hub.css';
import './ui/art201.css';
import './ui/fonts130.css';
import './ui/safearea132.css';
import './ui/radius132.css';
import './ui/decor135.css';
import { installViewportFix } from './ui/viewportFix';

installViewportFix();

// pedido 110: a caligrafia do nome do Fundador já carrega no início (com "swap" o nome não fica invisível nem troca de largura no meio da partida)
if (typeof document !== 'undefined' && document.fonts) void Promise.all(['400 16px "Fundador Script"', '400 16px "Dama Script"'].map((f) => document.fonts.load(f))).catch(() => undefined);
// pedido 111.3: contorno das letras do nome do Fundador pronto antes de a plaquinha aparecer
void import('./ui/inkWrite').then((m) => m.preloadInkFont());

createRoot(document.getElementById('root')!).render(<App />);
// pedido 270: arrastar da borda esquerda para voltar (só no app instalado)
installSwipeBack();

// tela de carregamento (index.html): some depois que o app monta, com um mínimo para não piscar
const boot = document.getElementById('boot');
if (boot) {
  const shown = performance.now();
  const hide = () => {
    boot.classList.add('hide');
    window.setTimeout(() => boot.remove(), 400);
  };
  window.setTimeout(hide, Math.max(0, 700 - shown));
}

// Service worker: cache de todos os assets para jogar 100% offline
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  registerSW({ immediate: true });
}
