import type { Gift } from '../domain/gift';
import type { ReservationReceipt, ReservationRequest } from '../domain/reservation';
import { AppError, type ErrorCode } from '../domain/errors';
import type { GiftRepository } from './gift-repository';

interface ApiSuccess<T> {
  ok: true;
  data: T;
}
interface ApiFailure {
  ok: false;
  error: { code: ErrorCode; message: string };
}
type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/**
 * Implementación del repositorio sobre un Web App de Google Apps Script.
 *
 * Nota CORS: los POST se envían como text/plain para que el navegador no haga
 * una petición preflight (Apps Script no responde OPTIONS).
 */
export class AppsScriptGiftRepository implements GiftRepository {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
  ) {}

  getAll(): Promise<Gift[]> {
    const url = new URL(this.baseUrl);
    url.searchParams.set('action', 'gifts');
    return this.request<Gift[]>(url.toString(), { method: 'GET' });
  }

  reserve(request: ReservationRequest): Promise<ReservationReceipt> {
    return this.request<ReservationReceipt>(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'reserve', payload: request }),
    });
  }

  private async request<T>(url: string, init: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(url, { ...init, signal: controller.signal, redirect: 'follow' });
    } catch (error) {
      const aborted = error instanceof DOMException && error.name === 'AbortError';
      throw new AppError(aborted ? 'TIMEOUT' : 'NETWORK', String(error));
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) throw new AppError('SERVER', `HTTP ${response.status}`);

    let body: ApiResponse<T>;
    try {
      body = (await response.json()) as ApiResponse<T>;
    } catch {
      throw new AppError('SERVER', 'Respuesta inválida del servidor');
    }

    if (!body.ok) throw new AppError(body.error.code, body.error.message);
    return body.data;
  }
}
