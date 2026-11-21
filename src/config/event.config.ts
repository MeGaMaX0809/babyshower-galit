/**
 * Datos del evento. Es el único archivo que hay que editar para reutilizar
 * la plataforma en otro evento (otro bebé, otra fecha, otro lugar).
 *
 * Importante: este archivo también lo usa vite.config.ts para generar el
 * archivo de calendario (.ics), por eso no debe importar nada del navegador.
 */
export interface EventConfig {
  readonly babyName: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly tagline: string;
  /** Fecha/hora ISO 8601 con zona horaria. */
  readonly startsAt: string;
  readonly durationHours: number;
  readonly venue: {
    /** Texto principal del lugar (dirección). */
    readonly address: string;
    /** Descripción breve bajo la dirección. */
    readonly description: string;
    /** Búsqueda usada en mapas y calendario (incluye comuna/ciudad). */
    readonly mapsQuery: string;
  };
  readonly invitationImage: string;
  readonly closingMessage: string;
  readonly locale: string;
  /** Zona horaria del evento: la hora se muestra igual aunque el invitado esté en otro país. */
  readonly timeZone: string;
  /** Recordatorio del calendario, en horas antes del evento. */
  readonly reminderHoursBefore: number;
}

export const eventConfig: EventConfig = {
  babyName: 'Galit',
  eyebrow: 'Baby Shower',
  title: 'El jardín de Galit',
  tagline: 'Te esperamos para celebrar la llegada de nuestra fresita',
  startsAt: '2027-01-16T17:00:00-03:00',
  durationHours: 4,
  venue: {
    address: 'Portugal 910',
    description: 'Sala de eventos del edificio',
    mapsQuery: 'Portugal 910, Santiago, Chile',
  },
  invitationImage: '/invitacion.jpg',
  closingMessage: '¡No faltes!',
  locale: 'es-CL',
  timeZone: 'America/Santiago',
  reminderHoursBefore: 24,
};
