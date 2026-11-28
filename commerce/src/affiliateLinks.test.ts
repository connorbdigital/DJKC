import { describe, expect, it } from "vitest";
import { CLICKREF_MAX, DISCLOSURE, RETAILERS, amazonLink, anchor, awinLink, clickrefFor, retailerById, sameRetailer, trackedUrl } from "./affiliateLinks";
import { clickKey, handleAffiliateClick } from "./affiliateClick";

const env = { AWIN_PUBLISHER_ID: "1944389" };

describe("the click reference", () => {
  it("is a sub-id that survives every hop in the chain", () => {
    expect(clickrefFor(["Bamboo Shelf / 16\"", "Amazon UK!"])) .toBe("bamboo-shelf-16-amazon-uk");
    expect(clickrefFor([undefined, "  ", "x"])).toBe("x");
  });

  it("is capped, and never ends in a hyphen", () => {
    const long = clickrefFor(["a".repeat(60), "b".repeat(60)]);
    expect(long).toHaveLength(CLICKREF_MAX);
    expect(long.endsWith("-")).toBe(false);
  });

  it("cannot smuggle anything into the query string", () => {
    expect(clickrefFor(["a?b=c&d=e"])).toBe("a-b-c-d-e");
    expect(clickrefFor(["../../etc/passwd"])).toBe("etc-passwd");
  });
});

describe("an Awin link", () => {
  const url = new URL(
    awinLink({ advertiserId: "17151", publisherId: "1944389", destination: "https://www.aosom.co.uk/product/1", clickref: "shelf" }),
  );

  it("uses the parameters Awin documents", () => {
    expect(url.origin + url.pathname).toBe("https://www.awin1.com/cread.php");
    expect(url.searchParams.get("awinmid")).toBe("17151");
    expect(url.searchParams.get("awinaffid")).toBe("1944389");
    expect(url.searchParams.get("clickref")).toBe("shelf");
    expect(url.searchParams.get("ued")).toBe("https://www.aosom.co.uk/product/1");
  });

  it("encodes the destination so it cannot add parameters of its own", () => {
    const evil = awinLink({
      advertiserId: "1",
      publisherId: "2",
      destination: "https://www.aosom.co.uk/x?awinaffid=999",
    });
    expect(evil).toContain("awinaffid=2");
    expect(evil.match(/awinaffid=/g)).toHaveLength(1);
  });
});

describe("an Amazon link", () => {
  it("keeps the product page and adds the tag", () => {
    const url = new URL(amazonLink({ tag: "yours-21", destination: "https://www.amazon.co.uk/dp/B0EXAMPLE" }));
    expect(url.pathname).toBe("/dp/B0EXAMPLE");
    expect(url.searchParams.get("tag")).toBe("yours-21");
  });
});

describe("the destination check", () => {
  const aosom = retailerById("aosom")!;

  it("accepts the retailer and its subdomains, over https", () => {
    expect(sameRetailer(aosom, "https://aosom.co.uk/product/1")).toBe(true);
    expect(sameRetailer(aosom, "https://www.aosom.co.uk/product/1")).toBe(true);
    expect(sameRetailer(aosom, "https://aosom.co.uk")).toBe(true);
  });

  it("refuses lookalikes, other hosts and plain http", () => {
    expect(sameRetailer(aosom, "https://aosom.co.uk.evil.example/product")).toBe(false);
    expect(sameRetailer(aosom, "https://notaosom.co.uk/product")).toBe(false);
    expect(sameRetailer(aosom, "https://evil.example/?aosom.co.uk")).toBe(false);
    expect(sameRetailer(aosom, "http://www.aosom.co.uk/product")).toBe(false);
    expect(sameRetailer(aosom, "javascript:alert(1)")).toBe(false);
    expect(sameRetailer(aosom, "not a url")).toBe(false);
  });
});

