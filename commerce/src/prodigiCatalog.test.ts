import { describe, expect, it } from "vitest";
import { attributeLine, pence, readProdigiCatalogue, roundTrips, suggestRetail, toProdigiCsv, variantsOf } from "./prodigiCatalog";
import { importCsv } from "./importProducts";

/**
 * Prodigi's catalogue, turned into rows — tested on the shapes that actually occur.
 *
 * Two shapes matter and both are fixtures here: variants at the product (the v4
 * shape), and variants inside a print area (which some responses use). A mapper
 * that only understood one of them would silently import half a catalogue, which
 * is the failure this file exists to prevent.
 */

const V4 = {
  outcome: "Ok",
  products: [
    {
      sku: "GLOBAL-CAN-16X20",
      description: "Framed canvas",
      productDimensions: { width: 16, height: 20, units: "Inches" },
      variants: [
        {
          sku: "GLOBAL-CAN-16X20-FRA-GB",
          attributes: { size: "16x20", colour: "Black", material: "Framed canvas" },
          shipsFrom: ["GB"],
          prices: [{ currency: "GBP", price: "18.40" }],
        },
        {
          sku: "GLOBAL-CAN-16X20-NOF-GB",
          attributes: { size: "16x20", colour: "Natural", material: "Stretched canvas" },
          prices: [{ currency: "GBP", price: "12.00" }],
        },
      ],
    },
    {
      sku: "GLOBAL-PHO-6X8",
      description: "Photo print",
      printAreas: {
        default: {
          variants: [{ sku: "GLOBAL-PHO-6X8-GB", attributes: { size: "6x8" }, prices: [{ currency: "GBP", price: "2.10" }] }],
        },
      },
    },
    {
      sku: "GLOBAL-MUG-11",
      description: "Mug",
      variants: [{ sku: "GLOBAL-MUG-11-GB", attributes: { size: "11oz" }, prices: [{ currency: "USD", price: "9.00" }] }],
    },
    { sku: "GLOBAL-BROKEN", description: "No variants at all" },
  ],
};

describe("money", () => {
  it("reads pence from the strings an API sends", () => {
    expect(pence("18.40")).toBe(1840);
    expect(pence(12)).toBe(1200);
    expect(pence("£2.10")).toBe(210);
    expect(pence("0")).toBeNull();
    expect(pence("free")).toBeNull();
  });

  it("suggests a price that ends in 99 and never sits below cost", () => {
    const retail = suggestRetail(1840, 2.2);
    expect(retail % 100).toBe(99);
    expect(retail).toBeGreaterThan(1840 * 2.2 - 100);
    expect(suggestRetail(100, 2)).toBe(199);
  });
});

describe("variants", () => {
  it("finds them at the product, or inside a print area", () => {
    expect(variantsOf(V4.products[0]!)).toHaveLength(2);
    expect(variantsOf(V4.products[1]!)).toHaveLength(1);
  });

  it("turns attributes into something a product name can use", () => {
    const line = attributeLine({ size: "16x20", colour: "Black", material: "Framed canvas" });
    expect(line.size).toBe("16x20");
    expect(line.colour).toBe("Black");
    expect(line.material).toBe("Framed canvas");
  });
});

describe("a catalogue, read", () => {
  const catalogue = readProdigiCatalogue(V4, { brand: "Hearth & Grain", category: "home" });

  it("prices every variant that has a GBP price and clears the margin floor", () => {
    expect(catalogue.summary.products).toBe(4);
    expect(catalogue.summary.variants).toBe(4);
    /* Three have a price; the £2.10 photo print clears it too thin to sell at 2.2×. */
    expect(catalogue.summary.priced).toBe(2);
    expect(catalogue.issues.find((issue) => issue.sku === "GLOBAL-PHO-6X8-GB")?.field).toBe("margin");
  });

  it("reports the ones it will not sell, by SKU and by reason", () => {
    const reasons = catalogue.issues.map((issue) => `${issue.sku}:${issue.field}`);
    expect(reasons).toContain("GLOBAL-MUG-11-GB:price");
    expect(reasons).toContain("GLOBAL-BROKEN:variants");
    expect(catalogue.issues.every((issue) => issue.action === "skipped")).toBe(true);
    expect(catalogue.issues.find((issue) => issue.sku === "GLOBAL-MUG-11-GB")?.problem).toContain("GBP");
  });

  it("never invents a barcode, and never claims stock", () => {
    for (const row of catalogue.rows) {
      expect(row.ean).toBe("");
      expect(row.stockStatus).toBe("Made to order");
      expect(row.stock).toBe("");
    }
  });

  it("keeps the supplier SKU so an order can be placed", () => {
    expect(catalogue.rows.map((row) => row.mpn)).toContain("GLOBAL-CAN-16X20-FRA-GB");
  });

  it("carries the placeholder image rather than a picture nobody took", () => {
    expect(catalogue.rows.every((row) => row.image.startsWith("images/"))).toBe(true);
  });

  it("writes the dimensions it was given, in the supplier's units", () => {
    expect(catalogue.rows[0]!.dimensions).toContain("16×20");
    expect(catalogue.rows[0]!.dimensions).toContain("Inches");
  });

  it("survives a file that is not JSON at all", () => {
    const broken = readProdigiCatalogue("<html>nope</html>");
    expect(broken.rows).toEqual([]);
    expect(broken.issues[0]!.problem).toContain("not JSON");
  });

  it("decides not to sell a variant whose margin is under the floor", () => {
    const thin = readProdigiCatalogue({
      products: [{ sku: "P", description: "Print", variants: [{ sku: "P-1", attributes: {}, prices: [{ currency: "GBP", price: "50.00" }] }] }],
    }, { markup: 1.02, minimumMarginPence: 600 });
    expect(thin.rows).toHaveLength(0);
    expect(thin.issues[0]!.field).toBe("margin");
  });
});

describe("the file it writes", () => {
  const catalogue = readProdigiCatalogue(V4);
  const csv = toProdigiCsv(catalogue.rows);

  it("parses back into the columns the importer knows", () => {
    expect(roundTrips(csv)).toBe(true);
  });

  it("imports as orderable, made-to-order products rather than as sold out", () => {
    const imported = importCsv(csv);
    expect(imported.stats.imported).toBe(catalogue.rows.length);
    expect(imported.products[0]!.variants[0]!.price.amount).toBeGreaterThan(0);
    expect(imported.products.every((product) => product.variants.every((variant) => variant.madeToOrder === true))).toBe(true);
    /* No EAN is a true statement here: Prodigi publishes no GTINs, so the column is
       empty rather than filled with digits nobody can check. */
    expect(catalogue.rows.every((row) => row.ean === "")).toBe(true);
  });
});
