/** Caché clave/valor tolerante a fallos (modo incógnito, almacenamiento bloqueado, etc.). */
export interface Cache<T> {
  read(): { value: T; savedAt: number } | null;
  write(value: T): void;
}

export class LocalStorageCache<T> implements Cache<T> {
  constructor(private readonly key: string) {}

  read(): { value: T; savedAt: number } | null {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? (JSON.parse(raw) as { value: T; savedAt: number }) : null;
    } catch {
      return null;
    }
  }

  write(value: T): void {
    try {
      localStorage.setItem(this.key, JSON.stringify({ value, savedAt: Date.now() }));
    } catch {
      /* Sin almacenamiento disponible: la app sigue funcionando sin caché. */
    }
  }
}
