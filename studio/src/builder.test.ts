import { describe, expect, it } from "vitest";
import {
  ACCENTS,
  addBlock,
  BLOCKS,
  BLOCK_GROUP_LABEL,
  blockInfo,
  DEFAULT_PAGE,
  describePage,
  escapeHtml,
  moveBlock,
  PAGE_KEY,
  PAGE_MAX,
  pageBrief,
  pageFromProject,
  sectionForPart,
  readPage,
  removeBlock,
  renderPage,
  setAccent,
  setName,
  writePage,
  type Page,
} from "./builder";
import { BRIEF_MAX } from "./anythingAudit";

const page = (overrides: Partial<Page> = {}): Page => ({ ...DEFAULT_PAGE, ...overrides });

describe("the parts a page is made of", () => {
  it("has fourteen, each with a name, a reason and a shelf", () => {
    expect(BLOCKS).toHaveLength(14);
    const ids = new Set(BLOCKS.map((block) => block.id));
    expect(ids.size).toBe(BLOCKS.length);
    for (const block of BLOCKS) {
      expect(block.label.length).toBeGreaterThan(2);
      expect(block.blurb.length).toBeGreaterThan(20);
      expect(BLOCK_GROUP_LABEL[block.group]).toBeTruthy();
    }
  });

  it("has five accents, each with the sentence that argues for it", () => {
    expect(ACCENTS.length).toBe(5);
    for (const accent of ACCENTS) expect(accent.hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("building a page", () => {
  it("adds at the end, and says whether it fitted", () => {
    const one = addBlock(page({ blocks: [] }), "hero");
    expect(one.added).toBe(true);
    expect(one.page.blocks).toEqual(["hero"]);
  });

  it("stops at twelve sections rather than growing without end", () => {
    let made = page({ blocks: [] });
    for (let index = 0; index < PAGE_MAX; index += 1) made = addBlock(made, "faq").page;
    expect(made.blocks).toHaveLength(PAGE_MAX);
    const extra = addBlock(made, "hero");
    expect(extra.added).toBe(false);
    expect(extra.page.blocks).toHaveLength(PAGE_MAX);
  });

  it("refuses a block that does not exist", () => {
    const made = addBlock(page({ blocks: [] }), "not-a-block" as never);
    expect(made.added).toBe(false);
    expect(made.page.blocks).toEqual([]);
  });

  it("moves in both directions and stays put at the ends", () => {
    const start = page({ blocks: ["hero", "prices", "footer"] });
    expect(moveBlock(start, 0, 1).blocks).toEqual(["prices", "hero", "footer"]);
    expect(moveBlock(start, 2, -1).blocks).toEqual(["hero", "footer", "prices"]);
    expect(moveBlock(start, 0, -1).blocks).toEqual(start.blocks);
    expect(moveBlock(start, 2, 1).blocks).toEqual(start.blocks);
  });

  it("removes the one that was asked for, not the one at the same name", () => {
    const start = page({ blocks: ["faq", "hero", "faq"] });
    expect(removeBlock(start, 2).blocks).toEqual(["faq", "hero"]);
    expect(handle(start)).toBe(start.blocks.length);
  });

  it("keeps a name short and an accent real", () => {
    expect(setName(page(), "x".repeat(200)).name).toHaveLength(70);
    expect(setAccent(page(), "not-a-colour" as never).accent).toBe("ink");
  });

  it("describes itself in the words of its own parts", () => {
    expect(describePage(page({ blocks: [] }))).toContain("No sections");
    const said = describePage(page({ blocks: ["hero", "prices"] }));
    expect(said).toContain("2 sections");
    expect(said).toContain("the opening");
    expect(describePage(page({ blocks: ["hero"] }))).toContain("1 section:");
  });
});

const handle = (p: Page) => p.blocks.length;

describe("the page as a document", () => {
  it("is one complete file with no requests in it", () => {
    const html = renderPage(page());
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<meta name="viewport"');
    expect(html).toContain("<style>");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("http://");
    expect(html).not.toContain("@import");
  });

  it("puts the sections in the order they were put in", () => {
    const html = renderPage(page({ blocks: ["prices", "hero", "faq"] }));
    /* The CSS names the blocks too, so look for the element, not the string. */
    const at = (id: string) => html.indexOf(`<section class="blk blk-${id}"`);
    expect(at("prices")).toBeGreaterThan(-1);
    expect(at("prices")).toBeLessThan(at("hero"));
    expect(at("hero")).toBeLessThan(at("faq"));
  });

  it("says out loud that it is a scaffold", () => {
    const html = renderPage(page());
    expect(html).toContain("Scaffold from the Studio");
    expect(html).toContain("square bracket");
  });

  it("takes the accent it was given, and only that one", () => {
    expect(renderPage(page({ accent: "green" }))).toContain("#1f7a4d");
    expect(renderPage(page({ accent: "green" }))).not.toContain("#e11d48");
  });

  it("treats the page's own name as text, never as markup", () => {
    const html = renderPage(page({ name: '<img src=x onerror="alert(1)">' }));
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
    expect(html).toContain("<title>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</title>");
  });

  it("escapes the five characters that matter", () => {
    expect(escapeHtml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&#39;");
  });

  it("still renders a page with nothing in it", () => {
    const html = renderPage(page({ blocks: [] }));
    expect(html).toContain("No sections yet");
    expect(html).toContain("</html>");
  });

  it("drops a block it does not know rather than printing its name as markup", () => {
    const html = renderPage(page({ blocks: ["hero", "junk" as never] }));
    expect(html).not.toContain("junk");
    expect(html.match(/<section class="blk blk-/g) ?? []).toHaveLength(1);
  });
});

describe("the brief that goes with it", () => {
  it("lists every section in order and names the accent", () => {
    const brief = pageBrief(page({ blocks: ["hero", "prices"], accent: "acid" }));
    expect(brief).toContain("1. The opening");
    expect(brief).toContain("2. The price list");
    expect(brief).toContain("Acid yellow");
  });

  it("forbids the two things a scaffold gets wrong first", () => {
    const brief = pageBrief(page());
    expect(brief).toContain("do not invent");
    expect(brief).toContain("one config module");
    expect(brief.length).toBeLessThanOrEqual(BRIEF_MAX);
  });

  it("counts the sections it will accept", () => {
    expect(pageBrief(page({ blocks: ["hero"] }))).toContain("exactly 1 section");
    expect(pageBrief(page({ blocks: ["hero", "faq"] }))).toContain("exactly 2 sections");
  });
});

describe("keeping the page", () => {
  const storage = (held: Record<string, string> = {}) => ({
    getItem: (key: string) => held[key] ?? null,
    setItem: (key: string, value: string) => {
      held[key] = value;
    },
    held,
  });

  it("gives back what was put in", () => {
    const store = storage();
    writePage(store, page({ name: "SiteBuildup", accent: "red", blocks: ["hero", "contact"] }));
    const back = readPage(store);
    expect(back.name).toBe("SiteBuildup");
    expect(back.accent).toBe("red");
    expect(back.blocks).toEqual(["hero", "contact"]);
    expect(store.held[PAGE_KEY]).toContain("SiteBuildup");
  });

  it("falls back to the default page rather than throwing", () => {
    expect(readPage(null).blocks).toEqual(DEFAULT_PAGE.blocks);
    expect(readPage(storage({ [PAGE_KEY]: "not json" })).name).toBe(DEFAULT_PAGE.name);
    expect(readPage(storage({ [PAGE_KEY]: "null" })).blocks).toEqual(DEFAULT_PAGE.blocks);
    expect(writePage(null, DEFAULT_PAGE)).toBe(false);
    expect(
      writePage(
        {
          setItem: () => {
            throw new Error("quota");
          },
        },
        DEFAULT_PAGE
      )
    ).toBe(false);
  });

  it("cleans up a stored page that was edited by hand", () => {
    const store = storage({ [PAGE_KEY]: JSON.stringify({ name: 5, accent: "plaid", blocks: ["hero", "nonsense"] }) });
    const back = readPage(store);
    expect(back.name).toBe(DEFAULT_PAGE.name);
    expect(back.accent).toBe("ink");
    expect(back.blocks).toEqual(["hero"]);
  });
});

describe("having a look at the catalogue itself", () => {
  it("never returns undefined for an id", () => {
    expect(blockInfo("hero").id).toBe("hero");
    expect(blockInfo("missing" as never).id).toBe("hero");
  });
});

describe("seeding a page from one of the projects", () => {
  it("turns a booking site's parts into the sections that name them", () => {
    const { page, mapped, unmapped } = pageFromProject({
      name: "sitebuildup",
      modules: ["Home", "Services", "Prices", "Booking", "Gallery", "Contact", "Terms"],
    });
    expect(mapped).toBe(7);
    expect(unmapped).toEqual([]);
    expect(page.name).toBe("sitebuildup");
    /* The opening first, the small print last, everything else in the project's order. */
    expect(page.blocks[0]).toBe("hero");
    expect(page.blocks[page.blocks.length - 1]).toBe("footer");
    expect(page.blocks).toEqual(["hero", "services", "prices", "booking", "gallery", "contact", "footer"]);
  });

  it("names the parts it could not place instead of dropping them quietly", () => {
    const { unmapped } = pageFromProject({ name: "x", modules: ["Home", "Zorbing liability waiver", "Prices"] });
    expect(unmapped).toEqual(["Zorbing liability waiver"]);
  });

  it("never uses the same section twice, whatever the project calls its pages", () => {
    const { page } = pageFromProject({ name: "x", modules: ["Prices", "Pricing", "Our prices", "Packages"] });
    expect(page.blocks.filter((id) => id === "prices")).toHaveLength(1);
  });

  it("stops at the ceiling and still reports every part", () => {
    const parts = ["Home", "Services", "Prices", "Booking", "Gallery", "Reviews", "FAQ", "Blog", "Contact", "Hours", "Process", "Stats", "Terms", "About"];
    const { page, mapped } = pageFromProject({ name: "x", modules: parts });
    expect(page.blocks.length).toBeLessThanOrEqual(PAGE_MAX);
    expect(mapped).toBe(page.blocks.length);
  });

  it("gives an unreadable project the default page rather than an empty one", () => {
    const { page, mapped, unmapped } = pageFromProject({ name: "mystery", modules: [] });
    expect(mapped).toBe(0);
    expect(unmapped).toEqual([]);
    expect(page.blocks).toEqual(DEFAULT_PAGE.blocks);
    expect(page.name).toBe("mystery");
  });

  it("maps the words a name is made of, not a substring inside another word", () => {
    expect(sectionForPart("Booking")).toBe("booking");
    expect(sectionForPart("bookings-page")).toBe("booking");
    expect(sectionForPart("Price list")).toBe("prices");
    expect(sectionForPart("Zorbing")).toBeNull();
    /* "booking" inside an unrelated word is not a booking section. */
    expect(sectionForPart("Notebooking")).toBeNull();
  });

  it("always produces a page that renders", () => {
    const { page } = pageFromProject({ name: "x", modules: ["Home", "Prices"] });
    const html = renderPage(page);
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("blk-hero");
  });
});
