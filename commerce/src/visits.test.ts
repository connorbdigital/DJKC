import { describe, expect, it } from "vitest";
import { COUNT_JS, NAMED_EVENTS, countableEvent, countablePath, dayOf, eventKey, kvVisits, looksAutomated, memoryVisits, pageKey, totalKey } from "./visits";

const NOW = Date.UTC(2026, 11, 2, 9, 30);

describe("a count with no identifier", () => {
  it("counts a page and refuses anything that is not one", () => {
    expect(countablePath("/shop.html")).toBe("/shop.html");
    expect(countablePath("/")).toBe("/");
    expect(countablePath("/pages/terms.html#delivery")).toBe("/pages/terms.html");
    expect(countablePath("https://elsewhere.example/x")).toBeNull();
    expect(countablePath("/assets/hero.png")).toBeNull();
    expect(countablePath("/products.json")).toBeNull();
    expect(countablePath("/shop")).toBeNull();
    expect(countablePath(42)).toBeNull();
  });

  it("drops the query string, because on a shop a query is a search term", () => {
    expect(countablePath("/search.html?q=oak+shelf")).toBe("/search.html");
    expect(countablePath("/shop.html?ref=newsletter")).toBe("/shop.html");
  });

  it("folds /index.html into /, so a page is not counted twice", () => {
    expect(countablePath("/index.html")).toBe("/");
    expect(countablePath("/guides/index.html")).toBe("/guides/");
    expect(countablePath("//shop.html")).toBe("/shop.html");
  });

  it("knows a crawler from a browser, and admits it is best effort", () => {
    expect(looksAutomated("Mozilla/5.0 (iPhone) Safari")).toBe(false);
    expect(looksAutomated("GPTBot/1.0")).toBe(true);
    expect(looksAutomated("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(looksAutomated("curl/8.4")).toBe(true);
    expect(looksAutomated("")).toBe(true);
    expect(looksAutomated(undefined)).toBe(true);
  });

  it("keys a day and a page, in UTC", () => {
    expect(dayOf(NOW)).toBe("2026-12-02");
    expect(pageKey("/shop.html", NOW)).toBe("shop:visits:2026-12-02:/shop.html");
    expect(totalKey(NOW)).toBe("shop:visits:2026-12-02");
  });

  it("reads seven days, oldest first, and counts what it recorded", async () => {
    const counter = memoryVisits([{ path: "/shop.html", at: NOW, n: 3 }]);
    await counter.record("/shop.html", NOW);
    const totals = await counter.totals(NOW, 7);
    expect(totals).toHaveLength(7);
    expect(totals.at(-1)).toEqual({ date: "2026-12-02", total: 4 });
    expect(totals[0]!.date).toBe("2026-11-26");
    expect(totals[0]!.total).toBe(0);
  });

  it("survives a store that will not answer", async () => {
    const broken = kvVisits(async () => {
      throw new Error("down");
    });
    await expect(broken.record("/shop.html", NOW)).resolves.toBeUndefined();
    expect((await broken.totals(NOW, 3)).map((day) => day.total)).toEqual([0, 0, 0]);
  });

  it("counts with two integers a day, and an expiry", async () => {
    const pressed: (string | number)[][] = [];
    const counter = kvVisits(async (args) => {
      pressed.push(args);
      return 1;
    });
    await counter.record("/shop.html", NOW);
    expect(pressed.map((args) => args[0])).toEqual(["INCR", "INCR", "EXPIRE", "EXPIRE"]);
    expect(pressed[0]).toEqual(["INCR", "shop:visits:2026-12-02:/shop.html"]);
    expect(pressed[1]).toEqual(["INCR", "shop:visits:2026-12-02"]);
  });

  it("sends a beacon that stores nothing on the device and honours Do Not Track", () => {
    expect(COUNT_JS).toContain("sendBeacon");
    expect(COUNT_JS).toContain("doNotTrack");
    expect(COUNT_JS).toContain("globalPrivacyControl");
    for (const forbidden of ["cookie", "localStorage", "sessionStorage", "indexedDB", "fingerprint"]) {
      expect(COUNT_JS.toLowerCase()).not.toContain(forbidden.toLowerCase());
    }
    /* No query, no referrer, no screen size: nothing but the path. */
    expect(COUNT_JS).not.toContain("referrer");
    expect(COUNT_JS).not.toContain("search");
  });

  it("names the funnel events worth counting, and only those", () => {
    expect(countableEvent("add_to_basket")).toBe("add_to_basket");
    expect(countableEvent("begin_checkout")).toBe("begin_checkout");
    expect(countableEvent("search_no_results")).toBe("search_no_results");
    expect(countableEvent("page_scroll")).toBeNull();
    expect(countableEvent("")).toBeNull();
    expect(countableEvent(42)).toBeNull();
    expect(countableEvent(undefined)).toBeNull();
    expect(eventKey("add_to_basket", NOW)).toBe("shop:events:2026-12-02:add_to_basket");
  });

  it("counts named events beside page views, without mixing the two", async () => {
    const counter = memoryVisits();
    await counter.record("/shop.html", NOW);
    await counter.recordEvent("add_to_basket", NOW);
    await counter.recordEvent("add_to_basket", NOW);
    await counter.recordEvent("begin_checkout", NOW);
    const events = await counter.eventTotals(NOW, 7);
    expect(events).toHaveLength(NAMED_EVENTS.length);
    expect(events.find((entry) => entry.event === "add_to_basket")!.total).toBe(2);
    expect(events.find((entry) => entry.event === "begin_checkout")!.total).toBe(1);
    expect(events.find((entry) => entry.event === "view_basket")!.total).toBe(0);
    /* The day's page-view total is the view only: an event beacon is not a view. */
    expect((await counter.totals(NOW, 1)).at(-1)!.total).toBe(1);
  });

  it("writes an event as one integer and an expiry, and reads zeros when the store is down", async () => {
    const pressed: (string | number)[][] = [];
    const counter = kvVisits(async (args) => {
      pressed.push(args);
      return 1;
    });
    await counter.recordEvent("search_no_results", NOW);
    expect(pressed.map((args) => args[0])).toEqual(["INCR", "EXPIRE"]);
    expect(pressed[0]).toEqual(["INCR", "shop:events:2026-12-02:search_no_results"]);
    const broken = kvVisits(async () => {
      throw new Error("down");
    });
    await expect(broken.recordEvent("add_to_basket", NOW)).resolves.toBeUndefined();
    const zeros = await broken.eventTotals(NOW, 2);
    expect(zeros).toHaveLength(NAMED_EVENTS.length);
    expect(zeros.every((entry) => entry.total === 0)).toBe(true);
  });
});
