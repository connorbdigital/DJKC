import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { shellReport } from "./pageShell";
import { whyZeroAsMarkdown, zeroLine, zeroRows } from "./whyZero";

/**
 * The document's job is to stop a zero being read as "the writing is bad". So the
 * tests hold on to the three cases it distinguishes: a payload nobody can see, a
 * noscript block somebody did write, and a page with nothing at all.
 */

const root = join(import.meta.dirname, "..");

const page = (body: string, head = "") => `<html><head><title>p</title>${head}</head><body>${body}</body></html>`;

const payload = page(
  `<div id="root"></div>
   <script>self.__next_f.push([1,"We build websites for small businesses who need a site that earns its keep, and we charge once for the build."])</script>
   <script>self.__next_f.push([1,"A build starts at two thousand pounds, hosting is fifteen a month, and you can leave whenever you want to."])</script>`,
);

const fallback = page(
  `<div id="root"></div>
   <noscript><h1>DJKC — wedding DJ in Leeds</h1>
   <p>Weddings, parties and corporate nights across Yorkshire, with a full rig, a microphone and lights included in every booking, set up and taken down by me.</p>
   <p>Wedding receptions start at £450 for five hours. Travel inside West Yorkshire is included, and anywhere further is quoted per mile, in advance.</p>
   <p>Call or send a message and you get an answer the same day, any day of the week, from the person who will be standing behind the decks.</p></noscript>`,
);

const empty = page(`<div id="root"></div><script src="/assets/index-abc.js"></script>`);

const rows = zeroRows([
  { url: "https://a.test/pricing", report: shellReport(payload), aeo: 60, geo: 44 },
  { url: "https://b.test/", report: shellReport(fallback), aeo: 33, geo: 38 },
  { url: "https://c.test/", report: shellReport(empty) },
  {
    url: "https://a.test/about",
    report: shellReport(
      `<html><body><nav><a href="/">Home</a></nav><h1>About</h1><p>${"A real paragraph written out in the document, twice over. ".repeat(6)}</p>
       <h2>Where we work</h2><p>${"Across Yorkshire, from Leeds to York and back again. ".repeat(4)}</p>
       <ul><li>Leeds</li><li>York</li><li>Harrogate</li></ul><footer>Built by hand.</footer></body></html>`,
    ),
    aeo: 90,
  },
]);

describe("zeroRows", () => {
  it("keeps only the pages that render in the browser", () => {
    expect(rows).toHaveLength(3);
    expect(rows.every((row) => row.url !== "https://a.test/about")).toBe(true);
  });

  it("groups by host and carries the reading, the source and the score", () => {
    const pricing = rows.find((row) => row.url.endsWith("/pricing"))!;
    expect(pricing.site).toBe("a.test");
    expect(pricing.source).toBe("payload");
    expect(pricing.payloadWords).toBeGreaterThan(20);
    expect(pricing.visibleWords).toBe(0);
    expect(pricing.measuredOn).toBeGreaterThan(20);
    expect(pricing.aeo).toBe(60);
    expect(pricing.seo).toBeNull();
  });

  it("sorts the emptiest first, so the worst page is at the top", () => {
    const counts = rows.map((row) => row.visibleWords + row.noscriptWords);
    expect([...counts].sort((a, b) => a - b)).toEqual(counts);
    /* The two pages a crawler gets nothing from lead; the fallback page follows. */
    expect(counts[0]).toBe(0);
    expect(counts[counts.length - 1]).toBeGreaterThan(0);
    expect(rows[rows.length - 1]!.source).toBe("noscript");
  });

  it("counts the pages with nothing at all separately from the ones with a payload", () => {
    const line = zeroLine(rows);
    expect(line).toContain("3 pages render in the browser");
    /* The payload page and the empty page both show a crawler nothing at all: that
       is the point of the distinction, not a quirk of the fixture. */
    expect(line).toContain("2 show a crawler nothing at all");
    expect(line).toContain("1 carry their words in a payload");
  });
});

describe("whyZeroAsMarkdown", () => {
  const markdown = whyZeroAsMarkdown(rows);

  it("explains the three sources before the table, so the numbers land", () => {
    expect(markdown).toContain("# Why a page can read zero");
    expect(markdown.indexOf("**If a row says `payload`**")).toBeLessThan(markdown.indexOf("| page |"));
  });

  it("gives every row its own paragraph in the page's own words", () => {
    for (const row of rows) {
      expect(markdown).toContain(`### ${row.url.replace(/^https?:\/\//, "")}`);
      expect(markdown).toContain(row.line);
    }
  });

  it("writes the document the build produces, with the same shape", () => {
    const written = readFileSync(join(root, "..", "docs", "WHY-ZERO.md"), "utf8");
    expect(written).toContain("# Why a page can read zero");
    expect(written).toContain("| page | what a crawler gets | payload | measured on | AEO | GEO | SEO |");
    expect(written).toContain("## What each row means");
  });
});
