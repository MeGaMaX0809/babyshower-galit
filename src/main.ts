import './styles/main.css';
import { appConfig } from './config/app.config';
import { eventConfig } from './config/event.config';
import { toFriendlyMessage } from './domain/errors';
import type { Gift } from './domain/gift';
import { GiftService } from './services/gift-service';
import { LocalStorageCache } from './services/local-cache';
import { createGiftRepository } from './services/repository-factory';
import { createEventDetails } from './ui/components/event-details';
import { createFooter } from './ui/components/footer';
import { GiftSection } from './ui/components/gift-section';
import { createHeader } from './ui/components/header';
import { createHero } from './ui/components/hero';
import { ReservationDialog } from './ui/components/reservation-dialog';
import { query } from './ui/dom';
import { createFormatters } from './ui/format';
import { createCardRevealer, setupHeroScrollFade, setupScrollReveal } from './ui/motion';
import { applyMotionPreference, createMotionToggle } from './ui/motion-preference';
import { createAppStore } from './ui/state';
import { loadDecorativeScene } from './three/load-scene';

/**
 * Composition root: aquí (y sólo aquí) se instancian y conectan las dependencias.
 */
const bootstrap = (): void => {
  applyMotionPreference();
  const root = query(document, '#app');
  const format = createFormatters(eventConfig);
  const store = createAppStore();
  const giftService = new GiftService(
    createGiftRepository(appConfig),
    new LocalStorageCache<Gift[]>(appConfig.cacheKey),
  );

  const loadCatalog = async (): Promise<void> => {
    store.set({ status: 'loading' });
    try {
      const catalog = await giftService.loadCatalog();
      store.set({ status: 'ready', catalog, errorMessage: null });
    } catch (error) {
      store.set({ status: 'error', errorMessage: toFriendlyMessage(error) });
    }
  };

  const dialog = new ReservationDialog({
    reserve: (request, gift) => giftService.reserve(request, gift),
    onCatalogChanged: () => void loadCatalog(),
  });

  const giftSection = new GiftSection({
    store,
    onReserve: (gift) => dialog.open(gift),
    onRetry: () => void loadCatalog(),
    revealCards: createCardRevealer(),
  });

  const main = document.createElement('main');
  const hero = createHero(eventConfig, format);
  const motionToggle = createMotionToggle();
  if (motionToggle) query(hero, '[data-hero-actions]').after(motionToggle);
  main.append(hero, createEventDetails(eventConfig, format), giftSection.element);
  root.append(createHeader(eventConfig), main, createFooter(eventConfig, appConfig.dataSource === 'mock'), dialog.element);

  setupScrollReveal(main);
  setupHeroScrollFade(main);
  void loadCatalog();

  // Refresco periódico sólo con la pestaña visible, para ver reservas de otros invitados.
  const refreshIfIdle = () => {
    if (!document.hidden && !dialog.element.open) void loadCatalog();
  };
  window.setInterval(refreshIfIdle, appConfig.refreshIntervalMs);

  // iPhone suspende las pestañas en segundo plano: al volver, se actualiza la lista si quedó antigua.
  document.addEventListener('visibilitychange', () => {
    const savedAt = store.get().catalog?.savedAt ?? 0;
    if (Date.now() - savedAt > appConfig.refreshIntervalMs) refreshIfIdle();
  });

  loadDecorativeScene(document.querySelector<HTMLCanvasElement>('#scene'));
};

bootstrap();
