/**
 * The car: the wrap shop's product, standing in the space where you can walk
 * round it, change its colour and drive it.
 *
 * A car-wrap business sells one thing — a car in a colour the customer chose —
 * and a catalogue of swatches is not that. So the space carries the thing itself:
 * a low, wide two-seater with a real silhouette, a paint material that takes a new
 * colour in one line, and a wheel at each corner.
 *
 * Three decisions worth stating, because they are the ones that would go the
 * other way by accident:
 *
 *  - **it is built from geometry, not loaded from a file.** A GLTF of somebody
 *    else's car is somebody else's car: the shape is the design, and shipping a
 *    Ferrari-shaped mesh in this repository would be the automotive equivalent of
 *    using a stock photograph with an invented client's name on it — the thing
 *    `docs/RULES.md` refuses. This is a generic sports car, generated: a profile
 *    extruded across its width, four cylinders and some glass, so the espace can
 *    show the *idea* without borrowing the brand;
 *  - **no canvas textures**, so the whole thing is testable in Node — the model's
 *    shape and its repaint are facts a test can hold, not things you have to look
 *    at;
 *  - **the paint is one material**, shared by every body panel. A repaint is one
 *    colour change, and glass, rubber, chrome and lamps keep their own materials,
 *    because a car whose windows turn orange when you pick orange is a toy.
 */
import * as THREE from "three";

export interface Wrap {
  id: string;
  /** What the shop calls it. */
  name: string;
  /** The paint colour, as a hex string, because that is what a panel shows. */
  paint: string;
  /** One line of the pitch, in the shop's voice rather than the paint's. */
  note: string;
}

/** Eight wraps, which is a swatch card rather than a pantone book. */
export const WRAPS: Wrap[] = [
  { id: "satin-black", name: "Satin black", paint: "#141416", note: "The default. Hides the shut lines and every stone chip." },
  { id: "gloss-white", name: "Gloss white", paint: "#f2f3f5", note: "Loud in sunlight, and the one that shows the shape best." },
  { id: "racing-green", name: "Racing green", paint: "#0f3b2a", note: "Deep, and forgives a bad lacquer." },
  { id: "nardo-grey", name: "Nardo grey", paint: "#9aa0a3", note: "Flat grey with no flake: the one people ask for by name." },
  { id: "candy-red", name: "Candy red", paint: "#a51222", note: "The colour a sports car is drawn in." },
  { id: "midnight-blue", name: "Midnight blue", paint: "#12224d", note: "Nearly black until the light hits it." },
  { id: "chrome", name: "Chrome delete", paint: "#c9ced6", note: "Mirror finish. The hardest to fit and the first to show a crease." },
  { id: "acid-yellow", name: "Acid yellow", paint: "#d7e11f", note: "For a car that is already fast and does not need to be subtle." },
];

export function wrapById(id: string | null | undefined): Wrap {
  return WRAPS.find((wrap) => wrap.id === id) ?? WRAPS[0]!;
}

/** What the panel says under the swatches. */
export function describeWrap(wrap: Wrap): string {
  return `${wrap.name} — ${wrap.note}`;
}

export interface CarModel {
  group: THREE.Group;
  /** The one material every body panel shares: repainting is one line. */
  paint: THREE.MeshStandardMaterial;
  /** What is painted now, as the hex the swatch card would show. */
  colour(): string;
  setPaint(colour: THREE.ColorRepresentation): void;
  /** Names and triangle counts, for the panel's "it is made of" line. */
  parts(): { name: string; triangles: number }[];
  dispose(): void;
}

/**
 * The side profile, length along x, height along y, extruded across the width.
 * A car is a shape first and a set of boxes second: this is the outline someone
 * would draw, and it is why the model reads as a car at forty metres.
 */
function profile(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-2.25, 0.3);
  shape.lineTo(2.2, 0.3);
  shape.lineTo(2.32, 0.52);
  shape.lineTo(2.05, 0.66);
  shape.lineTo(1.15, 0.78);
  shape.lineTo(0.45, 0.86);
  shape.lineTo(0.28, 1.22);
  shape.lineTo(-0.72, 1.24);
  shape.lineTo(-1.28, 0.92);
  shape.lineTo(-2.05, 0.82);
  shape.lineTo(-2.28, 0.62);
  shape.closePath();
  return shape;
}

