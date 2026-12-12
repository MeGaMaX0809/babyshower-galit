import { AppError, toFriendlyMessage } from '../../domain/errors';
import { isMultiple, isUnlimited, maxPerReservation, remainingOf, type Gift } from '../../domain/gift';
import {
  hasErrors,
  NAME_MAX_LENGTH,
  normalizeReservation,
  validateReservation,
  type ReservationField,
  type ReservationReceipt,
  type ReservationRequest,
  type ValidationErrors,
} from '../../domain/reservation';
import { html, query, toElement } from '../dom';
import { icons } from '../icons';

interface ReservationDialogDeps {
  readonly reserve: (request: ReservationRequest, gift: Gift) => Promise<ReservationReceipt>;
  /** Se invoca tras una reserva exitosa o cuando el regalo ya no está disponible. */
  readonly onCatalogChanged: () => void;
}

const fieldError = (name: ReservationField) =>
  html`<p data-error="${name}" class="mt-1 hidden text-sm font-semibold text-berry-600" role="alert"></p>`;

/** Modal de reserva (SRP: sólo captura datos, valida en cliente y muestra el resultado). */
export class ReservationDialog {
  readonly element: HTMLDialogElement;
  private gift: Gift | null = null;
  private submitting = false;

  constructor(private readonly deps: ReservationDialogDeps) {
    this.element = toElement<HTMLDialogElement>(html`
      <dialog class="m-auto max-h-[90dvh] w-[min(92vw,30rem)] overflow-y-auto overscroll-contain rounded-[var(--radius-card)] bg-cream p-0 text-ink shadow-[var(--shadow-lift)] open:animate-pop" aria-labelledby="reserve-title">
        <div data-body></div>
      </dialog>
    `);
    this.element.addEventListener('click', (event) => {
      // Click en el fondo (fuera del contenido) cierra el modal.
      if (event.target === this.element && !this.submitting) this.close();
      if ((event.target as HTMLElement).closest('[data-close]') && !this.submitting) this.close();
    });
    this.element.addEventListener('cancel', (event) => {
      if (this.submitting) event.preventDefault();
    });
    // Se libera el scroll de la página al cerrar por cualquier vía (botón, fondo o tecla Esc).
    this.element.addEventListener('close', () => document.documentElement.classList.remove('overflow-hidden'));
  }

