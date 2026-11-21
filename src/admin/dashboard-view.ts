import {
  filterGroups,
  fullName,
  groupByGift,
  summarize,
  toCsv,
  type AdminFilter,
  type AdminReport,
  type GiftWithReservations,
  type StatusFilter,
} from '../domain/admin-report';
import { toFriendlyMessage } from '../domain/errors';
import { remainingOf, statusOf, type Gift } from '../domain/gift';
import { html, query, toElement, type SafeHtml } from '../ui/dom';
import { icons } from '../ui/icons';
import { illustration } from '../ui/illustrations/art';
import { resolveIllustration } from '../ui/illustrations/resolve';
import { downloadTextFile } from './download';

export interface DashboardFormatters {
  readonly dateTime: (iso: string) => string;
  readonly time: (iso: string) => string;
}

interface DashboardDeps {
  readonly babyName: string;
  readonly format: DashboardFormatters;
  readonly loadReport: () => Promise<AdminReport>;
  readonly onLogout: () => void;
}

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'Todos',
  reserved: 'Reservados',
  available: 'Disponibles',
};

const stat = (value: string | number, label: string, hint = '') => html`
  <div class="card p-4 text-center sm:p-5">
    <p class="font-display text-3xl text-berry-500 sm:text-4xl">${value}</p>
    <p class="mt-1 text-sm font-semibold text-ink">${label}</p>
    ${hint ? html`<p class="text-xs text-ink-soft">${hint}</p>` : ''}
  </div>
`;

const statusBadge = (group: GiftWithReservations): SafeHtml => {
  switch (statusOf(group.gift)) {
    case 'reserved':
      return html`<span class="rounded-full bg-leaf-500 px-3 py-1 text-xs font-bold text-white">Completo</span>`;
    case 'partial':
      return html`<span class="rounded-full bg-honey px-3 py-1 text-xs font-bold text-ink">Faltan ${remainingOf(group.gift)}</span>`;
    case 'open':
      return html`<span class="rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-leaf-700">Libre</span>`;
    case 'available':
      return html`<span class="rounded-full bg-berry-100 px-3 py-1 text-xs font-bold text-berry-700">Sin reservas</span>`;
  }
};

/** "3 de 6 reservados" con tope, o "12 reservados · sin límite" con cantidad libre. */
const quantityText = (gift: Gift): string =>
  gift.quantityTotal === null
    ? `${gift.quantityReserved} reservado${gift.quantityReserved === 1 ? '' : 's'} · sin límite`
    : `${gift.quantityReserved} de ${gift.quantityTotal} reservado${gift.quantityTotal === 1 ? '' : 's'}`;

/** Panel con resumen, búsqueda, filtros y la lista de quién reservó qué. */
export class AdminDashboard {
  readonly element: HTMLElement;
  private report: AdminReport;
  private filter: AdminFilter = { query: '', status: 'all' };

  constructor(
    initialReport: AdminReport,
    private readonly deps: DashboardDeps,
  ) {
    this.report = initialReport;
    this.element = toElement(html`
      <div class="min-h-dvh">
        <header class="pt-safe sticky top-0 z-30 border-b border-berry-100/70 bg-white/80 backdrop-blur-md">
          <div class="px-safe mx-auto flex max-w-5xl items-center justify-between gap-2 py-3 sm:px-6">
            <h1 class="font-display text-xl text-berry-500 sm:text-2xl">Reservas 🍓</h1>
            <div class="flex items-center gap-1 sm:gap-2">
              <button type="button" data-action="refresh" class="btn btn-ghost min-h-11 px-3 py-2 text-sm" aria-label="Actualizar">${icons.refresh('h-5 w-5')}<span class="hidden sm:inline">Actualizar</span></button>
              <button type="button" data-action="download" class="btn btn-ghost min-h-11 px-3 py-2 text-sm" aria-label="Descargar Excel">${icons.download('h-5 w-5')}<span class="hidden sm:inline">Excel</span></button>
              <button type="button" data-action="logout" class="btn btn-ghost min-h-11 px-3 py-2 text-sm" aria-label="Salir">${icons.logout('h-5 w-5')}<span class="hidden sm:inline">Salir</span></button>
            </div>
          </div>
        </header>
        <main class="px-safe pb-safe mx-auto max-w-5xl py-6 sm:px-6">
          <p data-notice class="mb-4 hidden rounded-2xl bg-berry-100 px-4 py-3 text-sm font-semibold text-berry-700" role="alert"></p>
          <section data-stats class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Resumen"></section>
          <section class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label class="relative block flex-1">
              <span class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft">${icons.search('h-5 w-5')}</span>
              <input data-search type="search" placeholder="Buscar invitado, correo o regalo" class="field pl-12" autocomplete="off" />
            </label>
            <!-- Selector segmentado: tres partes iguales, mismo ancho que el buscador en celular. -->
            <div data-chips role="group" aria-label="Filtrar por estado"
              class="grid grid-cols-3 gap-1 rounded-full bg-white p-1 ring-2 ring-berry-200 sm:w-96 sm:shrink-0"></div>
          </section>
          <section data-list class="mt-6 grid gap-4 md:grid-cols-2" aria-live="polite"></section>
          <p data-updated class="mt-8 text-center text-xs text-ink-soft"></p>
        </main>
      </div>
    `);
    this.bindEvents();
    this.render();
  }

