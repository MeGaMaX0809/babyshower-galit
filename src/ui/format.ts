import type { EventConfig } from '../config/event.config';

export const createFormatters = (config: EventConfig) => {
  const longDate = new Intl.DateTimeFormat(config.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: config.timeZone,
  });
  const time = new Intl.DateTimeFormat(config.locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: config.timeZone,
  });

  return {
    longDate: (date: Date): string => {
      const text = longDate.format(date);
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    time: (date: Date): string => `${time.format(date)} hrs.`,
  };
};

export type Formatters = ReturnType<typeof createFormatters>;
