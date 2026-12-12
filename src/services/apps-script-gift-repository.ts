import { AppError } from '../domain/errors';
import type { Gift } from '../domain/gift';
import type { ReservationReceipt, ReservationRequest } from '../domain/reservation';
import type { AppsScriptClient } from './apps-script-client';
import type { GiftRepository } from './gift-repository';

/** Implementación del repositorio de regalos sobre el Web App de Google Apps Script. */
/** Reservar espera más que leer: además de guardar, el servidor envía el correo. */
const RESERVE_TIMEOUT_MS = 30_000;

export class AppsScriptGiftRepository implements GiftRepository {
  constructor(private readonly client: AppsScriptClient) {}

  getAll(): Promise<Gift[]> {
    return this.client.get<Gift[]>({ action: 'gifts' });
  }

  async reserve(request: ReservationRequest): Promise<ReservationReceipt> {
    // Sin internet la petición ni siquiera sale: ahí el error de conexión es seguro.
    if (!navigator.onLine) throw new AppError('NETWORK', 'Sin conexión');
    try {
      return await this.client.post<ReservationReceipt>({ action: 'reserve', payload: request }, RESERVE_TIMEOUT_MS);
    } catch (error) {
      const noAnswer = error instanceof AppError && (error.code === 'TIMEOUT' || error.code === 'NETWORK');
      throw noAnswer ? new AppError('UNCONFIRMED', error.message) : error;
    }
  }
}
