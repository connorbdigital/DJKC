import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import {
  bodyFragmentSource,
  bodyRadius,
  bodyVertexSource,
  buildSunField,
  drawCallsFor,
  seedFor,
  sunBodyMaterial,
  type FieldNode,
} from "./atlasSunField";

const node = (id: string, over: Partial<FieldNode> = {}): FieldNode => ({
  id,
  position: [10, 2, -4],
  size: 1.5,
  colour: new THREE.Color(0x88aaff),
  detail: 40,
  ...over,
});

const stale = (batch: THREE.InstancedMesh, index: number) => {
  const matrix = new THREE.Matrix4();
  batch.getMatrixAt(index, matrix);
  return matrix;
};

describe("buildSunField", () => {
  it("puts the whole sky in one batch per detail level, not one per star", () => {
    const field = buildSunField([
      node("a"),
      node("b"),
      node("c"),
      node("d", { detail: 64, size: 3 }),
    ]);
    expect(field.count).toBe(4);
    expect(field.meshes).toHaveLength(2);
    expect(field.meshes.map((entry) => entry.mesh.count).sort()).toEqual([1, 3]);
    expect(drawCallsFor(field)).toEqual({ now: 2, before: 4 });
    /* Every instance in the batch has a place; a batch that silently drops one is
       the failure mode that looks like a missing star. */
    const placements = field.meshes.reduce((total, entry) => total + entry.mesh.count, 0);
    expect(placements).toBe(4);
  });

  it("keeps the radius the per-node sphere had, and the smaller one a site had", () => {
    const field = buildSunField([node("sun", { size: 2 }), node("site", { size: 2, site: true })]);
    const batch = field.meshes[0]!.mesh;
    const nodes = field.meshes[0]!.nodes;
    const sun = nodes.findIndex((entry) => entry.id === "sun");
    const site = nodes.findIndex((entry) => entry.id === "site");
    expect(bodyRadius(node("sun", { size: 2 }))).toBeCloseTo(2.36);
    expect(bodyRadius(node("site", { size: 2, site: true }))).toBeCloseTo(2.1);
    expect(stale(batch, sun).elements[0]).toBeCloseTo(2.36);
    expect(stale(batch, site).elements[0]).toBeCloseTo(2.1);
    /* And the same position: a body that drifts from its corona is a bug you see
       from across the space. */
    const position = new THREE.Vector3().setFromMatrixPosition(stale(batch, sun));
    expect(position.toArray()).toEqual([10, 2, -4]);
  });

  it("turns a raycast instance back into the node it belongs to", () => {
    const field = buildSunField([node("a"), node("b", { position: [40, 0, 0] })]);
    const batch = field.meshes[0]!.mesh;
    expect(field.nodeAt(batch, 0)?.id).toBe("a");
    expect(field.nodeAt(batch, 1)?.id).toBe("b");
    expect(field.nodeAt(batch, 9)).toBeNull();
    expect(field.nodeAt(batch, -1)).toBeNull();
    /* An object that is not part of the sky resolves to nothing rather than to
       whatever happened to be first. */
    expect(field.nodeAt(new THREE.Group(), 0)).toBeNull();
  });

  it("writes fade and heat only onto the instance they belong to", () => {
    const field = buildSunField([node("a"), node("b")]);
    const batch = field.meshes[0]!.mesh;
    const fades = batch.geometry.getAttribute("aFade") as THREE.InstancedBufferAttribute;
    const heats = batch.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute;
    expect(fades.getX(1)).toBe(1);
    expect(heats.getX(1)).toBe(1);

    field.setFade("b", 0.5);
    field.setHeat("b", 1.75);
    expect(fades.getX(0)).toBe(1);
    expect(fades.getX(1)).toBeCloseTo(0.5);
    expect(heats.getX(0)).toBe(1);
    expect(heats.getX(1)).toBeCloseTo(1.75);

    /* An unknown id is ignored, not written to instance zero. */
    field.setFade("nobody", 0);
    expect(fades.getX(0)).toBe(1);
  });

  it("hides an instance by scaling it away, and restores its size", () => {
    const field = buildSunField([node("a", { size: 2 }), node("b")]);
    const batch = field.meshes[0]!.mesh;
    field.setHidden("a", true);
    expect(stale(batch, 0).elements[0]).toBeLessThan(0.01);
    field.setHidden("a", false);
    expect(stale(batch, 0).elements[0]).toBeCloseTo(2.36);
    /* Hiding one does not touch the next. */
    expect(stale(batch, 1).elements[0]).toBeCloseTo(1.77);
  });

  it("tints one district's bodies with its own colour", () => {
    const field = buildSunField([node("a"), node("b")]);
    const batch = field.meshes[0]!.mesh;
    const colours = batch.geometry.getAttribute("aColour") as THREE.InstancedBufferAttribute;
    field.setColour("b", new THREE.Color(0xff0000));
    expect(colours.getX(1)).toBeCloseTo(1);
    expect(colours.getY(1)).toBeCloseTo(0);
    expect(colours.getZ(1)).toBeCloseTo(0);
    expect(colours.getX(0)).toBeCloseTo(new THREE.Color(0x88aaff).r);
  });

  it("carries the look's two dials as uniforms, shared by every star", () => {
    const field = buildSunField([node("a")]);
    const material = field.meshes[0]!.mesh.material as THREE.ShaderMaterial;
    field.setLook({ heat: 1.4, flat: 0.6 });
    expect(material.uniforms.uHeat!.value).toBe(1.4);
    expect(material.uniforms.uFlat!.value).toBe(0.6);
    field.update(12.5);
    expect(material.uniforms.uTime!.value).toBe(12.5);
  });

  it("disposes geometries and drops the batches from the scene", () => {
    const field = buildSunField([node("a"), node("b", { detail: 64 })]);
    const meshes = field.meshes.map((entry) => entry.mesh);
    const disposed = meshes.map((mesh) => vi.spyOn(mesh.geometry, "dispose"));
    field.dispose();
    for (const spy of disposed) expect(spy).toHaveBeenCalled();
    expect(field.root.children).toHaveLength(0);
  });

  it("seeds the noise from the same numbers the per-node material used", () => {
    expect(seedFor(node("abcd", { position: [10, 0, 0] }))).toBeCloseTo(4 * 0.37 + 10 * 0.11);
  });
});

