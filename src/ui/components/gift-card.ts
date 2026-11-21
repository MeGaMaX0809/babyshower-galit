import { isMultiple, isUnlimited, progressOf, remainingOf, statusOf, type Gift } from '../../domain/gift';
import { html, safeUrl, type SafeHtml } from '../dom';
import { icons } from '../icons';
import { illustration } from '../illustrations/art';
import { resolveIllustration } from '../illustrations/resolve';

/** Foto propia (columna imagen_url) o, si no hay, una ilustración del tema. */
const giftImage = (gift: Gift): SafeHtml => {
  const src = gift.imageUrl ? safeUrl(gift.imageUrl) : '';
  return src
    ? html`<img src="${src}" alt="${gift.name}" loading="lazy" class="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105" />`
    : html`<span class="relative grid place-items-center">
        <span class="absolute h-32 w-32 rounded-full bg-white/70" aria-hidden="true"></span>
        ${illustration(resolveIllustration(gift), 'relative h-28 w-28 drop-shadow-sm transition duration-500 group-hover:-rotate-3 group-hover:scale-105')}
      </span>`;
};

const statusBadge = (gift: Gift): SafeHtml => {
  switch (statusOf(gift)) {
    case 'reserved':
      return html`<span class="rounded-full bg-leaf-500 px-3 py-1 text-xs font-bold text-white">${icons.check('inline h-3.5 w-3.5')} Reservado</span>`;
    case 'partial':
      return html`<span class="rounded-full bg-honey px-3 py-1 text-xs font-bold text-ink">Quedan ${remainingOf(gift)}</span>`;
    case 'open':
      return html`<span class="rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-leaf-700">Cantidad libre</span>`;
    case 'available':
      return html``;
  }
};

const progress = (gift: Gift): SafeHtml => {
  if (!isMultiple(gift)) return html``;
  // Cantidad libre: no hay barra (no existe un "100%"), sólo cuántas unidades van.
  if (isUnlimited(gift)) {
    return html`
      <p class="mt-3 rounded-2xl bg-leaf-100/70 px-3 py-2 text-xs font-semibold text-leaf-700">
        ${gift.quantityReserved > 0
          ? `${gift.quantityReserved} ${gift.quantityReserved === 1 ? 'unidad reservada' : 'unidades reservadas'} · ¡puedes sumar más!`
          : 'Puedes reservar las unidades que quieras'}
      </p>`;
  }
  const percent = Math.round(progressOf(gift) * 100);
  return html`
    <div class="mt-3">
      <div class="flex justify-between text-xs font-semibold text-ink-soft">
        <span>${gift.quantityReserved} de ${gift.quantityTotal} reservados</span><span>${percent}%</span>
      </div>
      <div class="mt-1 h-2.5 overflow-hidden rounded-full bg-berry-100" role="progressbar" aria-valuemin="0" aria-valuemax="${gift.quantityTotal}" aria-valuenow="${gift.quantityReserved}" aria-label="Unidades reservadas">
        <div class="h-full rounded-full bg-gradient-to-r from-berry-400 to-berry-500 transition-[width] duration-700" style="width:${percent}%"></div>
      </div>
    </div>
  `;
};

export const giftCard = (gift: Gift): SafeHtml => {
  const reserved = statusOf(gift) === 'reserved';
  const storeUrl = gift.storeUrl ? safeUrl(gift.storeUrl) : '';

  return html`
    <article data-card="${gift.id}" class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] ${reserved ? 'opacity-70 saturate-50' : ''}">
      <div class="relative grid aspect-[4/3] place-items-center bg-gradient-to-br from-berry-50 via-white to-leaf-100">
        ${giftImage(gift)}
        <div class="absolute top-3 left-3"><span class="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-leaf-700">${gift.category}</span></div>
        <div class="absolute top-3 right-3">${statusBadge(gift)}</div>
      </div>
      <div class="flex flex-1 flex-col p-5">
        <h3 class="text-lg leading-snug font-bold text-ink">${gift.name}</h3>
        ${gift.description ? html`<p class="mt-1 text-sm text-ink-soft">${gift.description}</p>` : ''}
        ${storeUrl
          ? html`<a href="${storeUrl}" target="_blank" rel="noopener" class="mt-3 inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold text-leaf-700 hover:underline">Ver referencia ${icons.external('h-4 w-4')}</a>`
          : ''}
        ${progress(gift)}
        <div class="mt-auto pt-5">
          <button type="button" data-reserve="${gift.id}" class="btn btn-primary w-full" ${reserved ? 'disabled' : ''}>
            ${reserved ? html`${icons.heart('h-5 w-5')} ¡Ya tiene dueño!` : html`${icons.gift('h-5 w-5')} Reservar regalo`}
          </button>
        </div>
      </div>
    </article>
  `;
};
