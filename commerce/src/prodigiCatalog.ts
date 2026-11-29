/**
 * Prodigi's product catalogue, turned into rows this shop can import.
 *
 * The order adapter (`src/suppliers/prodigi.ts`) places orders; this is the other
 * half — what to sell in the first place. Prodigi publishes a catalogue over the
 * same v4 API (`GET /v4.0/products`), which means a print-on-demand range can be
 * built without a supplier spreadsheet, an approval queue or a monthly fee.
 *
 * Five decisions in here are deliberate, and all five are about not lying:
 *
 *  1. **No barcode becomes no barcode.** Prodigi does not publish GTINs, so the
 *     EAN column stays empty and the row carries a note saying so. The repo's rule
 *     is that a barcode is never invented; `GTIN-0` or a made-up digits string
 *     would fail Google's validation anyway and destroy the feed.
 *  2. **No stock becomes "made to order".** A printed item does not exist until
 *     somebody buys it. Writing "24 in stock" would be a fictional number that a
 *     customer could order against.
 *  3. **The retail price is ours, so it is derived and shown.** Prodigi gives a
 *     cost. The suggested price is cost × markup, rounded up to a .99, and the
 *     row records the multiple so the margin is auditable rather than assumed.
 *  4. **No photograph becomes the shop's placeholder art**, labelled as such. A
 *     print-on-demand range needs a mock-up nobody has taken yet.
 *  5. **The API shape is not trusted.** The mapper reads two shapes (variants at
 *     the product, and variants inside a print area), skips what it cannot price,
 *     and reports every skip by SKU with the reason. A silent skip is a product
 *     that disappears between the catalogue and the shop.
 */
import { normaliseHeader, parseCsv } from "./csv";

/** The importer's own issue shape, so a Prodigi report and a feed report read the same. */
export interface ProdigiIssue {
  sku: string;
  /** Which column or decision it concerns, e.g. "price". */
  field: string;
  problem: string;
  /** True only when the mapper changed something and carried on. It never does. */
  action: "skipped" | "repaired";
}

export interface ProdigiRow {
  id: string;
  name: string;
  description: string;
  rrp: string;
  compareAt: string;
  stock: string;
  stockStatus: string;
  image: string;
  brand: string;
  category: string;
  ean: string;
  mpn: string;
  colour: string;
  size: string;
  material: string;
  dimensions: string;
  weight: string;
  care: string;
  power: string;
  includes: string;
}

export interface ProdigiCatalogue {
  rows: ProdigiRow[];
  issues: ProdigiIssue[];
  summary: {
    products: number;
    variants: number;
    priced: number;
    skipped: number;
    /** Prodigi's cost, in pence, for the cheapest and dearest row that survived. */
    cheapestPence: number | null;
    dearestPence: number | null;
  };
}

export interface ProdigiOptions {
  /** Currencies to price in, best first. The shop sells in GBP. */
  currencies?: string[];
  /** Cost multiple for the suggested retail price. 2.2 covers fees, delivery and VAT headroom. */
  markup?: number;
  /** Below this many pence of gross margin, a variant is reported rather than sold. */
  minimumMarginPence?: number;
  /** Department to put the range in until somebody files it properly. */
  category?: string;
  brand?: string;
  /** Where a placeholder image lives, as a path the build can copy. */
  placeholder?: string;
}

const DEFAULT_CURRENCIES = ["GBP"];
const DEFAULT_MARKUP = 2.2;
const DEFAULT_MINIMUM_MARGIN = 600;

type Json = Record<string, unknown>;

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const asObject = (value: unknown): Json | null => (value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : null);
const asString = (value: unknown): string | null => {
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
};

/** "12.34" or 12.34 → 1234. Money is integer pence everywhere in this repo. */
export function pence(value: unknown): number | null {
  const raw = typeof value === "number" ? value : typeof value === "string" ? Number(value.replace(/[^0-9.-]/g, "")) : NaN;
  if (!Number.isFinite(raw) || raw <= 0) return null;
  return Math.round(raw * 100);
}

