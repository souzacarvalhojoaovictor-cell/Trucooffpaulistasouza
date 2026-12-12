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
        background_color: '#0f3d24',
        theme_color: '#0f3d24',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // o pacote das cartas só declara "module": nos testes (Node) apontamos direto para ele
    alias: { '@letele/playing-cards': fileURLToPath(new URL('./node_modules/@letele/playing-cards/dist/index.esm.js', import.meta.url)) },
  },
} as never);
