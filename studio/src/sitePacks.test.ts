import { describe, expect, it } from "vitest";
import { SEVERITY_LABEL, SITE_PACKS, needsNow } from "./sitePacks";
import { buildAtlas } from "./atlas";
import { libraryTree, libraryTreeText } from "./libraryTree";
import { CAPABILITIES } from "./features";

/**
 * An audit is only worth keeping if it can be checked. Every finding must say what
 * was seen and what to do, every pack must name a live address, and the room must
 * show them — otherwise this is a document nobody opens.
 */
describe("site packs", () => {
  it("audits the sites that are live, at their real addresses", () => {
    expect(SITE_PACKS.length).toBeGreaterThanOrEqual(4);
    for (const pack of SITE_PACKS) {
      expect(pack.url.startsWith("https://"), pack.id).toBe(true);
      expect(pack.has.length, pack.id).toBeGreaterThan(2);
      expect(pack.headline.length, pack.id).toBeGreaterThan(30);
    }
    expect(SITE_PACKS.map((pack) => pack.id)).toContain("sitebuildup");
  });

  it("says what was seen, not what is probably true", () => {
    for (const pack of SITE_PACKS) {
      for (const need of pack.needs) {
        expect(need.seen.length, `${pack.id}: ${need.title}`).toBeGreaterThan(40);
        expect(need.fix.length, `${pack.id}: ${need.title}`).toBeGreaterThan(30);
        expect(Object.keys(SEVERITY_LABEL)).toContain(need.severity);
      }
    }
    expect(needsNow().length).toBeGreaterThan(0);
  });

  it("carries a note in a person's voice, and the order it would be rebuilt in", () => {
    for (const pack of SITE_PACKS) {
      expect(pack.note.length, pack.id).toBeGreaterThan(0);
      for (const paragraph of pack.note) expect(paragraph.length, pack.id).toBeGreaterThan(120);
      expect(pack.again.length, pack.id).toBeGreaterThanOrEqual(3);
      for (const step of pack.again) expect(step.length, `${pack.id}: ${step}`).toBeGreaterThan(25);
    }
  });

  it("keeps something to update, for every pack", () => {
    for (const pack of SITE_PACKS) {
      expect(pack.cadence.length, pack.id).toBeGreaterThan(0);
      for (const entry of pack.cadence) {
        expect(entry.when.length, `${pack.id} ${entry.title}`).toBeGreaterThan(6);
        expect(entry.lines.length).toBeGreaterThan(0);
      }
    }
  });

  it("stands in the packs district with what it found", () => {
    const atlas = buildAtlas();
    for (const pack of SITE_PACKS) {
      const node = atlas.nodes.find((entry) => entry.id === `sitepack-${pack.id}`);
      expect(node, pack.id).toBeTruthy();
      expect(node!.district).toBe("packs");
      expect(node!.href).toBe(pack.url);
      expect(node!.sections!.length).toBeGreaterThanOrEqual(pack.needs.length);
      expect(node!.parts!.length).toBe(pack.needs.length);
    }
  });
});

describe("the library as a tree", () => {
  const tree = libraryTree();

  it("holds every process, once, under its own shelf", () => {
    expect(tree.total).toBe(CAPABILITIES.length);
    const labels = tree.branches.flatMap((branch) => branch.leaves.map((leaf) => leaf.label));
    expect(new Set(labels).size).toBe(labels.length);
    for (const capability of CAPABILITIES) expect(labels).toContain(capability.name);
  });

  it("gives every leaf the page that describes it", () => {
    for (const branch of tree.branches) {
      expect(branch.blurb.length).toBeGreaterThan(10);
      for (const leaf of branch.leaves) expect(leaf.url, leaf.label).toMatch(/^\/process\/.+\.html$/);
    }
  });

  it("writes a plain text version, indented, with the pages in it", () => {
    const text = libraryTreeText(tree);
    expect(text).toContain(`${tree.total} processes on ${tree.branches.length} shelves`);
    for (const capability of CAPABILITIES) {
      expect(text).toContain(capability.name);
      expect(text).toContain(`/process/${capability.id}.html`);
    }
    expect(text.split("\n").some((line) => line.startsWith("└─"))).toBe(true);
  });
});
