import { describe, expect, it } from 'vitest';
import { filterGroups, groupByGift, summarize, toCsv, type AdminReport } from './admin-report';
import type { Gift } from './gift';

const gift = (id: string, total: number | null, reserved: number, name = id): Gift => ({
  id,
  name,
  description: '',
  category: 'Varios',
  imageUrl: '',
  storeUrl: '',
  quantityTotal: total,
  quantityReserved: reserved,
});

const report: AdminReport = {
  // Pañales con cantidad libre (null).
  gifts: [gift('coche', 1, 1, 'Coche'), gift('panales', null, 3, 'Pañales'), gift('tina', 1, 0, 'Tina')],
  reservations: [
    { id: '1', giftId: 'coche', quantity: 1, firstName: 'Ana', lastName: 'Pérez', email: 'ana@x.cl', createdAt: '2026-12-01T10:00:00Z' },
    { id: '2', giftId: 'panales', quantity: 2, firstName: 'José', lastName: 'Soto', email: '', createdAt: '2026-12-02T10:00:00Z' },
    { id: '3', giftId: 'panales', quantity: 1, firstName: 'ana', lastName: 'perez', email: '=HACK()', createdAt: '2026-12-03T10:00:00Z' },
  ],
  generatedAt: '2026-12-04T00:00:00Z',
};

describe('admin report', () => {
  it('resume regalos, unidades e invitados únicos', () => {
    expect(summarize(report)).toEqual({
      giftsTotal: 3,
      giftsWithLimit: 2,
      giftsComplete: 1,
      giftsWithoutReservations: 1,
      unitsReserved: 4,
      guests: 2, // "Ana Pérez" y "ana perez" son la misma persona
    });
  });

  it('agrupa reservas por regalo, más recientes primero', () => {
    const groups = groupByGift(report);
    expect(groups.map((g) => g.reservations.length)).toEqual([1, 2, 0]);
    expect(groups[1]?.reservations[0]?.id).toBe('3');
  });

  it('filtra por estado y por búsqueda sin tildes', () => {
    const groups = groupByGift(report);
    expect(filterGroups(groups, { query: '', status: 'reserved' }).map((g) => g.gift.id)).toEqual(['coche', 'panales']);
    expect(filterGroups(groups, { query: '', status: 'available' }).map((g) => g.gift.id)).toEqual(['panales', 'tina']);
    expect(filterGroups(groups, { query: 'jose', status: 'all' }).map((g) => g.gift.id)).toEqual(['panales']);
    expect(filterGroups(groups, { query: 'panal', status: 'all' }).map((g) => g.gift.id)).toEqual(['panales']);
  });

  it('genera CSV con BOM, separador ; y sin fórmulas peligrosas', () => {
    const csv = toCsv(groupByGift(report), (iso) => iso.slice(0, 10));
    expect(csv.startsWith('﻿"Regalo";')).toBe(true);
    expect(csv).toContain(`"'=HACK()"`);
    expect(csv).toContain('"Tina";"Varios";"0";"Sin reservar"');
  });
});
