import type { Gift } from '../domain/gift';
import type { ReservationReceipt, ReservationRequest } from '../domain/reservation';
import type { AppsScriptClient } from './apps-script-client';
import type { GiftRepository } from './gift-repository';

/** Implementación del repositorio de regalos sobre el Web App de Google Apps Script. */
export class AppsScriptGiftRepository implements GiftRepository {
  constructor(private readonly client: AppsScriptClient) {}

  getAll(): Promise<Gift[]> {
    return this.client.get<Gift[]>({ action: 'gifts' });
  }

  reserve(request: ReservationRequest): Promise<ReservationReceipt> {
    return this.client.post<ReservationReceipt>({ action: 'reserve', payload: request });
  }
}
