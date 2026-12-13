/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { cspPlugin } from './config/csp.ts';

const cores = { papel: '#FFF7EE', noite: '#12161C' };

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cspPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      // Os ícones de public/ já entram pelo globPatterns abaixo; sem isto eles iam duas vezes para o cache.
      includeManifestIcons: false,
      manifest: {
        name: 'Lábia: aprende a vender e a criar com IA',
        short_name: 'Lábia',
        description: 'Lições de 3 minutinhos, tipo fase de jogo. De graça, no celular ou no PC.',
        lang: 'pt-BR',
        start_url: '/trilhas',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: cores.papel,
        background_color: cores.papel,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Só arquivos do próprio app. Nada de cache de API aqui: dado do usuário não fica offline sem querer.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: '/index.html',
        // Login com Google navega pra /api: tem que ir pro servidor, não pro index.html guardado.
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Avisos do Papo no celular (push e clique na notificação).
        importScripts: ['/push-sw.js'],
        // Versão nova assume na hora (sem esperar fechar todas as abas); a próxima página já vem atualizada.
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // /api é o Worker (src/servidor/worker.ts), rodando à parte com `npx wrangler dev --port 8787`.
  server: { port: 5510, strictPort: true, proxy: { '/api': 'http://localhost:8787' } },
  preview: { port: 5511, strictPort: true, proxy: { '/api': 'http://localhost:8787' } },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    css: false,
    restoreMocks: true,
    // O primeiro teste de cada arquivo carrega o app inteiro a frio; com a máquina ocupada passa de 5s.
    testTimeout: 15000,
  },
});
