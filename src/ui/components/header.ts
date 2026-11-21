import type { EventConfig } from '../../config/event.config';
import { html, toElement } from '../dom';
import { icons } from '../icons';

const navLink = 'inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 py-2 transition hover:bg-berry-50 hover:text-berry-600 sm:px-3';

export const createHeader = (config: EventConfig): HTMLElement =>
  toElement(html`
    <header class="pt-safe sticky top-0 z-30 border-b border-berry-100/70 bg-white/75 backdrop-blur-md">
      <nav class="px-safe mx-auto flex max-w-6xl items-center justify-between gap-2 py-3 sm:px-6" aria-label="Principal">
        <a href="#inicio" class="shrink-0 font-display text-2xl text-berry-500">${config.babyName} 🍓</a>
        <ul class="flex items-center gap-0.5 text-sm font-semibold text-ink-soft sm:gap-2 sm:text-base">
          <!-- En pantallas muy angostas (< 360 px) se oculta para que la barra quepa en una línea. -->
          <li class="max-[359px]:hidden"><a class="${navLink}" href="#evento">Evento</a></li>
          <li>
            <a class="${navLink}" href="/papas/" title="Panel privado de los papás">
              ${icons.lock('h-4 w-4')}<span>Papás</span>
            </a>
          </li>
          <li><a class="btn btn-primary px-4 py-2 text-sm sm:text-base" href="#regalos">Regalos</a></li>
        </ul>
      </nav>
    </header>
  `);