describe("the one sun shader", () => {
  it("declares instance attributes only on the instanced binding", () => {
    expect(bodyVertexSource(true)).toContain("attribute vec3 aColour");
    expect(bodyVertexSource(true)).toContain("attribute float aHeat");
    expect(bodyVertexSource(false)).not.toContain("attribute");
    expect(bodyFragmentSource(true)).toContain("varying float vFade");
    expect(bodyFragmentSource(false)).toContain("uniform vec3 uColour");
    expect(bodyFragmentSource(false)).not.toContain("varying vec3 vColour");
  });

  it("uses the same body maths in both bindings", () => {
    for (const source of [bodyFragmentSource(true), bodyFragmentSource(false)]) {
      expect(source).toContain("smoothstep(0.34, 0.74, fine)");
      expect(source).toContain("pow(facing, 1.45)");
      expect(source).toContain("gl_FragColor = vec4(lit * SUN_FADE, 1.0);");
    }
  });

  it("gives a lone planet the uniforms the shader names", () => {
    const material = sunBodyMaterial(new THREE.Color(0x336699), 2.5);
    expect(Object.keys(material.uniforms).sort()).toEqual(
      ["uColour", "uFade", "uFlat", "uHeat", "uSeed", "uTime"].sort()
    );
    expect(material.uniforms.uSeed!.value).toBe(2.5);
    expect(material.uniforms.uFade!.value).toBe(1);
    expect(material.fragmentShader).toContain("uniform float uSeed");
    /* The per-node material's baked-in `uHot` is gone: the shader mixes it from
       the colour, so a tint cannot leave a stale hot colour behind. */
    expect(material.fragmentShader).not.toContain("uHot");
  });
});
