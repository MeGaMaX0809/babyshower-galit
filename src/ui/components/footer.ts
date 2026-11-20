import type { EventConfig } from '../../config/event.config';
import { html, toElement } from '../dom';

export const createFooter = (config: EventConfig, demoMode: boolean): HTMLElement =>
  toElement(html`
    <footer class="mt-10 border-t border-berry-100 bg-white/70 py-10 text-center backdrop-blur-sm">
      <p class="font-display text-3xl text-berry-500">Con amor, para ${config.babyName} 🍓</p>
      <p class="mt-2 text-sm text-ink-soft">${config.venue.name} · ${config.venue.address}</p>
      ${demoMode
        ? html`<p class="mx-auto mt-4 w-fit rounded-full bg-honey/50 px-4 py-1 text-xs font-bold text-ink">Modo demostración · datos de ejemplo</p>`
        : ''}
    </footer>
  `);
