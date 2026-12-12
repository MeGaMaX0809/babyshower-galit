/** Utilidades mínimas de DOM. Todo valor interpolado se escapa por defecto (prevención XSS). */

export class SafeHtml {
  constructor(readonly value: string) {}
  toString(): string {
    return this.value;
  }
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);

/** Marca un fragmento como HTML confiable (sólo para markup generado por la propia app). */
export const raw = (value: string): SafeHtml => new SafeHtml(value);

const stringify = (value: unknown): string => {
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(stringify).join('');
  if (value === null || value === undefined || value === false) return '';
  return escapeHtml(value);
};

/** Template tag: html`<p>${texto}</p>` → SafeHtml con los valores escapados. */
export const html = (strings: TemplateStringsArray, ...values: unknown[]): SafeHtml =>
  new SafeHtml(strings.reduce((acc, part, i) => acc + part + (i < values.length ? stringify(values[i]) : ''), ''));

export const toElement = <T extends HTMLElement = HTMLElement>(markup: SafeHtml): T => {
  const template = document.createElement('template');
  template.innerHTML = markup.value.trim();
  const element = template.content.firstElementChild;
  if (!element) throw new Error('El template no produjo ningún elemento');
  return element as T;
};

export const query = <T extends Element = HTMLElement>(root: ParentNode, selector: string): T => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`No se encontró el elemento ${selector}`);
  return element;
};

/**
 * Limpia un enlace escrito a mano en la hoja. Devuelve '' si no es utilizable.
 * - Sólo permite http(s): descarta javascript:, data:, etc.
 * - Completa "https://" si falta (ej. "www.tienda.cl/producto").
 * - Acepta rutas del propio sitio (ej. "/regalos/cuna.jpg").
 */
export const safeUrl = (url: string): string => {
  const text = url.trim();
  if (!text) return '';
  if (/^\/(?!\/)/.test(text)) return text;
  const hasScheme = /^https?:\/\//i.test(text);
  try {
    const parsed = new URL(hasScheme ? text : `https://${text}`);
    // Sin esquema, se exige un dominio con punto para no convertir texto suelto en enlace.
    return hasScheme || parsed.hostname.includes('.') ? parsed.toString() : '';
  } catch {
    return '';
  }
};
