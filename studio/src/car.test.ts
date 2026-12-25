import { describe, expect, it } from "vitest";
import { CAR, CAR_PLACEMENT, carAsMarkdown, carCaption, carMetres } from "./car";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

describe("the car", () => {
  it("is a real gltf file, with the buffer it points at", () => {
    const gltf = join(process.cwd(), "public", CAR.gltf);
    const bin = join(process.cwd(), "public", CAR.bin);
    expect(existsSync(gltf)).toBe(true);
    expect(existsSync(bin)).toBe(true);
    const model = JSON.parse(readFileSync(gltf, "utf8"));
    expect(model.asset.version).toBe("2.0");
    /* The .gltf must name the .bin rather than inlining it: that is the difference
       between the file we committed and a guess. */
    expect(model.buffers[0].uri).toBe(CAR.bin.split("/").pop());
    expect(statSync(bin).size).toBe(model.buffers[0].byteLength);
    expect(model.buffers[0].byteLength).toBe(CAR.bytes);
  });

  it("keeps its credit and licence in the file itself", () => {
    const model = JSON.parse(readFileSync(join(process.cwd(), "public", CAR.gltf), "utf8"));
    expect(model.asset.copyright).toContain("CC0");
    expect(model.asset.extras.licence).toBe("CC0-1.0");
    expect(CAR.licence).toBe("CC0-1.0");
  });

  it("is cheap enough to show on every screen", () => {
    /* Under 200 KB of geometry and no images: if this ever grows, the strip stops
       being free and the test says so before the pages do. */
    expect(CAR.bytes).toBeLessThan(200_000);
    const model = JSON.parse(readFileSync(join(process.cwd(), "public", CAR.gltf), "utf8"));
    expect(model.images ?? []).toEqual([]);
  });

  it("is a car, not a stand-in: several meshes and materials", () => {
    const model = JSON.parse(readFileSync(join(process.cwd(), "public", CAR.gltf), "utf8"));
    expect(model.meshes.length).toBeGreaterThanOrEqual(4);
    expect(model.materials.length).toBeGreaterThanOrEqual(4);
  });

  it("says what it is in a metre a person can picture", () => {
    expect(carMetres()).toBeGreaterThan(10);
    expect(carMetres()).toBeLessThan(20);
    expect(carCaption()).toContain("CC0");
    expect(carCaption()).toContain(".gltf");
  });

  it("writes the credit into the docs, so it cannot be lost", () => {
    const md = carAsMarkdown();
    expect(md).toContain("Kenney Car Kit");
    expect(md).toContain(CAR.licence);
    expect(md).toContain("sedanSports.gltf");
  });

  it("places the car somewhere that is not where you stand", () => {
    expect(CAR_PLACEMENT.atlas.x).toBeGreaterThan(2);
    expect(CAR_PLACEMENT.atlas.z).toBeGreaterThan(2);
    expect(CAR_PLACEMENT.strip.distance).toBeGreaterThan(4);
  });
});
