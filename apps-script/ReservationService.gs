/**
 * Caso de uso "reservar regalo".
 * Usa LockService para que dos invitados no reserven la última unidad al mismo tiempo.
 */
var ReservationService = {
  reserve: function (payload) {
    var input = ReservationValidator.normalize(payload);
    ReservationValidator.validateFields(input);

    var lock = LockService.getScriptLock();
    if (!lock.tryLock(CONFIG.LOCK_TIMEOUT_MS)) {
      throw new ApiError('SERVER', 'Hay muchas reservas simultáneas, intenta otra vez');
    }

    var gift, reservation;
    try {
      gift = GiftService.findById(input.giftId);
      if (!gift) throw new ApiError('NOT_FOUND', 'Regalo no encontrado');

      // Cantidad libre (quantityTotal null): no hay tope, cualquiera puede aportar.
      if (gift.quantityTotal !== null) {
        var remaining = gift.quantityTotal - gift.quantityReserved;
        if (remaining <= 0) throw new ApiError('NOT_AVAILABLE', 'El regalo ya fue reservado');
        if (input.quantity > remaining) throw new ApiError('INSUFFICIENT_QUANTITY', 'Quedan ' + remaining + ' unidades');
      }

      reservation = {
        fecha: new Date(),
        reserva_id: Utilities.getUuid(),
        regalo_id: gift.id,
        regalo: gift.name,
        cantidad: input.quantity,
        nombre: input.firstName,
        apellido: input.lastName,
        email: input.email || '',
        estado: CONFIG.RESERVATION_ACTIVE,
      };
      SheetRepository.appendReservation(reservation);
      SpreadsheetApp.flush();
      GiftService.invalidateCache();
    } finally {
      lock.releaseLock();
    }

    // El envío de correos ocurre fuera del lock: si falla, la reserva igual queda registrada.
    var emailSent = input.email ? MailService.sendGuestConfirmation(input, gift) : false;
    MailService.notifyOwner(input, gift);

    return {
      reservationId: reservation.reserva_id,
      giftId: gift.id,
      giftName: gift.name,
      quantity: input.quantity,
      emailSent: emailSent,
    };
  },
};

var ReservationValidator = {
  /** Mismo tope que el frontend (MAX_UNITS_PER_RESERVATION en src/domain/gift.ts). */
  MAX_UNITS_PER_RESERVATION: 99,
  NAME_PATTERN: /^[A-Za-zÀ-ÖØ-öø-ÿĀ-žÑñ][A-Za-zÀ-ÖØ-öø-ÿĀ-žÑñ' .\-]*$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,

  normalize: function (p) {
    var clean = function (v) { return String(v || '').trim().replace(/\s+/g, ' '); };
    var email = String(p.email || '').trim().toLowerCase();
    return {
      giftId: String(p.giftId || '').trim(),
      quantity: Math.floor(Number(p.quantity) || 0),
      firstName: clean(p.firstName),
      lastName: clean(p.lastName),
      email: email || null,
    };
  },

  validateFields: function (input) {
    var self = this;
    var checkName = function (value, label) {
      if (!value) throw new ApiError('VALIDATION', 'Falta el ' + label);
      if (value.length > CONFIG.NAME_MAX_LENGTH) throw new ApiError('VALIDATION', label + ' demasiado largo');
      if (!self.NAME_PATTERN.test(value)) throw new ApiError('VALIDATION', label + ' inválido');
    };
    if (!input.giftId) throw new ApiError('VALIDATION', 'Falta el regalo');
    checkName(input.firstName, 'nombre');
    checkName(input.lastName, 'apellido');
    if (input.email && !this.EMAIL_PATTERN.test(input.email)) throw new ApiError('VALIDATION', 'Correo inválido');
    if (input.quantity < 1 || input.quantity > this.MAX_UNITS_PER_RESERVATION) {
      throw new ApiError('VALIDATION', 'Cantidad inválida');
    }
  },
};
