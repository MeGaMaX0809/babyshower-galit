import {
  applyFilter,
  categoriesOf,
  categoryLabel,
  remainingOf,
  sortByAvailability,
  type Gift,
  type GiftFilter,
} from '../../domain/gift';
import { html, query, toElement } from '../dom';
import { icons } from '../icons';
import type { AppState, AppStore } from '../state';
import { giftCard } from './gift-card';

interface GiftSectionDeps {
  readonly store: AppStore;
  /** Animación de entrada de las tarjetas nuevas (opcional). */
  readonly revealCards?: (cards: HTMLElement[]) => void;
  readonly onReserve: (gift: Gift) => void;
  readonly onRetry: () => void;
}

const skeleton = () =>
  html`${Array.from({ length: 6 }, () => html`<div class="card h-96 animate-pulse bg-white/60"></div>`)}`;

const filters = (gifts: Gift[], filter: GiftFilter) => {
  const categories = categoriesOf(gifts);
  return html`
    <div class="flex flex-wrap items-center justify-center gap-2">
      <button type="button" class="chip" data-category="" aria-pressed="${filter.category === null}">Todos</button>
      ${categories.map(
        (c) => html`<button type="button" class="chip" data-category="${c}" aria-pressed="${filter.category === c}">${categoryLabel(c)}</button>`,
      )}
    </div>
    <label class="mt-4 flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-ink-soft">
      <input type="checkbox" data-only-available class="h-4 w-4 accent-berry-500" ${filter.onlyAvailable ? 'checked' : ''} />
      Mostrar sólo regalos disponibles
    </label>
  `;
};

/** Sección de la lista de regalos: filtros, estados de carga/error y grilla. */
export class GiftSection {
  readonly element: HTMLElement;
  private readonly controls: HTMLElement;
  private readonly grid: HTMLElement;
  private readonly notice: HTMLElement;
  private gridMarkup = '';

  constructor(private readonly deps: GiftSectionDeps) {
    this.element = toElement(html`
      <section id="regalos" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 data-reveal class="section-title">Lista de regalos</h2>
        <p data-reveal class="mx-auto mt-3 max-w-2xl text-center text-ink-soft">
          Elige un regalo y resérvalo con tu nombre para que nadie más lo repita.
          Tu presencia es nuestro mejor regalo 💝
        </p>
        <div data-notice class="mt-6"></div>
        <div data-controls class="mt-8"></div>
        <div data-grid class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite"></div>
      </section>
    `);
    this.controls = query(this.element, '[data-controls]');
    this.grid = query(this.element, '[data-grid]');
    this.notice = query(this.element, '[data-notice]');

    this.bindEvents();
    deps.store.subscribe((state) => this.render(state));
    this.render(deps.store.get());
  }

  private bindEvents(): void {
    // Foto que no carga → se muestra la ilustración. "error" no burbujea: se escucha en captura.
    this.grid.addEventListener(
      'error',
      (event) => {
        const image = event.target as HTMLElement;
        if (image.matches('[data-photo]')) image.closest<HTMLElement>('[data-media]')?.setAttribute('data-broken', '');
      },
      true,
    );

    this.element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;

      const reserveButton = target.closest<HTMLButtonElement>('[data-reserve]');
      if (reserveButton) {
        const gift = this.deps.store.get().catalog?.gifts.find((g) => g.id === reserveButton.dataset.reserve);
        if (gift && remainingOf(gift) > 0) this.deps.onReserve(gift);
        return;
      }

      const chip = target.closest<HTMLButtonElement>('[data-category]');
      if (chip) {
        const { filter } = this.deps.store.get();
        this.deps.store.set({ filter: { ...filter, category: chip.dataset.category || null } });
        return;
      }

      if (target.closest('[data-retry]')) this.deps.onRetry();
    });

    this.element.addEventListener('change', (event) => {
      const input = event.target as HTMLInputElement;
      if (!input.matches('[data-only-available]')) return;
      const { filter } = this.deps.store.get();
      this.deps.store.set({ filter: { ...filter, onlyAvailable: input.checked } });
    });
  }

  private render(state: AppState): void {
    this.renderNotice(state);

    if (state.status === 'loading' && !state.catalog) {
      this.controls.innerHTML = '';
      this.setGrid(skeleton().value);
      return;
    }

    if (state.status === 'error' && !state.catalog) {
      this.controls.innerHTML = '';
      this.setGrid(html`
        <div class="card col-span-full p-10 text-center">
          <p class="text-5xl">🥺</p>
          <p class="mt-4 font-semibold text-ink">${state.errorMessage}</p>
          <button type="button" data-retry class="btn btn-primary mt-6">${icons.refresh('h-5 w-5')} Reintentar</button>
        </div>`.value);
      return;
    }

    const gifts = state.catalog?.gifts ?? [];
    this.controls.innerHTML = filters(gifts, state.filter).value;

    const visible = sortByAvailability(applyFilter(gifts, state.filter));
    const markup = visible.length
      ? html`${visible.map((g) => giftCard(g))}`.value
      : html`<p class="col-span-full py-10 text-center text-ink-soft">No hay regalos en esta categoría 🌸</p>`.value;
    if (this.setGrid(markup)) this.deps.revealCards?.([...this.grid.querySelectorAll<HTMLElement>('[data-card]')]);
  }

  /** Redibuja sólo si algo cambió: evita que las fotos parpadeen en cada refresco automático. */
  private setGrid(markup: string): boolean {
    if (markup === this.gridMarkup) return false;
    this.gridMarkup = markup;
    this.grid.innerHTML = markup;
    return true;
  }

  private renderNotice(state: AppState): void {
    const fromCache = state.catalog?.source === 'cache';
    this.notice.innerHTML = fromCache
      ? html`
          <div class="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-2xl bg-honey/40 px-4 py-3 text-center text-sm font-semibold text-ink">
            Estás viendo la última lista guardada; puede no reflejar reservas recientes.
            <button type="button" data-retry class="underline">Actualizar</button>
          </div>`.value
      : '';
  }
}
