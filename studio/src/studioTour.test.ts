import { describe, expect, it } from "vitest";
import { PLACES } from "./studioAtlas";
import { STUDIO_ROUTE, offTheRoute, studioTour, tourAsMarkdown, tourLine } from "./studioTour";
import { writeFileSync } from "node:fs";

describe("the walk through the Studio", () => {
  const stops = studioTour();

  it("walks every room, once each", () => {
    expect(stops).toHaveLength(PLACES.length);
    expect(new Set(stops.map((stop) => stop.place.id)).size).toBe(PLACES.length);
    expect(offTheRoute()).toEqual([]);
  });

  it("names only places that exist", () => {
    const ids = new Set(PLACES.map((place) => String(place.id)));
    for (const id of STUDIO_ROUTE) expect(ids.has(String(id))).toBe(true);
  });

  it("says the room's own words, not a second script", () => {
    for (const stop of stops) {
      expect(stop.caption).toContain(stop.place.room);
      expect(stop.caption).toContain(stop.place.blurb);
      expect(stop.href).toBe(stop.place.href);
    }
  });

  it("starts with the three properties and ends in the space", () => {
    expect(stops[0]!.place.id).toBe("where");
    expect(stops[stops.length - 1]!.place.id).toBe("atlas");
    expect(stops.slice(0, 3).map((stop) => stop.place.id)).toEqual(["where", "board", "payments"]);
  });

  it("counts the rooms out loud", () => {
    expect(tourLine(0, stops)).toContain(`Room 1 of ${stops.length}`);
    expect(tourLine(0, stops)).toContain(stops[0]!.place.label);
    expect(tourLine(99, stops)).toContain(`${stops.length} rooms long`);
  });

  it("writes the walk down, and says when a route skips a room", () => {
    const md = tourAsMarkdown(stops);
    expect(md).toContain("# The walk through the Studio");
    expect(md).toContain("Every room is on the walk.");
    const short = studioTour(["where"]);
    expect(offTheRoute(["where"]).length).toBe(PLACES.length - 1);
    expect(tourAsMarkdown(short)).toContain("Not on the walk:");
    writeFileSync("/tmp/studio-tour.md", md);
  });
});
