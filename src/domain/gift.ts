import { normalizeText } from './text';

/** Entidad de dominio: un regalo de la lista. Sin dependencias de UI ni de red. */
export interface Gift {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly imageUrl: string;
  readonly storeUrl: string;
  /**
   * Unidades deseadas: 1 = regalo único, >1 = varias unidades con tope,
   * null = cantidad libre (sin límite: todos los invitados que quieran pueden aportar).
   */
  readonly quantityTotal: number | null;
  /** Unidades ya reservadas por los invitados. */
  readonly quantityReserved: number;
}

/** Tope de unidades por reserva individual (evita errores de tipeo como 100 en vez de 10). */
export const MAX_UNITS_PER_RESERVATION = 99;

/** available: nadie lo ha reservado · partial: quedan unidades · reserved: completo · open: cantidad libre. */
export type GiftStatus = 'available' | 'partial' | 'reserved' | 'open';

export const isUnlimited = (gift: Gift): boolean => gift.quantityTotal === null;

/** Unidades que aún se pueden reservar (Infinity si la cantidad es libre). */
export const remainingOf = (gift: Gift): number =>
  gift.quantityTotal === null ? Number.POSITIVE_INFINITY : Math.max(0, gift.quantityTotal - gift.quantityReserved);

/** Máximo que un invitado puede reservar ahora en una sola reserva. */
export const maxPerReservation = (gift: Gift): number => Math.min(remainingOf(gift), MAX_UNITS_PER_RESERVATION);

/** ¿Se le pregunta al invitado cuántas unidades quiere? */
export const isMultiple = (gift: Gift): boolean => gift.quantityTotal === null || gift.quantityTotal > 1;

export const statusOf = (gift: Gift): GiftStatus => {
  if (isUnlimited(gift)) return 'open';
  const remaining = remainingOf(gift);
  if (remaining === 0) return 'reserved';
  if (gift.quantityReserved > 0) return 'partial';
  return 'available';
};

/** Avance de 0 a 1 (sólo tiene sentido con tope; con cantidad libre devuelve 0). */
export const progressOf = (gift: Gift): number =>
  gift.quantityTotal === null || gift.quantityTotal === 0 ? 0 : Math.min(1, gift.quantityReserved / gift.quantityTotal);

export interface GiftFilter {
  readonly category: string | null;
  readonly onlyAvailable: boolean;
}

export const applyFilter = (gifts: readonly Gift[], filter: GiftFilter): Gift[] =>
  gifts.filter(
    (g) =>
      (filter.category === null || g.category === filter.category) &&
      (!filter.onlyAvailable || remainingOf(g) > 0),
  );

/** Categorías "cajón de sastre": siempre van al final, se escriban como se escriban. */
const CATCH_ALL_CATEGORIES = ['otro', 'otros', 'otras', 'varios'];
const isCatchAll = (category: string): boolean => CATCH_ALL_CATEGORIES.includes(normalizeText(category));

/** Categorías en orden alfabético, con "Otros" al final. */
export const categoriesOf = (gifts: readonly Gift[]): string[] =>
  [...new Set(gifts.map((g) => g.category).filter(Boolean))].sort(
    (a, b) => Number(isCatchAll(a)) - Number(isCatchAll(b)) || a.localeCompare(b, 'es'),
  );

/** Nombre para mostrar: con mayúscula inicial aunque en la hoja esté en minúscula. */
export const categoryLabel = (category: string): string => category.charAt(0).toUpperCase() + category.slice(1);

/** Disponibles primero; dentro de cada grupo se respeta el orden original. */
export const sortByAvailability = (gifts: readonly Gift[]): Gift[] =>
  gifts
    .map((gift, index) => ({ gift, index }))
    .sort((a, b) => {
      const av = remainingOf(a.gift) > 0 ? 0 : 1;
      const bv = remainingOf(b.gift) > 0 ? 0 : 1;
      return av - bv || a.index - b.index;
    })
    .map(({ gift }) => gift);
