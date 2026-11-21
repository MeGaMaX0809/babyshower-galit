/**
 * Guarda la clave del panel en el navegador de quien organiza.
 * - Por defecto en sessionStorage: se borra al cerrar la pestaña.
 * - Con "recordar en este dispositivo": localStorage (sólo en su propio teléfono).
 * Nunca se guarda en el código ni en la URL.
 */
export class AdminSession {
  constructor(private readonly storageKey: string) {}

  load(): string | null {
    return this.read(sessionStorage) ?? this.read(localStorage);
  }

  save(key: string, remember: boolean): void {
    this.clear();
    try {
      (remember ? localStorage : sessionStorage).setItem(this.storageKey, key);
    } catch {
      /* Sin almacenamiento: habrá que ingresar la clave cada vez. */
    }
  }

  clear(): void {
    for (const storage of [sessionStorage, localStorage]) {
      try {
        storage.removeItem(this.storageKey);
      } catch {
        /* ignorar */
      }
    }
  }

  private read(storage: Storage): string | null {
    try {
      return storage.getItem(this.storageKey);
    } catch {
      return null;
    }
  }
}
