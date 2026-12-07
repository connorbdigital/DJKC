import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { bloomDraws, buildBloomField, type BloomBody } from "./atlasBloomField";

/* The test environment has no DOM, so the light's map is a plain texture: what is
   being checked is the batch, not the gradient — the canvas gradient is the
   engine's, and its shape is pinned by the look it produces. */
const texture = () => new THREE.Texture();

const body = (id: string, over: Partial<BloomBody> = {}): BloomBody => ({
  id,
  position: [12, 3, -8],
  corona: { size: 4, colour: new THREE.Color(0xffffff), opacity: 0.6, fadeBase: 0.34 },
  glow: { size: 9, colour: new THREE.Color(0x88aaff), opacity: 0.24, fadeBase: 0.14 },
  ...over,
});

const matrixOf = (mesh: THREE.InstancedMesh, index: number) => {
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(index, matrix);
  return matrix;
};

const layer = (field: ReturnType<typeof buildBloomField>, name: "corona" | "glow") => {
  const mesh = field.root.children.find((child) => child.name === `bloom-${name}`) as THREE.InstancedMesh;
  return mesh;
};

const opacityOf = (mesh: THREE.InstancedMesh, index: number) =>
  (mesh.geometry.getAttribute("aOpacity") as THREE.InstancedBufferAttribute).getX(index);

describe("buildBloomField", () => {
  it("draws every light in two batches instead of two sprites per star", () => {
    const field = buildBloomField([body("a"), body("b"), body("c")], texture());
    expect(field.count).toBe(3);
    expect(field.root.children).toHaveLength(2);
    expect(layer(field, "corona").count).toBe(3);
    expect(layer(field, "glow").count).toBe(3);
    expect(bloomDraws(field)).toEqual({ now: 2, before: 6 });
  });

  it("gives each layer its own size and colour, at the star's position", () => {
    const field = buildBloomField([body("a", { position: [1, 2, 3] })], texture());
    const corona = matrixOf(layer(field, "corona"), 0);
    const glow = matrixOf(layer(field, "glow"), 0);
    expect(corona.elements[0]).toBeCloseTo(4);
    expect(glow.elements[0]).toBeCloseTo(9);
    const position = new THREE.Vector3().setFromMatrixPosition(corona);
    expect(position.toArray()).toEqual([1, 2, 3]);

    const colours = layer(field, "glow").geometry.getAttribute("aColour") as THREE.InstancedBufferAttribute;
    expect(colours.getZ(0)).toBeCloseTo(new THREE.Color(0x88aaff).b);
  });

  it("starts each light at the brightness it was built with, not the faded one", () => {
    const field = buildBloomField([body("a")], texture());
    /* 0.6 and 0.24 in, though a filter would use 0.34 and 0.14: the code this
       replaces was not consistent, and the first look is the one people know. */
    expect(opacityOf(layer(field, "corona"), 0)).toBeCloseTo(0.6);
    expect(opacityOf(layer(field, "glow"), 0)).toBeCloseTo(0.24);
  });

  it("fades with the layer's own base, and only that star", () => {
    const field = buildBloomField([body("a"), body("b")], texture());
    field.setFade("b", 0.5);
    expect(opacityOf(layer(field, "corona"), 0)).toBeCloseTo(0.6);
    expect(opacityOf(layer(field, "glow"), 0)).toBeCloseTo(0.24);
    expect(opacityOf(layer(field, "corona"), 1)).toBeCloseTo(0.34 * 0.5);
    expect(opacityOf(layer(field, "glow"), 1)).toBeCloseTo(0.14 * 0.5);

    field.setFade("nobody", 1);
    expect(opacityOf(layer(field, "corona"), 0)).toBeCloseTo(0.6);
  });

  it("re-multiplies a faded star when the look's glow changes", () => {
    const field = buildBloomField([body("a"), body("b")], texture());
    field.setFade("a", 1);
    /* A dropped is already faded; b has not been, so it keeps its built value —
       which is what the sprite materials did. */
    field.setGlowScale(0.5);
    expect(opacityOf(layer(field, "corona"), 0)).toBeCloseTo(0.34 * 0.5);
    expect(opacityOf(layer(field, "corona"), 1)).toBeCloseTo(0.6);
  });

  it("hides a filtered district's light by scaling it away, and restores it", () => {
    const field = buildBloomField([body("a"), body("b")], texture());
    field.setHidden("a", true);
    expect(matrixOf(layer(field, "corona"), 0).elements[0]).toBeLessThan(0.01);
    expect(matrixOf(layer(field, "glow"), 0).elements[0]).toBeLessThan(0.01);
    expect(matrixOf(layer(field, "corona"), 1).elements[0]).toBeCloseTo(4);

    field.setHidden("a", false);
    expect(matrixOf(layer(field, "corona"), 0).elements[0]).toBeCloseTo(4);
    expect(matrixOf(layer(field, "glow"), 0).elements[0]).toBeCloseTo(9);
  });

  it("disposes both geometries, the material and the batches", () => {
    const field = buildBloomField([body("a"), body("b")], texture());
    const meshes = field.root.children as THREE.InstancedMesh[];
    const geoms = meshes.map((mesh) => vi.spyOn(mesh.geometry, "dispose"));
    const material = vi.spyOn(meshes[0]!.material as THREE.Material, "dispose");
    field.dispose();
    for (const spy of geoms) expect(spy).toHaveBeenCalled();
    expect(material).toHaveBeenCalled();
    expect(field.root.children).toHaveLength(0);
  });

  it("gives the two batches separate geometries, so one cannot overwrite the other", () => {
    const field = buildBloomField([body("a")], texture());
    const [first, second] = field.root.children as THREE.InstancedMesh[];
    expect(first!.geometry).not.toBe(second!.geometry);
    expect(first!.geometry.getAttribute("aOpacity")).not.toBe(second!.geometry.getAttribute("aOpacity"));
  });

  it("billboards in the shader and never re-declares instanceMatrix", () => {
    const field = buildBloomField([body("a")], texture());
    const material = (field.root.children[0] as THREE.InstancedMesh).material as THREE.ShaderMaterial;
    /* three declares instanceMatrix itself for an InstancedMesh; declaring it
       again is a shader that fails to compile, and a sky with no light. */
    expect(material.vertexShader).not.toMatch(/attribute\s+mat4\s+instanceMatrix/);
    expect(material.vertexShader).toContain("modelViewMatrix * instanceMatrix");
    expect(material.vertexShader).toContain("centre.xy += position.xy * size");
    expect(material.fragmentShader).toContain("vColour * texel.a, texel.a * vOpacity");
    /* Sprites were converted to the output colour space by the renderer; a raw
       shader that does not include the chunk draws its light brighter than they
       did. */
    expect(material.fragmentShader).toContain("#include <colorspace_fragment>");
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.depthTest).toBe(false);
    expect(material.depthWrite).toBe(false);
    expect(material.transparent).toBe(true);
    expect(material.uniforms.uMap!.value).toBeInstanceOf(THREE.Texture);
  });
});
