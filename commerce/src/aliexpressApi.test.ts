import { describe, expect, it, vi } from "vitest";
import {
  MAX_PAGE_SIZE,
  MAX_PAGES,
  PRODUCT_QUERY_METHOD,
  ROW_HEADER,
  aliTimestamp,
  minorFrom,
  parseProductQuery,
  productQuery,
  pullCategory,
  rowFor,
  sign,
  signedRequest,
  toCsv,
  type AliProduct,
} from "./aliexpressApi";

/**
 * The pull, tested without a network and without a key.
 *
 * The three things that would waste a real day: a signature that is computed
 * slightly differently from the gateway's, a response parsed one level too
 * shallow, and a CSV whose headers the importer does not recognise. All three are
 * cheap to pin here and expensive to discover on a live call.
 */

const product = (over: Partial<AliProduct> = {}): AliProduct => ({
  id: "1005006",
  title: "Bamboo folding shelf rack, three tiers",
  priceMinor: 1_249,
  currency: "GBP",
  imageUrl: "https://ae01.alicdn.com/kf/x.jpg",
  productUrl: "https://www.aliexpress.com/item/1005006.html",
  category: "Home Storage",
  orders: 412,
  ...over,
});

describe("the signature", () => {
  it("matches the documented construction, pinned to a fixed vector", () => {
    /* Parameters sorted by name, `key + value` with no separators, HMAC-SHA256
       keyed with the secret, upper-cased hex. The vector is fixed so a change in
       construction cannot pass by being self-consistent. */
    expect(sign({ method: "x", b: "2", a: "1" }, "secret123")).toBe(
      "4F407977CA804BBE7BE74DE5F807F6C9051853828D4391E97767A208BDA0E95D"
    );
  });

  it("also speaks the older md5 method, for a key issued before sha256", () => {
    expect(sign({ method: "x", b: "2", a: "1" }, "secret123", "md5")).toBe("C75DFE3759820036DE1F7D575B83C848");
  });

  it("ignores order and a signature already present", () => {
    const first = sign({ a: "1", b: "2", method: "x" }, "s");
    expect(sign({ method: "x", b: "2", a: "1" }, "s")).toBe(first);
    expect(sign({ a: "1", b: "2", method: "x", sign: "IGNORED" }, "s")).toBe(first);
  });

  it("leaves an empty parameter out, because the gateway does the same", () => {
    /* "a1methodx", not "a1b2methodx": an empty value contributes nothing to the
       base string, which is why buildQuery omits them rather than sending "". */
    expect(sign({ a: "1", b: "", method: "x" }, "s")).toBe(sign({ a: "1", method: "x" }, "s"));
    expect(sign({ a: "1", b: "", method: "x" }, "s")).not.toBe(sign({ a: "1", b: "2", method: "x" }, "s"));
  });

  it("never puts the secret in the request it signs", () => {
    const request = signedRequest({
      appKey: "key-123",
      secret: "very-secret-value",
      params: productQuery({ page: 1, keywords: "bamboo" }),
      timestamp: aliTimestamp(new Date("2026-11-20T12:00:00Z")),
    });
    expect(JSON.stringify(request)).not.toContain("very-secret-value");
    expect(request.params.sign).toMatch(/^[A-F0-9]{64}$/);
    expect(request.params.method).toBe(PRODUCT_QUERY_METHOD);
    expect(request.params.sign_method).toBe("sha256");
    expect(request.params.app_key).toBe("key-123");
  });

  it("timestamps in the gateway's own timezone, not UTC", () => {
    /* AliExpress is GMT+8; a UTC timestamp is refused as an invalid signature
       for eight hours of every day, which is a wonderfully confusing bug. */
    expect(aliTimestamp(new Date("2026-11-20T12:00:00Z"))).toBe("2026-11-20 20:00:00");
    expect(aliTimestamp(new Date("2026-11-20T20:30:00Z"))).toBe("2026-11-21 04:30:00");
  });
});

describe("the query", () => {
  it("pins the market, the currency and the language to the shop's own", () => {
    const params = productQuery({ page: 2, keywords: "  coaster  " });
    expect(params.ship_to_country).toBe("GB");
    expect(params.target_currency).toBe("GBP");
    expect(params.page_no).toBe("2");
    expect(params.keywords).toBe("coaster");
  });

  it("clamps the page size, because the gateway rejects more than 50", () => {
    expect(productQuery({ page: 1, pageSize: 500 }).page_size).toBe(String(MAX_PAGE_SIZE));
    expect(productQuery({ page: 1, pageSize: 0 }).page_size).toBe("1");
    expect(productQuery({ page: -3 }).page_no).toBe("1");
  });

  it("leaves out a parameter it was not given, rather than sending an empty one", () => {
    const params = productQuery({ page: 1 });
    expect(params).not.toHaveProperty("keywords");
    expect(params).not.toHaveProperty("category_ids");
    expect(params).not.toHaveProperty("sort");
  });
});

