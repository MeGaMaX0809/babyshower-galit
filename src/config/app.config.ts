/**
 * Configuración técnica de la aplicación (no del evento).
 * Los valores sensibles al entorno se leen desde variables VITE_*.
 */
export type DataSource = 'apps-script' | 'mock';

export interface AppConfig {
  readonly apiUrl: string;
  readonly dataSource: DataSource;
  readonly requestTimeoutMs: number;
  readonly cacheKey: string;
  readonly refreshIntervalMs: number;
}

const apiUrl = (import.meta.env.VITE_API_URL ?? '').trim();

export const appConfig: AppConfig = {
  apiUrl,
  dataSource: apiUrl ? 'apps-script' : 'mock',
  requestTimeoutMs: 15_000,
  cacheKey: 'baby-shower:gifts:v1',
  /** Refresca la lista cada cierto tiempo para reflejar reservas de otros invitados. */
  refreshIntervalMs: 60_000,
};

/** Emoji ilustrativo por categoría cuando un regalo no tiene imagen. */
export const categoryEmoji: Readonly<Record<string, string>> = {
  Paseo: '🛒',
  Higiene: '🛁',
  Ropa: '👶',
  Alimentación: '🍼',
  Dormir: '🌙',
  Juguetes: '🧸',
  Salud: '🩺',
};

export const defaultGiftEmoji = '🎁';
