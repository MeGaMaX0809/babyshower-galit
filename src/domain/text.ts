/** Minúsculas y sin tildes/diéresis/ñ, para comparar texto escrito de cualquier forma. */
export const normalizeText = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
