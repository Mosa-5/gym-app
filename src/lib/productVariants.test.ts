import { describe, it, expect } from "vitest";
import i18n from "@/i18n";
import {
  colorLabel,
  productPath,
  swatchFor,
  variantTitle,
} from "./productVariants";

/**
 * The colour words come from the `color` column, so this map is the one place
 * the frontend has to keep in step with the data. A colour in the catalogue
 * with no entry here renders as a text chip instead of a swatch — readable,
 * but not what the design intends.
 */

describe("swatchFor", () => {
  it.each(["black", "white", "gray", "navy", "red", "green", "tan", "lilac"])(
    "has a swatch for %s, a colour in the catalogue",
    (color) => {
      expect(swatchFor(color)).to.match(/^#[0-9a-f]{6}$/i);
    },
  );

  it("returns undefined for an unknown colour so the UI can fall back", () => {
    expect(swatchFor("chartreuse")).to.equal(undefined);
  });

  it("matches regardless of the case stored in the database", () => {
    expect(swatchFor("Navy")).to.equal(swatchFor("navy"));
  });
});

describe("productPath", () => {
  it("names the product in the path and the colour in the query", () => {
    expect(productPath({ slug: "lever-belt", id: 20 })).to.equal(
      "/dashboard/products/lever-belt?variant=20",
    );
  });
});

describe("colour names", () => {
  const t = i18n.getFixedT("en");
  const ka = i18n.getFixedT("ka");

  it("translates the colour in the title", () => {
    expect(variantTitle(t, { name: "Lever Belt", color: "navy" })).to.equal(
      "Lever Belt - Navy",
    );
    expect(variantTitle(ka, { name: "Lever Belt", color: "navy" })).to.equal(
      "Lever Belt - მუქი ლურჯი",
    );
  });

  it("falls back to the stored word for a colour with no translation", () => {
    expect(colorLabel(t, "chartreuse")).to.equal("chartreuse");
  });
});
