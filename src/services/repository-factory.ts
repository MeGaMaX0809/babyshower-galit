import type { AppConfig } from '../config/app.config';
import { AppsScriptAdminRepository, MockAdminRepository, type AdminRepository } from './admin-repository';
import { AppsScriptClient } from './apps-script-client';
import { AppsScriptGiftRepository } from './apps-script-gift-repository';
import type { GiftRepository } from './gift-repository';
import { MockGiftRepository } from './mock-gift-repository';

/** Único punto donde se decide qué implementación de datos usar (Open/Closed). */
const createClient = (config: AppConfig) => new AppsScriptClient(config.apiUrl, config.requestTimeoutMs);

export const createGiftRepository = (config: AppConfig): GiftRepository => {
  switch (config.dataSource) {
    case 'apps-script':
      return new AppsScriptGiftRepository(createClient(config));
    case 'mock':
      return new MockGiftRepository();
  }
};

export const createAdminRepository = (config: AppConfig): AdminRepository => {
  switch (config.dataSource) {
    case 'apps-script':
      return new AppsScriptAdminRepository(createClient(config));
    case 'mock':
      return new MockAdminRepository();
  }
};
