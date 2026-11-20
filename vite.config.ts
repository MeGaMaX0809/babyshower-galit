import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    target: 'es2020',
    // El chunk de three (~130 kB gzip) se carga de forma diferida, no bloquea la página.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Three.js va en su propio chunk: se descarga sólo si el dispositivo lo soporta.
        manualChunks: { three: ['three'] },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
