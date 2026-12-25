import { supabase } from "../supabase";
import { Tables } from "../supabase.types";

/**
 * One row per colour variant, with the shared product fields, the final price
 * and the shared sales and rating already worked out by the `catalog` view.
 *
 * Every column is typed nullable because Postgres can't carry NOT NULL through
 * a view. The underlying columns are NOT NULL except `description`,
 * `image_url`, `discount_percent` and `avg_rating`, so the mappers below
 * cast the rest.
 */
export type CatalogRow = Tables<"catalog">;

export interface ProductFilters {
  search?: string;
  priceRange?: [number, number];
  categories?: string[];
  sortBy?: string;
  page?: number;
  pageSize?: number;
}

export type PaginatedProducts = {
  data: CatalogRow[];
  totalCount: number;
};

/**
 * Wraps a value for a PostgREST `or=(...)` filter. Commas, dots and brackets in
 * the search text would otherwise be read as filter syntax; inside double
 * quotes only `"` and `\` need escaping.
 */
const quoteFilterValue = (value: string) =>
  `"${value.replace(/["\\]/g, "\\$&")}"`;

export const getFilteredProducts = async (
  filters: ProductFilters,
): Promise<PaginatedProducts> => {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 9;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from("catalog").select("*", { count: "exact" });

  if (filters.search) {
    // The colour is no longer part of the name ("Lever Belt" + "black"), so
    // it is searched separately. Colour words are English, as stored.
    const term = quoteFilterValue(`%${filters.search}%`);
    query = query.or(`name.ilike.${term},color.ilike.${term}`);
  }

  if (filters.priceRange) {
    query = query
      .gte("final_price", filters.priceRange[0])
      .lte("final_price", filters.priceRange[1]);
  }

  if (filters.categories && filters.categories.length > 0) {
    query = query.in("category", filters.categories);
  }

  switch (filters.sortBy) {
    case "price-asc":
      query = query.order("final_price", { ascending: true });
      break;
    case "price-desc":
      query = query.order("final_price", { ascending: false });
      break;
    case "name-asc":
      query = query.order("name", { ascending: true });
      break;
    case "name-desc":
      query = query.order("name", { ascending: false });
      break;
    default:
      // No sort chosen means best selling, per colour.
      query = query.order("variant_sales", { ascending: false });
  }

  // Tiebreaker for every sort: without a unique last key, rows with equal
  // values (two colours at the same price) can swap between page requests and
  // be shown twice or skipped.
  query = query.order("variant_id", { ascending: true });

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return { data: data ?? [], totalCount: count ?? 0 };
};

export const mapSingleCatalogData = (row: CatalogRow) => ({
  /** The variant id: what a card links to and what goes in the cart. */
  id: row.variant_id as number,
  product_id: row.product_id as number,
  slug: row.slug as string,
  name: row.name as string,
  color: row.color as string,
  category: row.category as string,
  description: row.description ?? "",
  image_url: row.image_url ?? [],
  /** What the customer pays: the discounted price when a discount is active. */
  price: row.final_price as number,
  /** The undiscounted product price, shown struck through during a discount. */
  full_price: row.price as number,
  discount_active: row.discount_active ?? false,
  discount_percent: row.discount_percent,
  /** Shared by all colours of the product. */
  product_sales: row.product_sales ?? 0,
  avgRating: row.avg_rating,
  review_count: row.review_count ?? 0,
  created_at: row.created_at as string,
});

export const mapCatalogData = (rows: CatalogRow[]) =>
  rows.map(mapSingleCatalogData);

export type MappedProduct = ReturnType<typeof mapSingleCatalogData>;

/** A single colour variant, by its id (the id in today's product URLs). */
export const getSingleProduct = async (variantId: string) => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .eq("variant_id", Number(variantId))
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

/**
 * Every colour of one product, in swatch order: all a product page needs, in
 * one request, so changing colour never has to wait for the network.
 */
export const getProductBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .eq("slug", slug)
    .order("position");

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

/** Specific colours by variant id, e.g. what's in the cart. Order not kept. */
export const getVariantsByIds = async (ids: number[]) => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .in("variant_id", ids);

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getProductListWithCategory = async (
  productType: string | undefined,
) => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .ilike("category", productType || "")
    .order("variant_id");

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const RELATED_LIMIT = 6;

/**
 * Up to six colours of other products, best-selling first. Every category now
 * holds one product, so "related" means the rest of the catalogue rather than
 * the same category.
 */
export const getRelatedProducts = async (productId: number) => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .neq("product_id", productId)
    .order("variant_sales", { ascending: false })
    .order("variant_id")
    .limit(RELATED_LIMIT);

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

/** Ranked per colour, so the row mixes products instead of showing one item's colours. */
export const getProductListBestSelling = async () => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .order("variant_sales", { ascending: false })
    .order("variant_id")
    .limit(5);

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getProductListWorstSelling = async () => {
  const { data, error } = await supabase
    .from("catalog")
    .select("*")
    .order("variant_sales", { ascending: true })
    .order("variant_id")
    .limit(5);

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
