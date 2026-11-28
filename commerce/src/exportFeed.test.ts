import { describe, expect, it } from "vitest";
import { googleFeed, openaiFeed, productsJson, sitemap, GOOGLE_HEADERS, OPENAI_HEADERS } from "./exportFeed";
import { parseCsv } from "./csv";
import { importCsv } from "./importProducts";
import { validateProduct } from "./catalog";

const csv = [
  "Product ID,Product Name,Product Description,RRP,Stock,Stock Status,Image URL,Brand,Category,EAN,MPN",
  'AOS-1,Bamboo shelf,"A three tier bamboo shelf that folds flat, holds 15kg per tier and needs no tools.",49.99,24,In stock,https://cdn.example.com/shelf.jpg,Harbour & Fen,Home,5061234567894,HF-1',
  "AOS-2,Rattan basket,\"Three nesting baskets with washable cotton liners and cut out handles, sized 30cm, 25cm and 20cm wide.\",34.00,0,Out of stock,https://cdn.example.com/basket.jpg,Harbour & Fen,Home,,HF-2",
].join("\n");

const products = importCsv(csv, { defaultBrand: "Harbour & Fen" }).products;

describe("Google Merchant feed", () => {
  const feed = googleFeed(products, { linkBase: "https://shop.example/", shipping: "GB::Free delivery:0.00 GBP" });

  it("writes one row per product with the required columns", () => {
    const table = parseCsv(feed.csv);
    expect(table.headers).toEqual([...GOOGLE_HEADERS]);
    expect(table.rows).toHaveLength(2);
    for (const header of ["id", "title", "description", "link", "image_link", "availability", "price", "brand", "condition"]) {
      expect(table.rows[0]![header]).toBeTruthy();
    }
  });

  it("formats price and availability the way Google validates them", () => {
    const table = parseCsv(feed.csv);
    expect(table.rows[0]!.price).toBe("49.99 GBP");
    expect(table.rows[0]!.availability).toBe("in_stock");
    expect(table.rows[1]!.availability).toBe("out_of_stock");
    expect(table.rows[0]!.condition).toBe("new");
    expect(table.rows[0]!.link).toBe("https://shop.example/product/bamboo-shelf.html");
  });

  it("strips markup from the description and keeps it under the cap", () => {
    const marked = importCsv(
      'Handle,Title,Body (HTML),Variant Price,Image Src\nthing,Thing,"<p>Hello <strong>there</strong> shopper, this is a description long enough to survive a feed.</p>",9.99,https://cdn.example.com/t.jpg'
    ).products;
    const row = parseCsv(googleFeed(marked, { linkBase: "https://shop.example" }).csv).rows[0]!;
    expect(row.description).not.toContain("<p>");
    expect(row.description).toBe("Hello there shopper, this is a description long enough to survive a feed.");
    expect(row.title.length).toBeLessThanOrEqual(150);
    expect(row.description.length).toBeLessThanOrEqual(5000);
  });

  it("rejects a product Google would reject, with the reason", () => {
    const noImage = importCsv("id,title,price,description\n1,Thing,9.99,A perfectly ordinary description of a thing, long enough to pass validation checks.").products;
    const result = googleFeed(noImage, { linkBase: "https://shop.example" });
    expect(result.rows).toEqual([]);
    expect(result.rejected[0]!.reason).toContain("image");
  });

  it("tells Google honestly when a product has no barcode, rather than leaving it blank", () => {
    const table = parseCsv(feed.csv);
    expect(table.rows[0]!.identifier_exists).toBe("yes");
    /* The basket has an MPN but no EAN: still identifiable. */
    expect(table.rows[1]!.identifier_exists).toBe("yes");

    const bare = importCsv(
      "id,title,price,description,image\nbare,Plain thing,9.99,A perfectly ordinary description of a thing that runs long enough to pass.,https://cdn.example.com/t.jpg"
    ).products;
    const row = parseCsv(googleFeed(bare, { linkBase: "https://shop.example" }).csv).rows[0]!;
    expect(row.gtin).toBe("");
    expect(row.identifier_exists).toBe("no");
  });

  it("warns, without dropping the row, when the image is one Merchant Center cannot read", () => {
    const svg = importCsv(
      "id,title,price,description,image\nsvg,Thing,9.99,A perfectly ordinary description of a thing that runs long enough to pass.,https://cdn.example.com/thing.svg"
    ).products;
    const result = googleFeed(svg, { linkBase: "https://shop.example" });
    expect(result.rows).toHaveLength(1);
    expect(result.rejected).toEqual([]);
    expect(result.warnings[0]!.reason).toContain("Merchant Center will reject");
    /* The sample feed uses real photography, so nothing to warn about. */
    expect(feed.warnings).toEqual([]);
  });

  it("keeps the identifier fields it was given", () => {
    const row = parseCsv(feed.csv).rows[0]!;
    expect(row.gtin).toBe("5061234567894");
    expect(row.mpn).toBe("HF-1");
    expect(row.brand).toBe("Harbour & Fen");
  });
});

