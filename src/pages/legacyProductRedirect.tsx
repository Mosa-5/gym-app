import { Navigate, useParams } from "react-router-dom";
import { Loader } from "@/pageComponents/loader/loader";
import NotFound from "@/pages/notFoundPage";
import { useGetSingleProduct } from "@/reactQuery/query/products";
import { mapSingleCatalogData } from "@/supabase/products";
import { productPath } from "@/lib/productVariants";

/**
 * /dashboard/productDetail/:id, the URL every product had before variants.
 *
 * The id there is a variant id (each colour was its own product, and variants
 * kept those ids), so old links, bookmarks and the links inside past orders
 * still land on the right colour.
 */
const LegacyProductRedirect: React.FC = () => {
  const { id } = useParams();

  const { data: variant, isLoading } = useGetSingleProduct(
    {
      queryOptions: {
        select: mapSingleCatalogData,
        enabled: !!id,
        // An unknown id is a definite answer, not a flaky request: without
        // this, React Query would retry three times before showing the 404.
        retry: false,
      },
    },
    id,
  );

  if (isLoading) return <Loader />;
  if (!variant) return <NotFound />;

  return <Navigate to={productPath(variant)} replace />;
};

export default LegacyProductRedirect;