describe("building one", () => {
  it("needs a publisher id before it can attribute anything, and says where to get one", () => {
    const built = trackedUrl({ retailerId: "aosom", env: {} });
    expect(built.ok).toBe(false);
    if (built.ok) return;
    expect(built.reason).toMatch(/publisher id/);
    expect(built.fix).toMatch(/AWIN_PUBLISHER_ID/);
  });

  it("builds the Aosom link from the published advertiser id when the env is silent", () => {
    const built = trackedUrl({ retailerId: "aosom", page: "shop", product: "HG-1001", env });
    if (!built.ok) throw new Error(built.reason);
    const url = new URL(built.url);
    expect(url.searchParams.get("awinmid")).toBe("17151");
    expect(url.searchParams.get("clickref")).toBe("shop-hg-1001");
  });

  it("lets the dashboard win over the published id", () => {
    const built = trackedUrl({ retailerId: "aosom", env: { ...env, AWIN_AOSOM_MERCHANT_ID: "99999" } });
    if (!built.ok) throw new Error(built.reason);
    expect(new URL(built.url).searchParams.get("awinmid")).toBe("99999");
  });

  it("refuses a destination that is not the retailer's", () => {
    const built = trackedUrl({ retailerId: "aosom", destination: "https://evil.example/x", env });
    expect(built.ok).toBe(false);
    if (built.ok) return;
    expect(built.reason).toMatch(/not on/);
  });

  it("refuses an Amazon link with no tag, because it would pay nobody", () => {
    const built = trackedUrl({ retailerId: "amazon-uk", env: {} });
    expect(built.ok).toBe(false);
    if (built.ok) return;
    expect(built.fix).toMatch(/AMAZON_TAG/);
  });

  it("knows every retailer it advertises", () => {
    expect(RETAILERS.map((retailer) => retailer.id).sort()).toEqual(["amazon-uk", "aosom"]);
    expect(trackedUrl({ retailerId: "nope", env }).ok).toBe(false);
  });
});

describe("the redirect endpoint", () => {
  const click = { retailer: "aosom", product: "HG-1001", page: "shop", at: 0 };

  it("sends the visitor on with a 302 that nothing may cache or index", async () => {
    const result = await handleAffiliateClick({ search: "?r=aosom&p=HG-1001&page=shop", env, now: 1_760_000_000_000 });
    expect(result.status).toBe(302);
    expect(result.headers.Location).toContain("awin1.com/cread.php");
    expect(result.headers.Location).toContain("clickref=shop-hg-1001");
    expect(result.headers["Cache-Control"]).toBe("no-store");
    expect(result.headers["X-Robots-Tag"]).toMatch(/noindex/);
    expect(result.headers["Referrer-Policy"]).toBe("no-referrer");
  });

  it("counts the click before it lets go", async () => {
    const seen: unknown[] = [];
    await handleAffiliateClick({
      search: "?r=aosom&p=HG-1001&page=shop",
      env,
      now: 1_760_000_000_000,
      record: async (recorded) => {
        seen.push(recorded);
      },
    });
    expect(seen).toEqual([{ ...click, at: 1_760_000_000_000 }]);
  });

  it("still redirects when the counter is down: the visitor is going anyway", async () => {
    const result = await handleAffiliateClick({
      search: "?r=aosom",
      env,
      record: async () => {
        throw new Error("KV is having a day");
      },
    });
    expect(result.status).toBe(302);
  });

  it("refuses an off-site destination rather than redirecting to it", async () => {
    const result = await handleAffiliateClick({ search: "?r=aosom&to=https%3A%2F%2Fevil.example", env });
    expect(result.status).toBe(400);
    expect(result.location).toBeUndefined();
    expect(result.body.error).toMatch(/not on/);
  });

  it("answers 400 with the list when the retailer is unknown, and 503 when it is unconfigured", async () => {
    const unknown = await handleAffiliateClick({ search: "?r=tesco", env });
    expect(unknown.status).toBe(400);
    expect(String(unknown.body.fix)).toContain("aosom");

    const unconfigured = await handleAffiliateClick({ search: "?r=aosom", env: {} });
    expect(unconfigured.status).toBe(503);
    expect(String(unconfigured.body.fix)).toMatch(/AWIN_PUBLISHER_ID/);
  });

  it("asks which retailer rather than guessing one", async () => {
    const result = await handleAffiliateClick({ search: "", env });
    expect(result.status).toBe(400);
    expect(result.body.error).toMatch(/which retailer/i);
  });
});

describe("the counter key and the disclosure", () => {
  it("groups clicks by month, retailer and page", () => {
    expect(clickKey({ retailer: "aosom", page: "shop", at: Date.parse("2026-11-20T10:00:00Z") })).toBe("clicks:2026-11:aosom:shop");
    expect(clickKey({ retailer: "aosom", page: "", at: 0 })).toBe("clicks:1970-01:aosom:unknown");
  });

  it("marks the link as paid and as not a ranking vote", () => {
    const html = anchor({ href: "https://www.aosom.co.uk/x", label: 'Shelf "large"', retailer: retailerById("aosom")! });
    expect(html).toContain('rel="sponsored nofollow noopener"');
    expect(html).toContain("&quot;large&quot;");
    expect(html).toContain('target="_blank"');
  });

  it("says, in words a person can read, that the link may pay", () => {
    expect(DISCLOSURE).toMatch(/affiliate links/);
    expect(DISCLOSURE).toMatch(/commission/);
    expect(DISCLOSURE).toMatch(/no extra cost/);
  });
});
