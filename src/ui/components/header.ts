import type { EventConfig } from '../../config/event.config';
import { html, toElement } from '../dom';

export const createHeader = (config: EventConfig): HTMLElement =>
  toElement(html`
    <header class="pt-safe sticky top-0 z-30 border-b border-berry-100/70 bg-white/75 backdrop-blur-md">
      <nav class="px-safe mx-auto flex max-w-6xl items-center justify-between py-3 sm:px-6" aria-label="Principal">
        <a href="#inicio" class="font-display text-2xl text-berry-500">${config.babyName} 🍓</a>
        <ul class="flex items-center gap-1 text-sm font-semibold text-ink-soft sm:gap-3 sm:text-base">
          <li><a class="rounded-full px-3 py-2 transition hover:bg-berry-50 hover:text-berry-600" href="#evento">Evento</a></li>
          <li><a class="btn btn-primary px-4 py-2 text-sm sm:text-base" href="#regalos">Regalos</a></li>
        </ul>
      </nav>
    </header>
  `);
