/**
 * Configuración del backend. Edita sólo este archivo para adaptar el evento.
 */
var CONFIG = {
  SHEETS: {
    GIFTS: 'Regalos',
    RESERVATIONS: 'Reservas',
  },
  /** Encabezados esperados (el orden de columnas en la hoja puede cambiar). */
  GIFT_COLUMNS: ['id', 'nombre', 'descripcion', 'categoria', 'precio', 'cantidad', 'imagen_url', 'enlace_tienda', 'activo', 'orden'],
  RESERVATION_COLUMNS: ['fecha', 'reserva_id', 'regalo_id', 'regalo', 'cantidad', 'nombre', 'apellido', 'email', 'estado'],
  RESERVATION_ACTIVE: 'activa',

  CACHE_KEY: 'gifts:v1',
  CACHE_TTL_SECONDS: 60,
  LOCK_TIMEOUT_MS: 15000,
  NAME_MAX_LENGTH: 60,

  EVENT: {
    BABY_NAME: 'Galit',
    TITLE: 'El jardín de Galit',
    DATE_TEXT: 'Viernes 15 de enero de 2027, desde las 17:30 hrs.',
    VENUE: 'Avenida Portugal 910, Salón de eventos',
    SITE_URL: '', // URL pública de la página (opcional, se incluye en el correo)
  },

  MAIL: {
    SENDER_NAME: 'Baby Shower de Galit',
    /** Correo de quien organiza para recibir aviso de cada reserva ('' para desactivar). */
    NOTIFY_OWNER_EMAIL: '',
  },
};
