import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { variant } from "@/test/catalogFixtures";
import LegacyProductRedirect from "./legacyProductRedirect";

/**
 * Product URLs from before variants (/dashboard/productDetail/:id) carry a
 * variant id, so they must land on that exact colour of the new page.
 */

const query = vi.hoisted(() => ({
  current: { data: undefined as unknown, isLoading: false },
}));

vi.mock("@/reactQuery/query/products", () => ({
  useGetSingleProduct: () => query.current,
}));

const LocationProbe = () => {
  const location = useLocation();
  return (
    <output data-testid="location">
      {location.pathname + location.search}
    </output>
  );
};

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/dashboard/productDetail/:id"
          element={<LegacyProductRedirect />}
        />
        <Route path="/dashboard/products/:slug" element={null} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>,
  );

describe("LegacyProductRedirect", () => {
  it("sends an old product URL to that colour on the new page", () => {
    query.current = {
      data: variant({ variant_id: 17, color: "green" }),
      isLoading: false,
    };
    renderAt("/dashboard/productDetail/17");

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/dashboard/products/lever-belt?variant=17",
    );
  });

  it("shows the 404 page for an id that doesn't exist", () => {
    query.current = { data: undefined, isLoading: false };
    renderAt("/dashboard/productDetail/999");

    expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
  });
});