  open(gift: Gift): void {
    this.gift = gift;
    this.renderForm(gift);
    // Evita que en iPhone la página de fondo se desplace mientras el modal está abierto.
    document.documentElement.classList.add('overflow-hidden');
    this.element.showModal();
    // En pantallas táctiles no se abre el teclado de inmediato: el invitado ve primero el regalo elegido.
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch) query<HTMLInputElement>(this.element, 'input[name="firstName"]').focus();
  }

  close(): void {
    this.element.close();
    this.gift = null;
  }

  private get body(): HTMLElement {
    return query(this.element, '[data-body]');
  }

  private renderForm(gift: Gift): void {
    const remaining = remainingOf(gift);
    const multiple = isMultiple(gift);

    this.body.innerHTML = html`
      <form novalidate class="p-6 sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-leaf-700">Vas a reservar</p>
            <h2 id="reserve-title" class="mt-1 text-2xl font-bold text-berry-600">${gift.name}</h2>
          </div>
          <button type="button" data-close class="rounded-full p-2 text-ink-soft hover:bg-berry-100" aria-label="Cerrar">${icons.close('h-5 w-5')}</button>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="text-sm font-semibold">Nombre *</span>
            <input name="firstName" autocomplete="given-name" maxlength="${NAME_MAX_LENGTH}" required class="field mt-1" />
            ${fieldError('firstName')}
          </label>
          <label class="block">
            <span class="text-sm font-semibold">Apellido *</span>
            <input name="lastName" autocomplete="family-name" maxlength="${NAME_MAX_LENGTH}" required class="field mt-1" />
            ${fieldError('lastName')}
          </label>
        </div>

        <label class="mt-4 block">
          <span class="text-sm font-semibold">Correo <span class="font-normal text-ink-soft">(opcional)</span></span>
          <input name="email" type="email" autocomplete="email" inputmode="email" placeholder="para enviarte la confirmación" class="field mt-1" />
          ${fieldError('email')}
        </label>

        ${multiple
          ? html`
              <label class="mt-4 block">
                <span class="text-sm font-semibold">¿Cuántas unidades?
                  <span class="font-normal text-ink-soft">${isUnlimited(gift) ? '(las que quieras)' : `(quedan ${remaining})`}</span></span>
                <input name="quantity" type="number" min="1" max="${maxPerReservation(gift)}" value="1" inputmode="numeric" class="field mt-1" />
                ${fieldError('quantity')}
              </label>`
          : html`<input name="quantity" type="hidden" value="1" />${fieldError('quantity')}`}

        <p data-form-error class="mt-4 hidden rounded-2xl bg-berry-100 px-4 py-3 text-sm font-semibold text-berry-700" role="alert"></p>

        <button type="submit" class="btn btn-primary mt-6 w-full text-lg">${icons.gift('h-5 w-5')} Confirmar reserva</button>
        <p class="mt-3 text-center text-xs text-ink-soft">Tu reserva es privada: sólo la ve quien organiza. 🔒</p>
      </form>
    `.value;

    query<HTMLFormElement>(this.body, 'form').addEventListener('submit', (event) => {
      event.preventDefault();
      void this.submit(event.currentTarget as HTMLFormElement);
    });
  }

  private readForm(form: HTMLFormElement, gift: Gift): ReservationRequest {
    const data = new FormData(form);
    return normalizeReservation({
      giftId: gift.id,
      firstName: String(data.get('firstName') ?? ''),
      lastName: String(data.get('lastName') ?? ''),
      email: String(data.get('email') ?? ''),
      quantity: Number(data.get('quantity') ?? 1),
    });
  }

  private showErrors(form: HTMLFormElement, errors: ValidationErrors): void {
    form.querySelectorAll<HTMLElement>('[data-error]').forEach((el) => {
      const message = errors[el.dataset.error as ReservationField];
      el.textContent = message ?? '';
      el.classList.toggle('hidden', !message);
    });
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
  }

  private setFormError(form: HTMLFormElement, message: string | null): void {
    const box = query(form, '[data-form-error]');
    box.textContent = message ?? '';
    box.classList.toggle('hidden', !message);
  }

  private setSubmitting(form: HTMLFormElement, submitting: boolean): void {
    this.submitting = submitting;
    const button = query<HTMLButtonElement>(form, 'button[type="submit"]');
    button.disabled = submitting;
    button.innerHTML = submitting
      ? html`<span class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"></span> Reservando…`.value
      : html`${icons.gift('h-5 w-5')} Confirmar reserva`.value;
  }

  private async submit(form: HTMLFormElement): Promise<void> {
    const gift = this.gift;
    if (!gift || this.submitting) return;

    const request = this.readForm(form, gift);
    const errors = validateReservation(request, gift);
    this.showErrors(form, errors);
    this.setFormError(form, null);
    if (hasErrors(errors)) return;

    this.setSubmitting(form, true);
    try {
      const receipt = await this.deps.reserve(request, gift);
      this.renderSuccess(receipt, request);
      this.deps.onCatalogChanged();
    } catch (error) {
      this.setFormError(form, toFriendlyMessage(error));
      if (error instanceof AppError && ['NOT_AVAILABLE', 'INSUFFICIENT_QUANTITY', 'UNCONFIRMED'].includes(error.code)) {
        this.deps.onCatalogChanged();
      }
    } finally {
      this.submitting = false;
      if (form.isConnected) this.setSubmitting(form, false);
    }
  }

  private renderSuccess(receipt: ReservationReceipt, request: ReservationRequest): void {
    const units = receipt.quantity > 1 ? html` (${receipt.quantity} unidades)` : '';
    this.body.innerHTML = html`
      <div class="p-8 text-center">
        <div class="mx-auto grid h-20 w-20 animate-pop place-items-center rounded-full bg-leaf-100 text-5xl">🍓</div>
        <h2 id="reserve-title" class="mt-4 font-display text-4xl text-berry-500">¡Gracias, ${request.firstName}!</h2>
        <p class="mt-3 text-ink">Reservaste <strong>${receipt.giftName}</strong>${units}.</p>
        ${receipt.emailSent
          ? html`<p class="mt-2 text-sm text-ink-soft">Te enviamos la confirmación a <strong>${request.email}</strong> 💌</p>`
          : html`<p class="mt-2 text-sm text-ink-soft">Toma una captura de pantalla si quieres recordarlo 📸</p>`}
        <button type="button" data-close class="btn btn-primary mt-8 w-full">Volver a la lista</button>
      </div>
    `.value;
  }
}
