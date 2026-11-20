/**
 * Datos del evento. Es el único archivo que hay que editar para reutilizar
 * la plataforma en otro evento (otro bebé, otra fecha, otro lugar).
 */
export interface EventConfig {
  readonly babyName: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly tagline: string;
  /** Fecha/hora ISO 8601 con zona horaria. */
  readonly startsAt: string;
  readonly durationHours: number;
  readonly venue: { readonly name: string; readonly address: string };
  readonly invitationImage: string;
  readonly closingMessage: string;
  readonly locale: string;
  readonly currency: string;
}

export const eventConfig: EventConfig = {
  babyName: 'Galit',
  eyebrow: 'Baby Shower',
  title: 'El jardín de Galit',
  tagline: 'Te esperamos para celebrar la llegada de nuestra fresita',
  startsAt: '2027-01-16T17:00:00-03:00',
  durationHours: 4,
  venue: {
    name: 'Salón Dulces Momentos',
    address: 'Av. Las Flores 1234',
  },
  invitationImage: '/invitacion.jpg',
  closingMessage: '¡No faltes!',
  locale: 'es-CL',
  currency: 'CLP',
};
