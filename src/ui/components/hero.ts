import type { EventConfig } from '../../config/event.config';
import { html, toElement } from '../dom';
import { icons } from '../icons';
import type { Formatters } from '../format';

export const createHero = (config: EventConfig, format: Formatters): HTMLElement => {
  const date = new Date(config.startsAt);
  return toElement(html`
    <section id="inicio" class="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
      <div data-hero-content class="animate-pop text-center lg:text-left">
        <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-semibold text-leaf-700 shadow-sm">
          🌼 ${format.longDate(date)}
        </p>
        <h1 class="font-display text-6xl leading-tight text-berry-500 drop-shadow-[0_3px_0_white] sm:text-7xl">${config.eyebrow}</h1>
        <p class="mt-2 text-2xl font-semibold text-leaf-700 sm:text-3xl">${config.title}</p>
        <p class="mx-auto mt-6 max-w-xl text-lg text-ink-soft lg:mx-0">
          ${config.tagline} <span class="font-display text-2xl text-berry-500">${config.babyName}</span> 💕
        </p>
        <div data-hero-actions class="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
          <a href="#regalos" class="btn btn-primary text-lg">${icons.gift()} Ver lista de regalos</a>
          <a href="#evento" class="btn btn-ghost text-lg">${icons.calendar()} Detalles del evento</a>
        </div>
      </div>
      <figure data-hero-content class="mx-auto w-full max-w-sm animate-float">
        <img
          src="${config.invitationImage}"
          alt="Invitación al ${config.eyebrow} de ${config.babyName}"
          class="w-full rotate-2 rounded-[var(--radius-card)] border-8 border-white shadow-[var(--shadow-lift)]"
          width="1024" height="1535" fetchpriority="high"
        />
      </figure>
    </section>
  `);
};
