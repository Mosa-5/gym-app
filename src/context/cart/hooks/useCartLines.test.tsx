import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { CartProvider } from "..";
import { leverBelt } from "@/test/catalogFixtures";
import { useCartLines } from "./useCartLines";

/**
 * The cart stores only variant ids and quantities; names and prices come from
 * the catalogue, so the price shown is always today's, discount included.
 */

vi.mock("@/reactQuery/query/products", () => ({
  // Like the real query: rows for the ids that exist, in no particular order.
  useGetVariantsByIds: (ids: number[]) => ({
    data: leverBelt()
      .filter((v) => ids.includes(v.id))
      .reverse(),
    isPending: false,
  }),
}));

const renderLines = () =>
  renderHook(() => useCartLines(), { wrapper: CartProvider }).result.current;

describe("useCartLines", () => {
  it("joins the cart with current prices, in cart order", () => {
    localStorage.setItem(
      "cart",
      JSON.stringify([
        { id: 20, quantity: 1 },
        { id: 17, quantity: 2 },
      ]),
    );

    const { lines, totalCost, totalItems } = renderLines();

    expect(
      lines.map((l) => [l.id, l.color, l.price, l.quantity]),
    ).to.deep.equal([
      [20, "navy", 44, 1],
      [17, "green", 55, 2],
    ]);
    // Navy at its discounted 44, green at 55 x 2.
    expect(totalCost).to.equal(154);
    expect(totalItems).to.equal(3);
  });

  it("ignores a stale price in a cart saved before variants", () => {
    localStorage.setItem(
      "cart",
      JSON.stringify([
        { id: 17, name: "10mm Lever Belt", price: "99.00", quantity: 1 },
      ]),
    );

    expect(renderLines().totalCost).to.equal(55);
  });

  it("leaves out a colour that no longer exists", () => {
    localStorage.setItem(
      "cart",
      JSON.stringify([
        { id: 99, quantity: 1 },
        { id: 18, quantity: 1 },
      ]),
    );

    const { lines, totalCost } = renderLines();

    expect(lines.map((l) => l.id)).to.deep.equal([18]);
    expect(totalCost).to.equal(55);
  });

  it("is not loading for an empty cart", () => {
    const { lines, isLoading } = renderLines();

    expect(lines).to.have.lengthOf(0);
    expect(isLoading).to.equal(false);
  });
});
