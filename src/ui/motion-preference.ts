import { html, toElement } from './dom';

/**
 * Animaciones de la página. Por defecto se respeta el ajuste "reducir movimiento"
 * del dispositivo, pero la persona puede activarlas sólo aquí con un botón.
 */
const STORAGE_KEY = 'baby-shower:motion';

const systemReducesMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const enabledByVisitor = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
};

export const isMotionReduced = (): boolean => systemReducesMotion() && !enabledByVisitor();

/** Marca <html data-motion>, que es lo que leen los estilos. Llamar antes de dibujar la página. */
export const applyMotionPreference = (): void => {
  document.documentElement.dataset.motion = isMotionReduced() ? 'reduced' : 'full';
};

/** Botón para activarlas o detenerlas. Sólo existe si el dispositivo pide reducir movimiento. */
export const createMotionToggle = (): HTMLElement | null => {
  if (!systemReducesMotion()) return null;
  const reduced = isMotionReduced();
  const button = toElement<HTMLButtonElement>(html`
    <button type="button" data-motion-toggle
      class="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold text-berry-600 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-berry-300">
      ${reduced ? '✨ Activar animaciones' : 'Detener animaciones'}
    </button>
  `);
  button.addEventListener('click', () => {
    try {
      if (reduced) localStorage.setItem(STORAGE_KEY, 'on');
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      return; // Sin almacenamiento no hay cómo recordarlo.
    }
    window.location.reload();
  });
  return button;
};
