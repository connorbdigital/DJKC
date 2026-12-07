import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { WRAPS, buildCar, describeWrap, wrapById } from "./atlasCar";

describe("the wraps", () => {
  it("is a swatch card: eight of them, each with a name, a colour and a reason", () => {
    expect(WRAPS).toHaveLength(8);
    expect(new Set(WRAPS.map((wrap) => wrap.id)).size).toBe(8);
    expect(new Set(WRAPS.map((wrap) => wrap.paint)).size).toBe(8);
    for (const wrap of WRAPS) {
      expect(wrap.name.length).toBeGreaterThan(3);
      expect(wrap.note.length).toBeGreaterThan(10);
      /* A swatch is a hex string because that is what a panel paints with. */
      expect(wrap.paint).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("falls back to the first wrap rather than to nothing", () => {
    expect(wrapById("nothing-like-this").id).toBe(WRAPS[0]!.id);
    expect(wrapById(null).id).toBe(WRAPS[0]!.id);
    expect(wrapById("candy-red").name).toBe("Candy red");
  });

  it("describes itself in one line", () => {
    expect(describeWrap(WRAPS[1]!)).toContain("Gloss white");
    expect(describeWrap(WRAPS[1]!)).toContain("—");
  });
});

describe("buildCar", () => {
  it("is a car: a body, four wheels, glass, lamps and a floor to sit on", () => {
    const car = buildCar();
    const names = car.parts().map((part) => part.name);
    expect(names.filter((name) => name.startsWith("wheel"))).toHaveLength(4);
    for (const wanted of ["body", "windscreen", "rear glass", "headlight", "tail light", "plinth", "spoiler"]) {
      expect(names).toContain(wanted);
    }
    /* And it is made of triangles, not of an empty group. */
    const total = car.parts().reduce((sum, part) => sum + part.triangles, 0);
    expect(total).toBeGreaterThan(500);
  });

  it("repaints every body panel at once, and only the body panels", () => {
    const car = buildCar("satin-black");
    expect(car.colour()).toBe(WRAPS[0]!.paint);

    const body = car.group.getObjectByName("body") as THREE.Mesh;
    const spoiler = car.group.getObjectByName("spoiler") as THREE.Mesh;
    const wheel = car.group.getObjectByName("wheel front left") as THREE.Mesh;
    const glass = car.group.getObjectByName("windscreen") as THREE.Mesh;
    expect(body.material).toBe(car.paint);
    expect(spoiler.material).toBe(car.paint);
    /* Rubber and glass are not the paint: a car whose tyres turn orange when you
       choose orange is a toy. */
    expect(wheel.material).not.toBe(car.paint);
    expect(glass.material).not.toBe(car.paint);

    const rubberBefore = (wheel.material as THREE.MeshStandardMaterial).color.getHexString();
    const glassBefore = (glass.material as THREE.MeshStandardMaterial).color.getHexString();

    car.setPaint("#0f3b2a");
    expect(car.colour()).toBe("#0f3b2a");
    expect((body.material as THREE.MeshStandardMaterial).color.getHexString()).toBe("0f3b2a");
    expect((wheel.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(rubberBefore);
    expect((glass.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(glassBefore);
  });

  it("starts in the wrap it was asked for", () => {
    const car = buildCar("candy-red");
    expect(car.colour()).toBe(WRAPS.find((wrap) => wrap.id === "candy-red")!.paint);
  });

  it("sits on the floor rather than in it", () => {
    const car = buildCar();
    const box = new THREE.Box3().setFromObject(car.group);
    expect(box.min.y).toBeGreaterThanOrEqual(-0.01);
    /* And it is a car's shape: longer than it is tall, which is the whole read. */
    expect(box.max.x - box.min.x).toBeGreaterThan((box.max.y - box.min.y) * 1.8);
    expect(box.max.z - box.min.z).toBeGreaterThan((box.max.y - box.min.y) * 1.2);
  });

  it("disposes its geometries and materials, once each", () => {
    const car = buildCar();
    const body = car.group.getObjectByName("body") as THREE.Mesh;
    const geometry = vi.spyOn(body.geometry, "dispose");
    const material = vi.spyOn(car.paint, "dispose");
    car.dispose();
    expect(geometry).toHaveBeenCalled();
    expect(material).toHaveBeenCalled();
    expect(car.group.children).toHaveLength(0);
  });
});
