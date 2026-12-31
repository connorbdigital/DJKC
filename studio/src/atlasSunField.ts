/**
 * The star field: every sun body in one instanced mesh per detail level, and the
 * one shader both the instanced sky and the handful of lone planets share.
 *
 * The space drew one `Mesh` per node — its own material, its own draw call — which
 * is invisible at 300 nodes and a slideshow at 5,000, the size the space reaches
 * if the shop's catalogue becomes product nodes.
 *
 * A sun body is the same sphere every time: same shader, differing only in where
 * it is, how big, its colour, its noise seed, how bright it is while a district
 * is filtered, and how hot it burns when it is highlighted. Those are exactly what
 * an `InstancedMesh` carries per instance, so the sky becomes **two** draw calls —
 * one for the shelf's detail, one for the biggest kinds — instead of one per star.
 *
 * Said plainly, because a refactor that overstates itself is worse than none:
 *
 *  - the corona and glow billboards are still two sprites per node, so the sky is
 *    now two draws plus two per star rather than three per star. The same trick
 *    with a billboarded quad is the next step, and a different shader;
 *  - the city view (buildings) still draws a box per node: a different geometry
 *    family with a repeating façade texture, worth doing on its own;
 *  - the selection halo stays per node, because there is at most one of them;
 *  - a star no longer spins its own mesh. The surface churn already moves with
 *    `uTime`, and rotating an instance means rewriting its matrix every frame;
 *    the churn is what was visible, so the sky looks the same.
 *
 * The matrices and the instance→node mapping are pinned by tests, which is what
 * "the same sky" can be checked against without a browser.
 */
import * as THREE from "three";

/* ---------------------------------------------------------------------------
 * The shader, once.
 *
 * `uTime`, `uHeat` and `uFlat` belong to the look and are shared by every body.
 * Colour, seed, fade and heat belong to a body: a uniform on a lone planet, an
 * attribute on an instance. The macros are the only difference between the two
 * bindings, so the maths cannot drift apart between the instanced sky and the
 * planets beside it.
 * ------------------------------------------------------------------------- */

const NOISE = /* glsl */ `
  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
  }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash(i);
    float n100 = hash(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }
`;

const BODY = /* glsl */ `
  void main() {
    vec3 body = SUN_COLOUR;
    vec3 hot = mix(body, vec3(1.0), 0.28);
    float facing = clamp(dot(vNormal, vView), 0.0, 1.0);
    float churn = uTime * 0.03;

    /* Fine granulation over slow convection: rice-grain cells, not continents.
       Two frequencies because one alone reads as camouflage up close. */
    float fine = fbm(vNormal * 46.0 + vec3(SUN_SEED, churn, -churn));
    float mid = fbm(vNormal * 15.0 - vec3(churn * 0.6, SUN_SEED, churn * 0.3));
    float cells = smoothstep(0.34, 0.74, fine) * 0.78 + smoothstep(0.46, 0.82, mid) * 0.22;

    vec3 surface = mix(body * 0.86, hot, clamp(cells, 0.0, 1.0) * 0.72 * (1.0 - uFlat));

    /* Sunspots: a few darker, slower patches — the thing that tells you a disc is
       a body turning and not a texture on a billboard. */
    float spot = smoothstep(0.74, 0.93, fbm(vNormal * 3.4 + vec3(SUN_SEED * 1.7, 0.0, churn * 0.25)));
    surface = mix(surface, body * 0.48, spot * 0.36 * (1.0 - uFlat));

    /* Limb darkening is what makes a disc read as a sphere: the middle burns, the
       edge falls away, and a thin hot rim carries the corona. */
    float limb = pow(facing, 1.45);
    float rim = pow(1.0 - facing, 6.0);
    vec3 lit = surface * (0.62 + 0.9 * limb) + hot * rim * 1.25;
    lit *= 1.28 * uHeat * SUN_HEAT;
    /* Flatter looks trade the granulation for a clean gradient: the disc still
       reads as a sphere, but as a drawn one. */
    lit = mix(lit, body * (0.58 + 0.95 * limb) * 1.18 * uHeat * SUN_HEAT, uFlat * 0.85);
    gl_FragColor = vec4(lit * SUN_FADE, 1.0);
  }
`;

