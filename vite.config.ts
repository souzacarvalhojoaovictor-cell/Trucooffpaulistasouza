import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// base relativa: funciona em GitHub Pages (subpasta), Netlify ou qualquer host estático
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'icons/*.png', 'avatars/*.svg'],
      manifest: {
        name: 'Truco Offline',
        short_name: 'Truco',
        description: 'Truco Paulista offline contra bots: 1x1, 2x2 e 3x3.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0f3d2e',
        theme_color: '#0b2a1e',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        navigateFallback: 'index.html',
        // pedido 202: o pacote principal passou de 2 MiB; sem isso o jogo deixava de abrir offline
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        // telas de abertura do iOS só são lidas na instalação: fora do cache offline
        globIgnores: ['**/splash/**', '**/avatars-v2/**'],
        // pedido 227: avatar v2 só baixa para quem está com o interruptor ligado; depois fica guardado para offline
        runtimeCaching: [{ urlPattern: /\/avatars-v2\//, handler: 'CacheFirst', options: { cacheName: 'avatars-v2', expiration: { maxEntries: 200 } } }],
      },
    }),
  ],
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // partidas inteiras simuladas (Jornada) podem levar mais que 5 s no servidor do GitHub
    testTimeout: 180_000,
    // o pacote das cartas só declara "module": nos testes (Node) apontamos direto para ele
    alias: { '@letele/playing-cards': fileURLToPath(new URL('./node_modules/@letele/playing-cards/dist/index.esm.js', import.meta.url)) },
  },
} as never);
