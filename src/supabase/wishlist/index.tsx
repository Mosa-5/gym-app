import { supabase } from "../supabase";

export const getWishlistedProducts = async (
  userId: string | undefined,
): Promise<WishlistItem[]> => {
  if (!userId) {
    throw new Error("User ID is required to fetch wishlisted products.");
  }

  // Through `catalog` rather than the tables, so the price shown is the final
  // one, discount included. The hint names the foreign key because
  // wishlist.variant_id reaches both product_variants and the view built on it.
  const { data, error } = await supabase
    .from("wishlist")
    .select(
      `
      id,
      user_id,
      product:catalog!wishlist_variant_id_fkey (
        variant_id,
        slug,
        name,
        color,
        description,
        created_at,
        final_price,
        category,
        image_url
      )
    `,
    )
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return (data as WishlistItem[]) || [];
};

export type WishlistItem = {
  id: number;
  user_id: string | null;
  product: {
    variant_id: number;
    slug: string | null;
    name: string | null;
    color: string | null;
    description: string | null;
    created_at: string | null;
    final_price: number | null;
    category: string | null;
    image_url: string[] | null;
  };
};

export const mapWishlistItemData = (datalist: WishlistItem[]) => {
  return datalist.map((data) => ({
    id: data.id,
    user_id: data.user_id || "",
    product: {
      /** The variant id: the wishlist saves the exact colour. */
      id: data.product.variant_id,
      slug: data.product.slug || "",
      name: data.product.name || "",
      color: data.product.color || "",
      description: data.product.description || "",
      created_at: data.product.created_at || "",
      price: data.product.final_price ?? 0,
      category: data.product.category || "",
      image_url: data.product.image_url || [""],
    },
  }));
};

export const addToWishlist = async ({
  userId,
  variantId,
}: {
  userId: string | undefined;
  variantId: number | undefined;
}): Promise<void> => {
  if (!userId || !variantId) {
    throw new Error(
      "User ID and variant ID are required to add to the wishlist.",
    );
  }

  const { error } = await supabase
    .from("wishlist")
    .insert([{ user_id: userId, variant_id: variantId }]);

  if (error) {
    throw new Error(error.message);
  }
};

export const deleteFromWishlist = async ({
  userId,
  variantId,
}: {
  userId: string | undefined;
  variantId: number | undefined;
}): Promise<void> => {
  if (!userId || !variantId) {
    throw new Error(
      "User ID and variant ID are required to delete from the wishlist.",
    );
  }

  const { error } = await supabase
    .from("wishlist")
    .delete()
    .eq("user_id", userId)
    .eq("variant_id", variantId);

  if (error) {
    throw new Error(error.message);
  }
};