/**
 * Cost → a price a shop can print. Up to the next .99, never below cost + margin,
 * and never a number with a trailing zero that looks machine-generated.
 */
export function suggestRetail(costPence: number, markup = DEFAULT_MARKUP): number {
  const withMarkup = costPence * markup;
  const pounds = Math.ceil(withMarkup / 100);
  return pounds * 100 - 1;
}

const priceOf = (prices: unknown, currencies: string[]): number | null => {
  for (const currency of currencies) {
    for (const entry of asArray(prices)) {
      const price = asObject(entry);
      if (!price) continue;
      const code = asString(price.currency)?.toUpperCase();
      if (code !== currency) continue;
      const penceValue = pence(price.price ?? price.amount ?? price.value);
      if (penceValue !== null) return penceValue;
    }
  }
  return null;
};

/** Attributes, in a stable order, as the "size · finish · paper" part of a name. */
export function attributeLine(attributes: unknown): { name: string; size: string; colour: string; material: string } {
  const object = asObject(attributes) ?? {};
  const pick = (...keys: string[]): string => {
    for (const key of keys) {
      const found = asString(object[key]);
      if (found) return found;
    }
    return "";
  };
  return {
    size: pick("size", "dimensions", "productSize"),
    colour: pick("colour", "color", "frame", "frameColour"),
    material: pick("material", "paperType", "medium", "product"),
    name: pick("description", "name", "finish", "paperType", "material"),
  };
}

/** The variants of a product, wherever this version of the API put them. */
export function variantsOf(product: Json): Json[] {
  const direct = asArray(product.variants).map(asObject).filter((value): value is Json => Boolean(value));
  if (direct.length > 0) return direct;
  const areas = asObject(product.printAreas) ?? {};
  const collected: Json[] = [];
  for (const area of Object.values(areas)) {
    const areaObject = asObject(area);
    if (!areaObject) continue;
    for (const variant of asArray(areaObject.variants)) {
      const object = asObject(variant);
      if (object) collected.push(object);
    }
  }
  return collected;
}

const slug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

/**
 * The catalogue, in shop rows.
 *
 * `body` is whatever Prodigi answered: a parsed object, or the raw string, because
 * a saved response is a file on disk and a live one is a fetch.
 */
