import { useTranslation } from "react-i18next";
import { colorLabel, swatchFor } from "@/lib/productVariants";

interface ColorSwatchesProps {
  /** Every colour of the product, in swatch order. */
  variants: { id: number; color: string }[];
  selectedId: number;
  onSelect: (variantId: number) => void;
}

/**
 * Colour options for the product being viewed. All colours arrive with the
 * page, so choosing one swaps the page's content in place: no navigation, no
 * request.
 *
 * Renders nothing for a product with a single colour, so it doesn't get a
 * pointless lone swatch.
 */
const ColorSwatches: React.FC<ColorSwatchesProps> = ({
  variants,
  selectedId,
  onSelect,
}) => {
  const { t } = useTranslation();

  if (variants.length < 2) return null;

  const selected = variants.find((v) => v.id === selectedId);

  return (
    <div className="mt-6 2xl:mt-8">
      <p className="text-xs 2xl:text-sm font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
        {t("product.color")}
        {/* align-baseline overrides the global reset in index.css, which sets
            vertical-align: middle on span and lifts it off the baseline of the
            label beside it. */}
        {selected && (
          <span className="ml-2 align-baseline normal-case tracking-normal text-neutral-900 dark:text-white">
            {colorLabel(t, selected.color)}
          </span>
        )}
      </p>

      <ul className="flex flex-wrap items-center gap-3 2xl:gap-4 mt-3">
        {variants.map((variant) => {
          const isCurrent = variant.id === selectedId;
          const fill = swatchFor(variant.color);
          const label = colorLabel(t, variant.color);

          return (
            <li key={variant.id}>
              <button
                type="button"
                onClick={() => onSelect(variant.id)}
                aria-label={label}
                aria-pressed={isCurrent}
                title={label}
                className={`flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
                  fill
                    ? "w-10 h-10 2xl:w-12 2xl:h-12 border border-neutral-300 dark:border-neutral-600"
                    : "px-4 h-10 2xl:h-12 text-sm font-semibold border border-neutral-300 dark:border-neutral-600 text-neutral-900 dark:text-white"
                } ${
                  isCurrent
                    ? "ring-2 ring-offset-2 ring-brand ring-offset-white dark:ring-offset-surface"
                    : "hover:ring-2 hover:ring-offset-2 hover:ring-neutral-400 hover:ring-offset-white dark:hover:ring-offset-surface"
                }`}
                style={fill ? { backgroundColor: fill } : undefined}
              >
                {/* A colour with no swatch entry shows its name instead. */}
                {!fill && label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ColorSwatches;
