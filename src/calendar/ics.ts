import type { EventConfig } from '../config/event.config';

/**
 * Genera un archivo iCalendar (RFC 5545).
 * Al abrir un .ics, el teléfono lo entrega a su app de calendario nativa
 * (Calendario en iPhone, Google Calendar / Samsung Calendar en Android).
 *
 * Es una función pura: la usan tanto la app como el build (vite.config.ts).
 */
const toUtcStamp = (date: Date): string => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Escapa caracteres especiales según RFC 5545. */
const escapeText = (value: string): string =>
  value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Las líneas no deben superar 75 octetos; se pliegan con CRLF + espacio. */
const fold = (line: string): string => {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const charSize = new TextEncoder().encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + charSize > limit) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += char;
    size += charSize;
  }
  parts.push(current);
  return parts.join('\r\n ');
};

export const ICS_FILE_NAME = 'evento.ics';

export const buildIcs = (config: EventConfig, siteUrl: string, now: Date = new Date()): string => {
  const start = new Date(config.startsAt);
  const end = new Date(start.getTime() + config.durationHours * 3_600_000);
  const location = `${config.venue.mapsQuery} (${config.venue.description})`;
  const description = `${config.tagline} ${config.babyName} 🍓\nLista de regalos: ${siteUrl}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Baby Shower//Lista de regalos//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${toUtcStamp(start)}-${config.babyName.toLowerCase()}@baby-shower`,
    `DTSTAMP:${toUtcStamp(now)}`,
    `DTSTART:${toUtcStamp(start)}`,
    `DTEND:${toUtcStamp(end)}`,
    `SUMMARY:${escapeText(`${config.eyebrow} · ${config.title}`)}`,
    `LOCATION:${escapeText(location)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${siteUrl}`,
    'BEGIN:VALARM',
    `TRIGGER:-PT${config.reminderHoursBefore}H`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(`Recordatorio: ${config.eyebrow} de ${config.babyName}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
};
