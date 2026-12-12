import { describe, expect, it } from 'vitest';
import { eventConfig } from '../config/event.config';
import { buildIcs } from './ics';

describe('buildIcs', () => {
  const ics = buildIcs(eventConfig, 'https://example.test', new Date('2026-11-20T00:00:00Z'));
  const unfolded = ics.replace(/\r\n /g, '');

  it('usa saltos de línea CRLF y líneas de máximo 75 octetos', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    for (const line of ics.split('\r\n')) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it('convierte la hora local del evento a UTC', () => {
    // 17:30 en Chile (UTC-3 en verano) = 20:30 UTC.
    expect(unfolded).toContain('DTSTART:20270115T203000Z');
    expect(unfolded).toContain('DTEND:20270116T003000Z');
  });

  it('escapa comas en la ubicación e incluye el recordatorio', () => {
    expect(unfolded).toContain('LOCATION:Portugal 910\\, Santiago\\, Chile');
    expect(unfolded).toContain(`TRIGGER:-PT${eventConfig.reminderHoursBefore}H`);
  });
});
