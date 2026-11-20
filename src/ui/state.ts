import type { GiftFilter } from '../domain/gift';
import type { Catalog } from '../services/gift-service';
import { Store } from './store';

export type LoadStatus = 'loading' | 'ready' | 'error';

export interface AppState {
  readonly status: LoadStatus;
  readonly catalog: Catalog | null;
  readonly filter: GiftFilter;
  readonly errorMessage: string | null;
}

export const createAppStore = () =>
  new Store<AppState>({
    status: 'loading',
    catalog: null,
    filter: { category: null, onlyAvailable: false },
    errorMessage: null,
  });

export type AppStore = ReturnType<typeof createAppStore>;
