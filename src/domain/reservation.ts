import { MAX_UNITS_PER_RESERVATION, remainingOf, type Gift } from './gift';

export interface ReservationRequest {
  readonly giftId: string;
  readonly quantity: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string | null;
}

export interface ReservationReceipt {
  readonly reservationId: string;
  readonly giftId: string;
  readonly giftName: string;
  readonly quantity: number;
  readonly emailSent: boolean;
}

export type ReservationField = 'firstName' | 'lastName' | 'email' | 'quantity';
export type ValidationErrors = Partial<Record<ReservationField, string>>;

export const NAME_MAX_LENGTH = 60;
const NAME_PATTERN = /^[\p{L}][\p{L}\p{M}' .-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Espacios de más y variantes del teclado: iPhone escribe ’ en vez de ' (D’Angelo) y
 * algunos equipos envían la tilde separada de la letra. El servidor espera la forma simple.
 */
const normalizeName = (value: string): string =>
  value.normalize('NFC').replace(/[’‘ʼ´`]/g, "'").trim().replace(/\s+/g, ' ');

/** Limpia los datos ingresados por el invitado antes de validarlos o enviarlos. */
export const normalizeReservation = (input: ReservationRequest): ReservationRequest => {
  const email = input.email ? input.email.trim().toLowerCase() : '';
  return {
    giftId: input.giftId,
    quantity: Math.trunc(input.quantity),
    firstName: normalizeName(input.firstName),
    lastName: normalizeName(input.lastName),
    email: email === '' ? null : email,
  };
};

const validateName = (value: string, label: string): string | undefined => {
  if (value.length === 0) return `Ingresa tu ${label}.`;
  if (value.length > NAME_MAX_LENGTH) return `Tu ${label} es demasiado largo.`;
  if (!NAME_PATTERN.test(value)) return `Tu ${label} contiene caracteres no válidos.`;
  return undefined;
};

/** Reglas de negocio de una reserva. Se replican en el backend (nunca confiar sólo en el cliente). */
export const validateReservation = (req: ReservationRequest, gift: Gift): ValidationErrors => {
  const errors: ValidationErrors = {};
  const remaining = remainingOf(gift);

  const firstName = validateName(req.firstName, 'nombre');
  if (firstName) errors.firstName = firstName;

  const lastName = validateName(req.lastName, 'apellido');
  if (lastName) errors.lastName = lastName;

  if (req.email !== null && !EMAIL_PATTERN.test(req.email)) {
    errors.email = 'El correo no parece válido.';
  }

  if (!Number.isInteger(req.quantity) || req.quantity < 1) {
    errors.quantity = 'La cantidad debe ser al menos 1.';
  } else if (req.quantity > MAX_UNITS_PER_RESERVATION) {
    errors.quantity = `Puedes reservar hasta ${MAX_UNITS_PER_RESERVATION} unidades por vez.`;
  } else if (req.quantity > remaining) {
    errors.quantity =
      remaining === 0
        ? 'Este regalo ya fue reservado.'
        : `Sólo quedan ${remaining} unidad${remaining === 1 ? '' : 'es'} disponibles.`;
  }

  return errors;
};

export const hasErrors = (errors: ValidationErrors): boolean => Object.keys(errors).length > 0;
