/** Entidad de dominio: un regalo de la lista. Sin dependencias de UI ni de red. */
export interface Gift {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly price: number | null;
  readonly imageUrl: string;
  readonly storeUrl: string;
  /** Unidades deseadas (1 = regalo único). */
  readonly quantityTotal: number;
  /** Unidades ya reservadas por los invitados. */
  readonly quantityReserved: number;
}

export type GiftStatus = 'available' | 'partial' | 'reserved';

export const remainingOf = (gift: Gift): number =>
  Math.max(0, gift.quantityTotal - gift.quantityReserved);

export const isMultiple = (gift: Gift): boolean => gift.quantityTotal > 1;

export const statusOf = (gift: Gift): GiftStatus => {
  const remaining = remainingOf(gift);
  if (remaining === 0) return 'reserved';
  if (gift.quantityReserved > 0) return 'partial';
  return 'available';
};

export const progressOf = (gift: Gift): number =>
  gift.quantityTotal === 0 ? 1 : Math.min(1, gift.quantityReserved / gift.quantityTotal);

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

export const categoriesOf = (gifts: readonly Gift[]): string[] =>
  [...new Set(gifts.map((g) => g.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));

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