describe("reading an answer", () => {
  const payload = (products: unknown[], total?: number) => ({
    aliexpress_affiliate_product_query_response: {
      resp_result: {
        resp_code: 200,
        result: {
          current_page_no: 1,
          current_record_count: products.length,
          ...(total === undefined ? {} : { total_record_count: total }),
          products: { product: products },
        },
      },
    },
  });

  const raw = (over: Record<string, unknown> = {}) => ({
    product_id: 1005006,
    product_title: "Bamboo folding shelf rack",
    target_sale_price: "12.49",
    target_original_price_currency: "GBP",
    product_main_image_url: "https://ae01.alicdn.com/kf/x.jpg",
    product_detail_url: "https://www.aliexpress.com/item/1005006.html",
    second_level_category_name: "Home Storage",
    lastest_volume: 412,
    evaluate_rate: "4.7",
    ship_from_country: "GB",
    ...over,
  });

  it("finds the products four levels down", () => {
    const answer = parseProductQuery(payload([raw()], 1200));
    expect(answer.error).toBeUndefined();
    expect(answer.total).toBe(1200);
    expect(answer.products).toHaveLength(1);
    expect(answer.products[0]).toMatchObject({
      id: "1005006",
      title: "Bamboo folding shelf rack",
      priceMinor: 1249,
      currency: "GBP",
      category: "Home Storage",
      orders: 412,
      shipFrom: "UK",
      rating: 4.7,
    });
  });

  it("turns a refusal into one sentence with a useful hint", () => {
    const badSign = parseProductQuery({ error_response: { code: 15, msg: "Invalid signature" } });
    expect(badSign.products).toEqual([]);
    expect(badSign.error).toContain("Invalid signature");
    expect(badSign.error).toContain("clock");

    const capped = parseProductQuery({ error_response: { code: 11, msg: "call limit exceeded" } });
    expect(capped.error).toContain("daily call cap");
  });

  it("drops a product it cannot price rather than importing a zero", () => {
    const answer = parseProductQuery(payload([raw({ target_sale_price: "" }), raw({ product_id: "2", target_sale_price: "9.99" })]));
    expect(answer.products.map((entry) => entry.id)).toEqual(["2"]);
  });

  it("reads money the way the feed writes it", () => {
    expect(minorFrom("12.49")).toBe(1249);
    expect(minorFrom("£12.49")).toBe(1249);
    expect(minorFrom(9)).toBe(900);
    expect(minorFrom("")).toBe(0);
    expect(minorFrom("-4")).toBe(0);
  });

  it("says nothing about a warehouse it cannot see", () => {
    expect(parseProductQuery(payload([raw({ ship_from_country: "" })])).products[0]!.shipFrom).toBeUndefined();
  });

  it("survives a shape it does not know", () => {
    expect(parseProductQuery(null).error).toContain("not JSON");
    expect(parseProductQuery({}).products).toEqual([]);
    expect(parseProductQuery({ aliexpress_affiliate_product_query_response: { resp_result: { result: {} } } }).products).toEqual([]);
  });
});

describe("the rows", () => {
  it("writes the nine columns the importer reads, and nothing invented", () => {
    const row = rowFor(product(), 250);
    expect(Object.keys(row)).toEqual([...ROW_HEADER]);
    expect(row.Price).toBe("12.49");
    expect(row.Shipping).toBe("2.50");
    /* Empty on purpose: the importer turns this into a to-do line. */
    expect(row["UK Price"]).toBe("");
    expect(row["Ships From"]).toBe("");
    expect(row.Orders).toBe("412");
  });

  it("carries a UK warehouse through when the answer states one", () => {
    expect(rowFor(product({ shipFrom: "UK" }), 0)["Ships From"]).toBe("UK");
  });

  it("quotes a title with a comma, a quote or a newline", () => {
    const csv = toCsv([product({ title: 'Shelf, "folding"\nrack' })], 250);
    const line = csv.split("\n")[1]!;
    expect(line.startsWith('1005006,"Shelf, ""folding""')).toBe(true);
  });

  it("starts with exactly the importer's headers", () => {
    expect(toCsv([], 0).trim()).toBe(
      "SKU,Product Name,Price,Shipping,UK Price,Image,Category,Ships From,Orders,Product URL"
    );
  });
});

