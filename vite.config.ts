import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { buildIcs, ICS_FILE_NAME } from './src/calendar/ics';
import { eventConfig } from './src/config/event.config';
import { createFormatters } from './src/ui/format';

/**
 * URL pública del sitio. WhatsApp y otras redes exigen URLs absolutas en las
 * etiquetas Open Graph. Netlify define `URL` automáticamente durante el build.
 */
const siteUrl = (process.env.VITE_SITE_URL ?? process.env.URL ?? 'https://babyshower-galit.netlify.app').replace(/\/$/, '');

/** Ej.: "Viernes, 15 de enero de 2027 · 17:30 hrs." (texto de la vista previa de WhatsApp). */
const format = createFormatters(eventConfig);
const startsAt = new Date(eventConfig.startsAt);
const eventWhen = `${format.longDate(startsAt)} · ${format.time(startsAt)}`;

/** Reemplaza %SITE_URL% y %EVENT_WHEN% en index.html y genera el archivo de calendario a partir de event.config.ts. */
const eventAssets = (): Plugin => ({
  name: 'event-assets',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl).replaceAll('%EVENT_WHEN%', eventWhen),
  configureServer(server) {
    server.middlewares.use(`/${ICS_FILE_NAME}`, (_req, res) => {
      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.end(buildIcs(eventConfig, siteUrl));
    });
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: ICS_FILE_NAME, source: buildIcs(eventConfig, siteUrl) });
  },
});

export default defineConfig({
  plugins: [tailwindcss(), eventAssets()],
  build: {
    target: ['es2020', 'safari14'],
    // El chunk de three (~130 kB gzip) se carga de forma diferida, no bloquea la página.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      // Dos páginas: la lista pública (/) y el panel privado de organización (/organizacion/).
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        organizacion: fileURLToPath(new URL('./organizacion/index.html', import.meta.url)),
      },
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
