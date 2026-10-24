import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || 'https://itkingdom.in').trim();

  // Build must fail if VITE_SITE_URL is missing, contains example/localhost or trailing slash
  if (command === 'build') {
    if (!siteUrl) {
      throw new Error('Production build failed: VITE_SITE_URL is missing from environment.');
    }
    if (!siteUrl.startsWith('https://')) {
      throw new Error(`Production build failed: VITE_SITE_URL must start with "https://". Current: "${siteUrl}"`);
    }
    if (siteUrl.endsWith('/')) {
      throw new Error(`Production build failed: VITE_SITE_URL must not have a trailing slash. Current: "${siteUrl}"`);
    }
    if (siteUrl.includes('example') || siteUrl.includes('localhost')) {
      throw new Error(`Production build failed: VITE_SITE_URL cannot contain "example" or "localhost". Current: "${siteUrl}"`);
    }
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'itk-api-backend',
        async configureServer(server) {
          try {
            const { apiApp } = await import('../server/app.js');
            server.middlewares.use(apiApp);
          } catch (err) {
            console.warn('[Vite API Middleware] Failed to load server/app.js:', err);
          }
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg'],
        manifest: {
          id: '/',
          name: 'IT Kingdom - IT Hardware Sales & Laptop Service Bengaluru',
          short_name: 'IT Kingdom',
          description: 'Laptop repair, desktop service, CCTV installation, network setup, and IT hardware support across Bengaluru.',
          theme_color: '#0059bb',
          background_color: '#f8f9ff',
          display: 'standalone',
          start_url: '/',
          scope: '/',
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
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      target: 'esnext',
      chunkSizeWarningLimit: 400,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router/') ||
              id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/react-helmet-async/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/motion/') || id.includes('node_modules/framer-motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (
              id.includes('node_modules/react-markdown/') ||
              id.includes('node_modules/remark-gfm/') ||
              id.includes('node_modules/vfile') ||
              id.includes('node_modules/unified') ||
              id.includes('node_modules/micromark')
            ) {
              return 'vendor-markdown';
            }
          },
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      },
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
