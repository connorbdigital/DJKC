/**
 * The sky's light: every corona and every wide glow, in two instanced batches.
 *
 * `atlasSunField` took the sun bodies from one draw call each to two batches. The
 * bloom around them was still two `Sprite`s per node — so the sky was two draws
 * plus two per star, and at the size the space is built to reach (the shop's
 * catalogue as product nodes) the sprites were the thing that would slide.
 *
 * A sprite is a camera-facing quad with a texture, a colour and an opacity. That
 * is exactly a billboarded instanced quad, so this is the same trick with the
 * same texture: the vertex shader puts the quad in view space at the instance's
 * position and offsets it by its size, which *is* camera-facing, and the fragment
 * multiplies the texture's alpha by the instance's opacity. Two layers — a tight
 * hot corona and a wide faint one — hence two batches, and the sky is now **four
 * draw calls whatever the number of stars**: two bodies, two lights.
 *
 * What it is careful about, because the old sprites were:
 *
 *  - the initial brightness and the faded brightness are not the same number in
 *    the code this replaces (a corona is built at 0.6 and fades around 0.34 × the
 *    theme's glow). That inconsistency is preserved rather than quietly corrected,
 *    because the first look is the one people have seen; a node that has never
 *    been faded keeps the brightness it was built with;
 *  - `depthTest` is off and the layers are ordered, as the sprites were, so light
 *    lands over the star rather than being clipped by its own geometry;
 *  - hiding is a zero scale, because an instance has no `visible`.
 */
import * as THREE from "three";

export interface BloomLayer {
  /** World size of the quad, edge to edge. */
  size: number;
  colour: THREE.Color;
  /** What it is built at, before anything is filtered. */
  opacity: number;
  /** What a filter multiplies: the per-layer factor the sprites used. */
  fadeBase: number;
}

export interface BloomBody {
  id: string;
  position: [number, number, number];
  corona: BloomLayer;
  glow: BloomLayer;
}

export interface BloomField {
  root: THREE.Group;
  count: number;
  /** Dim one node's light: the same arithmetic the sprite materials got. */
  setFade(id: string, value: number): void;
  /** A zero scale, for a filtered district. */
  setHidden(id: string, hidden: boolean): void;
  /**
   * The theme's own glow multiplier. A look change moves it, and every node that
   * has been faded follows — which the sprite materials did not do, so a look
   * changed under a filtered district used to leave the old brightness behind.
   */
  setGlowScale(scale: number): void;
  dispose(): void;
}

/* A billboard, because a light does not turn: the quad is placed at the
   instance's position in view space and offset by its size, always facing the
   camera by construction. */
const VERTEX = /* glsl */ `
  /* instanceMatrix is deliberately not declared here: three declares it for an
     InstancedMesh, and a second declaration is a shader that will not compile. */
  attribute vec3 aColour;
  attribute float aOpacity;
  varying vec2 vUv;
  varying vec3 vColour;
  varying float vOpacity;
  void main() {
    vUv = uv;
    vColour = aColour;
    vOpacity = aOpacity;
    vec4 centre = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    /* The instance matrix carries the size as a uniform scale; the quad is one
       unit across, so half of it is off-centre in each direction. */
    float size = length(instanceMatrix[0].xyz);
    centre.xy += position.xy * size;
    gl_Position = projectionMatrix * centre;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vColour;
  varying float vOpacity;
  void main() {
    vec4 texel = texture2D(uMap, vUv);
    /* Premultiplied the way additive light wants it: the texture is a radial
       gradient in alpha, the colour is the star's, the opacity is the fade. */
    gl_FragColor = vec4(vColour * texel.a, texel.a * vOpacity);
    /* A sprite went through the renderer's own output conversion and this shader
       has to do it by hand, or the light comes out brighter than the sprites it
       replaces. The sun body beside it writes its colour unconverted — that is the
       look it was tuned to, and changing it here would change the sky. */
    #include <colorspace_fragment>
  }
`;

interface Placement {
  mesh: THREE.InstancedMesh;
  index: number;
}

