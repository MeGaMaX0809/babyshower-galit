import { ICS_FILE_NAME } from '../../calendar/ics';
import type { EventConfig } from '../../config/event.config';
import { html, query, toElement, type SafeHtml } from '../dom';
import { icons } from '../icons';
import type { Formatters } from '../format';
import { mountCountdown } from './countdown';

/** Abre la app de mapas del teléfono (Google Maps o Apple Maps) o la web en computador. */
export const buildMapsUrl = (config: EventConfig): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.venue.mapsQuery)}`;

const infoCard = (icon: SafeHtml, title: string, body: SafeHtml, action: SafeHtml) => html`
  <article data-reveal class="card stitched flex flex-col items-center p-8 text-center">
    <span class="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-berry-100 text-berry-500">${icon}</span>
    <h3 class="text-sm font-bold tracking-wider text-leaf-700 uppercase">${title}</h3>
    <p class="mt-2 text-xl font-semibold text-ink">${body}</p>
    <div class="mt-4">${action}</div>
  </article>
`;

export const createEventDetails = (config: EventConfig, format: Formatters): HTMLElement => {
  const date = new Date(config.startsAt);
  const linkClass =
    'inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-berry-600 underline-offset-4 hover:underline';

  const section = toElement(html`
    <section id="evento" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div data-reveal>
        <h2 class="section-title">¿Cuándo y dónde?</h2>
        <p class="mt-3 text-center text-ink-soft">Guarda la fecha, ¡te esperamos!</p>
      </div>

      <div data-countdown data-reveal class="mt-10"></div>

      <div class="mt-10 grid gap-6 md:grid-cols-3">
        ${infoCard(
          icons.calendar('h-7 w-7'),
          'Fecha',
          html`${format.longDate(date)}`,
          // Sin atributo download: así iPhone muestra "Agregar al calendario" y Android abre su app de calendario.
          html`<a class="${linkClass}" href="/${ICS_FILE_NAME}" type="text/calendar">${icons.calendar('h-4 w-4')} Agregar a mi calendario</a>`,
        )}
        ${infoCard(icons.clock('h-7 w-7'), 'Hora', html`a las ${format.time(date)}`, html`<span class="text-sm text-ink-soft">Te esperamos puntual 💕</span>`)}
        ${infoCard(
          icons.pin('h-7 w-7'),
          'Lugar',
          html`${config.venue.address}<br /><span class="text-base font-medium text-ink-soft">${config.venue.description}</span>`,
          html`<a class="${linkClass}" href="${buildMapsUrl(config)}" target="_blank" rel="noopener">Cómo llegar ${icons.external('h-4 w-4')}</a>`,
        )}
      </div>
      <p data-reveal class="mt-10 text-center font-display text-3xl text-berry-500">${config.closingMessage}</p>
    </section>
  `);

  mountCountdown(query(section, '[data-countdown]'), date);
  return section;
};