export function buildCar(wrapId: string = WRAPS[0]!.id): CarModel {
  const wrap = wrapById(wrapId);
  const group = new THREE.Group();
  group.name = "the car";

  const paint = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wrap.paint),
    metalness: 0.55,
    roughness: 0.34,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x0a0f18,
    metalness: 0.4,
    roughness: 0.12,
    transparent: true,
    opacity: 0.82,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.92, metalness: 0.05 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.95, roughness: 0.22 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xf6f8ff, emissive: 0xdfe9ff, emissiveIntensity: 1.6 });
  const tail = new THREE.MeshStandardMaterial({ color: 0x8d0f18, emissive: 0xff2438, emissiveIntensity: 1.4 });

  const width = 1.86;
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(profile(), {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 6,
    }),
    paint
  );
  /* Extrusion runs along +z from zero, so the body is centred by hand. */
  body.position.z = -width / 2;
  body.name = "body";
  group.add(body);

  /* The greenhouse is glass over the body rather than a hole in it: a hole would
     need the profile cut open and a second floor, and at this size nobody sees
     the difference. */
  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.03, width * 0.86), glass);
  screen.position.set(0.4, 1.06, 0);
  screen.rotation.z = 0.58;
  screen.name = "windscreen";
  group.add(screen);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, width * 0.82), glass);
  rearGlass.position.set(-1.0, 1.06, 0);
  rearGlass.rotation.z = -0.42;
  rearGlass.name = "rear glass";
  group.add(rearGlass);

  const wheelGeometry = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 20);
  const rimGeometry = new THREE.CylinderGeometry(0.27, 0.27, 0.36, 16);
  const wheels: THREE.Mesh[] = [];
  for (const x of [-1.45, 1.42]) {
    for (const z of [-width / 2 - 0.02, width / 2 + 0.02]) {
      const tyre = new THREE.Mesh(wheelGeometry, rubber);
      tyre.rotation.x = Math.PI / 2;
      tyre.position.set(x, 0.44, z);
      tyre.name = `wheel ${x < 0 ? "rear" : "front"} ${z < 0 ? "left" : "right"}`;
      group.add(tyre);
      wheels.push(tyre);

      const rim = new THREE.Mesh(rimGeometry, chrome);
      rim.rotation.x = Math.PI / 2;
      rim.position.copy(tyre.position);
      rim.name = "rim";
      group.add(rim);
    }
  }

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, width * 0.98), rubber);
  splitter.position.set(2.1, 0.24, 0);
  splitter.name = "splitter";
  group.add(splitter);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, width * 0.9), rubber);
  diffuser.position.set(-2.2, 0.26, 0);
  diffuser.name = "diffuser";
  group.add(diffuser);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, width * 0.82), paint);
  spoiler.position.set(-2.0, 1.02, 0);
  spoiler.rotation.z = 0.08;
  spoiler.name = "spoiler";
  group.add(spoiler);

  for (const side of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), paint);
    mirror.position.set(0.55, 0.95, side * (width / 2 + 0.08));
    mirror.name = "mirror";
    group.add(mirror);
  }

  for (const side of [-1, 1]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.4), lamp);
    headlight.position.set(2.22, 0.62, side * 0.56);
    headlight.name = "headlight";
    group.add(headlight);
  }

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, width * 0.7), tail);
  tailBar.position.set(-2.26, 0.78, 0);
  tailBar.name = "tail light";
  group.add(tailBar);

  /* A plinth, so the car sits on something in a room with no floor. It is not
     painted: it is the shop's floor, not the product. */
  const plinth = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 64),
    new THREE.MeshBasicMaterial({ color: 0x120a1f, transparent: true, opacity: 0.55, depthWrite: false })
  );
  plinth.rotation.x = -Math.PI / 2;
  plinth.position.y = 0.01;
  plinth.name = "plinth";
  group.add(plinth);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.5, 3.62, 72),
    new THREE.MeshBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.name = "ring";
  group.add(ring);

  const painted = new Set<THREE.Material>([paint]);

  return {
    group,
    paint,
    colour: () => `#${paint.color.getHexString()}`,
    setPaint(colour) {
      paint.color.set(colour);
    },
    parts() {
      const listed: { name: string; triangles: number }[] = [];
      group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        const index = mesh.geometry.getIndex();
        const position = mesh.geometry.getAttribute("position");
        const count = index ? index.count : position ? position.count : 0;
        listed.push({ name: mesh.name || "part", triangles: Math.round(count / 3) });
      });
      return listed;
    },
    dispose() {
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.geometry) geometries.add(mesh.geometry);
        for (const entry of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(entry);
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      painted.clear();
      group.clear();
      wheels.length = 0;
    },
  };
}
