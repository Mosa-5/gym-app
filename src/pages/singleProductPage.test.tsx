import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { CartProvider } from "@/context/cart";
import { leverBelt } from "@/test/catalogFixtures";
import SingleProductPage from "./singleProductPage";

/**
 * The product page picks its colour from `?variant=`, falls back to the first
 * colour when the URL names none (or one that isn't this product's), and
 * changes colour in place by rewriting the URL with replace, so Back leaves
 * the product instead of stepping through swatches.
 */

const query = vi.hoisted(() => ({
  current: { data: [] as unknown[], isLoading: false, isError: false },
}));

vi.mock("@/reactQuery/query/products", () => ({
  useGetProductBySlug: () => query.current,
}));
// Sections below the product, each with its own queries; not under test here.
vi.mock("@/pageComponents/forHome/carouselMain/carousel", () => ({
  default: () => null,
}));
vi.mock("@/pageComponents/forSingleProductPage/comments/comments", () => ({
  default: () => null,
}));
vi.mock("@/reactQuery/query/reviews", () => ({
  useGetProductReviews: () => ({ data: [] }),
}));
vi.mock("@/reactQuery/mutations/wishlist", () => ({
  useAddToWishlist: () => ({ mutate: vi.fn() }),
}));
vi.mock("@/context/auth/hooks/useAuthContext", () => ({
  useAuthContext: () => ({ user: null }),
}));

/** Shows the router's current URL and how it got there. */
const LocationProbe = () => {
  const location = useLocation();
  const type = useNavigationType();
  return (
    <output data-testid="location" data-navigation={type}>
      {location.pathname + location.search}
    </output>
  );
};

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <CartProvider>
        <Routes>
          <Route
            path="/dashboard/products/:slug"
            element={<SingleProductPage />}
          />
        </Routes>
        <LocationProbe />
      </CartProvider>
    </MemoryRouter>,
  );

const heading = () => screen.getByRole("heading", { level: 1 });
const location = () => screen.getByTestId("location");

describe("SingleProductPage", () => {
  beforeEach(() => {
    query.current = { data: leverBelt(), isLoading: false, isError: false };
  });

  it("shows the colour the URL names", () => {
    renderAt("/dashboard/products/lever-belt?variant=17");

    expect(heading()).toHaveTextContent("Lever Belt - Green");
    expect(document.title).to.equal("Lever Belt - Green | GymGear");
  });

  it("falls back to the first colour and writes it into the URL", () => {
    renderAt("/dashboard/products/lever-belt?lang=en");

    expect(heading()).toHaveTextContent("Lever Belt - Black");
    // Other params (the language) survive the rewrite.
    expect(location()).toHaveTextContent(
      "/dashboard/products/lever-belt?lang=en&variant=18",
    );
    expect(location()).toHaveAttribute("data-navigation", "REPLACE");
  });

  it("treats a variant of another product like a missing one", () => {
    renderAt("/dashboard/products/lever-belt?variant=31");

    expect(heading()).toHaveTextContent("Lever Belt - Black");
    expect(location()).toHaveTextContent("variant=18");
  });

  it("changes colour in place, replacing the history entry", () => {
    renderAt("/dashboard/products/lever-belt?variant=18");

    fireEvent.click(screen.getByRole("button", { name: "Green" }));

    expect(heading()).toHaveTextContent("Lever Belt - Green");
    expect(location()).toHaveTextContent("variant=17");
    expect(location()).toHaveAttribute("data-navigation", "REPLACE");
    expect(screen.getByRole("button", { name: "Green" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("shows the discount on a discounted colour only", () => {
    renderAt("/dashboard/products/lever-belt?variant=20");

    expect(screen.getByText("$44.00")).toBeInTheDocument();
    expect(screen.getByText("$55.00")).toHaveClass("line-through");
    expect(screen.getByText("20% off")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Black" }));

    expect(screen.getByText("$55.00")).not.toHaveClass("line-through");
    expect(screen.queryByText("20% off")).toBeNull();
  });

  it("uses the bare path as the canonical URL for every colour", () => {
    renderAt("/dashboard/products/lever-belt?variant=20");

    expect(
      document.head.querySelector('link[rel="canonical"]'),
    ).toHaveAttribute(
      "href",
      "https://gym-app-7y5y.vercel.app/dashboard/products/lever-belt",
    );
  });

  it("shows the 404 page for an unknown product", () => {
    query.current = { data: [], isLoading: false, isError: false };
    renderAt("/dashboard/products/no-such-product");

    expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
  });

  it("doesn't claim a 404 when the request failed", () => {
    query.current = { data: [], isLoading: false, isError: true };
    renderAt("/dashboard/products/lever-belt");

    expect(screen.queryByRole("heading", { name: "404" })).toBeNull();
  });
});
