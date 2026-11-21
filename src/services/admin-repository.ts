import type { AdminReport } from '../domain/admin-report';
import { AppError } from '../domain/errors';
import type { AppsScriptClient } from './apps-script-client';
import { MockGiftRepository } from './mock-gift-repository';

/** Puerto de datos del panel de organización. La clave viaja en cada petición; el servidor la valida. */
export interface AdminRepository {
  getReport(key: string): Promise<AdminReport>;
}

export class AppsScriptAdminRepository implements AdminRepository {
  constructor(private readonly client: AppsScriptClient) {}

  getReport(key: string): Promise<AdminReport> {
    // POST (no GET) para que la clave no quede en la URL ni en el historial.
    return this.client.post<AdminReport>({ action: 'admin-report', key });
  }
}

/** Modo demostración: la clave es "demo123". */
export class MockAdminRepository implements AdminRepository {
  static readonly DEMO_KEY = 'demo123';

  async getReport(key: string): Promise<AdminReport> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (key !== MockAdminRepository.DEMO_KEY) throw new AppError('UNAUTHORIZED', 'Clave incorrecta');
    const gifts = await new MockGiftRepository().getAll();
    const names = [
      ['Ana', 'Pérez', 'ana@example.com'],
      ['José', 'Soto', ''],
      ['María', 'González', 'maria@example.com'],
      ['Camila', 'Rojas', ''],
    ] as const;
    let n = 0;
    const reservations = gifts.flatMap((gift) =>
      Array.from({ length: gift.quantityReserved }, (_, i) => {
        const [firstName, lastName, email] = names[n++ % names.length]!;
        return {
          id: `${gift.id}-${i}`,
          giftId: gift.id,
          quantity: 1,
          firstName,
          lastName,
          email,
          createdAt: new Date(Date.UTC(2026, 11, 1 + n, 15, 30)).toISOString(),
        };
      }),
    );
    return { gifts, reservations, generatedAt: new Date().toISOString() };
  }
}
