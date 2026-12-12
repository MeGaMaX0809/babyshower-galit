/**
 * Efectos de movimiento sutiles. Principios:
 * - Nunca bloquean la interacción: el contenido es usable aunque la animación no ocurra.
 * - Si el dispositivo pide "reducir movimiento", queda sólo el desvanecido: el
 *   desplazamiento y el desenfoque se anulan en styles/main.css.
 * - Cada tarjeta se anima una sola vez (los refrescos automáticos no la vuelven a animar).
 */

/** Secciones con [data-reveal]: aparecen con fade + leve desenfoque al entrar en pantalla. */
export const setupScrollReveal = (root: ParentNode): void => {
  const targets = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (!('IntersectionObserver' in window)) return;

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

/**
 * Tarjetas de regalos: fade escalonado cuando entran en pantalla, sólo la primera vez.
 * Hasta entonces esperan ocultas (card-wait), para que el efecto no ocurra fuera de la vista.
 */
export const createCardRevealer = () => {
  const STAGGER_MS = 60;
  const MAX_DELAY_MS = 360;
  if (!('IntersectionObserver' in window)) return (): void => {};

  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, index) => {
          const card = entry.target as HTMLElement;
          observer.unobserve(card);
          seen.add(card.dataset.card ?? '');
          card.style.setProperty('--reveal-delay', `${Math.min(index * STAGGER_MS, MAX_DELAY_MS)}ms`);
          card.classList.replace('card-wait', 'card-enter');
        });
    },
    { threshold: 0.08 },
  );

  return (cards: HTMLElement[]): void => {
    // La grilla se redibujó: las tarjetas anteriores ya no existen.
    observer.disconnect();
    for (const card of cards) {
      if (seen.has(card.dataset.card ?? '')) continue;
      card.classList.add('card-wait');
      observer.observe(card);
    }
  };
};

/**
 * Elementos [data-hero-content]: se desvanecen y desenfocan levemente sólo
 * mientras salen por la parte superior de la pantalla (nunca mientras se leen).
 * Usa requestAnimationFrame para no afectar el rendimiento del scroll.
 */
export const setupHeroScrollFade = (root: ParentNode): void => {
  const elements = [...root.querySelectorAll<HTMLElement>('[data-hero-content]')];
  if (elements.length === 0) return;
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
