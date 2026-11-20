import type { EventConfig } from '../../config/event.config';
import { html, query, toElement, type SafeHtml } from '../dom';
import { icons } from '../icons';
import type { Formatters } from '../format';
import { mountCountdown } from './countdown';

type Markup = SafeHtml;

const toGoogleDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export const buildCalendarUrl = (config: EventConfig): string => {
  const start = new Date(config.startsAt);
  const end = new Date(start.getTime() + config.durationHours * 3_600_000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${config.eyebrow} · ${config.title}`,
    dates: `${toGoogleDate(start)}/${toGoogleDate(end)}`,
    location: `${config.venue.name}, ${config.venue.address}`,
    details: `${config.tagline} ${config.babyName}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
};

export const buildMapsUrl = (config: EventConfig): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.venue.name}, ${config.venue.address}`)}`;

const infoCard = (icon: Markup, title: string, body: Markup, action: Markup) => html`
  <article class="card stitched flex flex-col items-center p-8 text-center">
    <span class="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-berry-100 text-berry-500">${icon}</span>
    <h3 class="text-sm font-bold tracking-wider text-leaf-700 uppercase">${title}</h3>
    <p class="mt-2 text-xl font-semibold text-ink">${body}</p>
    <div class="mt-4">${action}</div>
  </article>
`;

export const createEventDetails = (config: EventConfig, format: Formatters): HTMLElement => {
  const date = new Date(config.startsAt);
  const linkClass = 'inline-flex items-center gap-1 text-sm font-semibold text-berry-600 underline-offset-4 hover:underline';

  const section = toElement(html`
    <section id="evento" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 class="section-title">¿Cuándo y dónde?</h2>
      <p class="mt-3 text-center text-ink-soft">Guarda la fecha, ¡te esperamos!</p>

      <div data-countdown class="mt-10"></div>

      <div class="mt-10 grid gap-6 md:grid-cols-3">
        ${infoCard(
          icons.calendar('h-7 w-7'),
          'Fecha',
          html`${format.longDate(date)}`,
          html`<a class="${linkClass}" href="${buildCalendarUrl(config)}" target="_blank" rel="noopener">Agregar a Google Calendar ${icons.external('h-4 w-4')}</a>`,
        )}
        ${infoCard(icons.clock('h-7 w-7'), 'Hora', html`a las ${format.time(date)}`, html`<span class="text-sm text-ink-soft">Te esperamos puntual 💕</span>`)}
        ${infoCard(
          icons.pin('h-7 w-7'),
          'Lugar',
          html`${config.venue.name}<br /><span class="text-base font-medium text-ink-soft">${config.venue.address}</span>`,
          html`<a class="${linkClass}" href="${buildMapsUrl(config)}" target="_blank" rel="noopener">Cómo llegar ${icons.external('h-4 w-4')}</a>`,
        )}
      </div>
      <p class="mt-10 text-center font-display text-3xl text-berry-500">${config.closingMessage}</p>
    </section>
  `);

  mountCountdown(query(section, '[data-countdown]'), date);
  return section;
};
