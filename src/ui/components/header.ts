import type { EventConfig } from '../../config/event.config';
import { html, toElement } from '../dom';

/**
 * Barra superior mínima: nombre (vuelve al inicio) y botón a la lista de regalos.
 * El panel de organización no se enlaza desde ningún lugar público a propósito.
 */
export const createHeader = (config: EventConfig): HTMLElement =>
  toElement(html`
    <header class="pt-safe sticky top-0 z-30 border-b border-berry-100/70 bg-white/75 backdrop-blur-md">
      <nav class="px-safe mx-auto flex max-w-6xl items-center justify-between gap-2 py-3 sm:px-6" aria-label="Principal">
        <a href="#inicio" class="shrink-0 font-display text-2xl text-berry-500">${config.babyName} 🍓</a>
        <a class="btn btn-primary px-4 py-2 text-sm sm:text-base" href="#regalos">Ver regalos</a>
      </nav>
    </header>
  `);
