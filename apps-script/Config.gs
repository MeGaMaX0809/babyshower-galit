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
    DATE_TEXT: 'Sábado 16 de enero de 2027 a las 17:00 hrs.',
    VENUE: 'Salón Dulces Momentos, Av. Las Flores 1234',
    SITE_URL: '', // URL pública de la página (opcional, se incluye en el correo)
  },

  MAIL: {
    SENDER_NAME: 'Baby Shower de Galit',
    /** Correo de quien organiza para recibir aviso de cada reserva ('' para desactivar). */
    NOTIFY_OWNER_EMAIL: '',
  },
};
