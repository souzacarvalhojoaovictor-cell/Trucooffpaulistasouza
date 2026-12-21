import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './ui/App';
import './ui/styles.css';
import './ui/theme.css';
import './ui/mythic.css';
import './ui/mythic-lenda.css';
import './ui/shouts.css';
import './ui/boards.css';
import './ui/dama.css';
import './ui/fundador.css';
import './ui/fundadorConcepts.css';
import './ui/v127.css';

createRoot(document.getElementById('root')!).render(<App />);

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
