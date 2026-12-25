import { lazy, Suspense, useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import DashboardLayout from "./layouts/dashboardLayout";
import AuthGuardLogIn from "./pageComponents/route-guards/auth/forSignIn";
import AuthGuardLogOut from "./pageComponents/route-guards/auth/forSignOut";
import AuthLayout from "./layouts/authLayout";
import { Loader } from "./pageComponents/loader/loader";
import { useAuthContext } from "./context/auth/hooks/useAuthContext";
import { supabase } from "./supabase/supabase";
import ScrollToTop from "./convenienceTools/scrollTop";
import { useTranslation } from "react-i18next";

// Home is the landing route ("/" redirects here), so lazy-loading it only buys a
// guaranteed extra round trip before anything can render. Static import.
import Main from "./pages/mainPage";

// The toast renderer isn't needed for first paint. Lazy() still starts fetching
// during the first render, so it mounts long before a click can fire a toast —
// it just no longer sits in the render-blocking initial chunk.
const Toaster = lazy(() =>
  import("./componentsShadcn/ui/sonner").then((m) => ({ default: m.Toaster })),
);

const LogIn = lazy(() => import("./pageComponents/logIn/logIn"));
const Register = lazy(() => import("./pageComponents/register/register"));
const Products = lazy(() => import("./pages/productsPage"));
const ProductDetail = lazy(() => import("./pages/singleProductPage"));
const LegacyProductRedirect = lazy(
  () => import("./pages/legacyProductRedirect"),
);
const CartPage = lazy(() => import("./pages/cartPage"));
const Profile = lazy(() => import("./pages/profilePage"));
const OrderDetail = lazy(
  () => import("./pageComponents/orderDetail/orderDetail"),
);
const About = lazy(() => import("./pages/aboutPage"));
const NotFound = lazy(() => import("./pages/notFoundPage"));

const App: React.FC = () => {
  const { handleSetUser } = useAuthContext();
  const { i18n } = useTranslation();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (location.pathname === "/" || searchParams.get("lang")) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("lang", i18n.language);
        return next;
      },
      { replace: true },
    );
  }, [location.pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        handleSetUser({
          id: session.user.id,
          email: session.user.email,
          token: session.access_token,
        });
      } else {
        handleSetUser(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        handleSetUser({
          id: session.user.id,
          email: session.user.email,
          token: session.access_token,
        });
      } else {
        handleSetUser(null);
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={null}>
        <Toaster richColors position="bottom-right" />
      </Suspense>
      <Routes>
        <Route path="/" element={<Navigate to="dashboard/main" replace />} />

        <Route path="dashboard" element={<DashboardLayout />}>
          <Route path="main" element={<Main />} />
          <Route
            path="products"
            element={
              <Suspense fallback={<Loader />}>
                <Products />
              </Suspense>
            }
          />
          <Route
            path="products/:slug"
            element={
              <Suspense fallback={<Loader />}>
                <ProductDetail />
              </Suspense>
            }
          />
          {/* Pre-variants product URLs: :id is a variant id. */}
          <Route
            path="productDetail/:id"
            element={
              <Suspense fallback={<Loader />}>
                <LegacyProductRedirect />
              </Suspense>
            }
          />
          <Route
            path="cartPage"
            element={
              <Suspense fallback={<Loader />}>
                <CartPage />
              </Suspense>
            }
          />
          <Route
            path="profilePage"
            element={
              <AuthGuardLogOut>
                <Suspense fallback={<Loader />}>
                  <Profile />
                </Suspense>
              </AuthGuardLogOut>
            }
          />
          <Route
            path="about"
            element={
              <Suspense fallback={<Loader />}>
                <About />
              </Suspense>
            }
          />
          <Route
            path="orders/:OrderId"
            element={
              <Suspense fallback={<Loader />}>
                <OrderDetail />
              </Suspense>
            }
          />
        </Route>

        <Route
          path="/auth"
          element={
            <AuthGuardLogIn>
              <AuthLayout />
            </AuthGuardLogIn>
          }
        >
          <Route
            path="signIn"
            element={
              <Suspense fallback={<Loader />}>
                <LogIn />
              </Suspense>
            }
          />
          <Route
            path="register"
            element={
              <Suspense fallback={<Loader />}>
                <Register />
              </Suspense>
            }
          />
        </Route>
        <Route
          path="*"
          element={
            <Suspense fallback={<Loader />}>
              <NotFound />
            </Suspense>
          }
        />
      </Routes>
    </>
  );
};

export default App;
