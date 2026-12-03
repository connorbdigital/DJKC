import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The WordPress plugin reads `products.json`. This is the test that the file it
 * reads is the file this shop writes.
 *
 * It lives in commerce rather than beside the plugin because the generated
 * catalogue is here — `npm run site` writes it before these tests run — and a
 * contract test that skips when the artefact is missing is a test that passes on
 * the one day it matters.
 */

const dist = path.join(process.cwd(), "catalogue", "dist");
const readJson = <T,>(file: string): T => JSON.parse(readFileSync(path.join(dist, file), "utf8")) as T;

interface Product {
  id: string;
  slug: string;
  title: string;
  price: string;
  currency: string;
  availability: string;
  category: string;
  url: string;
  images: { url: string; alt: string }[];
}

const catalogue = readJson<{ generatedAt: string; currency: string; products: Product[] }>("products.json");
const plugin = readFileSync(
  path.join(process.cwd(), "..", "wordpress", "djk-shop-bridge", "includes", "class-catalogue.php"),
  "utf8"
);

describe("the catalogue the WordPress plugin imports", () => {
  it("is the shape the plugin reads, field by field", () => {
    /* Each of these is a `$raw['…']` in the plugin. If the shop renames one,
       the plugin silently imports blanks — which is exactly the drift this test
       exists to catch. */
    for (const field of ["id", "slug", "title", "price", "currency", "availability", "category", "url", "images", "generatedAt"]) {
      expect(plugin, `the plugin no longer reads ${field}`).toContain(`'${field}'`);
    }
    expect(Object.keys(catalogue)).toEqual(expect.arrayContaining(["generatedAt", "currency", "products"]));
    for (const field of ["id", "slug", "title", "price", "availability", "images"]) {
      expect(catalogue.products[0], field).toHaveProperty(field);
    }
  });

  it("gives every product a price the plugin's money rule accepts", () => {
    const money = /^-?\d+(\.\d{1,2})?$/;
    for (const product of catalogue.products) {
      expect(product.price, product.id).toMatch(money);
      expect(Number(product.price), product.id).toBeGreaterThan(0);
    }
  });

  it("gives every product an availability the plugin can translate", () => {
    const known = new Set(["in_stock", "limited", "out_of_stock", "preorder"]);
    for (const product of catalogue.products) {
      expect(known.has(product.availability), `${product.id}: ${product.availability}`).toBe(true);
    }
  });

  it("keeps its image URLs relative, which is why the plugin resolves them", () => {
    /* Not a bug in either place: the shop resolves "assets/x.png" against its own
       page, and WordPress needs an absolute URL. The plugin's absolute_image()
       exists for this, so the contract is that the values stay relative and the
       plugin keeps resolving — not that the feed changes. */
    const relative = catalogue.products.filter((product) => !/^https?:/i.test(product.images[0]?.url ?? ""));
    expect(relative.length).toBe(catalogue.products.length);
    expect(plugin).toContain("absolute_image");
  });

  it("dates itself, so the plugin can say how stale a price is", () => {
    expect(Number.isNaN(Date.parse(catalogue.generatedAt))).toBe(false);
    expect(plugin).not.toContain("generated_at = 'unknown'");
  });
});
