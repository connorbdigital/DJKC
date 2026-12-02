import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { FOOTER_PAGES, MENU_PAGES, OCCASION_MENU, PAGES, labelFor } from "../src/pages";
import { EVENT_TYPES } from "../src/eventTypes";

/**
 * The rule this file enforces is the one the audit found broken: every page the
 * build writes is in the menu, and every menu entry is a page the build writes.
 * A page cannot be published and unreachable, because there is one list.
 */
describe("the pages on this site", () => {
  const generator = readFileSync("scripts/build-static-pages.mts", "utf8");

  it("is one list, with no page twice", () => {
    const hrefs = PAGES.map((page) => page.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const page of PAGES) {
      expect(page.label.length, page.href).toBeGreaterThan(2);
      expect(page.href.startsWith("/"), page.href).toBe(true);
    }
  });

  it("writes a page for every entry, from the same registry", () => {
    /* The generator no longer keeps its own list: it maps MENU_PAGES. If this
       import ever disappears, the menu and the pages can drift again. */
    expect(generator).toContain("MENU_PAGES");
    expect(generator).not.toMatch(/^const PAGES = \[/m);
  });

  it("puts every occasion page in the menu, including the hub", () => {
    expect(OCCASION_MENU).toHaveLength(EVENT_TYPES.length);
    for (const entry of EVENT_TYPES) {
      expect(OCCASION_MENU.some((page) => page.href === `/${entry.id}.html`), entry.id).toBe(true);
    }
    expect(MENU_PAGES.some((page) => page.href === "/event-types.html")).toBe(true);
  });

  it("keeps the legal pages in the footer, not the header", () => {
    const footer = FOOTER_PAGES.map((page) => page.href);
    expect(footer).toEqual(["/terms.html", "/privacy.html"]);
    expect(MENU_PAGES.some((page) => page.group === "legal")).toBe(false);
  });

  it("orders the menu the way a buyer asks", () => {
    const groups = MENU_PAGES.map((page) => page.group).filter((group, index, all) => all.indexOf(group) === index);
    expect(groups).toEqual(["book", "money", "the-act", "occasions"]);
  });

  it("names a page it knows, and says something readable when it does not", () => {
    expect(labelFor("/prices.html")).toBe("Prices");
    expect(labelFor("/something-new.html")).toBe("something-new");
  });
});
