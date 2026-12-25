import { useCartContext } from "@/context/cart/hooks/useCartContext";
import { placeOrder } from "@/supabase/order";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const usePlaceOrder = () => {
  const { clearCart } = useCartContext();
  const queryClient = useQueryClient();

  return useMutation<
    number,
    Error,
    {
      /** Only for refreshing that user's order list afterwards. */
      userId: string | undefined;
      items: { variantId: number; quantity: number }[];
    }
  >({
    mutationKey: ["placeOrder"],
    mutationFn: ({ items }) => placeOrder({ items }),

    onSuccess: (_, { userId }) => {
      clearCart();
      queryClient.invalidateQueries({
        queryKey: ["orders", userId],
        exact: true, // Ensures only the exact query is invalidated
      });
    },
    onError: () => {},
  });
};
