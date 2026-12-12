import { AppError, type ErrorCode } from '../domain/errors';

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
 * Cliente HTTP del Web App de Google Apps Script (una sola responsabilidad:
 * transporte, timeouts y traducción de errores). Lo reutilizan todos los repositorios.
 *
 * Nota CORS: los POST se envían como text/plain para que el navegador no haga
 * una petición preflight (Apps Script no responde OPTIONS).
 */
export class AppsScriptClient {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
  ) {}

  get<T>(params: Record<string, string>): Promise<T> {
    const url = new URL(this.baseUrl);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    return this.request<T>(url.toString(), { method: 'GET' });
  }

  post<T>(body: Record<string, unknown>, timeoutMs = this.timeoutMs): Promise<T> {
    const init: RequestInit = {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      cache: 'no-store',
    };
    return this.request<T>(this.baseUrl, init, timeoutMs);
  }

  private async request<T>(url: string, init: RequestInit, timeoutMs = this.timeoutMs): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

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
