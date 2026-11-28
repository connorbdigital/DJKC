import { availability, type Product } from "./catalog";
import { stringifyCsv } from "./csv";
import { gtinProblem } from "./gtin";
import { toDecimalString } from "./money";

/**
 * Out of the catalogue and into the world.
 *
 * Google Merchant Centre is the strictest of the feed formats, so it is the
 * one written here: if a product survives this, it survives Shopping, and the
 * same rows are close to what Meta and TikTok want. The values are the ones
 * Google actually validates — decimal string plus ISO currency, underscore
 * availability, no HTML in the description.
 */

export const GOOGLE_HEADERS = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "availability",
  "price",
  "brand",
  "condition",
  "gtin",
  "mpn",
  "identifier_exists",
  "google_product_category",
  "product_type",
  "shipping",
] as const;

const plainText = (value: string): string =>
  value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const availabilityFor = (product: Product): string => {
  const states = product.variants.map(availability);
  if (states.includes("InStock")) return "in_stock";
  if (states.includes("BackOrder") || states.includes("PreOrder")) return "backorder";
  return "out_of_stock";
};

export interface FeedOptions {
  /** Absolute base for product pages, e.g. https://shop.example */
  linkBase: string;
  /** Shipping line in Google's country:service:price format. */
  shipping?: string;
  googleCategory?: (product: Product) => string | undefined;
}

export interface FeedResult {
  csv: string;
  rows: Record<string, string>[];
  /** Products Google would reject, and why. */
  rejected: { id: string; reason: string }[];
  /**
   * Rows the feed can still write but Merchant Center will complain about.
   * Kept separate from `rejected` because a warning is fixable later without
   * removing the product from Shopping in the meantime.
   */
  warnings: { id: string; reason: string }[];
}

