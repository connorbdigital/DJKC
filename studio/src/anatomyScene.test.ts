import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { anatomyOf, isAnatomyStack, stackOf, type AnatomyStack } from "./pageAnatomy";
import { anatomyStack, disposeStack, stackSummary } from "./anatomyScene";

const html = `<!doctype html><html><head><title>A page</title></head><body>
<header><a href="/">Kaysie</a><nav><a href="/prices">Prices</a></nav></header>
<main><h1>A wedding DJ in Leeds</h1><p>${"word ".repeat(90)}</p>
<section><h2>Included</h2><ul class="cards"><li>Sound</li><li>Lights</li><li>Backup</li></ul></section></main>
<aside class="sidebar"><h2>Availability</h2><p>Open in March.</p></aside>
<footer><p>Leeds</p></footer></body></html>`;

const stack = (): AnatomyStack => stackOf(anatomyOf(html));

describe("a page as an object for the room", () => {
  it("makes a box for every part, and an edge for every box", () => {
    const built = anatomyStack(stack(), { width: 2 });
    /* Boxes and their edges, so twice the parts. */
    expect(built.group.children.length).toBe(stack().boxes.length * 2);
    expect(built.height).toBeGreaterThan(0);
  });

  it("scales with the width it is given, so it fits where the picture hung", () => {
    const small = anatomyStack(stack(), { width: 1 });
    const wide = anatomyStack(stack(), { width: 3 });
    expect(wide.height).toBeCloseTo(small.height * 3, 5);
    disposeStack(small.group);
    disposeStack(wide.group);
  });

  it("centres itself on its own middle, so a caller can place it by the centre", () => {
    const built = anatomyStack(stack(), { width: 2 });
    const ys = built.group.children.filter((child) => child instanceof THREE.Mesh).map((child) => child.position.y);
    const middle = (Math.min(...ys) + Math.max(...ys)) / 2;
    expect(Math.abs(middle)).toBeLessThan(0.02);
    disposeStack(built.group);
  });

  it("lifts the whole stack when asked", () => {
    const flat = anatomyStack(stack(), { width: 1 });
    const lifted = anatomyStack(stack(), { width: 1, y: 2 });
    const flatTop = Math.max(...flat.group.children.map((child) => child.position.y));
    const liftTop = Math.max(...lifted.group.children.map((child) => child.position.y));
    expect(liftTop - flatTop).toBeCloseTo(2, 5);
    disposeStack(flat.group);
    disposeStack(lifted.group);
  });

  it("colours a header differently from a footer", () => {
    const built = anatomyStack(stack(), { width: 1 });
    const colours = built.group.children
      .filter((child): child is THREE.Mesh => child instanceof THREE.Mesh)
      .map((child) => (child.material as THREE.MeshStandardMaterial).color.getHexString());
    expect(new Set(colours).size).toBeGreaterThan(2);
    disposeStack(built.group);
  });

  it("frees what it made", () => {
    const built = anatomyStack(stack(), { width: 1 });
    disposeStack(built.group);
    expect(built.group.children.length).toBe(0);
  });

  it("says what a person is looking at", () => {
    expect(stackSummary(stack())).toContain("parts");
    expect(stackSummary({ height: 1, note: "", boxes: [] })).toBe("no parts read");
  });
});

describe("what a proxy is allowed to send", () => {
  it("accepts a stack the reader made", () => {
    expect(isAnatomyStack(stack())).toBe(true);
  });

  it("refuses an error dressed as a stack", () => {
    expect(isAnatomyStack({ ok: false, error: "nope" })).toBe(false);
    expect(isAnatomyStack({ height: 1, boxes: [] })).toBe(false);
    expect(isAnatomyStack({ height: 0, boxes: [{ kind: "header" }] })).toBe(false);
    expect(isAnatomyStack({ height: 2, boxes: [{ kind: "header", x: 0, y: 0, z: 0, width: 1, height: 1, depth: 1 }] })).toBe(true);
    expect(isAnatomyStack({ height: 2, boxes: [{ kind: "sideways", x: 0, y: 0, z: 0, width: 1, height: 1, depth: 1 }] })).toBe(false);
  });
});
