import {
  defaultIllustration,
  illustrationByCategory,
  illustrationRules,
  type IllustrationKind,
  type IllustrationRule,
} from '../../config/illustrations.config';

/** Minúsculas y sin tildes/diéresis/ñ, para comparar texto escrito de cualquier forma. */
export const normalizeText = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

interface Describable {
  readonly name: string;
  readonly description: string;
  readonly category: string;
}

export const resolveIllustration = (
  gift: Describable,
  rules: readonly IllustrationRule[] = illustrationRules,
): IllustrationKind => {
  const text = normalizeText(`${gift.name} ${gift.description}`);
  const match = rules.find((rule) => rule.keywords.some((keyword) => text.includes(keyword)));
  if (match) return match.kind;
  return illustrationByCategory[normalizeText(gift.category)] ?? defaultIllustration;
};
