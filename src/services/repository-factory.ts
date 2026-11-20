import type { AppConfig } from '../config/app.config';
import { AppsScriptGiftRepository } from './apps-script-gift-repository';
import type { GiftRepository } from './gift-repository';
import { MockGiftRepository } from './mock-gift-repository';

/** Único punto donde se decide qué implementación de datos usar (Open/Closed). */
export const createGiftRepository = (config: AppConfig): GiftRepository => {
  switch (config.dataSource) {
    case 'apps-script':
      return new AppsScriptGiftRepository(config.apiUrl, config.requestTimeoutMs);
    case 'mock':
      return new MockGiftRepository();
  }
};
