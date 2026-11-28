/**
 * Structured data, written once and reused by every surface.
 *
 * AI shopping agents and Merchant Centre read the same properties, and they
 * read them before any prose. A product without a complete Offer, identifiers
 * and a return policy is skipped. Everything in this module is schema.org
 * valid and free of undefined keys, so it can be serialised straight into a
 * <script type="application/ld+json">.
 */
import { availabilityUrl, availability, type Product, type Variant } from "./catalog";
import { toDecimalString, type Currency } from "./money";
import { gtinProblem } from "./gtin";

export interface JsonLd {
  [key: string]: unknown;
}

export interface ProductLdOptions {
  /** Canonical product URL, absolute. */
  url: string;
  /** Absolute image base; images must be crawlable. */
  siteName: string;
  /** Return policy window in days; falls back to the product's own. */
  returnDays?: number;
  /** Set false to publish a variant out of stock rather than omit it. */
  includeOutOfStock?: boolean;
  /** What delivery actually costs and how long it takes, so the offer tells the truth. */
  shipping?: { rate: string; minDays: number; maxDays: number; free?: boolean };
  /** A date, not a promise: the price is valid until then. */
  priceValidUntil?: string;
  /** Material, dimensions and so on, published as additionalProperty. */
  specs?: Record<string, string>;
}

const clean = (value: { [key: string]: unknown }): JsonLd =>
  Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined && entry !== null && entry !== ""));

export function productJsonLd(product: Product, variant: Variant, options: ProductLdOptions): JsonLd {
  const state = availability(variant);
  const returnDays = options.returnDays ?? product.returnPolicy.days;
  const currency: Currency = product.currency;

  const offer = clean({
    "@type": "Offer",
    url: options.url,
    price: toDecimalString(variant.price),
    priceCurrency: currency,
    availability: availabilityUrl(state),
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: options.siteName },
    priceValidUntil: options.priceValidUntil,
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: options.shipping?.rate ?? "0.00", currency },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: {
          "@type": "QuantitativeValue",
          minValue: options.shipping?.minDays ?? 1,
          maxValue: options.shipping?.maxDays ?? 3,
          unitCode: "DAY",
        },
      },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "GB",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: returnDays,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: product.returnPolicy.freeReturns ? "https://schema.org/FreeReturn" : "https://schema.org/ReturnShippingFees",
    },
  });

  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: variant.sku,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    image: product.images.map((image) => image.url),
    url: options.url,
    offers: offer,
  };

  /* Only a barcode whose check digit proves it is real: an invalid GTIN in
     structured data is a claim about identity that is not true. */
  if (variant.gtin && !gtinProblem(variant.gtin)) data.gtin13 = variant.gtin;
  if (variant.mpn) data.mpn = variant.mpn;
  if (variant.weightGrams) {
    data.weight = { "@type": "QuantitativeValue", value: variant.weightGrams, unitCode: "GRM" };
  }
  const properties = { ...(product.specs ?? {}), ...(options.specs ?? {}) };
  if (Object.keys(properties).length) {
    data.additionalProperty = Object.entries(properties).map(([name, value]) => ({
      "@type": "PropertyValue",
      name: name === "Dimensions" ? "size" : name === "Material" ? "material" : name,
      value,
    }));
  }
  if (product.rating && product.rating.count > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating.value.toFixed(1),
      reviewCount: product.rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}

export function breadcrumbJsonLd(trail: { name: string; url: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.url,
    })),
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

/** FAQ pages earn answer-box and AI-answer visibility, and cost nothing extra. */
export function faqJsonLd(entries: FaqEntry[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}

/**
 * An editorial page as an Article, with the sources it cites.
 *
 * Two fields do the work. `dateModified` is what tells an engine the page is
 * maintained rather than abandoned — content under six months old is cited
 * several times more often than older content — and `citation` lists the external
 * sources, which is the machine-readable half of the one intervention with a
 * measured citation lift: a page that cites somebody is preferred over a page
 * that asserts.
 */
export function articleJsonLd(input: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  authorUrl: string;
  citations: string[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.url,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: { "@type": "Organization", name: input.authorName, url: input.authorUrl },
    publisher: { "@type": "Organization", name: input.authorName, url: input.authorUrl },
    ...(input.citations.length ? { citation: input.citations } : {}),
  };
}

/**
 * llms.txt: a plain-text map for answer engines. Cheaper than hoping a crawler
 * works out the site from JavaScript, and it states the prices and policies
 * that must not be paraphrased wrongly.
 */
export function llmsTxt(site: {
  name: string;
  url: string;
  summary: string;
  currency: Currency;
  facts: string[];
  products: { title: string; url: string; price: string }[];
  policies: { returns: string; delivery: string; contact: string };
}): string {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.summary}`,
    "",
    `Canonical: ${site.url}`,
    `Prices are in ${site.currency} and include VAT.`,
    "",
    "## Facts",
    ...site.facts.map((fact) => `- ${fact}`),
    "",
    "## Products",
    ...site.products.map((product) => `- [${product.title}](${product.url}) — ${product.price}`),
    "",
    "## Policies",
    `- Returns: ${site.policies.returns}`,
    `- Delivery: ${site.policies.delivery}`,
    `- Contact: ${site.policies.contact}`,
    "",
  ];
  return lines.join("\n");
}

/** Every product page needs a title and description a shopper would click. */
export function pageMeta(product: Product, price: string): { title: string; description: string } {
  const title = `${product.title} — ${product.brand}`;
  const description = `${product.brand} ${product.title}. ${price} including VAT. ${product.returnPolicy.summary} ${
    product.description.split(/(?<=\.)\s/)[0] ?? ""
  }`.trim();
  return { title: title.slice(0, 60), description: description.slice(0, 155) };
}
