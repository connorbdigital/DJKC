/**
 * The torus field: rings, moving, around the space.
 *
 * The room is a dark disc with stars on it, and between the stars there is
 * nothing but distance. A field of slowly orbiting rings gives that distance a
 * shape — you can see how far away something is because of how the rings pass in
 * front of and behind it — without adding a single thing to read.
 *
 * It is an `InstancedMesh` of one torus: the whole field is **one draw call**, and
 * the pose of every ring is a pure function of (index, time). That is deliberate:
 * the motion is the feature, and motion written straight into a frame loop is
 * motion you cannot test. Here the questions worth asking — does it move, does it
 * stay where it belongs, is every ring doing something different, is it the same
 * answer twice — are all answerable in Node.
 */
import * as THREE from "three";

export interface TorusFieldOptions {
  /** How many rings. Enough to read as a field, few enough to stay quiet. */
  count?: number;
  /** The radius they orbit between. */
  inner?: number;
  outer?: number;
  /** How far above and below the floor they drift. */
  height?: number;
  /** The tube's thickness, in world units. */
  thickness?: number;
}

export const TORUS_DEFAULTS: Required<TorusFieldOptions> = {
  count: 48,
  inner: 34,
  outer: 96,
  height: 26,
  thickness: 0.035,
};

export interface TorusPose {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

/** The field's own colours: cool enough to sit behind the stars. */
export const TORUS_COLOURS = ["#7ad7ff", "#b79bff", "#ff2bd6", "#8ef0c9"] as const;

const TAU = Math.PI * 2;

/**
 * One ring's pose at a moment. Every term is a sine of the index, so no two rings
 * share a phase, and nothing depends on the frame before it — the field can be
 * rebuilt, scrubbed or skipped and still be in the right place.
 */
export function torusPose(index: number, time: number, options: TorusFieldOptions = {}): TorusPose {
  const rules = { ...TORUS_DEFAULTS, ...options };
  const count = Math.max(1, rules.count);
  const share = index / count;

  /* Spread over the annulus by a low-discrepancy step, so the rings do not bunch
     into a visible spiral when there are only a few dozen of them. */
  const radius = rules.inner + (rules.outer - rules.inner) * ((index * 0.6180339887) % 1);
  const orbitSpeed = 0.035 + (index % 7) * 0.008;
  const angle = share * TAU + time * orbitSpeed;
  const bob = Math.sin(time * 0.37 + index * 1.7) * (2 + (index % 5));
  const phase = index * 0.9;

  return {
    position: [
      Math.cos(angle) * radius,
      Math.sin(share * Math.PI) * rules.height * 0.4 + bob,
      Math.sin(angle) * radius,
    ],
    /* Each ring tumbles about two axes at its own rate: a field of rings all
       facing the same way reads as a fence, not a field. */
    rotation: [time * (0.18 + (index % 4) * 0.03) + phase, time * (0.11 + (index % 3) * 0.04) + phase * 0.6, 0],
    scale: 0.8 + (index % 6) * 0.22,
  };
}

export interface TorusField {
  object: THREE.InstancedMesh;
  count: number;
  /** Move every ring to where it belongs at `time` seconds. */
  update(time: number): void;
  /** Hide the whole field without taking it out of the scene. */
  setVisible(on: boolean): void;
  dispose(): void;
}

export function buildTorusField(options: TorusFieldOptions = {}, geometry?: THREE.BufferGeometry): TorusField {
  const rules = { ...TORUS_DEFAULTS, ...options };
  const count = Math.max(1, Math.round(rules.count));

  const shape = geometry ?? new THREE.TorusGeometry(1, rules.thickness, 8, 40);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    /* Light, not objects: additive keeps them from becoming walls between you and
       a district, which is exactly what a solid ring at thirty metres is. */
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

  const mesh = new THREE.InstancedMesh(shape, material, count);
  mesh.name = "torus-field";
  /* The field is spread over a hundred metres: one bounding sphere for it would
     cull the whole thing at the wrong moment. */
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const colours = TORUS_COLOURS.map((colour) => new THREE.Color(colour));
  for (let index = 0; index < count; index += 1) {
    mesh.setColorAt(index, colours[index % colours.length]!);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scale = new THREE.Vector3();

  const field: TorusField = {
    object: mesh,
    count,
    update(time) {
      for (let index = 0; index < count; index += 1) {
        const pose = torusPose(index, time, { ...rules, count });
        position.set(pose.position[0], pose.position[1], pose.position[2]);
        euler.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
        quaternion.setFromEuler(euler);
        scale.setScalar(pose.scale);
        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(index, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    setVisible(on) {
      mesh.visible = on;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      /* The instance colour buffer is the mesh's own, so it goes with it. */
      mesh.dispose();
    },
  };

  field.update(0);
  return field;
}
