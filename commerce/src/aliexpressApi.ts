/**
 * The AliExpress product query, as a file of rows the importer already reads.
 *
 * The runbook has said for weeks that the affiliate API is "the nearest thing to
 * a bulk import" and that it produces "the exact nine columns, as JSON". This is
 * the code behind that sentence, and it is deliberately small: sign a request,
 * page through an answer, and write a CSV that `import:aliexpress` accepts
 * without being changed.
 *
 * **What the API does not give you, and this will not invent:**
 *
 *  - **Freight.** The product query returns a price, not a shipping cost, and the
 *    margin model needs both. So `shippingMinor` is a required input rather than
 *    a default of zero: a blank freight is a margin that looks better than it is,
 *    which is the one failure mode that costs real money.
 *  - **The UK price.** That is the human's job, and the importer already writes a
 *    to-do file for it. This leaves the column blank on purpose.
 *  - **The warehouse.** Listings that ship from a UK or EU warehouse look like
 *    every other listing in this endpoint. `Ships From` is carried through only
 *    when the answer says so, and is blank (which the importer reads as China)
 *    when it does not.
 *
 * Docs: https://open.aliexpress.com/doc/api.htm — `aliexpress.affiliate.product.query`
 * on the SYNC gateway, `sign_method=sha256`.
 */
import { createHash, createHmac } from "node:crypto";

export const SYNC_ENDPOINT = "https://api-sg.aliexpress.com/sync";
export const PRODUCT_QUERY_METHOD = "aliexpress.affiliate.product.query";

/** The endpoint says tens per page; 50 is the documented ceiling. */
export const MAX_PAGE_SIZE = 50;
/** A category is a night's work, not a denial of service. */
export const MAX_PAGES = 20;

export type SignMethod = "sha256" | "md5";

/**
 * AliExpress timestamps are GMT+8, not UTC, and a clock skew of an hour is
 * refused as an invalid signature. So the shift is done here rather than hoped for.
 */
 export function aliTimestamp(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + 8 * 3600_000);
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())} ` +
    `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`
  );
}

/**
 * The signature: parameters sorted by name, `key + value` concatenated with no
 * separators, then HMAC-SHA256 keyed with the app secret and upper-cased.
 *
 * The secret is never part of the returned string and never part of a URL — the
 * only thing that leaves this process is the signature it produces.
 */
export function sign(params: Record<string, string>, secret: string, method: SignMethod = "sha256"): string {
  const base = Object.keys(params)
    .filter((key) => key !== "sign" && params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}${params[key]}`)
    .join("");
  if (method === "md5") {
    /* The older gateway method: secret at both ends, MD5, upper case. Kept
       because a key issued before sha256 became the default only speaks this. */
    return createHash("md5").update(`${secret}${base}${secret}`).digest("hex").toUpperCase();
  }
  return createHmac("sha256", secret).update(base).digest("hex").toUpperCase();
}

export interface SignedRequest {
  method: string;
  params: Record<string, string>;
  endpoint: string;
}

/** Every parameter that goes on the wire, signature included. */
export function signedRequest(input: {
  appKey: string;
  secret: string;
  method?: string;
  params: Record<string, string>;
  timestamp?: string;
  signMethod?: SignMethod;
}): SignedRequest {
  const method = input.method ?? PRODUCT_QUERY_METHOD;
  const signMethod = input.signMethod ?? "sha256";
  const params: Record<string, string> = {
    ...input.params,
    app_key: input.appKey,
    method,
    timestamp: input.timestamp ?? aliTimestamp(),
    sign_method: signMethod,
    format: "json",
    v: "2.0",
  };
  const sign = signAll(params, input.secret, signMethod);
  return { method, endpoint: SYNC_ENDPOINT, params: { ...params, sign } };
}

const signAll = (params: Record<string, string>, secret: string, method: SignMethod) => sign(params, secret, method);

/** The product query's own parameters, with the UK market pinned. */
export function productQuery(input: {
  page: number;
  pageSize?: number;
  keywords?: string;
  categoryId?: string;
  sort?: string;
}): Record<string, string> {
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.round(input.pageSize ?? MAX_PAGE_SIZE)));
  const params: Record<string, string> = {
    /* The shop sells into the UK, so the price, the currency and the market are
       pinned to GB rather than left to whatever the key's default is. */
    ship_to_country: "GB",
    target_currency: "GBP",
    target_language: "EN",
    page_no: String(Math.max(1, Math.round(input.page))),
    page_size: String(pageSize),
  };
  if (input.keywords?.trim()) params.keywords = input.keywords.trim();
  if (input.categoryId?.trim()) params.category_ids = input.categoryId.trim();
  if (input.sort?.trim()) params.sort = input.sort.trim();
  return params;
}

