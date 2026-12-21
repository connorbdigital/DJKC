import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildAtlas, PROJECTS, SITES } from "./atlas";
import { REFERENCES, SHOWCASE, ownShotFile, showcaseLine } from "./showcase";

/**
 * The wall of work shows a picture and says where it came from.
 *
 * The failure mode is a card that looks fine and is wrong: a render where we had a
 * photograph, a star link to a node that does not exist, or a "no picture" card
 * that is really a broken path. All three are checkable, so all three are checked.
 */

const studio = join(import.meta.dirname, "..");
const publicPath = (url: string) => join(studio, "public", url.replace(/^\//, ""));

describe("the wall", () => {
  it("has a card for every property, in the order they are defined", () => {
    expect(SHOWCASE.map((card) => card.id)).toEqual(PROJECTS.map((project) => project.id));
  });

  it("takes our picture when we have one", () => {
    for (const card of SHOWCASE) {
      const own = ownShotFile(card.id);
      if (own) {
        expect(card.own).toBe(true);
        expect(card.shot).toBe(own);
        expect(existsSync(publicPath(own)), `${own} is not on disk`).toBe(true);
      } else {
        /* No file: the card falls back to a render of the same address, and says it
           is not ours. It must not borrow another project's picture. */
        expect(card.own).toBe(false);
        expect(card.shot).toContain("thum.io");
        expect(card.shot).toContain(encodeURIComponent(card.href) === card.href ? card.href : card.href);
      }
    }
  });

  it("shows the three that have no picture as having none", () => {
    /* The Studio is the page you are looking at, the CRM is behind a login, and
       SiteBuildup's files are on Anything rather than in this repository, so no shot
       of it was ever taken here. If that changes, the card changes with it rather
       than the test being deleted. */
    const missing = SHOWCASE.filter((card) => !card.own).map((card) => card.id);
    expect(missing.sort()).toEqual(["project-crm", "project-sitebuildup", "project-studio"]);
  });

  it("sends every card to a link and a star that exist", () => {
    const nodes = new Set(buildAtlas().nodes.map((node) => node.id));
    for (const card of SHOWCASE) {
      expect(card.href).toMatch(/^https:\/\//);
      expect(card.atlas).toBe(`#atlas/${card.id}`);
      expect(nodes.has(card.id), `${card.id} has no node in the Atlas`).toBe(true);
    }
  });

  it("counts what is inside each one", () => {
    for (const card of SHOWCASE) {
      const project = PROJECTS.find((entry) => entry.id === card.id)!;
      expect(card.pages).toBe(project.pages.length);
      expect(card.parts).toBe(project.parts.length);
      expect(card.parts).toBeGreaterThan(0);
      for (const fact of card.facts) {
        expect(fact.label.length).toBeGreaterThan(2);
        expect(fact.value.length).toBeGreaterThan(1);
      }
    }
  });
});

describe("the shelf beside it", () => {
  it("holds only sites we have a picture of, each one ours", () => {
    const properties = new Set<string>(PROJECTS.map((project) => project.href));
    const withShots = SITES.filter((site) => ownShotFile(site.id) && !properties.has(site.url));
    expect(REFERENCES.map((entry) => entry.id)).toEqual(withShots.map((site) => site.id));
    for (const entry of REFERENCES) {
      expect(entry.own).toBe(true);
      expect(existsSync(publicPath(entry.shot)), `${entry.shot} is not on disk`).toBe(true);
      expect(entry.href).toMatch(/^https:\/\//);
    }
  });

  it("keeps them out of the properties list", () => {
    const properties = new Set<string>(SHOWCASE.map((card) => card.href));
    for (const entry of REFERENCES) expect(properties.has(entry.href)).toBe(false);
  });
});

describe("the line at the top", () => {
  it("counts the properties, the pictures and the pages", () => {
    const line = showcaseLine();
    expect(line).toContain(`${SHOWCASE.length} properties`);
    expect(line).toContain(`${SHOWCASE.filter((card) => card.own).length} with a picture we took`);
    expect(line).toContain(`${SHOWCASE.reduce((total, card) => total + card.pages, 0)} pages`);
  });
});
