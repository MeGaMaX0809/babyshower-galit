import type { EventConfig } from '../config/event.config';

export const createFormatters = (config: EventConfig) => {
  const currency = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency,
    maximumFractionDigits: 0,
  });
  const longDate = new Intl.DateTimeFormat(config.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const time = new Intl.DateTimeFormat(config.locale, { hour: '2-digit', minute: '2-digit', hour12: false });

  return {
    price: (value: number | null): string => (value === null ? '' : currency.format(value)),
    longDate: (date: Date): string => {
      const text = longDate.format(date);
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    time: (date: Date): string => `${time.format(date)} hrs.`,
  };
};

export type Formatters = ReturnType<typeof createFormatters>;
