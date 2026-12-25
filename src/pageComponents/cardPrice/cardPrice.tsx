import type { MappedProduct } from "@/supabase/products";

interface CardPriceProps {
  product: Pick<MappedProduct, "price" | "full_price" | "discount_active">;
  /** Size classes for the final price. */
  className: string;
}

/**
 * Price on a product card, which sits on a red or dark background, so the
 * final price stays white (brand red would vanish on the red cards).
 *
 * During a discount the full price goes on a small struck-through line above:
 * beside the final price it collided with the star rating, as the row has no
 * room for three items. The line is reserved on every card (invisible when
 * there's no discount) so discounted and regular cards keep the same height.
 */
const CardPrice: React.FC<CardPriceProps> = ({ product, className }) => (
  <p className="flex flex-col leading-none">
    <span
      aria-hidden={!product.discount_active}
      className={`text-xs 2xl:text-sm font-semibold text-white/50 line-through ${
        product.discount_active ? "" : "invisible"
      }`}
    >
      ${product.full_price.toFixed(2)}
    </span>
    <span className={`font-black text-white ${className}`}>
      ${product.price.toFixed(2)}
    </span>
  </p>
);

export default CardPrice;
