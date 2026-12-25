import { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CarouselForPages from "@/pageComponents/forHome/carouselMain/carousel";
import ReviewList from "@/pageComponents/forSingleProductPage/comments/comments";
import ProductDetail from "@/pageComponents/forSingleProductPage/productDetail/productDetail";
import { Loader } from "@/pageComponents/loader/loader";
import NotFound from "@/pages/notFoundPage";
import { useGetProductBySlug } from "@/reactQuery/query/products";
import { mapCatalogData } from "@/supabase/products";
import { useDocumentMeta } from "@/convenienceTools/useDocumentMeta";
import { colorLabel } from "@/lib/productVariants";

/**
 * /dashboard/products/:slug?variant=:id
 *
 * The path names the product, `?variant=` the colour. Every colour arrives in
 * one request, so changing colour only rewrites the query string: no
 * navigation, no refetch.
 */
const SingleProductPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    data: variants = [],
    isLoading,
    isError,
  } = useGetProductBySlug({ queryOptions: { select: mapCatalogData } }, slug);

  const requestedId = Number(searchParams.get("variant"));
  // A missing or unknown ?variant= shows the first colour (the best seller).
  const variant = variants.find((v) => v.id === requestedId) ?? variants[0];

  // Replace, not push: a colour change isn't a page the visitor went to, so
  // Back should leave the product rather than step through every swatch.
  // Built from the current params so ?lang= survives.
  const selectVariant = (variantId: number) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("variant", String(variantId));
        return next;
      },
      { replace: true },
    );

  // Make the URL name the colour on screen when it didn't, so a copied link
  // or a refresh opens the same colour.
  useEffect(() => {
    if (variant && variant.id !== requestedId) selectVariant(variant.id);
    // selectVariant is a new function every render; only a change of the shown
    // or requested colour should re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant?.id, requestedId]);

  const title = variant
    ? `${variant.name} - ${colorLabel(t, variant.color)}`
    : undefined;

  // Left undefined while loading so the tab shows the site default rather than
  // "undefined | GymGear"; it fills in once the product arrives. The canonical
  // URL is the bare path, so all colours share one.
  useDocumentMeta({
    title,
    description: variant
      ? t("seo.productDescription", {
          name: title,
          price: `$${variant.price.toFixed(2)}`,
        })
      : undefined,
  });

  if (isLoading) return <Loader />;
  // A failed request is not a missing product, so it doesn't claim a 404.
  if (isError) return null;
  if (!variant) return <NotFound />;

  return (
    <>
      <ProductDetail
        product={variant}
        variants={variants}
        onSelectVariant={selectVariant}
      />
      <CarouselForPages
        currentProductId={variant.product_id}
        headerText={t("common.youMayAlsoLike")}
        carouselType="category"
      />
      <ReviewList productId={variant.product_id} />
    </>
  );
};

export default SingleProductPage;
