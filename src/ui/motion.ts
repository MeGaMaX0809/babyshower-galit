/**
 * Efectos de movimiento sutiles. Principios:
 * - Nunca bloquean la interacción: el contenido es usable aunque la animación no ocurra.
 * - Se desactivan por completo si el dispositivo pide "reducir movimiento".
 * - Cada tarjeta se anima una sola vez (los refrescos automáticos no la vuelven a animar).
 */
export interface MotionOptions {
  readonly reducedMotion: boolean;
}

const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Secciones con [data-reveal]: aparecen con fade + leve desenfoque al entrar en pantalla. */
export const setupScrollReveal = (root: ParentNode, options: MotionOptions = { reducedMotion: prefersReducedMotion() }): void => {
  const targets = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (options.reducedMotion || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );

  for (const target of targets) {
    target.classList.add('reveal');
    observer.observe(target);
  }
};

/** Tarjetas de regalos: fade escalonado sólo la primera vez que se muestran. */
export const createCardRevealer = (options: MotionOptions = { reducedMotion: prefersReducedMotion() }) => {
  const seen = new Set<string>();
  const STAGGER_MS = 60;
  const MAX_DELAY_MS = 360;

  return (cards: HTMLElement[]): void => {
    let index = 0;
    for (const card of cards) {
      const id = card.dataset.card ?? '';
      if (seen.has(id)) continue;
      seen.add(id);
      if (options.reducedMotion) continue;
      card.style.setProperty('--reveal-delay', `${Math.min(index * STAGGER_MS, MAX_DELAY_MS)}ms`);
      card.classList.add('card-enter');
      index++;
    }
  };
};

/**
 * Elementos [data-hero-content]: se desvanecen y desenfocan levemente sólo
 * mientras salen por la parte superior de la pantalla (nunca mientras se leen).
 * Usa requestAnimationFrame para no afectar el rendimiento del scroll.
 */
export const setupHeroScrollFade = (root: ParentNode, options: MotionOptions = { reducedMotion: prefersReducedMotion() }): void => {
  const elements = [...root.querySelectorAll<HTMLElement>('[data-hero-content]')];
  if (options.reducedMotion || elements.length === 0) return;
  let ticking = false;

  const update = () => {
    ticking = false;
    for (const element of elements) {
      const { top, height } = element.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / height));
      element.style.setProperty('--hero-fade', progress.toFixed(3));
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
};
