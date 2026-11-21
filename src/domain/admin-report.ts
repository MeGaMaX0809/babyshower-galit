import { isUnlimited, remainingOf, type Gift } from './gift';
import { normalizeText } from './text';

/** Reserva con los datos del invitado. Sólo existe en el panel de organización. */
export interface GuestReservation {
  readonly id: string;
  readonly giftId: string;
  readonly quantity: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  /** Fecha ISO 8601. */
  readonly createdAt: string;
}

export interface AdminReport {
  readonly gifts: Gift[];
  readonly reservations: GuestReservation[];
  readonly generatedAt: string;
}

export interface GiftWithReservations {
  readonly gift: Gift;
  readonly reservations: GuestReservation[];
}

export interface ReportSummary {
  readonly giftsTotal: number;
  readonly giftsWithLimit: number;
  readonly giftsComplete: number;
  readonly giftsWithoutReservations: number;
  readonly unitsReserved: number;
  readonly guests: number;
}

export type StatusFilter = 'all' | 'reserved' | 'available';

export interface AdminFilter {
  readonly query: string;
  readonly status: StatusFilter;
}

export const fullName = (r: GuestReservation): string => `${r.firstName} ${r.lastName}`.trim();

export const summarize = (report: AdminReport): ReportSummary => {
  const guests = new Set(report.reservations.map((r) => normalizeText(fullName(r))));
  const reservedIds = new Set(report.reservations.map((r) => r.giftId));
  return {
    giftsTotal: report.gifts.length,
    // Los regalos de cantidad libre nunca se "completan": sólo cuentan los que tienen tope.
    giftsWithLimit: report.gifts.filter((g) => !isUnlimited(g)).length,
    giftsComplete: report.gifts.filter((g) => remainingOf(g) === 0).length,
    giftsWithoutReservations: report.gifts.filter((g) => !reservedIds.has(g.id)).length,
    unitsReserved: report.gifts.reduce((sum, g) => sum + g.quantityReserved, 0),
    guests: guests.size,
  };
};

/** Une cada regalo con sus reservas (más recientes primero), respetando el orden de la lista. */
export const groupByGift = (report: AdminReport): GiftWithReservations[] =>
  report.gifts.map((gift) => ({
    gift,
    reservations: report.reservations
      .filter((r) => r.giftId === gift.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }));

export const filterGroups = (groups: readonly GiftWithReservations[], filter: AdminFilter): GiftWithReservations[] => {
  const query = normalizeText(filter.query);
  return groups.filter(({ gift, reservations }) => {
    if (filter.status === 'reserved' && reservations.length === 0) return false;
    if (filter.status === 'available' && remainingOf(gift) === 0) return false;
    if (!query) return true;
    const haystack = [gift.name, gift.category, ...reservations.flatMap((r) => [fullName(r), r.email])];
    return haystack.some((text) => normalizeText(text).includes(query));
  });
};

/** Celda CSV segura: comillas escapadas y sin fórmulas (=, +, -, @) que Excel pudiera ejecutar. */
const csvCell = (value: string | number): string => {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

/**
 * CSV para Excel en español: separador ";" y BOM UTF-8 para que las tildes se vean bien.
 * Incluye los regalos sin reservas para tener la foto completa.
 */
export const toCsv = (groups: readonly GiftWithReservations[], formatDate: (iso: string) => string): string => {
  const header = ['Regalo', 'Categoría', 'Cantidad', 'Nombre', 'Apellido', 'Correo', 'Fecha de reserva'];
  const rows = groups.flatMap(({ gift, reservations }) =>
    reservations.length === 0
      ? [[gift.name, gift.category, 0, 'Sin reservar', '', '', '']]
      : reservations.map((r) => [gift.name, gift.category, r.quantity, r.firstName, r.lastName, r.email, formatDate(r.createdAt)]),
  );
  return '﻿' + [header, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n');
};
