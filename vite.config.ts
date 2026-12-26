import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: process.env.GITHUB_PAGES === 'true' ? '/iranacant.github.io/' : '/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // In development the Laravel backend runs on port 8000 and Vite proxies
      // every API / upload request to it, so the front-end keeps same-origin URLs.
      proxy: {
        '/api': {
          target: process.env.LARAVEL_URL || 'http://127.0.0.1:8000',
          changeOrigin: false,
        },
        '/uploads': {
          target: process.env.LARAVEL_URL || 'http://127.0.0.1:8000',
          changeOrigin: false,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/database.json', '**/*.log'],
      },
    },
  };
});
