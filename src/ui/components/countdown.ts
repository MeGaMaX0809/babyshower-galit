import { html } from '../dom';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const timeLeftUntil = (target: Date, now: Date = new Date()): TimeLeft | null => {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
};

const unit = (value: number, label: string) => html`
  <div class="card flex w-20 flex-col items-center py-4 sm:w-28">
    <span class="font-display text-3xl text-berry-500 tabular-nums sm:text-5xl">${String(value).padStart(2, '0')}</span>
    <span class="mt-1 text-xs font-semibold tracking-wider text-ink-soft uppercase sm:text-sm">${label}</span>
  </div>
`;

/** Cuenta regresiva hasta el evento. Se actualiza cada segundo. */
export const mountCountdown = (container: HTMLElement, target: Date): (() => void) => {
  container.setAttribute('aria-live', 'off');

  const render = () => {
    const left = timeLeftUntil(target);
    container.innerHTML = left
      ? html`<div class="flex justify-center gap-2 sm:gap-4">
          ${unit(left.days, 'días')}${unit(left.hours, 'horas')}${unit(left.minutes, 'min')}${unit(left.seconds, 'seg')}
        </div>`.value
      : html`<p class="text-center font-display text-3xl text-berry-500">¡Llegó el gran día! 🍓</p>`.value;
    return left !== null;
  };

  render();
  const timer = window.setInterval(() => {
    if (!render()) window.clearInterval(timer);
  }, 1000);
  return () => window.clearInterval(timer);
};