describe("the OpenAI product feed", () => {
  const options = {
    linkBase: "https://shop.example/",
    sellerName: "Harbour & Fen",
    policies: {
      privacy: "https://shop.example/pages/privacy.html",
      terms: "https://shop.example/pages/terms.html",
      returns: "https://shop.example/pages/delivery-returns.html",
    },
  };
  const feed = openaiFeed(products, options);

  it("spells price and availability the way the ACP spec does", () => {
    const table = parseCsv(feed.csv);
    expect(table.headers).toEqual([...OPENAI_HEADERS]);
    expect(table.rows).toHaveLength(2);
    expect(table.rows[0]!.price).toBe("49.99 GBP");
    expect(table.rows[0]!.availability).toBe("in_stock");
    expect(table.rows[1]!.availability).toBe("out_of_stock");
    expect(table.ragged).toBe(0);
  });

  it("sends a GTIN or an MPN with a brand, and never a made-up barcode", () => {
    const [first, second] = feed.rows;
    /* The CSV row has a valid EAN, so it is published as sent. */
    expect(first!.gtin).toBe("5061234567894");
    expect(first!.mpn).toBe("HF-1");
    /* The second has no barcode and says so, rather than borrowing one. */
    expect(second!.gtin).toBe("");
    expect(second!.mpn).toBe("HF-2");
    expect(second!.brand).toBe("Harbour & Fen");
  });

  it("carries the three policy URLs, because checkout cannot exist without them", () => {
    for (const row of feed.rows) {
      expect(row.seller_privacy_policy).toBe(options.policies.privacy);
      expect(row.seller_tos).toBe(options.policies.terms);
      expect(row.seller_return_policy).toBe(options.policies.returns);
    }
  });

  it("claims discovery, not checkout, unless an integration exists", () => {
    for (const row of feed.rows) {
      expect(row.is_eligible_search).toBe("true");
      expect(row.is_eligible_checkout).toBe("false");
    }
    /* The flag is a switch, not a marketing claim: turn it on deliberately. */
    const withCheckout = openaiFeed(products, { ...options, checkout: true });
    expect(withCheckout.rows[0]!.is_eligible_checkout).toBe("true");
  });

  it("refuses a row it cannot make worth anything", () => {
    const [product] = products;
    const noImage = openaiFeed([{ ...product!, images: [] }], options);
    expect(noImage.rejected[0]!.reason).toContain("image_url");

    const noIdentifier = openaiFeed(
      [{ ...product!, variants: product!.variants.map((variant) => ({ ...variant, gtin: undefined, mpn: undefined })) }],
      options
    );
    expect(noIdentifier.rejected[0]!.reason).toMatch(/no GTIN and no MPN/);

    const thin = openaiFeed([{ ...product!, description: "A shelf." }], options);
    expect(thin.rejected[0]!.reason).toContain("description");
  });
});

describe("products.json and sitemap", () => {
  it("is data a front end or an app can read", () => {
    const data = JSON.parse(productsJson(products, "https://shop.example"));
    expect(data.currency).toBe("GBP");
    expect(data.products[0]).toMatchObject({
      title: "Bamboo shelf",
      slug: "bamboo-shelf",
      price: "49.99",
      currency: "GBP",
      availability: "in_stock",
      url: "https://shop.example/product/bamboo-shelf.html",
      returnDays: 30,
    });
    expect(data.products[1].availability).toBe("out_of_stock");
  });

  it("lists every page once", () => {
    const xml = sitemap(["https://shop.example/", "https://shop.example/product/bamboo-shelf.html"]);
    expect(xml.match(/<loc>/g)).toHaveLength(2);
    expect(xml.startsWith("<?xml")).toBe(true);
  });

  it("dates a page only when the caller can stand behind the date", () => {
    const xml = sitemap([
      { url: "https://shop.example/guides/firewood.html", lastmod: "2026-11-20" },
      { url: "https://shop.example/product/bamboo-shelf.html" },
    ]);
    expect(xml).toContain("<loc>https://shop.example/guides/firewood.html</loc><lastmod>2026-11-20</lastmod>");
    /* No date is better than the build clock pretending to be an edit. */
    expect(xml).toContain("<loc>https://shop.example/product/bamboo-shelf.html</loc></url>");
    /* A site-wide default still works for callers that want one. */
    expect(sitemap(["https://shop.example/"], "2026-01-02")).toContain("<lastmod>2026-01-02</lastmod>");
  });
});

describe("the imported rows stay valid products", () => {
  it("passes the framework's own validation", () => {
    expect(products.flatMap((product) => validateProduct(product))).toEqual([]);
  });
});
