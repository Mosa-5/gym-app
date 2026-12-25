import { addToWishlist, deleteFromWishlist } from "@/supabase/wishlist";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useAddToWishlist = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void, // Updated to reflect the `void` return type of `mutationFn`
    Error,
    { userId: string | undefined; variantId: number | undefined }
  >({
    mutationKey: ["addToWishlist"],
    mutationFn: addToWishlist,

    // Updated to use the void-returning function
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ["wishlist", userId],
        exact: true,
      });
    },
    onError: () => {},
  });
};

export const useDeleteWishlistItem = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      userId: string;
      variantId: number;
    }
  >({
    mutationKey: ["deleteWishlistItem"],
    mutationFn: deleteFromWishlist,

    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({
        queryKey: ["wishlist", userId],
        exact: true,
      });
    },

    onError: () => {},
  });
};
