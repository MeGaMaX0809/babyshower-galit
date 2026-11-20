import type { Gift } from '../domain/gift';
import { AppError } from '../domain/errors';
import {
  hasErrors,
  normalizeReservation,
  validateReservation,
  type ReservationReceipt,
  type ReservationRequest,
} from '../domain/reservation';
import type { GiftRepository } from './gift-repository';
import type { Cache } from './local-cache';

export type CatalogSource = 'network' | 'cache';

export interface Catalog {
  readonly gifts: Gift[];
  readonly source: CatalogSource;
  readonly savedAt: number;
}

/**
 * Caso de uso de la lista de regalos.
 * Orquesta repositorio + caché: si la API falla, muestra la última lista conocida
 * para que la página nunca quede en blanco.
 */
export class GiftService {
  constructor(
    private readonly repository: GiftRepository,
    private readonly cache: Cache<Gift[]>,
  ) {}

  async loadCatalog(): Promise<Catalog> {
    try {
      const gifts = await this.repository.getAll();
      this.cache.write(gifts);
      return { gifts, source: 'network', savedAt: Date.now() };
    } catch (error) {
      const cached = this.cache.read();
      if (cached) return { gifts: cached.value, source: 'cache', savedAt: cached.savedAt };
      throw error;
    }
  }

  async reserve(input: ReservationRequest, gift: Gift): Promise<ReservationReceipt> {
    const request = normalizeReservation(input);
    if (hasErrors(validateReservation(request, gift))) {
      throw new AppError('VALIDATION', 'Datos de reserva inválidos');
    }
    return this.repository.reserve(request);
  }
}
