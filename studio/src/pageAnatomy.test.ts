import { describe, expect, it } from "vitest";
import { anatomyLines, anatomyOf, ANATOMY_COLOUR, ANATOMY_KINDS, layoutOf } from "./pageAnatomy";

const page = (body: string, head = "<title>A page</title>") => `<!doctype html><html lang="en-GB"><head>${head}</head><body>${body}</body></html>`;

const full = page(`
  <header><a class="brand" href="/">Kaysie</a><nav><a href="/about">About</a><a href="/prices">Prices</a></nav></header>
  <main>
    <h1>Wedding DJ in Leeds</h1>
    <p>${"word ".repeat(120)}</p>
    <section>
      <h2>How much does a wedding DJ cost?</h2>
      <ul class="cards"><li>A</li><li>B</li><li>C</li><li>D</li></ul>
    </section>
    <form><input name="email"><textarea></textarea></form>
  </main>
  <aside class="sidebar"><h2>Availability</h2><p>${"word ".repeat(40)}</p></aside>
  <footer><p>Kaysie — Leeds</p></footer>
`);

describe("reading a page into parts", () => {
  it("finds the header, the hero, the cards, the form, the sidebar and the footer", () => {
    const kinds = anatomyOf(full).blocks.map((block) => block.kind);
    expect(kinds).toContain("header");
    expect(kinds).toContain("hero");
    expect(kinds).toContain("cards");
    expect(kinds).toContain("form");
    expect(kinds).toContain("sidebar");
    expect(kinds).toContain("footer");
  });

  it("keeps the page's own order, top to bottom", () => {
    const kinds = anatomyOf(full).blocks.map((block) => block.kind);
    expect(kinds.indexOf("header")).toBeLessThan(kinds.indexOf("hero"));
    expect(kinds.indexOf("hero")).toBeLessThan(kinds.indexOf("footer"));
    expect(kinds.indexOf("form")).toBeLessThan(kinds.indexOf("footer"));
  });

  it("takes the label from the heading the page actually has", () => {
    const hero = anatomyOf(full).blocks.find((block) => block.kind === "hero");
    expect(hero?.label).toBe("Wedding DJ in Leeds");
    const sidebar = anatomyOf(full).blocks.find((block) => block.kind === "sidebar");
    expect(sidebar?.label).toBe("Availability");
  });

  it("counts the cards rather than calling a list a paragraph", () => {
    const cards = anatomyOf(full).blocks.find((block) => block.kind === "cards");
    expect(cards?.cards).toBe(4);
    expect(cards?.detail).toContain("4 cards");
  });

  it("counts the form's fields", () => {
    const form = anatomyOf(full).blocks.find((block) => block.kind === "form");
    expect(form?.detail).toBe("2 fields");
  });

  it("reads a div that calls itself a header, and says it did", () => {
    const anatomy = anatomyOf(page(`<div id="header"><h1>Shop</h1></div><div class="sidebar"><p>Filters</p></div><p>body</p>`));
    const kinds = anatomy.blocks.map((block) => block.kind);
    expect(kinds).toContain("header");
    expect(kinds).toContain("sidebar");
    expect(anatomy.note).toContain("read from a div's own name");
  });

  it("gives a page with no landmarks one honest body block", () => {
    const anatomy = anatomyOf(page(`<p>${"word ".repeat(30)}</p>`));
    expect(anatomy.blocks).toHaveLength(1);
    expect(anatomy.blocks[0].kind).toBe("body");
    expect(anatomy.blocks[0].words).toBe(30);
    expect(anatomy.note).toContain("1 block");
  });

  it("does not count a script's words as the page's", () => {
    const anatomy = anatomyOf(page(`<p>Real words</p><script>var fake = "${"word ".repeat(500)}";</script>`));
    expect(anatomy.blocks[0].words).toBeLessThan(10);
  });

  it("survives a page that never closes its tags", () => {
    const anatomy = anatomyOf(`<html><body><header><h1>Half a page`);
    expect(anatomy.blocks.length).toBeGreaterThan(0);
    expect(anatomy.blocks[0].kind).toBe("header");
  });

  it("says what it recognised in a sentence", () => {
    expect(anatomyOf(full).note).toMatch(/^\d+ blocks?/);
    expect(anatomyLines(anatomyOf(full))[0]).toMatch(/^01 /);
  });
});

describe("the stack it makes", () => {
  it("puts a box for every block, and nothing left over", () => {
    const anatomy = anatomyOf(full);
    expect(anatomy.boxes).toHaveLength(anatomy.blocks.length);
    expect(anatomy.boxes.every((box) => box.width > 0 && box.height > 0)).toBe(true);
  });

  it("starts at the top and goes down", () => {
    const { boxes } = anatomyOf(full);
    expect(boxes[0].y).toBeLessThanOrEqual(0);
    /* Each block is lower than the last one that took up room, except a sidebar,
       which stands beside its neighbour rather than under it. */
    let last = boxes[0]!.y;
    for (const box of boxes.slice(1)) {
      if (box.block.kind === "sidebar") continue;
      expect(box.y).toBeLessThan(last);
      last = box.y;
    }
  });

  it("makes the hero taller than the nav", () => {
    const { boxes } = anatomyOf(full);
    const hero = boxes.find((box) => box.block.kind === "hero")!;
    const nav = boxes.find((box) => box.block.kind === "nav");
    if (nav) expect(hero.height).toBeGreaterThan(nav.height);
  });

  it("puts the sidebar beside the content, not under it", () => {
    const { boxes } = anatomyOf(full);
    const sidebar = boxes.find((box) => box.block.kind === "sidebar")!;
    expect(sidebar.width).toBeLessThan(0.4);
    expect(sidebar.y).toBeGreaterThan(-10);
    const after = boxes[boxes.indexOf(sidebar) + 1];
    if (after) expect(sidebar.y).toBe(after.y);
  });

  it("sizes a long section taller than a short one, within the room's limits", () => {
    const short = layoutOf([{ id: "s", kind: "section", label: "s", detail: "", words: 20, links: 0, headings: [], cards: 0, tag: "<section>" }])[0]!;
    const long = layoutOf([{ id: "s", kind: "section", label: "s", detail: "", words: 900, links: 0, headings: [], cards: 0, tag: "<section>" }])[0]!;
    expect(long.height).toBeGreaterThan(short.height);
    expect(long.height).toBeLessThanOrEqual(0.34);
  });

  it("gives every kind a colour, and every box a kind with one", () => {
    for (const kind of ANATOMY_KINDS) expect(ANATOMY_COLOUR[kind]).toMatch(/^#[0-9a-f]{6}$/i);
    for (const box of anatomyOf(full).boxes) expect(ANATOMY_COLOUR[box.block.kind]).toBeTruthy();
  });

  it("gives the stack a height a camera can frame", () => {
    expect(anatomyOf(full).height).toBeGreaterThan(0.3);
    expect(anatomyOf(full).height).toBeLessThan(6);
  });
});