  private bindEvents(): void {
    this.element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const action = target.closest<HTMLElement>('[data-action]')?.dataset.action;
      if (action === 'refresh') void this.refresh();
      if (action === 'download') this.download();
      if (action === 'logout') this.deps.onLogout();

      const chip = target.closest<HTMLElement>('[data-status]');
      if (chip) {
        this.filter = { ...this.filter, status: chip.dataset.status as StatusFilter };
        this.renderList();
      }
    });

    query<HTMLInputElement>(this.element, '[data-search]').addEventListener('input', (event) => {
      this.filter = { ...this.filter, query: (event.target as HTMLInputElement).value };
      this.renderList();
    });

    // Al volver a la app (ej. desde WhatsApp), se actualiza solo.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.element.isConnected) void this.refresh();
    });
  }

  private async refresh(): Promise<void> {
    const button = query<HTMLButtonElement>(this.element, '[data-action="refresh"]');
    button.disabled = true;
    try {
      this.report = await this.deps.loadReport();
      this.showNotice(null);
      this.render();
    } catch (error) {
      this.showNotice(toFriendlyMessage(error));
    } finally {
      button.disabled = false;
    }
  }

  private download(): void {
    const date = new Date().toISOString().slice(0, 10);
    const csv = toCsv(groupByGift(this.report), this.deps.format.dateTime);
    downloadTextFile(csv, `regalos-${this.deps.babyName.toLowerCase()}-${date}.csv`, 'text/csv;charset=utf-8');
  }

  private showNotice(message: string | null): void {
    const notice = query(this.element, '[data-notice]');
    notice.textContent = message ?? '';
    notice.classList.toggle('hidden', !message);
  }

  private render(): void {
    const s = summarize(this.report);
    query(this.element, '[data-stats]').innerHTML = html`
      ${stat(`${s.giftsComplete}/${s.giftsWithLimit}`, 'Regalos completos', s.giftsWithLimit < s.giftsTotal ? 'sin contar los de cantidad libre' : '')}
      ${stat(s.unitsReserved, 'Unidades reservadas', 'en total')}
      ${stat(s.guests, 'Invitados', 'que ya reservaron')}
      ${stat(s.giftsWithoutReservations, 'Sin reservas', 'aún disponibles')}
    `.value;
    query(this.element, '[data-updated]').textContent = `Actualizado a las ${this.deps.format.time(this.report.generatedAt)}`;
    this.renderList();
  }

  private renderList(): void {
    query(this.element, '[data-chips]').innerHTML = html`${(Object.keys(STATUS_LABELS) as StatusFilter[]).map(
      (status) =>
        html`<button type="button" data-status="${status}" aria-pressed="${this.filter.status === status}"
          class="min-h-11 cursor-pointer rounded-full px-2 text-sm font-semibold text-berry-600 transition hover:bg-berry-50 aria-pressed:bg-berry-500 aria-pressed:text-white">${STATUS_LABELS[status]}</button>`,
    )}`.value;

    const groups = filterGroups(groupByGift(this.report), this.filter);
    query(this.element, '[data-list]').innerHTML = groups.length
      ? html`${groups.map((g) => this.groupCard(g))}`.value
      : html`<p class="card col-span-full p-8 text-center text-ink-soft">No hay resultados para tu búsqueda 🌸</p>`.value;
  }

  private groupCard(group: GiftWithReservations): SafeHtml {
    const { gift, reservations } = group;
    return html`
      <article class="card p-5">
        <div class="flex items-start gap-4">
          <span class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-berry-50 to-leaf-100">
            ${illustration(resolveIllustration(gift), 'h-12 w-12')}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-bold text-ink">${gift.name}</h2>
              ${statusBadge(group)}
            </div>
            <p class="text-sm text-ink-soft">${gift.category} · ${quantityText(gift)}</p>
          </div>
        </div>
        ${reservations.length
          ? html`<ul class="mt-4 divide-y divide-berry-100 rounded-2xl bg-berry-50/60 px-4">
              ${reservations.map((r) => {
                const mail = `mailto:${encodeURIComponent(r.email)}`;
                return html`
                  <li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
                    <div class="min-w-0">
                      <p class="font-semibold text-ink">${fullName(r)}${r.quantity > 1 ? html` <span class="ml-1 rounded-full bg-berry-200 px-2 text-xs font-bold text-berry-700">×${r.quantity}</span>` : ''}</p>
                      ${r.email
                        ? html`<a href="${mail}" class="inline-flex items-center gap-1 text-sm break-all text-leaf-700 hover:underline">${icons.mail('h-4 w-4 shrink-0')}${r.email}</a>`
                        : html`<p class="text-sm text-ink-soft">Sin correo</p>`}
                    </div>
                    <time class="text-xs text-ink-soft" datetime="${r.createdAt}">${this.deps.format.dateTime(r.createdAt)}</time>
                  </li>`;
              })}
            </ul>`
          : html`<p class="mt-4 rounded-2xl bg-berry-50/60 px-4 py-3 text-sm text-ink-soft">Aún nadie ha reservado este regalo.</p>`}
      </article>
    `;
  }
}
