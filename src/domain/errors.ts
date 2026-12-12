/** Códigos de error compartidos entre frontend y backend (Apps Script). */
export type ErrorCode =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'NOT_AVAILABLE'
  | 'INSUFFICIENT_QUANTITY'
  | 'NETWORK'
  | 'TIMEOUT'
  /** Se envió la reserva pero no llegó respuesta: pudo quedar registrada. */
  | 'UNCONFIRMED'
  | 'UNAUTHORIZED'
  | 'LOCKED'
  | 'SERVER';

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

const friendlyMessages: Record<ErrorCode, string> = {
  VALIDATION: 'Revisa los datos ingresados.',
  NOT_FOUND: 'No encontramos ese regalo. Actualiza la página e inténtalo nuevamente.',
  NOT_AVAILABLE: '¡Ups! Alguien acaba de reservar este regalo. Elige otro de la lista.',
  INSUFFICIENT_QUANTITY: 'Ya no quedan tantas unidades disponibles. Ajusta la cantidad.',
  NETWORK: 'No pudimos conectarnos. Revisa tu conexión e inténtalo nuevamente.',
  TIMEOUT: 'El servidor está tardando en responder. Inténtalo en unos segundos.',
  UNCONFIRMED:
    'No alcanzamos a confirmar tu reserva, pero puede que sí haya quedado registrada. Cierra esta ventana y revisa si el regalo ya aparece reservado antes de intentarlo de nuevo.',
  UNAUTHORIZED: 'La clave no es correcta.',
  LOCKED: 'Hubo demasiados intentos. Espera 15 minutos e inténtalo de nuevo.',
  SERVER: 'Ocurrió un problema inesperado. Inténtalo nuevamente en unos minutos.',
};

export const toFriendlyMessage = (error: unknown): string =>
  error instanceof AppError ? friendlyMessages[error.code] : friendlyMessages.SERVER;
