import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './ui/App';
import './ui/styles.css';
import './ui/theme.css';

createRoot(document.getElementById('root')!).render(<App />);

// Service worker: cache de todos os assets para jogar 100% offline
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  registerSW({ immediate: true });
}
