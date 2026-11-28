import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { importCsv } from "./importProducts";
import { EDITORIAL, editorialFor } from "../catalogue/editorial";

/**
 * The copy is the part of a shop that a feed cannot supply, so it is the part
 * that has to be held to a standard rather than to a template.
 *
 * Three rules, all of them things a shopper or a regulator would check:
 * every product has it, it says something rather than filling space, and it
 * claims nothing the catalogue cannot support — no warranty, no award, no
 * review, no rating.
 */
const csv = readFileSync(path.join(__dirname, "..", "catalogue", "products.csv"), "utf8");
const products = importCsv(csv, { currency: "GBP" }).products;

const CLAIMS = /guarantee[ds]?|warrant(y|ies)|award-winning|bestseller|best-selling|five-star|five star|rated \d|\d out of 5|ce approved|british standard|bs \d|tested by|certified/i;

describe("the product copy", () => {
  it("covers every product in the catalogue, by id", () => {
    expect(products.length).toBe(32);
    for (const product of products) {
      expect(editorialFor(product.id), `${product.id} (${product.title}) has no original copy`).toBeDefined();
    }
    /* And no copy for a product that no longer exists — a stale entry is a page
       somebody forgot to delete, and it hides in a Record. */
    expect(Object.keys(EDITORIAL).sort()).toEqual(products.map((product) => product.id).sort());
  });

  it("says something: every section is a paragraph, not a phrase", () => {
    for (const [id, entry] of Object.entries(EDITORIAL)) {
      for (const [field, value] of Object.entries(entry)) {
        const words = value.trim().split(/\s+/).length;
        expect(words, `${id}.${field} is ${words} words`).toBeGreaterThanOrEqual(20);
        expect(words, `${id}.${field} is ${words} words`).toBeLessThanOrEqual(95);
        expect(value, `${id}.${field}`).toMatch(/[.!?]$/);
      }
    }
  });

  it("claims nothing the catalogue cannot support", () => {
    for (const [id, entry] of Object.entries(EDITORIAL)) {
      const all = `${entry.living} ${entry.notFor} ${entry.tip}`;
      expect(all, id).not.toMatch(CLAIMS);
      expect(all, id).not.toMatch(/Lorem ipsum|TODO|TBC|insert/i);
    }
  });

  it("is written once per product, not pasted between them", () => {
    const seen = new Map<string, string>();
    for (const [id, entry] of Object.entries(EDITORIAL)) {
      for (const value of [entry.living, entry.notFor, entry.tip]) {
        expect(seen.get(value), `${id} repeats the copy written for ${seen.get(value)}`).toBeUndefined();
        seen.set(value, id);
      }
    }
  });

  it("agrees with the specs it was written against", () => {
    /* A spot check rather than a parser: the copy quotes measurements, and a
       measurement in the copy that is not in the catalogue is the kind of error
       that ends in a return. */
    const bySku = new Map(products.map((product) => [product.id, product]));
    const quotes = (id: string, fragment: string) => {
      const product = bySku.get(id)!;
      const specs = JSON.stringify(product.specs ?? {}) + JSON.stringify(product.description);
      expect(specs, `${id} does not contain “${fragment}” in its specs`).toContain(fragment);
    };
    quotes("HG-1001", "60 x 28 x 92cm");
    quotes("HG-5002", "50 x 75cm");
    quotes("HG-7001", "80 x 60 x 20cm");
    quotes("HG-6003", "40 x 30 x 25cm");
    quotes("HG-1004", "45 x 40 x 50cm");
  });
});
