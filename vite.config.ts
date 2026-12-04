import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'offline.html',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'assets/aistudio/NEHA_ENTERPRISE_LOGO_studio_logo_a860fd39.jpg',
        ],
        manifest: {
          id: '/',
          name: 'NEHA ENTERPRISE',
          short_name: 'NEHA',
          description:
            'NEHA ENTERPRISE — Smart Digital Solutions · Laukaha, Madhubani, Bihar (https://nehaenterpriselkh.in)',
          theme_color: '#060D21',
          background_color: '#060D21',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['business', 'utilities', 'productivity'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'All Services',
              short_name: 'Services',
              url: '/#all-services',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Contact Centre',
              short_name: 'Contact',
              url: '/#contact',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,svg,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/offline\.html$/,
            /^\/api\//,
            /^\/healthz?$/,
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
          ],
          runtimeCaching: [
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/(src\/assets\/images|assets\/aistudio)\/.*\.(?:png|jpg|jpeg|webp|svg)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'neha-local-media-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // In Vite 8, HMRClient.send() rejects with SendBeforeConnectError if called
      // before the WebSocket finishes opening. Defer vite-plugin-pwa's dev-ready
      // signal until after vite:ws:connect settles.
      {
        name: 'fix-vite8-pwa-dev-sw-connect',
        apply: 'serve',
        enforce: 'post',
        transform(code: string, id: string) {
          if (!id.includes('pwa-entry-point-loaded')) {
            return null;
          }
          if (!code.includes("import.meta.hot.send('vite-pwa-plugin:dev-ready')")) {
            return null;
          }
          return code.replace(
            /function registerDevSW\(\)\s*\{[\s\S]*?\n\}/,
            `let __nehaWsConnected = false;
let __nehaDevReadySent = false;
if (import.meta.hot) {
  import.meta.hot.on('vite:ws:connect', () => {
    __nehaWsConnected = true;
    if (!__nehaDevReadySent) {
      setTimeout(() => {
        if (!__nehaWsConnected || __nehaDevReadySent) return;
        __nehaDevReadySent = true;
        try {
          import.meta.hot?.send('vite-pwa-plugin:dev-ready');
        } catch {
          // Ignore if socket closed before send
        }
      }, 50);
    }
  });
  import.meta.hot.on('vite:ws:disconnect', () => {
    __nehaWsConnected = false;
  });
}
function registerDevSW() {
  if (!__nehaWsConnected || __nehaDevReadySent) {
    return;
  }
  __nehaDevReadySent = true;
  try {
    import.meta.hot?.send('vite-pwa-plugin:dev-ready');
  } catch {
    // Ignore if HMR transport is not connected
  }
}`
          );
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
