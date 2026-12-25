import type { TFunction } from "i18next";

/**
 * Colour options are rows in `product_variants`, each tied to its product and
 * labelled by `color`. The frontend only supplies presentation: the swatch fill
 * here, the translated colour names under `colors.*` in the locale files, and
 * the product URL.
 */

/**
 * Swatch fills for the colour words in the catalogue. A colour that isn't here
 * still works — the swatch falls back to a text chip — so adding a colour to
 * the database doesn't require touching this map first.
 *
 * These are approximations of the product photos, not sampled from them.
 */
const SWATCHES: Record<string, string> = {
  black: "#1a1a1a",
  white: "#f2f2f2",
  gray: "#808080",
  navy: "#1f2a44",
  red: "#c42b2b",
  green: "#3f7d3f",
  tan: "#d2b48c",
  lilac: "#c8a2c8",
};

/** The swatch fill for a colour word, or undefined if it has no entry. */
export const swatchFor = (color: string): string | undefined =>
  SWATCHES[color.toLowerCase()];

/**
 * Translated colour name. Falls back to the raw word when a locale has no
 * entry, so a colour added to the database shows up before its translation.
 */
export const colorLabel = (t: TFunction, color: string): string =>
  t(`colors.${color}`, color);

/**
 * The product page URL for one colour. The path names the product, `variant`
 * the colour, so every colour of a product shares one page (and one canonical
 * URL, which drops the query string).
 */
export const productPath = (variant: { slug: string; id: number }) =>
  `/dashboard/products/${variant.slug}?variant=${variant.id}`;

/**
 * "Lever Belt - Green": how a single colour is named wherever it stands alone,
 * on a card, in a page title or a toast, since the name alone is shared by all
 * colours of the product.
 */
export const variantTitle = (
  t: TFunction,
  variant: { name: string; color: string },
): string => `${variant.name} - ${colorLabel(t, variant.color)}`;
