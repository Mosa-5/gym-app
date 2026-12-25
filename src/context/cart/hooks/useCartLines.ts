import { useGetVariantsByIds } from "@/reactQuery/query/products";
import type { MappedProduct } from "@/supabase/products";
import { useCartContext } from "./useCartContext";

export type CartLine = MappedProduct & { quantity: number };

/**
 * The cart joined with current catalogue data: one request for all its
 * colours, in cart order. An item whose colour no longer exists is left out
 * of the lines and the total.
 */
export const useCartLines = () => {
  const { cart } = useCartContext();
  const { data: variants = [], isPending } = useGetVariantsByIds(
    cart.map((item) => item.id),
  );

  const byId = new Map(variants.map((variant) => [variant.id, variant]));
  const lines: CartLine[] = cart.flatMap((item) => {
    const variant = byId.get(item.id);
    return variant ? [{ ...variant, quantity: item.quantity }] : [];
  });

  return {
    lines,
    totalCost: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    totalItems: lines.reduce((sum, line) => sum + line.quantity, 0),
    // An empty cart has nothing to wait for; the query is disabled then.
    isLoading: cart.length > 0 && isPending,
  };
};
