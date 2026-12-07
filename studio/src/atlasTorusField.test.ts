import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import {
  TORUS_COLOURS,
  TORUS_DEFAULTS,
  buildTorusField,
  torusPose,
} from "./atlasTorusField";

describe("torusPose", () => {
  it("moves: the same ring is somewhere else a second later, and keeps moving", () => {
    const a = torusPose(3, 0);
    const b = torusPose(3, 1);
    const c = torusPose(3, 2);
    expect(b.position).not.toEqual(a.position);
    expect(c.position).not.toEqual(b.position);
    expect(a.rotation[0]).toBeLessThan(b.rotation[0]);
  });

  it("gives every ring its own work to do", () => {
    const poses = Array.from({ length: 8 }, (_, index) => torusPose(index, 4));
    const places = new Set(poses.map((pose) => pose.position.map((value) => value.toFixed(3)).join(",")));
    const turns = new Set(poses.map((pose) => pose.rotation[0].toFixed(3)));
    expect(places.size).toBe(8);
    expect(turns.size).toBe(8);
    /* And the sizes vary, so a field does not read as one ring repeated. */
    expect(new Set(poses.map((pose) => pose.scale.toFixed(2))).size).toBeGreaterThan(2);
  });

  it("stays in the field's own volume, however long it runs", () => {
    for (const time of [0, 5, 60, 600, 3600]) {
      for (let index = 0; index < 48; index += 1) {
        const pose = torusPose(index, time);
        const radius = Math.hypot(pose.position[0], pose.position[2]);
        expect(radius).toBeGreaterThanOrEqual(TORUS_DEFAULTS.inner - 0.001);
        expect(radius).toBeLessThanOrEqual(TORUS_DEFAULTS.outer + 0.001);
        const ceiling = TORUS_DEFAULTS.height * 0.4 + 2 + 4;
        expect(Math.abs(pose.position[1])).toBeLessThanOrEqual(ceiling + 0.001);
        expect(pose.scale).toBeGreaterThan(0.5);
        expect(pose.scale).toBeLessThan(3);
      }
    }
  });

  it("is the same answer twice: no state, no drift", () => {
    expect(torusPose(7, 12.5)).toEqual(torusPose(7, 12.5));
    expect(torusPose(7, 12.5, { count: 12 })).toEqual(torusPose(7, 12.5, { count: 12 }));
  });

  it("takes its size from the options, including a field of one", () => {
    const tight = torusPose(0, 0, { inner: 5, outer: 6, height: 1 });
    expect(Math.hypot(tight.position[0], tight.position[2])).toBeGreaterThanOrEqual(5);
    expect(() => torusPose(0, 0, { count: 0 })).not.toThrow();
    expect(Number.isFinite(torusPose(0, 0, { count: 0 }).position[0])).toBe(true);
  });
});

describe("buildTorusField", () => {
  it("is one draw call for the whole field", () => {
    const field = buildTorusField();
    expect(field.count).toBe(TORUS_DEFAULTS.count);
    expect(field.object).toBeInstanceOf(THREE.InstancedMesh);
    expect(field.object.count).toBe(TORUS_DEFAULTS.count);
    expect(field.object.name).toBe("torus-field");
    /* Forty-eight rings, one mesh: that is the point of the file. */
    expect(field.object.geometry).toBeInstanceOf(THREE.TorusGeometry);
  });

  it("writes a matrix per ring, and rewrites them when time moves on", () => {
    const field = buildTorusField({ count: 6 });
    const matrix = () => {
      const value = new THREE.Matrix4();
      field.object.getMatrixAt(2, value);
      return value.elements.map((entry) => Number(entry.toFixed(4)));
    };
    const first = matrix();
    field.update(9);
    expect(matrix()).not.toEqual(first);
  });

  it("colours the field from its own palette", () => {
    const field = buildTorusField({ count: 5 });
    const colours = field.object.instanceColor;
    expect(colours).not.toBeNull();
    const expected = new THREE.Color(TORUS_COLOURS[1]!).getHex();
    const read = new THREE.Color();
    field.object.getColorAt(1, read);
    expect(read.getHex()).toBe(expected);
  });

  it("can be taken out of sight without being rebuilt", () => {
    const field = buildTorusField({ count: 3 });
    expect(field.object.visible).toBe(true);
    field.setVisible(false);
    expect(field.object.visible).toBe(false);
  });

  it("disposes its geometry and material", () => {
    const field = buildTorusField({ count: 3 });
    const geometry = vi.spyOn(field.object.geometry, "dispose");
    const material = vi.spyOn(field.object.material as THREE.Material, "dispose");
    field.dispose();
    expect(geometry).toHaveBeenCalled();
    expect(material).toHaveBeenCalled();
  });

  it("draws light rather than walls: additive, no depth, both sides seen", () => {
    const field = buildTorusField({ count: 3 });
    const material = field.object.material as THREE.MeshBasicMaterial;
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.depthWrite).toBe(false);
    expect(material.side).toBe(THREE.DoubleSide);
    expect(material.transparent).toBe(true);
    expect(material.opacity).toBeLessThan(0.5);
  });
});
