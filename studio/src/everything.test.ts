import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { buildAtlas } from "./atlas";
import { TABS } from "./tabs";
import { PLACES, STUDIO_DISTRICTS, placesByDistrict } from "./studioAtlas";
import {
  ATLAS_CONTROLS,
  STUDIO_DOCUMENTS,
  atlasMenu,
  groupEntries,
  menuAsMarkdown,
  menuLine,
  searchEntries,
  studioEverything,
} from "./everything";

const atlas = buildAtlas();
const studio = studioEverything(atlas);
const space = atlasMenu(atlas);

describe("the menus", () => {
  it("the Studio menu lists every tab", () => {
    for (const tab of TABS) expect(studio.some((entry) => entry.href === `#tab=${tab.id}`)).toBe(true);
  });

  it("both menus list every room, and each room is filed under its district", () => {
    for (const place of PLACES) {
      expect(studio.some((entry) => entry.id === `place-${place.id}`)).toBe(true);
      const inSpace = space.filter((entry) => entry.id === `place-${place.id}`);
      expect(inSpace).toHaveLength(1);
      const district = STUDIO_DISTRICTS.find((candidate) => candidate.id === place.district)!;
      expect(inSpace[0]!.group).toBe(`Rooms — ${district.label}`);
    }
    expect(placesByDistrict().length).toBe(STUDIO_DISTRICTS.length);
  });

  it("the Atlas menu lists every project and every other node in the sky", () => {
    for (const node of atlas.nodes) {
      const id = node.kind === "project" ? `project-${node.id}` : `node-${node.id}`;
      expect(space.some((entry) => entry.id === id)).toBe(true);
    }
    const projects = atlas.nodes.filter((node) => node.kind === "project");
    expect(space.filter((entry) => entry.kind === "project" && entry.id.startsWith("project-"))).toHaveLength(projects.length);
  });

  it("lists no entry twice", () => {
    for (const entries of [studio, space]) {
      expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    }
  });

  it("every entry that goes somewhere names where", () => {
    for (const entry of [...studio, ...space]) {
      if (entry.kind === "control") expect(entry.href).toBeUndefined();
      else expect(entry.href).toBeTruthy();
    }
  });

  it("names the controls that are in the space", () => {
    for (const control of ATLAS_CONTROLS) expect(space.some((entry) => entry.id === control.id)).toBe(true);
    expect(space.filter((entry) => entry.kind === "control").length).toBe(ATLAS_CONTROLS.length);
  });

  it("points only at documents the repository has", () => {
    for (const doc of STUDIO_DOCUMENTS) {
      expect(existsSync(join(__dirname, "..", "..", "docs", doc.file))).toBe(true);
    }
  });

  it("searches by label, by hint and by group, and needs every word", () => {
    expect(searchEntries(studio, "chalkboard").length).toBeGreaterThan(0);
    expect(searchEntries(studio, "CHALKBOARD")[0]?.kind).toBe("document");
    expect(searchEntries(studio, "rooms").length).toBeGreaterThan(0);
    expect(searchEntries(studio, "chalkboard zzzz")).toEqual([]);
    expect(searchEntries(studio, "   ")).toEqual(studio);
  });

  it("puts the best match first", () => {
    const hits = searchEntries([...studio, ...space], "blueprint");
    expect(hits[0]!.label.toLowerCase()).toContain("blueprint");
  });

  it("groups in the order the entries were built", () => {
    const groups = groupEntries(space);
    expect(groups[0]!.group).toBe("Projects");
    expect(groups.map((group) => group.group)).toContain("In the space");
  });

  it("counts what is in it, in the words of the kinds", () => {
    const line = menuLine(space);
    expect(line).toMatch(/^\d+ things: /);
    expect(line).toContain("place");
    expect(line).toContain("control");
  });

  it("writes the menu as a list with its destinations", () => {
    const md = menuAsMarkdown(space, "Everything in the Atlas");
    expect(md).toContain("# Everything in the Atlas");
    expect(md).toContain("## Projects");
    for (const project of atlas.nodes.filter((node) => node.kind === "project")) expect(md).toContain(project.label);
  });
});