export function buildBloomField(bodies: BloomBody[], texture: THREE.Texture): BloomField {
  const root = new THREE.Group();
  root.name = "bloom-field";

  const material = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: texture } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });

  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();

  const layers = ["corona", "glow"] as const;
  const meshes: THREE.InstancedMesh[] = [];
  const placements = new Map<string, Record<(typeof layers)[number], Placement>>();
  const bodiesById = new Map<string, BloomBody>();
  const fadeValues = new Map<string, number>();
  const hidden = new Set<string>();
  let glowScale = 1;

  for (const layer of layers) {
    /* One quad per layer: a geometry carries its own per-instance attributes, so
       sharing one between two batches would have them overwrite each other's
       colours and opacities — the exact class of bug this file exists to avoid. */
    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.InstancedMesh(geometry, material, bodies.length);
    mesh.name = `bloom-${layer}`;
    mesh.frustumCulled = false;
    /* Behind the star's own corona for one layer and behind the corona for the
       other, as the sprites were ordered: 3 is the tight light, 2 the wide one. */
    mesh.renderOrder = layer === "corona" ? 3 : 2;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const colours = new Float32Array(bodies.length * 3);
    const opacities = new Float32Array(bodies.length);

    bodies.forEach((body, index) => {
      const spec = body[layer];
      position.set(body.position[0], body.position[1], body.position[2]);
      scale.setScalar(spec.size);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      colours[index * 3] = spec.colour.r;
      colours[index * 3 + 1] = spec.colour.g;
      colours[index * 3 + 2] = spec.colour.b;
      opacities[index] = spec.opacity;
      const entry = placements.get(body.id) ?? ({} as Record<(typeof layers)[number], Placement>);
      entry[layer] = { mesh, index };
      placements.set(body.id, entry);
      bodiesById.set(body.id, body);
    });

    geometry.setAttribute("aColour", new THREE.InstancedBufferAttribute(colours, 3));
    geometry.setAttribute("aOpacity", new THREE.InstancedBufferAttribute(opacities, 1));

    mesh.instanceMatrix.needsUpdate = true;
    meshes.push(mesh);
    root.add(mesh);
  }

  const fadeBuffer = (mesh: THREE.InstancedMesh) =>
    mesh.geometry.getAttribute("aOpacity") as THREE.InstancedBufferAttribute;

  const writeOpacity = (body: BloomBody, layer: "corona" | "glow", value: number) => {
    const placement = placements.get(body.id)?.[layer];
    if (!placement) return;
    const buffer = fadeBuffer(placement.mesh);
    buffer.setX(placement.index, Math.max(0, value));
    buffer.needsUpdate = true;
  };

  const writeSize = (body: BloomBody, layer: "corona" | "glow", size: number) => {
    const placement = placements.get(body.id)?.[layer];
    if (!placement) return;
    position.set(body.position[0], body.position[1], body.position[2]);
    scale.setScalar(size);
    matrix.compose(position, quaternion, scale);
    placement.mesh.setMatrixAt(placement.index, matrix);
    placement.mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    count: bodies.length,
    setFade(id, value) {
      const body = bodiesById.get(id);
      if (!body) return;
      fadeValues.set(id, value);
      writeOpacity(body, "corona", body.corona.fadeBase * value * glowScale);
      writeOpacity(body, "glow", body.glow.fadeBase * value * glowScale);
    },
    setHidden(id, hiddenNow) {
      const body = bodiesById.get(id);
      if (!body) return;
      if (hiddenNow) {
        hidden.add(id);
        writeSize(body, "corona", 0.0001);
        writeSize(body, "glow", 0.0001);
      } else {
        hidden.delete(id);
        writeSize(body, "corona", body.corona.size);
        writeSize(body, "glow", body.glow.size);
      }
    },
    setGlowScale(scaleNow) {
      glowScale = scaleNow;
      for (const [id, value] of fadeValues) {
        const body = bodiesById.get(id);
        if (!body) continue;
        writeOpacity(body, "corona", body.corona.fadeBase * value * glowScale);
        writeOpacity(body, "glow", body.glow.fadeBase * value * glowScale);
      }
    },
    dispose() {
      for (const mesh of meshes) {
        root.remove(mesh);
        mesh.geometry.dispose();
        mesh.dispose();
      }
      material.dispose();
    },
  };
}

/** The two draws this replaces, so the saving is a number rather than a claim. */
export function bloomDraws(field: BloomField): { now: number; before: number } {
  return { now: 2, before: field.count * 2 };
}
