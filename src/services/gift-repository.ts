import type { Gift } from '../domain/gift';
import type { ReservationReceipt, ReservationRequest } from '../domain/reservation';

/**
 * Puerto de acceso a datos (Dependency Inversion).
 * La UI y los servicios dependen de esta abstracción, no de Google Apps Script.
 * Para migrar a Supabase/Firebase basta con crear otra implementación.
 */
export interface GiftRepository {
  getAll(): Promise<Gift[]>;
  reserve(request: ReservationRequest): Promise<ReservationReceipt>;
}
