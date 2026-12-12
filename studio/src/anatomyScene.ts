/**
 * A page's parts as an object for the room.
 *
 * The room used to hang a **plate**: a flat picture, one per page, painted with
 * the page's own colours. It answered "what does it look like" and nothing else —
 * the header, the sidebar and the hero were the same smudge at poster size.
 *
 * So this builds the same page as a stack of boxes from `pageAnatomy.ts`: the same
 * extrusion the Anatomy tab draws, small enough to hang where the picture was, and
 * sized so the page's own proportions survive the shrinking. It is deliberately a
 * separate module from the tab's renderer: the tab wants a camera, a floor and a
 * ray; the room wants an object it can place, turn and throw away.
 */
import * as THREE from "three";
import { ANATOMY_COLOUR, type AnatomyBox3D, type AnatomyStack } from "./pageAnatomy";

export interface StackOptions {
  /** How wide the stack stands in the room. Everything else follows from this. */
  width: number;
  /** Lift the stack so it hangs above the floor rather than through it. */
  y?: number;
}

export interface BuiltStack {
  group: THREE.Group;
  /** Height in world units, so the caller can place a label above it. */
  height: number;
}

/**
 * The stack: one thin box per part, coloured by kind, centred on its own middle
 * so a caller can place it by its centre and not by its top.
 */
export function anatomyStack(stack: AnatomyStack, options: StackOptions): BuiltStack {
  const group = new THREE.Group();
  const scale = options.width;
  const tops = stack.boxes.map((box) => box.y - box.height / 2);
  const bottoms = stack.boxes.map((box) => box.y + box.height / 2);
  const top = Math.min(...tops, 0);
  const bottom = Math.max(...bottoms, 0);
  const middle = (top + bottom) / 2;

  for (const box of stack.boxes) {
    const geometry = new THREE.BoxGeometry(
      Math.max(box.width * scale, 0.004),
      Math.max(box.height * scale, 0.004),
      Math.max(box.depth * scale, 0.01)
    );
    const colour = new THREE.Color(ANATOMY_COLOUR[box.kind as AnatomyBox3D["kind"]] ?? "#cbd5e1");
    const material = new THREE.MeshStandardMaterial({
      color: colour,
      emissive: colour.clone().multiplyScalar(0.32),
      metalness: 0.15,
      roughness: 0.5,
      transparent: true,
      opacity: 0.94,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(box.x * scale, (box.y - middle) * scale + (options.y ?? 0), box.z * scale);
    group.add(mesh);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({ color: colour.clone().multiplyScalar(0.6), transparent: true, opacity: 0.5 })
    );
    edges.position.copy(mesh.position);
    group.add(edges);
  }

  return { group, height: Math.max(bottom - top, 0.01) * scale };
}

/** Free what a thrown-away stack holds: a room that rebuilds must not leak. */
export function disposeStack(group: THREE.Group): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry.dispose();
      const material = child.material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material.dispose();
    }
  });
  group.clear();
}

/** The stack's own name, for the panel beside the room: "7 parts, header to footer". */
export function stackSummary(stack: AnatomyStack): string {
  if (stack.boxes.length === 0) return "no parts read";
  const kinds = [...new Set(stack.boxes.map((box) => box.kind))];
  return `${stack.boxes.length} part${stack.boxes.length === 1 ? "" : "s"}: ${kinds.slice(0, 4).join(", ")}${kinds.length > 4 ? ` +${kinds.length - 4}` : ""}`;
}