export interface AliProduct {
  /** The item id, which is the SKU — so a row can always be found again. */
  id: string;
  title: string;
  /** What the seller charges, in pence. */
  priceMinor: number;
  currency: string;
  imageUrl: string;
  productUrl: string;
  category: string;
  /** How many the listing has sold: a thin signal, not proof. */
  orders: number;
  /** "UK", "CN"… when the answer says; otherwise undefined. */
  shipFrom?: string;
  /** The listing's own rating out of 5, when it has one. */
  rating?: number;
}

export interface ProductQueryAnswer {
  products: AliProduct[];
  /** How many the search says exist, when it says. */
  total: number | null;
  /** The API's own refusal, in one sentence, when it refused. */
  error?: string;
}

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "");

/** "12.34" → 1234. Inside a JSON answer, prices arrive as strings. */
export function minorFrom(value: unknown): number {
  const stated = text(value);
  /* A minus sign in a price is a feed bug, not a discount: returning the positive
     number would import it as a normal price, which is the worst of both. */
  if (stated.includes("-")) return 0;
  const raw = stated.replace(/[^\d.]/g, "");
  if (!raw) return 0;
  const number = Number(raw);
  return Number.isFinite(number) && number > 0 ? Math.round(number * 100) : 0;
}

const num = (value: unknown): number => {
  const parsed = Number(text(value).replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

/** A warehouse, when the listing states one. Never inferred from the price. */
function warehouseOf(record: Record<string, unknown>): string | undefined {
  const candidates = [record.ship_from_country, record.shipFromCountry, record.warehouse, record.ships_from];
  for (const candidate of candidates) {
    const value = text(candidate).toUpperCase();
    if (!value) continue;
    if (value === "UNITED KINGDOM" || value === "GB" || value === "UK") return "UK";
    if (value === "CHINA" || value === "CN") return "CN";
    if (/^[A-Z]{2}$/.test(value)) return value;
  }
  return undefined;
}

/**
 * One answer from the API, into products.
 *
 * The response nests four deep (`…_response.resp_result.result.products.product`),
 * and an error comes back as `error_response` with a code and a message. Both
 * shapes are handled here so the CLI never prints `[object Object]` as a reason.
 */
export function parseProductQuery(payload: unknown): ProductQueryAnswer {
  if (!payload || typeof payload !== "object") {
    return { products: [], total: null, error: "The API answered something that is not JSON." };
  }
  const record = payload as Record<string, unknown>;

  if (record.error_response && typeof record.error_response === "object") {
    const error = record.error_response as Record<string, unknown>;
    const code = text(error.code) || text(error.error_code) || "unknown";
    const message = text(error.msg) || text(error.error_msg) || text(error.message) || "no message";
    const hint =
      code === "15" || /sign/i.test(message)
        ? " The signature was refused: check the app secret, and that the machine's clock is not more than an hour out."
        : code === "11" || /limit/i.test(message)
          ? " The daily call cap was reached: a category takes a night, not a minute."
          : "";
    return { products: [], total: null, error: `AliExpress refused (${code}): ${message}.${hint}` };
  }

  const envelope = (record.aliexpress_affiliate_product_query_response ?? record) as Record<string, unknown>;
  const result = ((envelope.resp_result ?? {}) as Record<string, unknown>).result as Record<string, unknown> | undefined;
  const list = ((result?.products as Record<string, unknown> | undefined)?.product ?? []) as unknown;
  const entries = Array.isArray(list) ? list : list ? [list] : [];

  const products: AliProduct[] = [];
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const id = text(item.product_id) || text(item.productId);
    const title = text(item.product_title) || text(item.productTitle);
    const priceMinor = minorFrom(item.target_sale_price ?? item.sale_price ?? item.original_price);
    if (!id || !title || !priceMinor) continue;
    const imageUrl = text(item.product_main_image_url) || text(item.productMainImageUrl);
    const productUrl = text(item.product_detail_url) || text(item.promotion_link);
    products.push({
      id,
      title,
      priceMinor,
      currency: text(item.target_original_price_currency) || text(item.currency) || "GBP",
      imageUrl,
      productUrl,
      category: text(item.second_level_category_name) || text(item.first_level_category_name) || "General",
      orders: Math.round(num(item.lastest_volume ?? item.orders ?? item.volume)),
      ...(warehouseOf(item) ? { shipFrom: warehouseOf(item)! } : {}),
      ...(num(item.evaluate_rate) > 0 ? { rating: num(item.evaluate_rate) } : {}),
    });
  }

  return { products, total: result && text(result.total_record_count) ? Number(text(result.total_record_count)) : null };
}

/** The nine columns the importer reads, plus the benchmark URL it ignores. */
export const ROW_HEADER = [
  "SKU",
  "Product Name",
  "Price",
  "Shipping",
  "UK Price",
  "Image",
  "Category",
  "Ships From",
  "Orders",
  "Product URL",
] as const;

export type Row = Record<(typeof ROW_HEADER)[number], string>;

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
const money = (minor: number) => (minor / 100).toFixed(2);

/**
 * One product → one row.
 *
 * `UK Price` is empty on purpose: the importer turns an empty benchmark into a
 * to-do line, and a price typed in by a script would be a guess dressed as a market.
 */
export function rowFor(product: AliProduct, shippingMinor: number): Row {
  return {
    SKU: product.id,
    "Product Name": product.title,
    Price: money(product.priceMinor),
    Shipping: money(shippingMinor),
    "UK Price": "",
    Image: product.imageUrl,
    Category: product.category,
    "Ships From": product.shipFrom ?? "",
    Orders: String(product.orders),
    "Product URL": product.productUrl,
  };
}

export function toCsv(products: AliProduct[], shippingMinor: number): string {
  const lines = [ROW_HEADER.join(",")];
  for (const product of products) {
    const row = rowFor(product, shippingMinor);
    lines.push(ROW_HEADER.map((column) => csvCell(row[column])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export interface PullOptions {
  appKey: string;
  secret: string;
  keywords?: string;
  categoryId?: string;
  sort?: string;
  pages?: number;
  pageSize?: number;
  /** Milliseconds between pages: the cap is daily, but courtesy is free. */
  pauseMs?: number;
  /** Injected so the loop can be tested without a network. */
  fetchImpl?: typeof fetch;
  now?: Date;
  signMethod?: SignMethod;
  /** Told about each page as it lands, for a CLI that is quiet for a minute. */
  onPage?: (page: number, got: number, total: number | null) => void;
}

export interface PullResult {
  products: AliProduct[];
  pages: number;
  /** The API's refusals, in order. A pull that stops on one still returns what it had. */
  errors: string[];
  total: number | null;
}

/**
 * Page through a keyword or category until one of four things is true: the pages
 * asked for, the results the API says exist, a short page (the last one), or a
 * refusal.
 *
 * A refusal does not throw away the pages already fetched — a cap reached on page
 * nine still leaves eight pages of perfectly good rows, and pretending otherwise
 * would mean starting again tomorrow from nothing.
 */
export async function pullCategory(options: PullOptions): Promise<PullResult> {
  const pages = Math.min(MAX_PAGES, Math.max(1, Math.round(options.pages ?? 1)));
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.round(options.pageSize ?? MAX_PAGE_SIZE)));
  const call = options.fetchImpl ?? fetch;
  const seen = new Set<string>();
  const products: AliProduct[] = [];
  const errors: string[] = [];
  let total: number | null = null;
  let done = 0;

  for (let page = 1; page <= pages; page += 1) {
    const request = signedRequest({
      appKey: options.appKey,
      secret: options.secret,
      params: productQuery({ page, pageSize, keywords: options.keywords, categoryId: options.categoryId, sort: options.sort }),
      timestamp: aliTimestamp(options.now ?? new Date()),
      signMethod: options.signMethod ?? "sha256",
    });

    let payload: unknown;
    try {
      const response = await call(request.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(request.params).toString(),
      });
      if (!response.ok) {
        errors.push(`Page ${page}: the gateway answered HTTP ${response.status}.`);
        break;
      }
      payload = await response.json();
    } catch {
      errors.push(`Page ${page}: the gateway could not be reached.`);
      break;
    }

    const answer = parseProductQuery(payload);
    if (answer.error) {
      errors.push(`Page ${page}: ${answer.error}`);
      break;
    }

    total = answer.total ?? total;
    let fresh = 0;
    for (const product of answer.products) {
      if (seen.has(product.id)) continue;
      seen.add(product.id);
      products.push(product);
      fresh += 1;
    }
    done = page;
    options.onPage?.(page, answer.products.length, total);

    if (answer.products.length < pageSize) break;
    if (total !== null && products.length >= total) break;
    if (page < pages && (options.pauseMs ?? 0) > 0) {
      await new Promise((resolve) => setTimeout(resolve, options.pauseMs ?? 0));
    }
    /* A page that was entirely duplicates means paging is not advancing. */
    if (fresh === 0) break;
  }

  return { products, pages: done, errors, total };
}
