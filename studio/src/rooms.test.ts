import { describe, expect, it } from "vitest";
import { layoutRoom, minDistance, ringLayout, wallLayout } from "./rooms";
import { buildAtlas, DISTRICTS, WORLD_SCALE } from "./atlas";

/**
 * A layout is only a layout if it can be checked without eyes: nothing on top of
 * anything, nothing outside the room, and the same answer every time.
 */
describe("rooms as arithmetic", () => {
  const origin: [number, number, number] = [100, 20, 100];

  it("places one thing per item, and never two in the same place", () => {
    for (const count of [1, 2, 5, 6, 7, 13, 24]) {
      const placements = wallLayout(count, { origin });
      expect(placements).toHaveLength(count);
      if (count > 1) expect(minDistance(placements)).toBeGreaterThan(6);
    }
  });

  it("centres each row, including a short last row", () => {
    const placements = wallLayout(7, { origin, columns: 3 });
    const xs = placements.map((placement) => placement.position[0]);
    const lastRow = xs.slice(6);
    expect(lastRow).toHaveLength(1);
    expect(lastRow[0]).toBe(origin[0]);
  });

  it("gives the same answer twice, so a saved pose still means something", () => {
    expect(wallLayout(9, { origin })).toEqual(wallLayout(9, { origin }));
  });

  it("keeps a wall inside its own footprint", () => {
    const placements = wallLayout(24, { origin, columns: 6, spacing: 13, rowDepth: 4 });
    for (const { position } of placements) {
      expect(Math.abs(position[0] - origin[0])).toBeLessThan(40);
      expect(Math.abs(position[2] - origin[2])).toBeLessThan(20);
    }
  });

  it("puts a ring around the room rather than in a line", () => {
    const placements = ringLayout(8, { origin, radius: 17 });
    expect(placements).toHaveLength(8);
    for (const { position } of placements) {
      const distance = Math.hypot(position[0] - origin[0], position[2] - origin[2]);
      expect(distance).toBeGreaterThan(15);
      expect(distance).toBeLessThan(19);
    }
  });

  it("lets the room's own data choose the shape", () => {
    expect(layoutRoom("wall", 4, { origin })).toEqual(wallLayout(4, { origin }));
    expect(layoutRoom("ring", 4, { origin })).toEqual(ringLayout(4, { origin }));
  });

  it("builds a pages room with no page standing in another page", () => {
    /* The built space is scaled down as a whole (WORLD_SCALE), so the numbers here
       are the layout's own, multiplied — the spacing rule is what is being tested. */
    const atlas = buildAtlas();
    const pages = atlas.nodes.filter((node) => node.district === "pages");
    expect(pages.length).toBeGreaterThan(10);
    const placements = pages.map((node) => ({
      position: node.position,
      column: 0,
      row: 0,
    }));
    expect(minDistance(placements)).toBeGreaterThan(4);
    const room = DISTRICTS.find((district) => district.id === "pages")!;
    const centre = room.centre.map((value) => value * WORLD_SCALE);
    for (const node of pages) {
      const [x, , z] = node.position;
      expect(Math.abs(x - centre[0]!)).toBeLessThan(30);
      expect(Math.abs(z - centre[2]!)).toBeLessThan(15);
    }
  });
});