/** Merchant Center takes JPEG, PNG, WebP and GIF. An SVG is a page, not a photo. */
const RECOGNISED_IMAGE = /\.(jpe?g|png|webp|gif)(\?|#|$)/i;

export function googleFeed(products: Product[], options: FeedOptions): FeedResult {
  const rejected: FeedResult["rejected"] = [];
  const warnings: FeedResult["warnings"] = [];
  const rows: Record<string, string>[] = [];

  for (const product of products) {
    const variant = product.variants.find((entry) => availability(entry) !== "OutOfStock") ?? product.variants[0];
    if (!variant) {
      rejected.push({ id: product.id, reason: "no variants" });
      continue;
    }
    if (!product.images.length) {
      rejected.push({ id: product.id, reason: "no image_link (required)" });
      continue;
    }
    if (plainText(product.description).length < 20) {
      rejected.push({ id: product.id, reason: "description too short for a feed" });
      continue;
    }
    if (!RECOGNISED_IMAGE.test(product.images[0]!.url)) {
      warnings.push({
        id: product.id,
        reason: "image_link is not JPEG, PNG, WebP or GIF — Merchant Center will reject this row until real photography replaces the placeholder",
      });
    }
    /* Google needs to be told when a product genuinely has no barcode. Saying
       nothing is read as "forgot", and inventing one attaches the listing to
       somebody else's product. A GTIN that fails its check digit counts as no
       GTIN — it is published as absent, with the reason given. */
    const gtin = variant.gtin && !gtinProblem(variant.gtin) ? variant.gtin : "";
    if (variant.gtin && !gtin) {
      warnings.push({ id: product.id, reason: `${gtinProblem(variant.gtin)} — sent as identifier_exists=no instead` });
    }
    const hasIdentifier = Boolean(gtin || variant.mpn);

    const price = `${toDecimalString(variant.price)} ${variant.price.currency}`;
    const category = options.googleCategory?.(product);

    rows.push({
      id: product.id,
      title: product.title.slice(0, 150),
      description: plainText(product.description).slice(0, 5000),
      link: `${options.linkBase.replace(/\/$/, "")}/product/${product.slug}.html`,
      image_link: product.images[0]!.url,
      availability: availabilityFor(product),
      price,
      brand: product.brand,
      condition: "new",
      gtin,
      mpn: variant.mpn ?? "",
      identifier_exists: hasIdentifier ? "yes" : "no",
      google_product_category: category ?? "",
      product_type: product.category,
      shipping: options.shipping ?? "",
    });
  }

  return {
    csv: stringifyCsv(
      [...GOOGLE_HEADERS],
      rows.map((row) => GOOGLE_HEADERS.map((header) => row[header] ?? ""))
    ),
    rows,
    rejected,
    warnings,
  };
}

/**
 * The OpenAI product feed — the Agentic Commerce Protocol shape.
 *
 * ChatGPT does not read Merchant Center feeds. It takes a catalogue through the
 * ACP product spec, which is close to Google's but differs in the places that
 * matter: prices are `79.99 GBP` (a decimal, a space, an ISO code), availability
 * is exactly `in_stock` / `out_of_stock` / `pre_order` / `backorder` / `unknown`,
 * identifiers are GTIN **or** MPN-with-brand, and the row must carry public
 * return, privacy and terms URLs or checkout cannot be enabled on it.
 *
 * Two honest defaults: `is_eligible_search` is true, because the pages are
 * public; `is_eligible_checkout` is false, because this shop has no ACP checkout
 * integration and claiming one would be a lie a robot can test. Discovery is what
 * a feed buys here; the purchase completes on the shop's own checkout, which is
 * where OpenAI moved everything in March 2026 anyway.
 */
export const OPENAI_HEADERS = [
  "item_id",
  "title",
  "description",
  "product_url",
  "image_url",
  "brand",
  "seller_name",
  "availability",
  "price",
  "gtin",
  "mpn",
  "is_eligible_search",
  "is_eligible_checkout",
  "seller_privacy_policy",
  "seller_tos",
  "seller_return_policy",
] as const;

export interface OpenAiFeedOptions {
  /** Absolute base for product pages, e.g. https://shop.example */
  linkBase: string;
  /** Who the buyer is buying from, as the row says it. */
  sellerName: string;
  /** Public policy pages. All three are required by the spec. */
  policies: { privacy: string; terms: string; returns: string };
  /** Enable checkout on the rows. Only true once an ACP integration exists. */
  checkout?: boolean;
}

export function openaiFeed(products: Product[], options: OpenAiFeedOptions): FeedResult {
  const rejected: FeedResult["rejected"] = [];
  const warnings: FeedResult["warnings"] = [];
  const rows: Record<string, string>[] = [];
  const base = options.linkBase.replace(/\/$/, "");

  for (const product of products) {
    const variant = product.variants.find((entry) => availability(entry) !== "OutOfStock") ?? product.variants[0];
    if (!variant) {
      rejected.push({ id: product.id, reason: "no variants" });
      continue;
    }
    if (!product.images.length) {
      rejected.push({ id: product.id, reason: "no image_url (required)" });
      continue;
    }
    if (plainText(product.description).length < 20) {
      rejected.push({ id: product.id, reason: "description too short for a feed" });
      continue;
    }
    if (!RECOGNISED_IMAGE.test(product.images[0]!.url)) {
      warnings.push({ id: product.id, reason: "image_url is not JPEG, PNG, WebP or GIF" });
    }

    /* The spec accepts a GTIN of 8, 12, 13 or 14 digits with a valid check digit,
       or an MPN — but an MPN only counts alongside a brand. No barcode is sent
       unless it can be proved, for the same reason as the Google feed. */
    const gtin = variant.gtin && !gtinProblem(variant.gtin) ? variant.gtin : "";
    const mpn = variant.mpn ?? "";
    if (!gtin && !mpn) {
      rejected.push({ id: product.id, reason: "no GTIN and no MPN — the row cannot be matched to anything" });
      continue;
    }
    if (!gtin && !product.brand) {
      warnings.push({ id: product.id, reason: "MPN without a brand: the spec will not accept the row" });
    }

    rows.push({
      item_id: product.id,
      title: product.title.slice(0, 150),
      description: plainText(product.description).slice(0, 5000),
      product_url: `${base}/product/${product.slug}.html`,
      image_url: product.images[0]!.url,
      brand: product.brand,
      seller_name: options.sellerName,
      availability: availabilityFor(product),
      price: `${toDecimalString(variant.price)} ${variant.price.currency}`,
      gtin,
      mpn,
      is_eligible_search: "true",
      is_eligible_checkout: options.checkout ? "true" : "false",
      seller_privacy_policy: options.policies.privacy,
      seller_tos: options.policies.terms,
      seller_return_policy: options.policies.returns,
    });
  }

  return {
    csv: stringifyCsv(
      [...OPENAI_HEADERS],
      rows.map((row) => OPENAI_HEADERS.map((header) => row[header] ?? ""))
    ),
    rows,
    rejected,
    warnings,
  };
}

/** The minimum representation a front end or an app needs. */
export function productsJson(products: Product[], linkBase: string): string {
  return `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      currency: products[0]?.currency ?? "GBP",
      products: products.map((product) => {
        const variant = product.variants[0];
        return {
          id: product.id,
          slug: product.slug,
          title: product.title,
          brand: product.brand,
          category: product.category,
          url: `${linkBase.replace(/\/$/, "")}/product/${product.slug}.html`,
          price: variant ? toDecimalString(variant.price) : null,
          currency: variant?.price.currency ?? product.currency,
          availability: availabilityFor(product),
          gtin: variant?.gtin ?? null,
          images: product.images.map((image) => ({ url: image.url, alt: image.alt })),
          returnDays: product.returnPolicy.days,
        };
      }),
    },
    null,
    2
  )}\n`;
}

export interface SitemapEntry {
  url: string;
  /** ISO date. Omitted means no claim, which is better than a false one. */
  lastmod?: string;
}

/**
 * sitemap.xml for the catalogue, so the pages are discoverable on day one.
 *
 * Entries can carry their own date: a page that has not changed should not claim
 * it has. A single site-wide `lastmod` set to the build clock is the most common
 * way a sitemap trains a crawler to ignore it.
 */
export function sitemap(entries: (string | SitemapEntry)[], lastmod?: string): string {
  const xml = entries
    .map((entry) => {
      const url = typeof entry === "string" ? entry : entry.url;
      const date = typeof entry === "string" ? lastmod : entry.lastmod ?? lastmod;
      return `  <url><loc>${url}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`;
}
