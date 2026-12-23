import { describe, expect, it } from "vitest";
import { buildAtlas } from "./atlas";
import { blueprintAsMarkdown, blueprintSheet, sheetIsSane, DISTRICT_INK } from "./blueprint";

const atlas = buildAtlas();
const sheet = blueprintSheet(atlas, new Date("2026-11-20T10:00:00Z"));

describe("the blueprint", () => {
  it("draws every project exactly once", () => {
    const projects = atlas.nodes.filter((node) => node.kind === "project");
    expect(sheet.frames).toHaveLength(projects.length);
    expect(new Set(sheet.frames.map((frame) => frame.id)).size).toBe(projects.length);
    expect(sheet.frames.map((frame) => frame.id).sort()).toEqual(projects.map((node) => node.id).sort());
  });

  it("keeps every frame on the paper and off its neighbours", () => {
    expect(sheetIsSane(sheet)).toBe(true);
  });

  it("is a sheet, not a square: the A-series proportion", () => {
    expect(sheet.height / sheet.width).toBeCloseTo(Math.SQRT2, 6);
  });

  it("labels every frame with the numbers, not decoration", () => {
    for (const frame of sheet.frames) {
      expect(frame.dimensions.map((dimension) => dimension.label)).toEqual(["pages", "in the sky", "index"]);
      expect(frame.dimensions.every((dimension) => /^\d+$/.test(dimension.value))).toBe(true);
    }
  });

  it("has a title block with the sheet number, the scale and the date", () => {
    expect(sheet.title.sheet).toBe("A-101");
    expect(sheet.title.rows.map((row) => row.label)).toContain("scale");
    expect(sheet.title.rows.find((row) => row.label === "drawn")?.value).toBe("2026-11-20");
  });

  it("carries the atlas's own node count, so the sheet cannot drift from the sky", () => {
    expect(sheet.title.rows.find((row) => row.label === "nodes")?.value).toBe(atlas.nodes.length.toLocaleString("en-GB"));
  });

  it("gives every district an ink, so a frame traces back to the sky", () => {
    const districts = new Set(atlas.nodes.map((node) => node.district));
    for (const district of districts) expect(DISTRICT_INK[district]).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("says what is drawn in one line", () => {
    expect(sheet.line).toContain("projects drawn at 1:200");
    for (const frame of sheet.frames) expect(sheet.line).toContain(frame.label);
  });

  it("writes the schedule as a table for the docs", () => {
    const md = blueprintAsMarkdown(sheet);
    expect(md).toContain("| project | district | in the sky |");
    for (const frame of sheet.frames) expect(md).toContain(frame.label);
    expect(md).toContain("A-101");
  });

  it("is deterministic for a given date", () => {
    expect(blueprintSheet(atlas, new Date("2026-11-20T10:00:00Z"))).toEqual(sheet);
  });

  it("survives an atlas with no projects at all", () => {
    const empty = blueprintSheet({ ...atlas, nodes: [] }, new Date("2026-11-20T10:00:00Z"));
    expect(empty.frames).toEqual([]);
    expect(sheetIsSane(empty)).toBe(true);
    expect(empty.line).toContain("0 projects drawn");
  });
});