describe("paging", () => {
  const answerFor = (ids: string[], total?: number) =>
    new Response(
      JSON.stringify({
        aliexpress_affiliate_product_query_response: {
          resp_result: {
            result: {
              ...(total === undefined ? {} : { total_record_count: total }),
              products: {
                product: ids.map((id) => ({
                  product_id: id,
                  product_title: `Product ${id}`,
                  target_sale_price: "9.99",
                  product_detail_url: `https://www.aliexpress.com/item/${id}.html`,
                })),
              },
            },
          },
        },
      }),
      { status: 200 }
    );

  const base = { appKey: "k", secret: "s", keywords: "shelf" };

  it("asks for the pages it was told to, and stops on a short page", async () => {
    const call = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = new URLSearchParams(String(init?.body));
      const page = Number(body.get("page_no"));
      return page === 1 ? answerFor(Array.from({ length: 50 }, (_, index) => `p${index}`), 900) : answerFor(["only-one"]);
    }) as unknown as typeof fetch;

    const result = await pullCategory({ ...base, pages: 5, pageSize: 50, fetchImpl: call });
    expect(call).toHaveBeenCalledTimes(2);
    expect(result.products).toHaveLength(51);
    expect(result.pages).toBe(2);
    expect(result.total).toBe(900);
  });

  it("stops when the total the search claims has been reached", async () => {
    const call = vi.fn(async () => answerFor(["a", "b"], 2)) as unknown as typeof fetch;
    const result = await pullCategory({ ...base, pages: 4, pageSize: 2, fetchImpl: call });
    expect(call).toHaveBeenCalledTimes(1);
    expect(result.products).toHaveLength(2);
  });

  it("keeps the pages it already has when a later page is refused", async () => {
    const call = vi.fn(async (_url: string, init?: RequestInit) => {
      const page = Number(new URLSearchParams(String(init?.body)).get("page_no"));
      return page === 1
        ? answerFor(["a", "b"])
        : new Response(JSON.stringify({ error_response: { code: 11, msg: "call limit exceeded" } }), { status: 200 });
    }) as unknown as typeof fetch;

    const result = await pullCategory({ ...base, pages: 3, pageSize: 2, fetchImpl: call });
    expect(result.products).toHaveLength(2);
    expect(result.errors[0]).toContain("daily call cap");
  });

  it("reports an HTTP failure and a network failure without throwing", async () => {
    const unavailable = vi.fn(async () => new Response("", { status: 503 })) as unknown as typeof fetch;
    expect((await pullCategory({ ...base, pages: 1, fetchImpl: unavailable })).errors[0]).toContain("HTTP 503");

    const broken = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    expect((await pullCategory({ ...base, pages: 1, fetchImpl: broken })).errors[0]).toContain("could not be reached");
  });

  it("does not repeat a product that appears on two pages", async () => {
    const call = vi.fn(async () => answerFor(["same", "same-2"])) as unknown as typeof fetch;
    const result = await pullCategory({ ...base, pages: 3, pageSize: 2, fetchImpl: call });
    expect(result.products.map((entry) => entry.id)).toEqual(["same", "same-2"]);
  });

  it("never asks for more pages than the cap", async () => {
    const call = vi.fn(async () => answerFor(Array.from({ length: 50 }, (_, index) => `p${index}`)));
    const result = await pullCategory({ ...base, pages: 500, pageSize: 50, pauseMs: 0, fetchImpl: call as unknown as typeof fetch });
    expect(call.mock.calls.length).toBeLessThanOrEqual(MAX_PAGES);
    expect(result.pages).toBeGreaterThan(0);
  });

  it("sends a form body, not JSON, because the gateway reads x-www-form-urlencoded", async () => {
    const call = vi.fn(async () => answerFor(["a"])) as unknown as typeof fetch;
    await pullCategory({ ...base, pages: 1, fetchImpl: call });
    const [, init] = (call as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0]!;
    expect(String(init.headers && (init.headers as Record<string, string>)["Content-Type"])).toContain("x-www-form-urlencoded");
    expect(String(init.body)).toContain("method=aliexpress.affiliate.product.query");
    expect(String(init.body)).toContain("ship_to_country=GB");
    expect(String(init.body)).not.toContain("secret");
  });
});
