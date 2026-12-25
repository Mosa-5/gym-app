import { mapSingleCatalogData, type CatalogRow } from "@/supabase/products";

/**
 * A catalogue row as the `catalog` view returns it, mapped the way the app
 * maps it. Defaults are the seed's black lever belt (variant 18).
 */
export const variant = (overrides: Partial<CatalogRow> = {}) =>
  mapSingleCatalogData({
    variant_id: 18,
    product_id: 1,
    slug: "lever-belt",
    name: "Lever Belt",
    color: "black",
    category: "lever-belts",
    description: "10mm lever belt.",
    image_url: ["https://example.test/belt-black-main.webp"],
    price: 55,
    final_price: 55,
    discount_active: false,
    discount_percent: null,
    position: 0,
    variant_sales: 400,
    product_sales: 1225,
    avg_rating: 4.5,
    review_count: 2,
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  });

/** The seed's lever belt colours, in swatch order. Navy is 20% off. */
export const leverBelt = () => [
  variant(),
  variant({
    variant_id: 20,
    color: "navy",
    position: 1,
    image_url: ["https://example.test/belt-navy-main.webp"],
    final_price: 44,
    discount_active: true,
    discount_percent: 20,
  }),
  variant({
    variant_id: 17,
    color: "green",
    position: 4,
    image_url: ["https://example.test/belt-green-main.webp"],
  }),
];