/** Vertex shader: the same in both bindings, minus where the varyings come from. */
export function bodyVertexSource(instanced: boolean): string {
  if (!instanced) {
    return /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `;
  }
  return /* glsl */ `
    attribute vec3 aColour;
    attribute float aSeed;
    attribute float aFade;
    attribute float aHeat;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColour;
    varying float vSeed;
    varying float vFade;
    varying float vHeat;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      vColour = aColour;
      vSeed = aSeed;
      vFade = aFade;
      vHeat = aHeat;
      gl_Position = projectionMatrix * mv;
    }
  `;
}

/** Fragment shader: uniforms on a lone planet, attributes on an instance. */
export function bodyFragmentSource(instanced: boolean): string {
  if (!instanced) {
    return /* glsl */ `
      uniform float uTime;
      uniform vec3 uColour;
      uniform float uSeed;
      uniform float uFade;
      uniform float uHeat;
      uniform float uFlat;
      varying vec3 vNormal;
      varying vec3 vView;
      #define SUN_COLOUR uColour
      #define SUN_SEED uSeed
      #define SUN_FADE uFade
      #define SUN_HEAT 1.0
      ${NOISE}
      ${BODY}
    `;
  }
  return /* glsl */ `
    uniform float uTime;
    uniform float uHeat;
    uniform float uFlat;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColour;
    varying float vSeed;
    varying float vFade;
    varying float vHeat;
    #define SUN_COLOUR vColour
    #define SUN_SEED vSeed
    #define SUN_FADE vFade
    #define SUN_HEAT vHeat
    ${NOISE}
    ${BODY}
  `;
}

/** The material a lone sun — the landing heart, the world's beacons — is drawn with. */
export function sunBodyMaterial(colour: THREE.Color, seed: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColour: { value: colour.clone() },
      uSeed: { value: seed },
      uFade: { value: 1 },
      uHeat: { value: 1 },
      uFlat: { value: 0 },
    },
    vertexShader: bodyVertexSource(false),
    fragmentShader: bodyFragmentSource(false),
  });
}

/* ---------------------------------------------------------------------------
 * The instanced sky.
 * ------------------------------------------------------------------------- */

export interface FieldNode {
  id: string;
  position: [number, number, number];
  size: number;
  /** The colour the per-node path used, drift included. */
  colour: THREE.Color;
  /** 64 for the biggest kinds, 40 for everything else. */
  detail: number;
  /** Sites are smaller spheres with a ring: the radius factor differs. */
  site?: boolean;
}

export interface SunField {
  /** Added to the scene once; holds one instanced mesh per detail level. */
  root: THREE.Group;
  meshes: { mesh: THREE.InstancedMesh; nodes: FieldNode[] }[];
  /** How many bodies, and how many draws they take instead of one each. */
  count: number;
  /** The node behind a raycast hit, or null when the id belongs to another mesh. */
  nodeAt(mesh: THREE.Object3D, instanceId: number): FieldNode | null;
  /** 0.35–1: the value the per-node fade wrote into its material. */
  setFade(id: string, value: number): void;
  /** 1 normally, 1.5 when searched for, 1.25 when selected. */
  setHeat(id: string, value: number): void;
  /** A look tints every district; the colour is a per-instance attribute now. */
  setColour(id: string, colour: THREE.Color): void;
  /** An instance cannot have `visible`; hiding scales it to nothing instead. */
  setHidden(id: string, hidden: boolean): void;
  /** The look's two globals: how hot and how flat the whole sky is. */
  setLook(look: { heat?: number; flat?: number }): void;
  update(time: number): void;
  dispose(): void;
}

/** The radius the per-node path used: `size * 1.18`, and 1.05 for a site. */
export const bodyRadius = (node: Pick<FieldNode, "size" | "site">): number => node.size * (node.site ? 1.05 : 1.18);

/** The noise seed the per-node material used, so a star's surface does not change. */
export const seedFor = (node: Pick<FieldNode, "id" | "position">): number =>
  node.id.length * 0.37 + node.position[0] * 0.11;

export function buildSunField(nodes: FieldNode[]): SunField {
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeat: { value: 1 }, uFlat: { value: 0 } },
    vertexShader: bodyVertexSource(true),
    fragmentShader: bodyFragmentSource(true),
  });

  const root = new THREE.Group();
  root.name = "sun-field";

  const buckets = new Map<number, FieldNode[]>();
  for (const node of nodes) {
    const detail = node.detail >= 64 ? 64 : 40;
    const list = buckets.get(detail) ?? [];
    list.push(node);
    buckets.set(detail, list);
  }

  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();

  const meshes: { mesh: THREE.InstancedMesh; nodes: FieldNode[] }[] = [];
  const placements = new Map<string, { mesh: THREE.InstancedMesh; index: number }>();
  const byId = new Map<string, FieldNode>();

  for (const [detail, list] of buckets) {
    const geometry = new THREE.SphereGeometry(1, detail, detail === 64 ? 48 : 28);
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    mesh.name = `sun-field-${detail}`;
    /* One bounding sphere for a sky spread over a hundred metres is wrong, so
       culling is off and every instance draws. Two draws is the point. */
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const colours = new Float32Array(list.length * 3);
    const seeds = new Float32Array(list.length);
    const fades = new Float32Array(list.length);
    const heats = new Float32Array(list.length).fill(1);

    list.forEach((node, index) => {
      position.set(node.position[0], node.position[1], node.position[2]);
      scale.setScalar(bodyRadius(node));
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      colours[index * 3] = node.colour.r;
      colours[index * 3 + 1] = node.colour.g;
      colours[index * 3 + 2] = node.colour.b;
      seeds[index] = seedFor(node);
      fades[index] = 1;
      placements.set(node.id, { mesh, index });
      byId.set(node.id, node);
    });

    geometry.setAttribute("aColour", new THREE.InstancedBufferAttribute(colours, 3));
    geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    geometry.setAttribute("aFade", new THREE.InstancedBufferAttribute(fades, 1));
    geometry.setAttribute("aHeat", new THREE.InstancedBufferAttribute(heats, 1));
    mesh.instanceMatrix.needsUpdate = true;

    meshes.push({ mesh, nodes: list });
    root.add(mesh);
  }

  const bufferFor = (mesh: THREE.InstancedMesh, name: string): THREE.InstancedBufferAttribute | null =>
    (mesh.geometry.getAttribute(name) as THREE.InstancedBufferAttribute | undefined) ?? null;

  const writeNumber = (mesh: THREE.InstancedMesh, name: string, index: number, value: number) => {
    const buffer = bufferFor(mesh, name);
    if (!buffer) return;
    buffer.setX(index, value);
    buffer.needsUpdate = true;
  };

  const writeScale = (id: string, radius: number) => {
    const placement = placements.get(id);
    const node = byId.get(id);
    if (!placement || !node) return;
    position.set(node.position[0], node.position[1], node.position[2]);
    scale.setScalar(radius);
    matrix.compose(position, quaternion, scale);
    placement.mesh.setMatrixAt(placement.index, matrix);
    placement.mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    meshes,
    count: nodes.length,
    nodeAt(object, instanceId) {
      const found = meshes.find((entry) => entry.mesh === object);
      if (!found || instanceId < 0 || instanceId >= found.nodes.length) return null;
      return found.nodes[instanceId] ?? null;
    },
    setFade(id, value) {
      const placement = placements.get(id);
      if (!placement) return;
      writeNumber(placement.mesh, "aFade", placement.index, Math.max(0, Math.min(2, value)));
    },
    setHeat(id, value) {
      const placement = placements.get(id);
      if (!placement) return;
      writeNumber(placement.mesh, "aHeat", placement.index, value);
    },
    setColour(id, colour) {
      const placement = placements.get(id);
      if (!placement) return;
      const buffer = bufferFor(placement.mesh, "aColour");
      const node = byId.get(id);
      if (!buffer || !node) return;
      buffer.setXYZ(placement.index, colour.r, colour.g, colour.b);
      buffer.needsUpdate = true;
      node.colour.copy(colour);
    },
    setHidden(id, hidden) {
      const node = byId.get(id);
      if (!node) return;
      writeScale(id, hidden ? 0.0001 : bodyRadius(node));
    },
    setLook(look) {
      if (look.heat !== undefined) material.uniforms.uHeat!.value = look.heat;
      if (look.flat !== undefined) material.uniforms.uFlat!.value = look.flat;
    },
    update(time) {
      material.uniforms.uTime!.value = time;
    },
    dispose() {
      for (const entry of meshes) {
        root.remove(entry.mesh);
        entry.mesh.geometry.dispose();
        /* An InstancedMesh's instance buffers live on the geometry; removing the
           mesh is not enough for the GPU to let go of them. */
        entry.mesh.dispose();
      }
      material.dispose();
    },
  };
}

/** How many draws the sky is, against how many it used to be. */
export function drawCallsFor(field: SunField): { now: number; before: number } {
  return { now: field.meshes.length, before: field.count };
}
