import { remainingOf, type Gift } from '../domain/gift';
import type { ReservationReceipt, ReservationRequest } from '../domain/reservation';
import { AppError } from '../domain/errors';
import type { GiftRepository } from './gift-repository';

const SAMPLE_GIFTS: Gift[] = [
  { id: 'coche', name: 'Coche de paseo', description: 'Liviano, plegable y con capota para el sol.', category: 'Paseo', price: 189990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 0 },
  { id: 'silla-auto', name: 'Silla para auto', description: 'Grupo 0+ para recién nacidos.', category: 'Paseo', price: 129990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 1 },
  { id: 'panales-rn', name: 'Pañales recién nacido', description: 'Paquete talla RN / P.', category: 'Higiene', price: 12990, imageUrl: '', storeUrl: '', quantityTotal: 6, quantityReserved: 2 },
  { id: 'toallitas', name: 'Toallitas húmedas', description: 'Sin perfume, pack de 3.', category: 'Higiene', price: 5990, imageUrl: '', storeUrl: '', quantityTotal: 8, quantityReserved: 0 },
  { id: 'tina', name: 'Tina de baño', description: 'Con reductor para recién nacido.', category: 'Higiene', price: 24990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 0 },
  { id: 'bodys', name: 'Set de bodys 0-3 meses', description: 'Algodón, tonos pastel.', category: 'Ropa', price: 14990, imageUrl: '', storeUrl: '', quantityTotal: 4, quantityReserved: 4 },
  { id: 'mamaderas', name: 'Set de mamaderas', description: 'Anticólicos, 3 tamaños.', category: 'Alimentación', price: 19990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 0 },
  { id: 'monitor', name: 'Monitor de bebé', description: 'Con cámara y visión nocturna.', category: 'Dormir', price: 59990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 0 },
  { id: 'mantita', name: 'Mantita de apego', description: 'Suave y con forma de frutilla.', category: 'Dormir', price: 9990, imageUrl: '', storeUrl: '', quantityTotal: 2, quantityReserved: 1 },
  { id: 'gimnasio', name: 'Gimnasio de actividades', description: 'Alfombra con juguetes colgantes.', category: 'Juguetes', price: 34990, imageUrl: '', storeUrl: '', quantityTotal: 1, quantityReserved: 0 },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Repositorio en memoria para desarrollo local y modo demostración. */
export class MockGiftRepository implements GiftRepository {
  private gifts: Gift[] = SAMPLE_GIFTS.map((g) => ({ ...g }));

  async getAll(): Promise<Gift[]> {
    await delay(400);
    return this.gifts.map((g) => ({ ...g }));
  }

  async reserve(request: ReservationRequest): Promise<ReservationReceipt> {
    await delay(700);
    const gift = this.gifts.find((g) => g.id === request.giftId);
    if (!gift) throw new AppError('NOT_FOUND', 'Regalo no encontrado');
    const remaining = remainingOf(gift);
    if (remaining === 0) throw new AppError('NOT_AVAILABLE', 'Sin unidades');
    if (request.quantity > remaining) throw new AppError('INSUFFICIENT_QUANTITY', 'Cantidad excedida');

    this.gifts = this.gifts.map((g) =>
      g.id === gift.id ? { ...g, quantityReserved: g.quantityReserved + request.quantity } : g,
    );

    return {
      reservationId: `demo-${Date.now()}`,
      giftId: gift.id,
      giftName: gift.name,
      quantity: request.quantity,
      emailSent: request.email !== null,
    };
  }
}
