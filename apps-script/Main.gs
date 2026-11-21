/**
 * Punto de entrada HTTP del Web App (capa de transporte).
 * Sólo traduce peticiones/respuestas; la lógica vive en los servicios.
 *
 * GET  ?action=gifts                       -> lista pública de regalos (sin datos de invitados)
 * POST {action:'reserve', payload:{...}}   -> crea una reserva
 * POST {action:'admin-report', key:'...'}  -> panel de organización (requiere clave)
 */
function doGet(e) {
  return Http.handle(function () {
    var action = (e && e.parameter && e.parameter.action) || 'gifts';
    if (action === 'gifts') return GiftService.listPublic();
    if (action === 'health') return { status: 'ok', time: new Date().toISOString() };
    throw new ApiError('NOT_FOUND', 'Acción desconocida: ' + action);
  });
}

function doPost(e) {
  return Http.handle(function () {
    var body = Http.parseBody(e);
    if (body.action === 'reserve') return ReservationService.reserve(body.payload || {});
    if (body.action === 'admin-report') return AdminService.report(body.key);
    throw new ApiError('NOT_FOUND', 'Acción desconocida: ' + body.action);
  });
}

/** Error de negocio con código compartido con el frontend. */
function ApiError(code, message) {
  this.code = code;
  this.message = message;
}

var Http = {
  handle: function (fn) {
    var result;
    try {
      result = { ok: true, data: fn() };
    } catch (err) {
      if (err instanceof ApiError) {
        result = { ok: false, error: { code: err.code, message: err.message } };
      } else {
        console.error(err && err.stack ? err.stack : err);
        result = { ok: false, error: { code: 'SERVER', message: 'Error interno' } };
      }
    }
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  },

  parseBody: function (e) {
    try {
      return JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (err) {
      throw new ApiError('VALIDATION', 'Cuerpo JSON inválido');
    }
  },
};
