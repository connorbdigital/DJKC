import { describe, expect, it } from "vitest";
import { buildAtlas } from "./atlas";
import { navCount, navGroups, navLine, navMatches, navTargets, nodesInDistrict } from "./atlasNav";

const atlas = buildAtlas();
const groups = navGroups(atlas);
const all = groups.flatMap((group) => group.items);

describe("the side menu says where you can go", () => {
  it("lists every district once, with what is in it", () => {
    const districtItems = all.filter((item) => item.action === "district");
    expect(districtItems).toHaveLength(atlas.districts.length);
    expect(new Set(districtItems.map((item) => item.value)).size).toBe(atlas.districts.length);
    for (const district of atlas.districts) {
      const item = districtItems.find((entry) => entry.value === district.id)!;
      expect(item.label).toBe(district.label);
      expect(item.note).toBe(`${nodesInDistrict(atlas, district.id).length} ${nodesInDistrict(atlas, district.id).length === 1 ? "thing" : "things"}`);
    }
  });

  it("lists every project, saying how many pages and parts it has", () => {
    const projects = atlas.nodes.filter((node) => node.kind === "project");
    const items = all.filter((item) => item.action === "node" && item.id.startsWith("project-"));
    expect(items).toHaveLength(projects.length);
    for (const project of projects) {
      const item = items.find((entry) => entry.value === project.id)!;
      expect(item.label).toBe(project.label);
      expect(item.note).toContain(`${project.pages!.length} page`);
      expect(item.note).toContain(`${project.parts!.length} part`);
    }
  });

  it("offers both lists, with the addresses they already have", () => {
    const sheets = groups.find((group) => group.id === "sheets")!.items;
    expect(sheets.map((item) => item.value)).toEqual(["stars", "paths"]);
    expect(sheets.map((item) => item.href)).toEqual(["#atlas/stars", "#atlas/paths"]);
    /* The same addresses the audit already knows, so the menu cannot invent a
       fifth kind of link. */
    for (const item of sheets) expect(item.href).toMatch(/^#atlas\//);
  });

  it("lists the Studio room by room, each one a tab you can open", () => {
    const rooms = atlas.nodes.filter((node) => node.kind === "room");
    const items = all.filter((item) => item.id.startsWith("room-"));
    expect(items).toHaveLength(rooms.length);
    for (const room of rooms) expect(items.some((item) => item.value === room.id)).toBe(true);
    expect(items.every((item) => item.note.length > 2)).toBe(true);
  });

  it("gives every row a unique id, so pressing one cannot light two", () => {
    expect(new Set(all.map((item) => item.id)).size).toBe(all.length);
    expect(new Set(all.map((item) => `${item.action}:${item.value}`)).size).toBe(all.length);
  });

  it("counts itself, and names what it holds", () => {
    expect(navCount(groups)).toBe(all.length);
    const line = navLine(atlas);
    expect(line).toContain(`${all.length} places to go`);
    for (const group of groups) expect(line).toContain(group.label.toLowerCase());
  });

  it("turns a row into the call the engine needs", () => {
    expect(navTargets({ id: "a", label: "x", note: "", action: "district", value: "library" })).toEqual({ district: "library" });
    expect(navTargets({ id: "b", label: "x", note: "", action: "node", value: "project-djkc" })).toEqual({ node: "project-djkc" });
    expect(navTargets({ id: "c", label: "x", note: "", action: "sheet", value: "stars" })).toEqual({});
  });

  it("filters by what a person types", () => {
    const project = all.find((item) => item.id === "project-project-djkc")!;
    expect(navMatches(project, "djkc")).toBe(true);
    expect(navMatches(project, "  DJKC ")).toBe(true);
    expect(navMatches(project, "zzz")).toBe(false);
    expect(navMatches(project, "")).toBe(true);
    /* The note counts as text too, so "page" finds everything with pages in it. */
    expect(navMatches(project, "page")).toBe(true);
  });

  it("drops an empty group rather than a heading over nothing", () => {
    const empty = navGroups({ ...atlas, nodes: atlas.nodes.filter((node) => node.kind !== "room") });
    expect(empty.some((group) => group.id === "rooms")).toBe(false);
    expect(empty.some((group) => group.id === "districts")).toBe(true);
  });
});
