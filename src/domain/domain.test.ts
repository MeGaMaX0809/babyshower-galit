import { describe, expect, it } from 'vitest';
import {
  applyFilter,
  categoriesOf,
  categoryLabel,
  isMultiple,
  MAX_UNITS_PER_RESERVATION,
  maxPerReservation,
  remainingOf,
  sortByAvailability,
  statusOf,
  type Gift,
} from './gift';
import { normalizeReservation, validateReservation } from './reservation';

const gift = (overrides: Partial<Gift> = {}): Gift => ({
  id: 'g1',
  name: 'Regalo',
  description: '',
  category: 'Ropa',
  imageUrl: '',
  storeUrl: '',
  quantityTotal: 1,
  quantityReserved: 0,
  ...overrides,
});

describe('gift', () => {
  it('calcula unidades restantes y estado', () => {
    expect(remainingOf(gift({ quantityTotal: 5, quantityReserved: 2 }))).toBe(3);
    expect(statusOf(gift())).toBe('available');
    expect(statusOf(gift({ quantityTotal: 5, quantityReserved: 2 }))).toBe('partial');
    expect(statusOf(gift({ quantityReserved: 1 }))).toBe('reserved');
  });

  it('nunca devuelve restantes negativos', () => {
    expect(remainingOf(gift({ quantityReserved: 3 }))).toBe(0);
  });

  it('cantidad libre: nunca se agota y se puede reservar hasta el tope por reserva', () => {
    const libre = gift({ quantityTotal: null, quantityReserved: 250 });
    expect(statusOf(libre)).toBe('open');
    expect(isMultiple(libre)).toBe(true);
    expect(remainingOf(libre)).toBe(Number.POSITIVE_INFINITY);
    expect(maxPerReservation(libre)).toBe(MAX_UNITS_PER_RESERVATION);
    expect(applyFilter([libre], { category: null, onlyAvailable: true })).toHaveLength(1);

    const ok = normalizeReservation({ giftId: 'g1', quantity: 40, firstName: 'Ana', lastName: 'Soto', email: null });
    expect(validateReservation(ok, libre)).toEqual({});
    const demasiado = { ...ok, quantity: MAX_UNITS_PER_RESERVATION + 1 };
    expect(validateReservation(demasiado, libre).quantity).toMatch(/hasta/);
  });

  it('filtra por categoría y disponibilidad', () => {
    const list = [gift({ id: 'a' }), gift({ id: 'b', category: 'Paseo' }), gift({ id: 'c', quantityReserved: 1 })];
    expect(applyFilter(list, { category: 'Paseo', onlyAvailable: false }).map((g) => g.id)).toEqual(['b']);
    expect(applyFilter(list, { category: null, onlyAvailable: true }).map((g) => g.id)).toEqual(['a', 'b']);
  });

  it('deja «otros» al final de las categorías, en mayúscula o minúscula', () => {
    const list = ['otros', 'Ropa', 'Alimentación', 'Paseo'].map((category) => gift({ category }));
    expect(categoriesOf(list)).toEqual(['Alimentación', 'Paseo', 'Ropa', 'otros']);
    expect(categoriesOf([gift({ category: 'OTROS' }), gift({ category: 'Ropa' })])).toEqual(['Ropa', 'OTROS']);
    expect(categoryLabel('otros')).toBe('Otros');
  });

  it('ordena disponibles primero respetando el orden original', () => {
    const list = [gift({ id: 'a', quantityReserved: 1 }), gift({ id: 'b' }), gift({ id: 'c' })];
    expect(sortByAvailability(list).map((g) => g.id)).toEqual(['b', 'c', 'a']);
  });
});

describe('reservation', () => {
  const base = { giftId: 'g1', quantity: 1, firstName: '  María  José ', lastName: "O'Higgins", email: '  ' };

  it('normaliza espacios y correo vacío', () => {
    const r = normalizeReservation(base);
    expect(r.firstName).toBe('María José');
    expect(r.email).toBeNull();
  });

  it('acepta el apóstrofo y las tildes de cualquier teclado', () => {
    const r = normalizeReservation({ ...base, firstName: 'Jose\u0301', lastName: 'D’Angelo' });
    expect(r).toMatchObject({ firstName: 'José', lastName: "D'Angelo" });
    expect(validateReservation(r, gift())).toEqual({});
  });

  it('acepta una reserva válida', () => {
    expect(validateReservation(normalizeReservation(base), gift())).toEqual({});
  });

  it('rechaza nombre vacío, correo inválido y cantidad excedida', () => {
    const r = normalizeReservation({ ...base, firstName: '', email: 'malo@', quantity: 3 });
    const errors = validateReservation(r, gift({ quantityTotal: 4, quantityReserved: 2 }));
    expect(Object.keys(errors).sort()).toEqual(['email', 'firstName', 'quantity']);
  });

  it('rechaza reservar un regalo agotado', () => {
    const errors = validateReservation(normalizeReservation(base), gift({ quantityReserved: 1 }));
    expect(errors.quantity).toMatch(/ya fue reservado/);
  });

  it('rechaza caracteres peligrosos en el nombre', () => {
    const errors = validateReservation(normalizeReservation({ ...base, firstName: '<script>' }), gift());
    expect(errors.firstName).toBeDefined();
  });
});
