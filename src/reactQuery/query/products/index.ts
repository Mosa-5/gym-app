import {
  getFilteredProducts,
  getProductListBestSelling,
  getProductListWithCategory,
  getProductListWorstSelling,
  getProductBySlug,
  getRelatedProducts,
  getSingleProduct,
  getVariantsByIds,
  CatalogRow,
  mapCatalogData,
  MappedProduct,
  PaginatedProducts,
  ProductFilters,
} from "@/supabase/products";
import {
  keepPreviousData,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from "@tanstack/react-query";

export const useGetFilteredProducts = <T = PaginatedProducts>({
  queryOptions,
  filters,
}: {
  queryOptions?: Omit<UseQueryOptions<PaginatedProducts, Error, T>, "queryKey">;
  filters: ProductFilters;
}): UseQueryResult<T, Error> => {
  return useQuery<PaginatedProducts, Error, T>({
    queryKey: [
      "filteredProducts",
      filters.search,
      filters.priceRange,
      filters.categories,
      filters.sortBy,
      filters.page,
    ],
    queryFn: () => getFilteredProducts(filters),
    staleTime: 30 * 1000,
    ...queryOptions,
  });
};

export const useGetProductListWithCategory = <T = CatalogRow[]>(
  {
    queryOptions,
  }: {
    queryOptions?: Omit<UseQueryOptions<CatalogRow[], Error, T>, "queryKey">;
  } = {},
  productType: string | undefined,
): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow[], Error, T>({
    queryKey: ["productsWithCategory", productType],
    queryFn: () => {
      return getProductListWithCategory(productType);
    },
    staleTime: 60 * 1000,
    // Without this the query fires with `productType: undefined`, which sends
    // `category=ilike.` and matches nothing. The carousel components call all
    // three product hooks unconditionally and pick one by `carouselType`, so on
    // the home page that was a wasted round trip per carousel; on the product
    // page it fired once before the product (and therefore its category) had
    // even loaded.
    enabled: !!productType,
    ...queryOptions,
  });
};

export const useGetProductListWithBestSelling = <T = CatalogRow[]>({
  queryOptions,
}: {
  queryOptions?: Omit<UseQueryOptions<CatalogRow[], Error, T>, "queryKey">;
} = {}): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow[], Error, T>({
    queryKey: ["bestSellingProducts"],
    queryFn: getProductListBestSelling,
    staleTime: 60 * 1000,
    ...queryOptions,
  });
};

export const useGetProductListWithWorstSelling = <T = CatalogRow[]>({
  queryOptions,
}: {
  queryOptions?: Omit<UseQueryOptions<CatalogRow[], Error, T>, "queryKey">;
} = {}): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow[], Error, T>({
    queryKey: ["worstSellingProducts"],
    queryFn: getProductListWorstSelling,
    staleTime: 60 * 1000,
    ...queryOptions,
  });
};

export const useGetRelatedProducts = <T = CatalogRow[]>(
  {
    queryOptions,
  }: {
    queryOptions?: Omit<UseQueryOptions<CatalogRow[], Error, T>, "queryKey">;
  } = {},
  productId: number | undefined,
): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow[], Error, T>({
    queryKey: ["relatedProducts", productId],
    queryFn: () => getRelatedProducts(productId as number),
    // The carousel calls every product hook and picks one by `carouselType`,
    // so this stays idle on the pages that aren't showing related products.
    enabled: productId !== undefined,
    staleTime: 60 * 1000,
    ...queryOptions,
  });
};

export const useGetProductBySlug = <T = CatalogRow[]>(
  {
    queryOptions,
  }: {
    queryOptions?: Omit<UseQueryOptions<CatalogRow[], Error, T>, "queryKey">;
  } = {},
  slug: string | undefined,
): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow[], Error, T>({
    queryKey: ["productBySlug", slug],
    queryFn: () => getProductBySlug(slug as string),
    enabled: !!slug,
    staleTime: 60 * 1000,
    ...queryOptions,
  });
};

export const useGetSingleProduct = <T>(
  {
    queryOptions,
  }: {
    queryOptions?: Omit<UseQueryOptions<CatalogRow, Error, T>, "queryKey">;
  } = {},
  id: string | undefined,
): UseQueryResult<T, Error> => {
  return useQuery<CatalogRow, Error, T>({
    queryKey: ["singleProduct", id],
    queryFn: () => {
      if (!id) {
        throw new Error("Variant ID is undefined");
      }
      return getSingleProduct(id);
    },
    ...queryOptions,
  });
};

/**
 * Catalogue rows for the given colours. The key uses the sorted ids, so
 * changing a quantity or the cart's order doesn't refetch; adding a colour
 * does, and keeps showing the previous rows meanwhile instead of emptying.
 */
export const useGetVariantsByIds = (
  ids: number[],
): UseQueryResult<MappedProduct[], Error> => {
  const key = [...ids].sort((a, b) => a - b);

  return useQuery<CatalogRow[], Error, MappedProduct[]>({
    queryKey: ["variantsByIds", key],
    queryFn: () => getVariantsByIds(key),
    select: mapCatalogData,
    enabled: key.length > 0,
    placeholderData: keepPreviousData,
  });
};