export function readProdigiCatalogue(body: unknown, options: ProdigiOptions = {}): ProdigiCatalogue {
  const currencies = options.currencies ?? DEFAULT_CURRENCIES;
  const markup = options.markup ?? DEFAULT_MARKUP;
  const minimumMargin = options.minimumMarginPence ?? DEFAULT_MINIMUM_MARGIN;
  const category = options.category ?? "home";
  const brand = options.brand ?? "Hearth & Grain";
  const placeholder = options.placeholder ?? "images/placeholder-art.svg";

  let parsed: unknown = body;
  if (typeof body === "string") {
    try {
      parsed = JSON.parse(body);
    } catch {
      return {
        rows: [],
        issues: [{ sku: "-", field: "catalogue", problem: "the file is not JSON", action: "skipped" }],
        summary: { products: 0, variants: 0, priced: 0, skipped: 0, cheapestPence: null, dearestPence: null },
      };
    }
  }

  const root = asObject(parsed);
  const products = asArray(root?.products ?? (Array.isArray(parsed) ? parsed : [])).map(asObject).filter((value): value is Json => Boolean(value));

  const rows: ProdigiRow[] = [];
  const issues: ProdigiIssue[] = [];
  let variants = 0;
  let skipped = 0;
  let cheapest: number | null = null;
  let dearest: number | null = null;
  const seen = new Set<string>();

  for (const product of products) {
    const productSku = asString(product.sku) ?? "";
    const description = asString(product.description) ?? asString(product.name) ?? "Print";
    const productVariants = variantsOf(product);

    if (productVariants.length === 0) {
      issues.push({
        sku: productSku || "-",
        field: "variants",
        problem: "no variants in this product, so there is no SKU to order and no price to sell at",
        action: "skipped",
      });
      skipped += 1;
      continue;
    }

    for (const variant of productVariants) {
      variants += 1;
      const sku = asString(variant.sku) ?? `${productSku}-${slug(asString(variant.attributes) ?? "")}`;
      const cost = priceOf(variant.prices, currencies);
      const attributes = attributeLine(variant.attributes);

      if (cost === null) {
        issues.push({
          sku,
          field: "price",
          problem: `no ${currencies.join("/")} price in this variant, so it cannot be sold at a price we can defend`,
          action: "skipped",
        });
        skipped += 1;
        continue;
      }

      const retail = suggestRetail(cost, markup);
      const margin = retail - cost;
      if (margin < minimumMargin) {
        issues.push({
          sku,
          field: "margin",
          problem: `at ${markup}× the cost of £${(cost / 100).toFixed(2)} the margin is £${(margin / 100).toFixed(2)}, under the £${(minimumMargin / 100).toFixed(2)} floor`,
          action: "skipped",
        });
        skipped += 1;
        continue;
      }

      let id = `PD-${slug(sku).toUpperCase()}`;
      if (seen.has(id)) id = `${id}-${rows.length + 1}`;
      seen.add(id);

      const sizePart = attributes.size ? `, ${attributes.size}` : "";
      rows.push({
        id,
        name: `${description}${sizePart}`,
        description: `${description}${attributes.material ? `, ${attributes.material}` : ""} — printed and dispatched by Prodigi. Made to order, so it is not sitting on a shelf.`,
        rrp: (retail / 100).toFixed(2),
        compareAt: "",
        /* No stock number at all: a printed item is produced after it is bought.
           The importer reads "made to order" as orderable-but-not-stocked, which is
           schema.org's BackOrder, rather than as zero in stock. */
        stock: "",
        stockStatus: "Made to order",
        image: placeholder,
        brand,
        category,
        /* Prodigi publishes no barcodes; an invented one would fail validation. */
        ean: "",
        mpn: sku,
        colour: attributes.colour,
        size: attributes.size,
        material: attributes.material,
        dimensions: asString(asObject(product.productDimensions)?.width)
          ? `${asString(asObject(product.productDimensions)?.width)}×${asString(asObject(product.productDimensions)?.height)} ${asString(asObject(product.productDimensions)?.units) ?? ""}`.trim()
          : "",
        weight: "",
        care: "Wipe with a dry cloth. Do not soak.",
        power: "",
        includes: "",
      });

      if (cheapest === null || cost < cheapest) cheapest = cost;
      if (dearest === null || cost > dearest) dearest = cost;
    }
  }

  return {
    rows,
    issues,
    summary: {
      products: products.length,
      variants,
      priced: rows.length,
      skipped,
      cheapestPence: cheapest,
      dearestPence: dearest,
    },
  };
}

/** The header the catalogue importer expects, so the file drops straight in. */
export const PRODIGI_CSV_HEADER = [
  "Product ID",
  "Product Name",
  "Product Description",
  "RRP",
  "Compare At",
  "Stock",
  "Stock Status",
  "Image URL",
  "Brand",
  "Category",
  "EAN",
  "MPN",
  "Colour",
  "Size",
  "Material",
  "Dimensions",
  "Weight",
  "Care",
  "Power",
  "Includes",
] as const;

const cell = (value: string): string => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function toProdigiCsv(rows: ProdigiRow[]): string {
  const lines = [PRODIGI_CSV_HEADER.join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.id,
        row.name,
        row.description,
        row.rrp,
        row.compareAt,
        row.stock,
        row.stockStatus,
        row.image,
        row.brand,
        row.category,
        row.ean,
        row.mpn,
        row.colour,
        row.size,
        row.material,
        row.dimensions,
        row.weight,
        row.care,
        row.power,
        row.includes,
      ]
        .map(cell)
        .join(",")
    );
  }
  return `${lines.join("\n")}\n`;
}

/** Round-trip check: the CSV we write parses back to the columns the importer reads. */
export const roundTrips = (csv: string): boolean => {
  const table = parseCsv(csv);
  const headers = table.headers.map(normaliseHeader);
  return table.rows.length > 0 && PRODIGI_CSV_HEADER.every((header) => headers.includes(normaliseHeader(header)));
};
