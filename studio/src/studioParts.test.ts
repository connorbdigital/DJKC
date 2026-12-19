import { describe, expect, it } from "vitest";
import { buildAtlas, nodeFromHash, type AtlasNode } from "./atlas";
import { PLACES, STUDIO_DISTRICTS } from "./studioAtlas";
import { partsByCategory, partsOf, studioParts, studioPartsAsMarkdown, studioPartsLine } from "./studioParts";
import { TABS, tabFromHash } from "./tabs";

/**
 * The claim this file exists to hold: **everything in the Studio is in the Atlas,
 * it can be clicked, and it is categorised.**
 *
 * That is three separate promises, so there are three groups of tests. "In the
 * Atlas" means a node in the built space for every room and every part. "Clickable"
 * means a link that a router in this repository actually understands — a `#tab=`
 * that resolves to a tab, or an `#atlas/<id>` that resolves to a node. "Categorised"
 * means each one carries the category it is filed under, and that category is one of
 * the six the Studio has, not a word somebody typed in the renderer.
 */

const atlas = buildAtlas();
const rooms = atlas.nodes.filter((node) => node.kind === "room");
const parts = atlas.nodes.filter((node) => node.kind === "part");
const categories = new Set(STUDIO_DISTRICTS.map((district) => district.label));

/** A link this repository can follow: a hash it knows, or an address. */
function resolvable(node: AtlasNode): boolean {
  if (!node.href) return false;
  /* The two shouted rooms, and the sheet that is not a node. */
  if (["#atlas", "#atlas/stars", "#city"].includes(node.href)) return true;
  if (node.href.startsWith("#atlas/")) {
    return nodeFromHash(node.href, atlas)?.id === node.href.slice("#atlas/".length);
  }
  if (node.href.startsWith("#")) return TABS.some((tab) => `#tab=${tab.id}` === node.href);
  return node.href.startsWith("https://");
}

describe("every part of the Studio", () => {
  it("belongs to a room that exists, and every room has parts", () => {
    const all = studioParts();
    expect(all.length).toBeGreaterThan(60);
    for (const part of all) {
      expect(TABS.some((tab) => tab.id === part.room), part.id).toBe(true);
    }
    for (const tab of TABS) {
      expect(partsOf(tab.id).length, `${tab.id} has no parts`).toBeGreaterThan(2);
    }
  });

  it("is filed under one of the six categories, with the group the tab is in", () => {
    for (const part of studioParts()) {
      expect(categories.has(part.categoryLabel), part.id).toBe(true);
      expect(["build", "ask", "look"]).toContain(part.group);
      expect(part.what.length).toBeGreaterThan(8);
    }
    expect(partsByCategory().reduce((total, category) => total + category.parts.length, 0)).toBe(studioParts().length);
  });

  it("has a unique id, and opens something that exists", () => {
    const ids = studioParts().map((part) => part.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const part of studioParts()) {
      expect(part.opens.startsWith("#"), part.id).toBe(true);
      expect(resolvable({ ...rooms[0]!, href: part.opens }), part.opens).toBe(true);
    }
  });
});

describe("the Atlas holds the whole Studio", () => {
  it("has one room node for every tab, named after the room", () => {
    expect(PLACES).toHaveLength(TABS.length);
    expect(rooms).toHaveLength(PLACES.length);
    for (const place of PLACES) {
      const node = rooms.find((candidate) => candidate.id === `room-${place.id}`);
      expect(node, place.id).toBeDefined();
      expect(node!.label).toBe(place.room);
      expect(node!.href).toBe(place.href);
      expect(node!.district).toBe("studio");
    }
  });

  it("has one part node for every part, filed under its room", () => {
    expect(parts).toHaveLength(studioParts().length + atlas.nodes.filter((node) => node.kind === "project").length);
    for (const part of studioParts()) {
      const node = parts.find((candidate) => candidate.id === part.id);
      expect(node, part.id).toBeDefined();
      expect(node!.label).toBe(part.label);
      expect(node!.parent).toBe(`room-${part.room}`);
      expect(node!.href).toBe(part.opens);
      expect(node!.category).toBe(part.categoryLabel);
    }
  });

  it("makes every room and part clickable, with a link the router knows", () => {
    for (const node of [...rooms, ...parts]) {
      expect(node.href, node.id).toBeDefined();
      expect(resolvable(node), `${node.id} → ${node.href}`).toBe(true);
    }
  });

  it("categorises every room and part, and lets a part fly back to its room", () => {
    for (const node of [...rooms, ...parts]) expect(node.category, node.id).toBeDefined();
    /* The Studio's own rooms and parts are filed under one of the six categories;
       the space inside a project is filed under the project, which is a category
       too, just not a district. */
    for (const node of [...rooms, ...parts].filter((entry) => entry.district === "studio")) {
      expect(categories.has(node.category!), `${node.id}: ${node.category}`).toBe(true);
    }
    for (const node of rooms) {
      expect(node.parts?.length ?? 0).toBeGreaterThan(2);
      for (const part of node.parts!) expect(atlas.nodes.some((candidate) => candidate.id === part.note)).toBe(true);
    }
    for (const node of parts) {
      if (!node.parent) continue;
      expect(atlas.nodes.some((candidate) => candidate.id === node.parent), node.id).toBe(true);
    }
  });

  it("gives every project a space of its own, opening that project's room", () => {
    for (const project of atlas.nodes.filter((node) => node.kind === "project")) {
      const space = atlas.nodes.find((node) => node.id === `space-${project.id}`);
      expect(space, project.id).toBeDefined();
      expect(space!.parent).toBe(project.id);
      expect(space!.href).toBe(`#atlas/${project.id}`);
      expect(nodeFromHash(space!.href!, atlas)?.id).toBe(project.id);
      expect(project.parts?.some((part) => part.note === `#atlas/${project.id}`)).toBe(true);
    }
  });

  it("keeps the rooms inside the Studio's own arm, and out of the other arms", () => {
    const studio = atlas.districts.find((district) => district.id === "studio")!;
    for (const node of rooms) {
      const away = Math.hypot(node.position[0] - studio.centre[0], node.position[2] - studio.centre[2]);
      expect(away, node.id).toBeLessThan(45);
    }
  });
});

describe("the categories, written down", () => {
  const markdown = studioPartsAsMarkdown();

  it("says how many rooms and parts there are", () => {
    expect(markdown).toContain(studioPartsLine());
    expect(studioPartsLine()).toMatch(new RegExp(`^\\d+ rooms · \\d+ parts in ${STUDIO_DISTRICTS.length} categories`));
  });

  it("lists every room under its category, with every part inside it", () => {
    for (const district of STUDIO_DISTRICTS) expect(markdown).toContain(`## ${district.label}`);
    for (const part of studioParts()) expect(markdown).toContain(`**${part.label}**`);
  });
});

describe("the index of the Studio", () => {
  it("counts every tab as openable, because a room is a tab and a tab is a room", () => {
    for (const place of PLACES) expect(tabFromHash(place.href)).toBe(place.id);
  });
});
