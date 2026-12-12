import { isMotionReduced } from '../ui/motion-preference';

/** Carga diferida de Three.js: no bloquea el render inicial ni la lista de regalos. */
const supportsWebGL = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

export const loadDecorativeScene = (canvas: HTMLCanvasElement | null): void => {
  if (!canvas || !supportsWebGL()) return;
  const reducedMotion = isMotionReduced();

  const start = () =>
    import('./garden-scene')
      .then(({ startGardenScene }) => startGardenScene(canvas, reducedMotion))
      .catch((error) => console.warn('Escena 3D desactivada:', error));

  if ('requestIdleCallback' in window) window.requestIdleCallback(() => void start(), { timeout: 2000 });
  else setTimeout(() => void start(), 300);
};
