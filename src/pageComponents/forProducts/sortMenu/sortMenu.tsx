import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/componentsShadcn/ui/select";
import { useTranslation } from "react-i18next";

interface SortMenuProps {
  /** The `sort` URL param; empty means the default, best selling. */
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * Best selling is the default order, so it has no `sort` param: shop links
 * without one, old ones included, keep meaning the same thing. Radix Select
 * can't use "" as an item value, hence this stand-in mapped back to "".
 */
const BEST_SELLING = "best-selling";

const SortMenu: React.FC<SortMenuProps> = ({ value, onValueChange }) => {
  const { t } = useTranslation();

  return (
    <Select
      value={value || BEST_SELLING}
      onValueChange={(next) => onValueChange(next === BEST_SELLING ? "" : next)}
    >
      <SelectTrigger className="w-40 2xl:w-48 h-10 2xl:h-12 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm 2xl:text-base text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 shadow-none transition">
        <SelectValue placeholder={t("products.sortBy")} />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        <SelectGroup>
          <SelectItem value={BEST_SELLING}>
            {t("products.bestSelling")}
          </SelectItem>
          <SelectItem value="price-asc">
            {t("products.priceLowHigh")}
          </SelectItem>
          <SelectItem value="price-desc">
            {t("products.priceHighLow")}
          </SelectItem>
          <SelectItem value="name-asc">{t("products.nameAZ")}</SelectItem>
          <SelectItem value="name-desc">{t("products.nameZA")}</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default SortMenu;
