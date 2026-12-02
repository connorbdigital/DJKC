import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildAtlas } from "./atlas";
import { roomsText } from "./rooms";
import { STUDIO_PAGES } from "./studioPages";

/**
 * The rules, as tests. See docs/RULES.md — a rule nobody can check is a
 * preference, so each of these fails the build rather than a review.
 */
function components(dir = "src/components"): { path: string; source: string }[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({ path: join(dir, file), source: readFileSync(join(dir, file), "utf8") }));
}

describe("the rules", () => {
  it("keeps money out of the components: prices come from the templates", () => {
    const offenders = components()
      .filter(({ source }) =>
        /£\s?\d/.test(source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""))
      )
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it("gives every image an alt, a width and a height", () => {
    for (const { path, source } of components()) {
      for (const tag of source.matchAll(/<img[\s\S]*?\/>/g)) {
        const markup = tag[0];
        expect(markup, `${path}: alt`).toMatch(/\balt=/);
        expect(markup, `${path}: width`).toMatch(/\bwidth=/);
        expect(markup, `${path}: height`).toMatch(/\bheight=/);
      }
    }
  });

  it("gives every room a text view, because the space cannot be the only way in", () => {
    const atlas = buildAtlas();
    const text = roomsText(atlas.nodes, atlas.districts);
    for (const district of atlas.districts) {
      expect(text, district.id).toContain(district.label);
      const inRoom = atlas.nodes.filter((node) => node.district === district.id);
      expect(inRoom.length, `${district.id} holds nothing`).toBeGreaterThan(0);
      for (const node of inRoom) expect(text, node.id).toContain(node.label);
    }
  });

  it("gives every page a job, not just a name", () => {
    for (const page of STUDIO_PAGES) {
      expect(page.line.length, page.id).toBeGreaterThan(20);
      expect(page.line, page.id).not.toBe(page.label);
      expect(page.group.length, page.id).toBeGreaterThan(3);
    }
  });
});
