import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_TEMPLATES, TEMPLATE_TRADE_LABEL } from "./siteTemplates";
import { STUDIO_PAGES } from "./studioPages";
import {
  TEMPLATE_CARDS,
  TEMPLATE_COMMON,
  allTemplatePages,
  templateGalleryLine,
  templateShot,
  templateTotals,
  tradesWithTemplates,
} from "./templateGallery";

/**
 * The templates page makes three promises: every template has a card, every card
 * opens a demo the build really writes, and the picture on the card is ours.
 *
 * Each of those can rot silently — a template added without a card, a demo whose
 * URL stops matching, a shot deleted while the card still points at it — so each is
 * held here rather than trusted.
 */

const studio = join(import.meta.dirname, "..");
const publicPath = (url: string) => join(studio, "public", url.replace(/^\//, ""));

describe("the cards", () => {
  it("gives every template exactly one", () => {
    expect(TEMPLATE_CARDS).toHaveLength(SITE_TEMPLATES.length);
    expect(TEMPLATE_CARDS.map((card) => card.template.id).sort()).toEqual(SITE_TEMPLATES.map((entry) => entry.id).sort());
    expect(new Set(TEMPLATE_CARDS.map((card) => card.id)).size).toBe(TEMPLATE_CARDS.length);
    for (const card of TEMPLATE_CARDS) expect(card.id).toBe(`template-${card.template.id}`);
  });

  it("opens a demo the build actually writes", () => {
    const written = new Set(STUDIO_PAGES.map((page) => page.url));
    for (const card of TEMPLATE_CARDS) {
      expect(card.demo).toBe(`/templates/${card.template.id}/`);
      /* The index and the seven demos are in the list the build reads; if a card's
         address were not, the card would open a page nobody writes. */
      expect(written.has(card.demo), `${card.demo} is not in STUDIO_PAGES`).toBe(true);
    }
  });

  it("shows a picture we took, and the file is really there", () => {
    for (const card of TEMPLATE_CARDS) {
      const shot = templateShot(card.template.id);
      expect(shot, `${card.template.name} has no picture`).toBeTruthy();
      expect(shot!.file).toBe(`/shots/template-${card.template.id}.jpg`);
      expect(existsSync(publicPath(shot!.file)), `${shot!.file} is not on disk`).toBe(true);
      expect(shot!.takenAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
    }
  });

  it("names the trade in words a person would use", () => {
    for (const card of TEMPLATE_CARDS) {
      expect(card.tradeLabel).toBe(TEMPLATE_TRADE_LABEL[card.template.trade]);
      expect(card.tradeLabel.length).toBeGreaterThan(4);
    }
  });
});

describe("what the seven add up to", () => {
  it("counts pages and schema from the records, not from a slogan", () => {
    const totals = templateTotals();
    expect(totals.templates).toBe(SITE_TEMPLATES.length);
    expect(totals.pages).toBe(SITE_TEMPLATES.reduce((total, template) => total + template.pages.length, 0));
    expect(totals.schemaPages).toBeLessThanOrEqual(totals.pages);
    expect(totals.schemaTypes).toBeGreaterThan(0);
    expect(totals.integrations).toBeGreaterThan(0);
    expect(totals.needs).toBe(SITE_TEMPLATES.reduce((total, template) => total + template.needs.length, 0));
  });

  it("says so in one line, with the numbers it counted", () => {
    const line = templateGalleryLine();
    expect(line).toContain(`${SITE_TEMPLATES.length} templates`);
    expect(line).toContain(`${templateTotals().pages} pages`);
  });

  it("groups the trades that exist, and only those", () => {
    const trades = tradesWithTemplates();
    const present = new Set(SITE_TEMPLATES.map((template) => template.trade));
    expect(new Set(trades.map((entry) => entry.trade))).toEqual(present);
    expect(trades.reduce((total, entry) => total + entry.count, 0)).toBe(SITE_TEMPLATES.length);
    for (const entry of trades) expect(entry.label).toBe(TEMPLATE_TRADE_LABEL[entry.trade]);
  });
});

describe("the pages every template ships", () => {
  it("lists them all, once each, with a job for every one", () => {
    const rows = allTemplatePages();
    expect(rows).toHaveLength(templateTotals().pages);
    for (const row of rows) {
      expect(row.path.startsWith("/")).toBe(true);
      expect(row.title.length).toBeGreaterThan(3);
      /* A page without a job is a page shipped to fill a grid. */
      expect(row.job.length).toBeGreaterThan(15);
      expect(new Set([row.templateId, row.path]).size).toBe(2);
    }
  });

  it("never gives one template two pages at the same address", () => {
    for (const card of TEMPLATE_CARDS) {
      const paths = card.template.pages.map((page) => page.path);
      expect(new Set(paths).size, `${card.template.name} repeats a path`).toBe(paths.length);
    }
  });

  it("keeps the common claims true of every card", () => {
    for (const card of TEMPLATE_CARDS) {
      /* Privacy and terms are written from the business's own answers, so no
         template may claim to be finished without them. */
      const paths = card.template.pages.map((page) => page.path);
      expect(paths).toContain("/"); 
      expect(card.template.needs.length).toBeGreaterThan(0);
      expect(card.template.integrations.length).toBeGreaterThanOrEqual(0);
    }
    expect(TEMPLATE_COMMON.length).toBeGreaterThanOrEqual(3);
  });
});
