/**
 * The Atlas renderer.
 *
 * Plain three.js, no react-three-fiber: the scene is built once from the atlas
 * data, the frame loop owns the camera, and React only hears about selections
 * and district changes. That keeps a 60fps space from re-rendering a component
 * tree sixty times a second.
 *
 * Two layers: WebGL for the space itself, CSS3D for the live site panels. The
 * CSS3D layer paints over the canvas, and Chromium does not hit-test a
 * `pointer-events: none` root, so input is bound to the stage that holds both
 * layers instead — panels keep their own clicks, everything else flies.
 */
import * as THREE from "three";
import type { Chalkboard } from "./atlasBoard";
import { CAR, CAR_PLACEMENT } from "./car";
import {
  FLIGHT_KEYS,
  aimDirection,
  flightLine,
  flightVector,
  pitchAfterHold,
  pitchAfterStep,
  pitchLabel,
  type Vector3Like,
} from "./flight";
import {
  VR_DASH_DISTANCE,
  VR_GLIDE_SPEED,
  applyDeadzone,
  dashDestination,
  nearestNodeToRay,
  snapTurn,
} from "./atlasVr";
import { DISTRICT_INK, type BlueprintSheet } from "./blueprint";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  buildSunField,
  sunBodyMaterial,
  type FieldNode,
  type SunField,
} from "./atlasSunField";
import { buildBloomField, type BloomBody, type BloomField } from "./atlasBloomField";
import { buildCar, describeWrap, wrapById, WRAPS, type CarModel } from "./atlasCar";
import { buildTorusField, type TorusField } from "./atlasTorusField";
import {
  chaseCamera,
  describeHeading,
  describeSpeed,
  freeSpot,
  startingCar,
  stepCar,
  type CarInput,
  type CarState,
} from "./atlasDrive";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import type { Atlas, AtlasNode, District, NodeKind } from "./atlas";
import { compass, kindColour, nearestDistrict, nearestNode, partShape, responsiveFov } from "./atlas";
import { formFor } from "./atlasStructure";
import type { PartShape } from "./atlas";

/**
 * The slice of three's XR spaces this engine drives. The full types live in
 * three's internal webxr module, which the package entry does not export, so
 * the handful of members used here are described structurally. The runtime
 * objects are three's own; this only tells the compiler their shape.
 */
type XrSpaceLike = THREE.Group & {
  addEventListener(
    type: "selectstart" | "squeezestart" | "squeezeend" | "pinchstart" | "pinchend",
    listener: () => void
  ): void;
  joints?: Partial<Record<string, THREE.Object3D & { jointRadius?: number }>>;
};

export interface EngineHandlers {
  onSelect: (node: AtlasNode | null) => void;
  /** Pointer hovering a node, desktop only. */
  onHover?: (node: AtlasNode | null) => void;
  /** Any deliberate movement — used to cancel a guided tour. */
  onInteract?: () => void;
  /** Turbo went on or off, however it was asked for. */
  onBoost?: (on: boolean) => void;
  onTick: (info: {
    position: [number, number, number];
    district: District;
    heading: string;
    /** Radians, positive up. */
    pitch?: number;
    /** Whether forward follows the aim. */
    followAim?: boolean;
    near: string | null;
  }) => void;
  onStatus: (message: string) => void;
  /** The aim moved: pitch in radians, and whether forward follows it. */
  onAim?: (pitch: number, followAim: boolean) => void;
  /** A node's insides opened in the space, or closed again. */
  onInside?: (node: AtlasNode | null) => void;
  /**
   * A project was clicked: open the room, not the card.
   *
   * Selecting is a single click and it happens constantly — while looking
   * around, while dragging, by accident. Asking the same gesture to also mean
   * "go in" is how a person ends up inside a project they were only pointing at.
   * One click opens it; a double click still does, for anything else with a room.
   */
  onEnter?: (node: AtlasNode) => void;
}

interface Pickable {
  node: AtlasNode;
  mesh: THREE.Object3D;
  /**
   * The thing whose opacity changes on selection: a mesh material or a card
   * sprite. Absent for an instanced star, whose brightness is an attribute and
   * which the fade already dims — writing an opacity to a batch would change
   * every star at once.
   */
  material?: THREE.Material & { opacity: number };
  halo?: THREE.Mesh;
  /** Suns carry their own brightness uniform; this is how selection dims one. */
  fade?: (value: number) => void;
}

/** A radial gradient on a canvas: cheap light, no post-processing pass. */
function nebulaTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.28)");
    gradient.addColorStop(0.7, "rgba(255,255,255,0.06)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * A corona: light *around* a star, with the middle left clear.
 *
 * The soft nebula blob has a hot centre, which is right for haze and wrong for a
 * star — drawn over the sphere it wipes the surface out, and drawn at the same
 * depth as the sphere it disappears behind it, because half a sprite sitting
 * inside an opaque ball is half a sprite you never see. So the corona is a ring
 * of light with a hole in it, drawn without a depth test: the star keeps its
 * surface, and the light spills past its edge the way light does.
 */
function haloTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(0.3, "rgba(255,255,255,0.55)");
    gradient.addColorStop(0.48, "rgba(255,255,255,0.4)");
    gradient.addColorStop(0.68, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A round star with a bright core, so points are stars and not squares. */
function starTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.85)");
    gradient.addColorStop(0.55, "rgba(255,255,255,0.22)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}


/**
 * A sun, not a sphere.
 *
 * The photosphere is a shader: two octaves of value noise churn across the
 * surface, limb darkening keeps the middle hot, and a thin bright rim does the
 * work a bloom pass would — light that spills past the edge instead of stopping
 * at it. Nothing here needs a render target, so it costs the same on a phone.
 */
/* The sun body's shader lives in `atlasSunField` now, so the instanced sky and the
   handful of lone planets — the landing heart, the world's beacons — cannot drift
   into two different suns. */
const sunMaterial = sunBodyMaterial;

/**
 * One sphere per size, not one per node. The shelf added forty-odd suns, and a
 * geometry each would be forty-odd uploads of the same shape.
 */
const SPHERES = new Map<string, THREE.SphereGeometry>();
function sphereFor(radius: number, width: number, height: number) {
  const key = `${radius}:${width}:${height}`;
  const found = SPHERES.get(key);
  if (found) return found;
  const geometry = new THREE.SphereGeometry(radius, width, height);
  SPHERES.set(key, geometry);
  return geometry;
}

const FOV = 62;
/** Three ways the same space can look, all of them the same geometry. */
export type AtlasTheme = "nebula" | "observatory" | "blueprint" | "city";

interface ThemeLook {
  label: string;
  /** How much the suns' coronas throw into the dark. */
  glow: number;
  /** Edge brightness, against the depth fade. */
  edges: number;
  /** The sun shader's heat: 1 is a star, 0.3 is a diagram. */
  heat: number;
  /** How much the granulation is smoothed away: 0 keeps the churn, 1 draws it flat. */
  flat: number;
  /** Which way the suns are pulled: a tint, and how far. */
  tint: { colour: number; amount: number } | null;
  fog: { colour: number; near: number; far: number };
  ambient: { colour: number; intensity: number };
  key: { colour: number; intensity: number };
  cool: { colour: number; intensity: number };
  grid: { tint: number; opacity: number };
  starTint: number | null;
}

export const THEMES: Record<AtlasTheme, ThemeLook> = {
  /* The room as it is: pink and violet, warm suns, a lot of air. */
  nebula: {
    label: "Nebula",
    glow: 1,
    edges: 1,
    heat: 1,
    flat: 0,
    tint: null,
    fog: { colour: 0x0a0512, near: 60, far: 420 },
    ambient: { colour: 0xb9a5ff, intensity: 0.9 },
    key: { colour: 0xff2bd6, intensity: 320 },
    cool: { colour: 0x7dd3fc, intensity: 220 },
    grid: { tint: 0xffffff, opacity: 0.16 },
    starTint: null,
  },
  /* A planetarium: cold, clean, the stars white and the grid quiet. */
  observatory: {
    label: "Observatory",
    glow: 0.5,
    edges: 0.9,
    heat: 0.86,
    flat: 0.35,
    tint: { colour: 0xdfeaff, amount: 0.34 },
    fog: { colour: 0x05070f, near: 90, far: 560 },
    ambient: { colour: 0xa9c6ff, intensity: 0.7 },
    key: { colour: 0xdfe9ff, intensity: 240 },
    cool: { colour: 0x8fb6ff, intensity: 260 },
    grid: { tint: 0x8fb6ff, opacity: 0.1 },
    starTint: 0xe8f0ff,
  },
  /* A drawing you can fly through: grid up, glow down, every wire legible. */
  blueprint: {
    label: "Blueprint",
    glow: 0.12,
    edges: 1.6,
    heat: 0.62,
    flat: 1,
    tint: { colour: 0x7fd4ff, amount: 0.6 },
    fog: { colour: 0x030a15, near: 120, far: 700 },
    ambient: { colour: 0x9fd8ff, intensity: 0.55 },
    key: { colour: 0x5aa9ff, intensity: 200 },
    cool: { colour: 0x2f6fff, intensity: 180 },
    grid: { tint: 0x5aa9ff, opacity: 0.34 },
    starTint: 0x9fd8ff,
  },
  /* The city: every node a building on a lit grid, suns gone, windows instead. */
  city: {
    label: "City",
    glow: 0.45,
    edges: 1.15,
    heat: 1,
    flat: 0,
    tint: null,
    fog: { colour: 0x050a14, near: 100, far: 620 },
    ambient: { colour: 0xa9c0ff, intensity: 0.5 },
    key: { colour: 0xffb066, intensity: 170 },
    cool: { colour: 0x5f8bff, intensity: 220 },
    grid: { tint: 0x7fa8ff, opacity: 0.22 },
    starTint: 0xbcd2ff,
  },
};

/** A window grid for a building: lit panes in the district's own colour. */
function cityTexture(colour: THREE.Color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const base = `#${colour.clone().multiplyScalar(0.16).getHexString()}`;
    context.fillStyle = base;
    context.fillRect(0, 0, 128, 256);
    const lit = `#${colour.clone().lerp(new THREE.Color(0xffffff), 0.45).getHexString()}`;
    let seed = 11;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let row = 0; row < 16; row += 1) {
      for (let column = 0; column < 8; column += 1) {
        if (random() < 0.42) continue;
        context.fillStyle = random() < 0.3 ? "rgba(255, 236, 200, 0.85)" : lit;
        context.fillRect(6 + column * 15, 8 + row * 15, 9, 8);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const SPEED = 26;
const BOOST = 3.2;
const EYE_HEIGHT = 1.7;

/**
 * The chalkboard's face: a slate, three lanes, and the notes chalked on it.
 *
 * Drawn at 2048x1152 because the board is thirty metres across and the point of it
 * is being readable from where you are standing. Everything on it comes from
 * `atlasBoard.ts`, including the count of notes that did not fit — a board that
 * hides the size of the pile is a board that lies politely.
 */

/**
 * The blueprint sheet, drawn.
 *
 * A canvas is the right medium for this because a drawing is 2D: the paper, the
 * frames, the dimension lines, the schedule and the title block are all strokes and
 * type, and the thing that makes it a blueprint rather than a picture is that every
 * number on it is a number the sheet was built from.
 */
function blueprintTexture(sheet: BlueprintSheet) {
  const size = { width: 2048, height: 2896 };
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const px = (unit: number) => unit * size.width;

  /* Paper: the deep cyan of a real print, with a faint grid under it. */
  const paper = ctx.createLinearGradient(0, 0, size.width, size.height);
  paper.addColorStop(0, "#062038");
  paper.addColorStop(0.55, "#082a48");
  paper.addColorStop(1, "#051a2e");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size.width, size.height);

  ctx.strokeStyle = "rgba(127, 212, 255, 0.07)";
  ctx.lineWidth = 1;
  const cell = px(0.02);
  for (let x = 0; x < size.width; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size.height);
    ctx.stroke();
  }
  for (let y = 0; y < size.height; y += cell) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size.width, y);
    ctx.stroke();
  }

  /* The border, and the paper's own registration marks. */
  ctx.strokeStyle = "rgba(150, 226, 255, 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(px(0.022), px(0.022), px(0.956), px(sheet.height / sheet.width) - px(0.044));

  const font = (weight: number, size2: number) =>
    `${weight} ${Math.round(size2)}px "IBM Plex Mono", ui-monospace, "SFMono-Regular", monospace`;
  const text = (
    value: string,
    x: number,
    y: number,
    { size: fontSize = 26, ink = "rgba(198, 236, 255, 0.92)", weight = 500, align = "left" as CanvasTextAlign } = {},
  ) => {
    ctx.font = font(weight, fontSize);
    ctx.fillStyle = ink;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(value, x, y);
  };

  /* Frames, with a corner tick on each so they read as drawings rather than cards. */
  for (const frame of sheet.frames) {
    const x = px(frame.x);
    const y = px(frame.y);
    const w = px(frame.width);
    const h = px(frame.height);
    const ink = DISTRICT_INK[frame.district] ?? "#7fd4ff";
    ctx.strokeStyle = "rgba(150, 226, 255, 0.7)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    const tick = Math.min(w, h) * 0.09;
    for (const [cx, cy, dx, dy] of [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ] as [number, number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * tick, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * tick);
      ctx.stroke();
    }

    text(frame.label.toUpperCase(), x + 22, y + 52, { size: 34, weight: 700, ink: "#eaf7ff" });
    text(frame.district.toUpperCase(), x + 22, y + 92, { size: 22, ink });
    frame.dimensions.forEach((dimension, index) => {
      text(`${dimension.label.toUpperCase()} ${dimension.value}`, x + 22 + index * (w / 3), y + h - 26, {
        size: 24,
        ink: "rgba(198, 236, 255, 0.78)",
      });
    });

    /* A dimension line along the bottom edge: the drawing's own grammar. */
    ctx.strokeStyle = "rgba(150, 226, 255, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h + 12);
    ctx.lineTo(x + w, y + h + 12);
    ctx.moveTo(x, y + h + 4);
    ctx.lineTo(x, y + h + 20);
    ctx.moveTo(x + w, y + h + 4);
    ctx.lineTo(x + w, y + h + 20);
    ctx.stroke();
  }

  /* The title block: what the sheet is, at what scale, drawn when. */
  const title = sheet.title;
  const tx = px(title.x);
  const ty = px(title.y);
  const tw = px(title.width);
  const th = px(title.height);
  ctx.strokeStyle = "rgba(150, 226, 255, 0.8)";
  ctx.lineWidth = 4;
  ctx.strokeRect(tx, ty, tw, th);
  ctx.beginPath();
  ctx.moveTo(tx + tw * 0.58, ty);
  ctx.lineTo(tx + tw * 0.58, ty + th);
  ctx.moveTo(tx, ty + th * 0.42);
  ctx.lineTo(tx + tw * 0.58, ty + th * 0.42);
  ctx.stroke();

  text(title.sheet, tx + tw * 0.62, ty + th * 0.3, { size: 44, weight: 700, ink: "#eaf7ff" });
  text(title.title.toUpperCase(), tx + tx * 0 + 22, ty + th * 0.74, { size: 34, weight: 700 });
  text(title.subtitle, tx + 22, ty + th * 0.74 + 38, { size: 22, ink: "rgba(198, 236, 255, 0.72)" });
  title.rows.forEach((row, index) => {
    text(`${row.label.toUpperCase()}  ${row.value}`, tx + tw * 0.62, ty + th * 0.55 + index * 40, { size: 22 });
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function chalkboardTexture(board: Chalkboard) {
  const width = 2048;
  const height = 1152;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  /* Slate, not black: a board reflects the room a little. */
  const slate = ctx.createLinearGradient(0, 0, width, height);
  slate.addColorStop(0, "#1b2a26");
  slate.addColorStop(0.5, "#152320");
  slate.addColorStop(1, "#101b19");
  ctx.fillStyle = slate;
  ctx.fillRect(0, 0, width, height);

  /* Chalk dust: faint speckle, so a huge flat plane does not band. */
  for (let index = 0; index < 2600; index += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.fillStyle = `rgba(226,240,232,${0.02 + Math.random() * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  /* The frame: two bands of wood, which is what makes it read as a board rather
     than a hole in space. */
  ctx.strokeStyle = "#6b4a2f";
  ctx.lineWidth = 28;
  ctx.strokeRect(14, 14, width - 28, height - 28);
  ctx.strokeStyle = "#8a5f3b";
  ctx.lineWidth = 8;
  ctx.strokeRect(38, 38, width - 76, height - 76);

  ctx.fillStyle = "#f2f8f4";
  ctx.font = "700 62px Manrope, system-ui, sans-serif";
  ctx.fillText(board.title, 90, 128);
  ctx.fillStyle = "rgba(226,240,232,0.62)";
  ctx.font = "400 28px 'IBM Plex Mono', monospace";
  ctx.fillText(board.subtitle.slice(0, 96), 90, 176);

  ctx.strokeStyle = "rgba(226,240,232,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(90, 198);
  ctx.bezierCurveTo(width * 0.3, 192, width * 0.7, 206, width - 90, 196);
  ctx.stroke();

  const px = (unit: number) => unit * width;
  const py = (unit: number) => unit * height;

  for (const column of board.columns) {
    const left = px(column.x);
    const top = py(0.12);
    ctx.fillStyle = "#ffe9a8";
    ctx.font = "700 38px Manrope, system-ui, sans-serif";
    ctx.fillText(column.label.toUpperCase(), left, top);
    ctx.fillStyle = "rgba(226,240,232,0.55)";
    ctx.font = "400 24px 'IBM Plex Mono', monospace";
    ctx.fillText(`${column.count} ${column.count === 1 ? "note" : "notes"}`, left + 210, top);
    if (column.hidden) ctx.fillText(`(${column.hidden} held back)`, left + 400, top);
    ctx.fillText(column.note.slice(0, 52), left, top + 34);
  }

  for (const slip of board.slips) {
    const x = px(slip.x);
    const y = py(slip.y);
    const w = px(slip.w);
    const h = py(slip.h);

    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(226,240,232,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.stroke();

    ctx.fillStyle = "#f6fbf7";
    ctx.font = "600 30px Manrope, system-ui, sans-serif";
    ctx.fillText(slip.title, x + 18, y + 36);

    ctx.fillStyle = "rgba(226,240,232,0.62)";
    ctx.font = "400 22px 'IBM Plex Mono', monospace";
    ctx.fillText(`${slip.effort} · ${slip.where}`.toUpperCase(), x + 18, y + 64);

    ctx.fillStyle = "rgba(232,244,236,0.78)";
    ctx.font = "400 24px Manrope, system-ui, sans-serif";
    ctx.fillText(slip.body, x + 18, y + 94);
  }

  if (board.hidden > 0) {
    ctx.fillStyle = "rgba(255,233,168,0.8)";
    ctx.font = "400 26px 'IBM Plex Mono', monospace";
    const note = `+${board.hidden} more — open the Chalkboard tab to see them all`;
    ctx.fillText(note, width - ctx.measureText(note).width - 90, height - 66);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The heat a kind keeps in the sky. Everything glows like a star again —
 * projects brightest, then sites, apps and pages — so the sky reads as a sky
 * and the eye still lands on the doors first. */
function kindHeatFor(kind: AtlasNode["kind"]): number {
  switch (kind) {
    case "project":
      return 1;
    case "site":
    case "app":
      return 0.85;
    case "page":
      return 0.8;
    case "pack":
    case "template":
      return 0.6;
    case "capability":
    case "room":
      return 0.55;
    default:
      return 0.45;
  }
}

function labelSprite(text: string, options: { size?: number; colour?: string; weight?: number; max?: number } = {}) {
  const size = options.size ?? 30;
  const colour = options.colour ?? "#f5effa";
  const weight = options.weight ?? 600;
  const maxWidth = options.max ?? 46;
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > maxWidth && line) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line);

  const canvas = document.createElement("canvas");
  const width = 512;
  const lineHeight = size * 1.35;
  const height = Math.ceil(lines.length * lineHeight + size);
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    context.font = `${weight} ${size}px Manrope, system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    /* No plate behind the words. A filled rectangle was a dark block hanging in
       the sky at every distance — the third thing in this space that read as a
       card when it was meant to be a name. A shadow does the same job as the
       plate: the letters stay legible over a sun, and the shape disappears. */
    context.shadowColor = "rgba(6,3,12,0.6)";
    context.shadowBlur = Math.max(4, size * 0.22);
    context.fillStyle = colour;
    lines.forEach((entry, index) => {
      context.fillText(entry, width / 2, size * 0.9 + index * lineHeight);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, fog: false }));
  const scale = options.weight === 700 ? 0.014 : 0.0095;
  sprite.scale.set(width * scale, height * scale, 1);
  return sprite;
}

/** A soft round speck, for the particles that run along the wires. */
function speckTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(191,233,255,0.9)");
    gradient.addColorStop(1, "rgba(191,233,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

/** A blog brief drawn as a card: title, service, length — readable from across the room. */
function cardSprite(node: AtlasNode) {
  const width = 640;
  const height = 360;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    const accent = kindColour[node.kind];
    /* A hologram, not a card: the glass is mostly void, the rim carries the
       colour, and the words sit in the air. A brief used to be an opaque slab,
       which at any distance read as a block pasted over the sky — the space is
       made of light, so its paper should be too. */
    context.clearRect(0, 0, width, height);
    const glass = context.createLinearGradient(0, 0, width, height);
    glass.addColorStop(0, "rgba(24,38,66,0.52)");
    glass.addColorStop(1, "rgba(9,13,26,0.22)");
    context.beginPath();
    if (typeof context.roundRect === "function") context.roundRect(3, 3, width - 6, height - 6, 18);
    else context.rect(3, 3, width - 6, height - 6);
    context.fillStyle = glass;
    context.fill();

    /* The rim: a lit edge with a soft halo, which is what makes it read as an
       object floating rather than a rectangle drawn. */
    context.shadowColor = accent;
    context.shadowBlur = 28;
    context.strokeStyle = `${accent}cc`;
    context.lineWidth = 3;
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = "#ffffff1f";
    context.lineWidth = 1;
    context.stroke();

    context.fillStyle = accent;
    context.fillRect(26, 44, 4, height - 92);

    context.fillStyle = accent;
    context.font = "600 19px 'IBM Plex Mono', monospace";
    context.fillText(`${node.kind.toUpperCase()} · ${(node.bullets[0] ?? "").toUpperCase()}`, 46, 60);

    context.fillStyle = "#ffffffee";
    context.font = "700 37px Manrope, system-ui, sans-serif";
    const words = node.label.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      if ((line + " " + word).trim().length > 24 && line) {
        lines.push(line.trim());
        line = word;
      } else line = `${line} ${word}`.trim();
    }
    if (line) lines.push(line);
    lines.slice(0, 4).forEach((entry, index) => context.fillText(entry, 46, 126 + index * 42));

    context.fillStyle = "#9fb3c8dd";
    context.font = "500 20px Manrope, system-ui, sans-serif";
    const sub = node.line.split(" ").slice(0, 10).join(" ");
    context.fillText(sub, 46, height - 46);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  /* Depth-tested but not depth-written: a hologram behind a star is behind it,
     and two holograms never punch holes in each other. */
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: true, fog: false })
  );
  sprite.scale.set(3.4, 1.92, 1);
  return sprite;
}

/**
 * A hologram: a plate of light with a scanline, a rim and a label.
 *
 * Additive blending is what makes it read as light rather than paper — the glass
 * adds to whatever is behind it, so a hologram over a star is a bright star, and
 * a hologram into empty space is a plate hanging in the dark. Nothing here is
 * depth-written, so two of them never punch holes in each other.
 */
function hologramTexture(entry: { title: string; sub?: string; tag?: string }, accent: string) {
  const width = 560;
  const height = 300;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    context.clearRect(0, 0, width, height);

    /* The plate: barely-there glass, brighter at the bottom edge. */
    const glass = context.createLinearGradient(0, 0, 0, height);
    glass.addColorStop(0, "rgba(120,230,255,0.10)");
    glass.addColorStop(0.72, "rgba(80,170,255,0.16)");
    glass.addColorStop(1, "rgba(120,230,255,0.30)");
    context.fillStyle = glass;
    context.fillRect(0, 0, width, height);

    /* Scanlines: the one cue that says "projection" and nothing else does. */
    context.strokeStyle = "rgba(180,245,255,0.10)";
    context.lineWidth = 1;
    for (let y = 0; y < height; y += 4) {
      context.beginPath();
      context.moveTo(0, y + 0.5);
      context.lineTo(width, y + 0.5);
      context.stroke();
    }

    /* A bright line sweeping the plate, so a still hologram still moves. */
    const sweep = context.createLinearGradient(0, height * 0.35, 0, height * 0.62);
    sweep.addColorStop(0, "rgba(190,250,255,0)");
    sweep.addColorStop(0.5, "rgba(200,250,255,0.18)");
    sweep.addColorStop(1, "rgba(190,250,255,0)");
    context.fillStyle = sweep;
    context.fillRect(0, height * 0.35, width, height * 0.27);

    context.shadowColor = accent;
    context.shadowBlur = 24;
    context.strokeStyle = `${accent}dd`;
    context.lineWidth = 2;
    context.strokeRect(1, 1, width - 2, height - 2);
    context.shadowBlur = 0;

    /* Corner brackets: four of them, which is what a HUD has instead of a frame. */
    context.strokeStyle = "#c8f6ffff";
    context.lineWidth = 3;
    const corner = 26;
    for (const [x, y, dx, dy] of [
      [0, 0, 1, 1],
      [width, 0, -1, 1],
      [0, height, 1, -1],
      [width, height, -1, -1],
    ] as const) {
      context.beginPath();
      context.moveTo(x + dx * corner, y);
      context.lineTo(x, y);
      context.lineTo(x, y + dy * corner);
      context.stroke();
    }

    if (entry.tag) {
      context.fillStyle = accent;
      context.font = "600 17px 'IBM Plex Mono', monospace";
      context.fillText(entry.tag.toUpperCase().slice(0, 34), 30, 44);
    }

    context.fillStyle = "#f2feff";
    context.font = "700 32px Manrope, system-ui, sans-serif";
    const words = entry.title.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      if ((`${line} ${word}`).trim().length > 22 && line) {
        lines.push(line.trim());
        line = word;
      } else line = `${line} ${word}`.trim();
    }
    if (line) lines.push(line);
    lines.slice(0, 3).forEach((text, index) => context.fillText(text, 30, 96 + index * 38));

    if (entry.sub) {
      context.fillStyle = "rgba(214,244,255,0.78)";
      context.font = "500 18px Manrope, system-ui, sans-serif";
      context.fillText(entry.sub.split(" ").slice(0, 12).join(" "), 30, height - 34);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

/**
 * A part as a thing.
 *
 * Four shapes carry most of it — money is a stack of coins, the diary is a grid
 * with days filled in, a page is a blade standing on its edge, a catalogue is a
 * box — and everything that resists the metaphor is a plate, which is the shape
 * of "I do not know what this is yet" and better than a wrong guess.
 */
function partThing(shape: PartShape, accent: THREE.Color): THREE.Object3D {
  const group = new THREE.Group();
  const glow = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.55,
    metalness: 0.45,
    roughness: 0.35,
  });
  const dim = new THREE.MeshStandardMaterial({
    color: 0x1a1526,
    emissive: accent,
    emissiveIntensity: 0.12,
    metalness: 0.2,
    roughness: 0.7,
  });

  if (shape === "coin") {
    for (let index = 0; index < 4; index += 1) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.15 - index * 0.06, 1.15 - index * 0.06, 0.16, 28), index === 3 ? glow : dim);
      coin.position.y = index * 0.2;
      coin.rotation.z = index * 0.04;
      group.add(coin);
    }
    group.rotation.x = Math.PI / 2.4;
  } else if (shape === "calendar") {
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.7, 0.12), dim);
    group.add(board);
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const filled = (row * 4 + column) % 5 !== 3;
        const cell = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.34, 0.06),
          filled ? glow : dim
        );
        cell.position.set(-0.78 + column * 0.52, 0.48 - row * 0.46, 0.1);
        group.add(cell);
      }
    }
  } else if (shape === "blade") {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 1.6), glow);
    fin.position.y = 1.1;
    group.add(fin);
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.6), dim);
    group.add(root);
  } else if (shape === "box") {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), dim);
    crate.position.y = 0.75;
    group.add(crate);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.54, 1.54, 1.54)),
      new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.75 })
    );
    edges.position.y = 0.75;
    group.add(edges);
  } else {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 0.08), dim);
    plate.position.y = 1.1;
    group.add(plate);
    const rim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.94, 1.24, 0.1)),
      new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.6 })
    );
    rim.position.y = 1.1;
    group.add(rim);
  }

  /* A lamp under each one so the scene reads as lit objects rather than decals
     painted on the dark. Cheap: only while a node is open. */
  const lamp = new THREE.PointLight(accent, 6, 9, 2);
  lamp.position.set(0, 1.4, 0);
  group.add(lamp);
  return group;
}

const SHOT_CHROME_HEIGHT = 84;

/** The address as an address bar shows it: no scheme, no trailing slash, cut with an ellipsis rather than wrapped. */
function addressBarText(url: string): string {
  const stripped = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return stripped.length > 58 ? `${stripped.slice(0, 57)}…` : stripped;
}

/**
 * Browser chrome on a canvas: the traffic-light dots and the address bar, in the
 * Studio's own dark purple so the window belongs to the room it hangs in.
 */
function drawShotChrome(context: CanvasRenderingContext2D, url: string) {
  context.fillStyle = "#17102a";
  context.fillRect(0, 0, 1200, SHOT_CHROME_HEIGHT);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((colour, index) => {
    context.fillStyle = colour;
    context.beginPath();
    context.arc(48 + index * 48, SHOT_CHROME_HEIGHT / 2, 16, 0, Math.PI * 2);
    context.fill();
  });
  context.fillStyle = "rgba(255,255,255,0.10)";
  context.beginPath();
  context.roundRect(190, 20, 970, 44, 22);
  context.fill();
  context.fillStyle = "#e6def7";
  context.font = "500 28px 'IBM Plex Mono', ui-monospace, monospace";
  context.textBaseline = "middle";
  context.fillText(`🔒 ${addressBarText(url)}`, 216, SHOT_CHROME_HEIGHT / 2 + 1);
  context.textBaseline = "alphabetic";
}

/**
 * A homepage as a browser window: the screenshot drawn under drawn chrome, or —
 * before it arrives, and if it never does — the chrome, the address, and
 * "loading", so even the waiting state is a window somebody might open.
 */
function browserWindowTexture(url: string, image?: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#0d0a14";
    context.fillRect(0, 0, 1200, 800);
    if (image) {
      const box = { x: 0, y: SHOT_CHROME_HEIGHT, w: 1200, h: 800 - SHOT_CHROME_HEIGHT };
      const ratio = Math.max(box.w / image.width, box.h / image.height);
      const w = image.width * ratio;
      const h = image.height * ratio;
      context.save();
      context.beginPath();
      context.rect(box.x, box.y, box.w, box.h);
      context.clip();
      context.drawImage(image, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
      context.restore();
    } else {
      context.fillStyle = "#7dd3fc";
      context.font = "600 40px 'IBM Plex Mono', monospace";
      context.fillText("LOADING THE PAGE…", 60, 360);
      context.fillStyle = "#cfc2e0";
      context.font = "500 30px Manrope, system-ui, sans-serif";
      context.fillText(addressBarText(url), 60, 430);
      context.fillStyle = "#8d81a4";
      context.font = "400 24px Manrope, system-ui, sans-serif";
      context.fillText("a third-party screenshot — it may be a day old, or never arrive", 60, 490);
    }
    drawShotChrome(context, url);
    context.strokeStyle = "#ffffff22";
    context.lineWidth = 6;
    context.strokeRect(3, 3, 1194, 794);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The window before the screenshot arrives: chrome, the address, and "loading". */
function blankPlate(url: string) {
  return browserWindowTexture(url);
}

export interface HologramEntry {
  title: string;
  sub?: string;
  tag?: string;
  accent?: string;
}

/**
 * The renderer, asked for plainly and then more plainly.
 *
 * Safari on iPad can refuse the first asking: a high-performance context under
 * memory pressure comes back null, and three.js then fails deep inside its
 * shader setup \u2014 `getShaderPrecisionFormat` on a null context \u2014 rather than at
 * the door. Each retry asks for less: no antialiasing, the default GPU, no
 * stencil. A context that never materialised is named here, at the door,
 * instead of being discovered three frames in.
 */
function createRenderer(): THREE.WebGLRenderer {
  const attempts: THREE.WebGLRendererParameters[] = [
    { antialias: true, alpha: false, powerPreference: "high-performance" },
    { antialias: true, alpha: false, powerPreference: "default" },
    { antialias: false, alpha: false, powerPreference: "default", stencil: false },
    { antialias: false, alpha: true, powerPreference: "low-power", stencil: false },
  ];
  let lastProblem: unknown = new Error("WebGL did not start in this browser");
  for (const parameters of attempts) {
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer(parameters);
      const gl = typeof renderer.getContext === "function" ? renderer.getContext() : undefined;
      if (gl === null) throw new Error("WebGL context was not created");
      return renderer;
    } catch (problem) {
      lastProblem = problem;
      /* A half-made renderer still holds a context slot on some browsers;
         give it back before asking again. */
      try {
        renderer?.dispose();
        renderer?.forceContextLoss();
      } catch {
        /* The slot is all we wanted; failing to free it is not fatal. */
      }
    }
  }
  throw lastProblem instanceof Error ? lastProblem : new Error("WebGL did not start in this browser");
}

export class AtlasEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly cssRenderer: CSS3DRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 1600);
  private readonly rig = new THREE.Object3D();
  private readonly pickables: Pickable[] = [];
  private readonly labels: { sprite: THREE.Sprite; kind: NodeKind; base: THREE.Vector3; id: string }[] = [];
  /** The district signs. They fade as you walk under them, or they fill the sky. */
  private readonly districtLabels: { sprite: THREE.Sprite; centre: THREE.Vector3 }[] = [];
  private readonly cards: { sprite: THREE.Sprite; base: THREE.Vector3 }[] = [];
  /** The sites whose panel already carries its page's plate: no second read. */
  private readonly plated = new Set<string>();
  /** Each panel's face before a live page replaced it, so it can be put back. */
  private readonly panelFaces = new Map<string, string>();
  /** Touch joystick input, merged with the keyboard in applyKeys(). */
  private touch = { forward: 0, strafe: 0, lift: 0, boost: false };
  /** The right-hand stick: a continuous look input, in the same units as a drag. */
  private look = { x: 0, y: 0 };
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance = 0;
  private holograms: { sprite: THREE.Sprite; base: THREE.Vector3; phase: number }[] = [];
  /** Which names are allowed in the room. Null means every name, as it was. */
  private calm: Set<string> | null = null;
  /** Sheets of what a node holds, hung over the node itself. */
  private nodeSheets: { sprite: THREE.Sprite; base: THREE.Vector3; phase: number }[] = [];
  /** The board in the sky: one plane, stood where the visitor was standing. */
  private chalkboard: THREE.Mesh | null = null;
  private carModel: THREE.Object3D | null = null;
  private blueprint: THREE.Mesh | null = null;
  private shots: THREE.Sprite[] = [];
  private partObjects: { object: THREE.Object3D; base: THREE.Vector3; phase: number }[] = [];
  private highlight = new Set<string>();
  private highlightUntil = 0;
  private readonly panels = new Map<string, HTMLElement>();
  private readonly velocity = new THREE.Vector3();
  /** Reused for the per-structure distance test: no allocation in the frame loop. */
  private readonly scratch = new THREE.Vector3();
  /** Look speed: 1 is the house rate, and the house rate is slow on purpose. */
  private lookSpeed = 1;
  /**
   * Fly where you look. On by default: this is a space you fly through, and the
   * complaint that produced it was that looking up and pressing forward still
   * walked along the floor.
   */
  private followAim = true;
  private latchedBoost = false;
  private wasBoosting = false;
  private theme: AtlasTheme = "nebula";
  private edgeScale = 1;
  private grid: THREE.GridHelper | null = null;
  /** City mode: buildings instead of suns. Rebuilt when the look changes. */
  private city = false;
  private readonly nodeGroups: THREE.Group[] = [];
  private ambient: THREE.AmbientLight | null = null;
  private keyLight: THREE.PointLight | null = null;
  private coolLight: THREE.PointLight | null = null;
  private readonly keys = new Set<string>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly handlers: EngineHandlers;
  private readonly atlas: Atlas;
  private readonly edgeLines: {
    from: string;
    to: string;
    kind: string;
    line: THREE.LineSegments;
    midpoint: THREE.Vector3;
    curve: THREE.QuadraticBezierCurve3;
    /** The bead that says which way the path runs. */
    arrow: THREE.Mesh;
  }[] = [];
  /**
   * The parts of the space that are not suns: plinths, columns, cages and the
   * holograms standing over the things that are made of parts. They carry the small
   * motion each form needs — a cage turning, a hologram breathing — because a
   * structure that is nailed down reads as scenery.
   */
  /** Whether the forms are drawn. Off leaves the sky as stars and their glows. */
  private formsOn = true;
  private readonly structures: {
    object: THREE.Object3D;
    spin: number;
    bob: number;
    baseY: number;
    phase: number;
    /** How far away it is still worth drawing. A part on the far side of the space
        is a few pixels; drawing 129 holograms for it is how a space stops moving. */
    within: number;
  }[] = [];
  /* What the selected node is wired to: page cards in the space, and particles
     running along the wires. Both are rebuilt whenever the selection changes. */
  private focusId: string | null = null;
  private pageObjects: CSS3DObject[] = [];
  /** Invisible planes over the cards: the engine does the picking, not the DOM. */
  private readonly pageTargets: { mesh: THREE.Mesh; href: string }[] = [];
  private pageLines: THREE.Line[] = [];

  /* The detail board: the description of the selected node, hung in the world in
     front of you as a panel you can fly up to and scroll. It is the same DOM the
     React card renders — the engine only decides where it hangs. */
  private boardObject: CSS3DObject | null = null;
  private boardPending = false;
  private pageCurves: THREE.QuadraticBezierCurve3[] = [];
  /* A node opened *in the space*: its pages as planets round it, its landing page
     hanging above them as the real page, and every link it was read to have drawn
     as a stream. This is the in-Atlas version of a project's room. */
  private inside: {
    id: string;
    group: THREE.Group;
    targets: { mesh: THREE.Mesh; href: string }[];
    curves: THREE.QuadraticBezierCurve3[];
    stream: { points: THREE.Points; at: number[]; curves: THREE.QuadraticBezierCurve3[] } | null;
    panel: CSS3DObject | null;
    links: number;
    /** Links already drawn, so four pages linking to the same one is one stream. */
    drawn: Set<string>;
    /** Crisp labels under the ring: DOM, so a page name is readable at distance. */
    labels: CSS3DObject[];
  } | null = null;
  private stream: { points: THREE.Points; curves: THREE.QuadraticBezierCurve3[]; at: number[] } | null = null;
  private readonly stars: {
    points: THREE.Points;
    material: THREE.PointsMaterial;
    speed: number;
    base: number;
    phase: number;
    colour: number;
  }[] = [];
  /** Every sun's own colour, so a look can tint it, and its last heat. */
  private readonly suns: {
    id: string;
    /** The district's own colour, before a look tints it. */
    base: THREE.Color;
    /** What was last written into the instance, so an unchanged heat is not rewritten. */
    heat: number;
    /** How star-like this kind is allowed to be: projects burn, the rest smoulder. */
    kindHeat: number;
  }[] = [];
  /** The whole sky as two instanced batches; null in the city, where it is blocks. */
  private sunField: SunField | null = null;
  /** The corona and glow of every star, as two batches. */
  private bloomField: BloomField | null = null;
  /** Bloom described in the node loop, batched after it. */
  private readonly sunBloom: BloomBody[] = [];
  /** Each star's own colour, for the one halo ring that is moved between them. */
  private readonly fieldColours = new Map<string, THREE.Color>();
  /** The selection ring: one mesh, moved, because only one is ever lit. */
  private haloRing: THREE.Mesh | null = null;
  /* The wrap shop's car: a real object in the space you can recolour and drive.
     It is built on demand and kept across a rebuild, because it is not part of
     the atlas — it is a thing standing in the room. */
  private car: CarModel | null = null;
  private carState: CarState = startingCar([0, 0], Math.PI);
  private carOn = true;
  private driving = false;
  private carWrap = "satin-black";
  /* The rings between the districts: one instanced field, moving. */
  private torusField: TorusField | null = null;
  private torusOn = true;
  /** Described bodies, collected in the node loop and batched after it. */
  private readonly sunSeeds: FieldNode[] = [];
  /** Which nodes are instances, so picking knows not to look for their own mesh. */
  private readonly fieldIds = new Set<string>();
  /* The world's own beacons: one small planet per source the space is fed by,
     so "is this live?" is answered by looking rather than by reading a badge. */
  private worldGroup: THREE.Group | null = null;
  private frame = 0;
  private yaw = 0;
  private pitch = -0.13;
  private dragging = false;
  private dragDistance = 0;
  private last = { x: 0, y: 0 };
  private flight: { from: THREE.Vector3; to: THREE.Vector3; look: THREE.Vector3; t: number } | null = null;
  private selected: string | null = null;
  private disposed = false;
  private sizing: ResizeObserver | null = null;
  private xrControllers: XrSpaceLike[] = [];
  private xrHands: XrSpaceLike[] = [];
  private xrRays: THREE.Mesh[] = [];
  private xrRings: THREE.Mesh[] = [];
  private xrBuilt = false;
  /** True between sessionstart and sessionend: the headset owns the camera. */
  private presenting = false;
  private xrHover: (AtlasNode | null)[] = [null, null];
  private xrSqueeze: boolean[] = [false, false];
  private xrSnapLatched: boolean[] = [false, false];
  private xrLastTrigger: [number, number] = [0, 0];
  private savedPose: { position: THREE.Vector3; yaw: number; pitch: number } | null = null;
  private savedFog: { near: number; far: number } | null = null;
  private vrHelpPending = false;
  private vrBoard: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null = null;
  private vrBoardTexture: THREE.CanvasTexture | null = null;
  private vrBoardCanvas: HTMLCanvasElement | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly cssHost: HTMLElement,
    private readonly stage: HTMLElement,
    atlas: Atlas,
    handlers: EngineHandlers,
    start?: [number, number, number] | null
  ) {
    this.atlas = atlas;
    this.handlers = handlers;

    this.renderer = createRenderer();
    /* Phones have enough pixels already: uncapped devicePixelRatio costs frames
       and buys nothing on a 6-inch screen. */
    const coarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    this.renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
    this.renderer.setClearColor(0x0a0512, 1);
    this.renderer.xr.enabled = true;
    /* Foveation is free frame rate in a headset: the periphery the eye
       cannot resolve stops being rendered at full density. Full foveation
       keeps the foveated centre — where every label and beam lives — sharp
       while the sky's edges, which are stars and haze, cost almost nothing. */
    this.renderer.xr.setFoveation(1);
    this.renderer.xr.addEventListener("sessionstart", () => this.onXRSessionStart());
    this.renderer.xr.addEventListener("sessionend", () => this.onXRSessionEnd());
    host.appendChild(this.renderer.domElement);

    this.cssRenderer = new CSS3DRenderer();
    this.cssRenderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
    this.cssRenderer.domElement.className = "atlas-css";
    cssHost.appendChild(this.cssRenderer.domElement);

    /* The host can be measured before it has a size - a lazy tab still
       mounting, a gate lifting underneath it - and a window resize was
       the only thing that used to heal a canvas sized at 1x1, which is
       no healing at all when nothing resizes. Watch the host itself, so
       the first honest size it ever gets is the size both layers are
       drawn at. */
    if (typeof ResizeObserver !== "undefined") {
      this.sizing = new ResizeObserver(() => this.resize());
      this.sizing.observe(host);
    }

    this.scene.fog = new THREE.Fog(0x0a0512, 60, 420);
    this.scene.add(this.rig);
    this.rig.add(this.camera);
    this.camera.rotation.order = "YXZ";
    /* Portrait needs a wider vertical FOV and a longer view, or the whole
       space reads as a speck in the middle of a tall black screen. */
    this.fitCamera();
    if (start) {
      this.rig.position.set(start[0], start[1], start[2]);
    } else if (!this.city && this.atlas.nodes.some((n) => n.kind === "project")) {
      /* Arrive at the projects: five stars in a quiet sky, everything else
         present but dim. The doors first; the map is there when you fly out. */
      const projects = this.atlas.nodes.filter((n) => n.kind === "project");
      const centre = [0, 0, 0];
      for (const p of projects) {
        centre[0] += p.position[0];
        centre[1] += p.position[1];
        centre[2] += p.position[2];
      }
      centre[0] /= projects.length;
      centre[1] /= projects.length;
      centre[2] /= projects.length;
      let spread = 0;
      for (const p of projects) {
        spread = Math.max(spread, Math.hypot(p.position[0] - centre[0], p.position[2] - centre[2]));
      }
      const dist = Math.min(Math.max(spread * 2.1 + 34, 74), 210);
      this.rig.position.set(centre[0], centre[1] + dist * 0.36, centre[2] + dist);
      const dir = new THREE.Vector3(
        centre[0] - this.rig.position.x,
        centre[1] - this.rig.position.y,
        centre[2] - this.rig.position.z
      ).normalize();
      this.yaw = Math.atan2(-dir.x, -dir.z);
      this.pitch = Math.asin(Math.min(1, Math.max(-1, dir.y)));
    } else if (this.camera.aspect < 0.85) {
      /* Portrait gets an overview: from down here the space is a horizontal
         band in a tall black screen. */
      this.rig.position.set(0, 70, 176);
      this.pitch = -0.34;
    } else {
      /* Arrive far enough back to see the shape you are standing in: the rings,
         the five arms and where the library sits among them. Close enough that
         it is still a place rather than a diagram. */
      this.rig.position.set(0, 44, 146);
      this.pitch = -0.16;
    }
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);

    this.ambient = new THREE.AmbientLight(0xb9a5ff, 0.9);
    this.scene.add(this.ambient);
    this.keyLight = new THREE.PointLight(0xff2bd6, 320, 260, 2);
    this.keyLight.position.set(0, 40, 0);
    this.scene.add(this.keyLight);
    this.coolLight = new THREE.PointLight(0x7dd3fc, 220, 320, 2);
    this.coolLight.position.set(0, 18, 150);
    this.scene.add(this.coolLight);

    this.buildStars();
    const grid = new THREE.GridHelper(420, 42, 0x8c5bff, 0x2a1740);
    const gridMaterial = grid.material as THREE.Material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.16;
    grid.position.y = 0;
    this.grid = grid;
    this.scene.add(grid);
    this.buildFramework();
    this.buildDistrictLabels();
    this.buildEdges();
    this.buildNodes();
    this.buildGalleryPanels();
    this.buildTorus();
    this.ensureCar();
    this.bindEvents();
    this.start();
  }

  /* ------------------------------------------------------------- the scene */

  /**
   * Three shells of stars, not one cloud. Near stars are bright and large, far
   * ones are dim and small, and each shell turns at its own speed — so moving
   * through the space changes the parallax between them, which is what reads as
   * depth. All three are seeded, so the sky is the same on every visit.
   */
  private buildStars() {
    const shells = [
      { count: 1100, inner: 130, outer: 320, size: 3.1, opacity: 0.98, colour: 0xe9ddff, speed: 0.0016 },
      { count: 1700, inner: 320, outer: 560, size: 2.1, opacity: 0.82, colour: 0xc4b0ff, speed: 0.0009 },
      { count: 2400, inner: 560, outer: 900, size: 1.4, opacity: 0.58, colour: 0x9fb4ff, speed: 0.0004 },
    ];
    const star = starTexture();
    shells.forEach((shell, index) => {
      let seed = 7 + index * 131;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      const positions = new Float32Array(shell.count * 3);
      for (let i = 0; i < shell.count; i++) {
        const radius = shell.inner + random() * (shell.outer - shell.inner);
        const theta = random() * Math.PI * 2;
        const phi = Math.acos(2 * random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.cos(phi) * 0.62;
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({
        map: star,
        alphaTest: 0.02,
        color: shell.colour,
        size: shell.size * 1.6,
        sizeAttenuation: true,
        transparent: true,
        opacity: shell.opacity,
        depthWrite: false,
        fog: false,
      });
      const points = new THREE.Points(geometry, material);
      points.rotation.z = random() * Math.PI;
      this.scene.add(points);
      this.stars.push({
        points,
        material,
        speed: shell.speed,
        base: shell.opacity,
        phase: index * 1.7,
        colour: shell.colour,
      });
    });

    /* A soft glow behind each district so the space has light, not just points. */
    const glow = nebulaTexture();
    /* The haze stays — it is what makes the dark look like somewhere rather than
       nowhere — but two of them used to sit close enough to the entrance to read
       as moons. They are further out and thinner now, which is the difference
       between light in the distance and an object in the room. */
    for (const [colour, position, size, opacity] of [
      [0xff2bd6, [0, 70, -640], 620, 0.09],
      [0x8c5bff, [-600, 90, 220], 660, 0.08],
      [0x38bdf8, [600, 90, 260], 620, 0.06],
      [0xffd166, [0, 150, -460], 520, 0.05],
    ] as [number, [number, number, number], number, number][]) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glow, color: colour, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
      );
      sprite.position.set(...position);
      sprite.scale.setScalar(size);
      this.scene.add(sprite);
    }
  }


  /**
   * The scaffolding: rings, spokes and pillars that are derived from where the
   * nodes actually are, never drawn by hand.
   *
   * The space is a compass. Every arm is the same distance from the library, so
   * one ring passes through all four cardinal districts and a second passes
   * through the diagonal; eight spokes mark the directions between them; each
   * district gets its own ring at the radius its own nodes occupy, so the shape
   * cannot drift from the data. If a district moves, its frame moves with it.
   */
  private buildFramework() {
    const hub = this.atlas.districts.find((district) => district.id === "library") ?? this.atlas.districts[0];
    if (!hub) return;
    const line = (colour: number, opacity: number) =>
      new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity, depthWrite: false });

    const circle = (x: number, z: number, radius: number, colour: number, opacity: number) => {
      const points: THREE.Vector3[] = [];
      for (let step = 0; step < 160; step++) {
        const angle = (step / 160) * Math.PI * 2;
        points.push(new THREE.Vector3(x + Math.cos(angle) * radius, 0, z + Math.sin(angle) * radius));
      }
      return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), line(colour, opacity));
    };

    const floor = new THREE.Group();
    floor.position.y = 0.16;

    /* One ring per distinct arm distance: the four cardinals share a radius, and
       the diagonal arm and the far gallery sit on their own. */
    const arms = this.atlas.districts
      .filter((district) => district.id !== hub.id)
      .map((district) => Math.hypot(district.centre[0] - hub.centre[0], district.centre[2] - hub.centre[2]))
      .sort((a, b) => a - b);
    const radii: number[] = [];
    for (const radius of arms) if (!radii.length || radius - radii[radii.length - 1]! > 5) radii.push(radius);
    const widest = radii[radii.length - 1] ?? 60;
    radii.forEach((radius, index) => {
      floor.add(circle(hub.centre[0], hub.centre[2], radius, 0x8c5bff, index === 0 ? 0.2 : 0.12));
    });

    /* Eight spokes, so a direction is a place rather than a bearing. */
    const spokes: number[] = [];
    for (let index = 0; index < 8; index++) {
      const angle = (index / 8) * Math.PI * 2;
      spokes.push(
        hub.centre[0], 0, hub.centre[2],
        hub.centre[0] + Math.cos(angle) * widest * 1.05, 0, hub.centre[2] + Math.sin(angle) * widest * 1.05
      );
      /* Ticks at the rim: a compass you can read without a label. */
      const inner = widest * 0.98;
      const outer = widest * 1.08;
      spokes.push(
        hub.centre[0] + Math.cos(angle) * inner, 0, hub.centre[2] + Math.sin(angle) * inner,
        hub.centre[0] + Math.cos(angle) * outer, 0, hub.centre[2] + Math.sin(angle) * outer
      );
    }
    const spokeGeometry = new THREE.BufferGeometry();
    spokeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(spokes, 3));
    floor.add(new THREE.LineSegments(spokeGeometry, line(0x6a4d94, 0.14)));
    this.scene.add(floor);

    /* The library's own ring, at the radius its processes stand at. */
    const libraryNodes = this.atlas.nodes.filter((node) => node.district === hub.id);
    const libraryRadius = libraryNodes.reduce(
      (most, node) => Math.max(most, Math.hypot(node.position[0] - hub.centre[0], node.position[2] - hub.centre[2])),
      0
    );
    if (libraryRadius > 1) {
      const libraryRing = circle(hub.centre[0], hub.centre[2], libraryRadius * 1.04, 0xff2bd6, 0.1);
      libraryRing.position.y = 0.16;
      this.scene.add(libraryRing);
    }

    /* Each district: a ring at the radius of its own nodes, and a pillar up to
       the height it floats at, so the arm has a floor and a place. */
    for (const district of this.atlas.districts) {
      if (district.id === hub.id) continue;
      const members = this.atlas.nodes.filter((node) => node.district === district.id);
      const radius = Math.max(
        10,
        members.reduce(
          (most, node) => Math.max(most, Math.hypot(node.position[0] - district.centre[0], node.position[2] - district.centre[2])),
          0
        )
      );
      const colour = new THREE.Color(kindColour[members[0]?.kind ?? "capability"]);
      const ring = circle(district.centre[0], district.centre[2], radius * 1.05, colour.getHex(), 0.16);
      ring.position.y = 0.16;
      this.scene.add(ring);

      const pillars: number[] = [];
      for (let index = 0; index < 4; index++) {
        const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
        const near = radius * 1.05;
        const far = radius * 1.16;
        pillars.push(
          district.centre[0] + Math.cos(angle) * near, 0.16, district.centre[2] + Math.sin(angle) * near,
          district.centre[0] + Math.cos(angle) * far, 0.16, district.centre[2] + Math.sin(angle) * far
        );
      }
      pillars.push(district.centre[0], 0.16, district.centre[2], district.centre[0], district.centre[1], district.centre[2]);
      const pillarGeometry = new THREE.BufferGeometry();
      pillarGeometry.setAttribute("position", new THREE.Float32BufferAttribute(pillars, 3));
      this.scene.add(new THREE.LineSegments(pillarGeometry, line(colour.getHex(), 0.18)));
    }
  }

  private buildDistrictLabels() {
    for (const district of this.atlas.districts) {
      /* In the sky only the projects district is signposted; in the city every
         district keeps its name, being streets rather than weather. */
      if (!this.city && district.id !== "projects") continue;
      const sprite = labelSprite(district.label, { size: 34, colour: "#c9b8ff", weight: 700, max: 22 });
      /* Signage sits above the arm, not in the middle of it: you look up to read
         where you are, rather than walking into the words. */
      sprite.position.set(district.centre[0], district.centre[1] + 24, district.centre[2]);
      this.scene.add(sprite);
      this.districtLabels.push({ sprite, centre: new THREE.Vector3(...district.centre) });
    }
  }

  private buildEdges() {
    const byId = new Map(this.atlas.nodes.map((node) => [node.id, node]));
    const colours: Record<string, number> = { installs: 0xffd166, proves: 0x7dd3fc, contains: 0x6ee7b7 };
    /* A path is the shape of the space, not a decoration on a selection: it is drawn
       at every distance, and the three families are told apart by weight as well as
       colour. `installs` is what a pack does, `proves` is what holds a claim up, and
       `contains` is what is inside a thing — so `proves`, the busiest and least
       spatial of the three, is the faintest rather than invisible. */
    const opacity: Record<string, number> = { installs: 0.6, proves: 0.34, contains: 0.46 };
    for (const edge of this.atlas.edges) {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to) continue;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...from.position),
        new THREE.Vector3(
          (from.position[0] + to.position[0]) / 2,
          Math.max(from.position[1], to.position[1]) + 7,
          (from.position[2] + to.position[2]) / 2
        ),
        new THREE.Vector3(...to.position)
      );
      const points = curve.getPoints(28);
      const vertices = points.flatMap((point, index) => (index === 0 ? [] : [...points[index - 1]!, point.x, point.y, point.z]));
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      const line = new THREE.LineSegments(
        geometry,
        new THREE.LineBasicMaterial({ color: colours[edge.kind] ?? 0xffffff, transparent: true, opacity: opacity[edge.kind] ?? 0.3 })
      );
      /* The bead: a cone on the wire, pointing the way the path runs, a little past
         the middle so it is not hidden by either end. Without it a curve between two
         stars says "these two are related" and not "this one leads to that one". */
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 2.6, 7),
        new THREE.MeshBasicMaterial({
          color: colours[edge.kind] ?? 0xffffff,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      arrow.position.copy(curve.getPoint(0.68));
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.68).normalize());
      this.scene.add(arrow);
      /* Every wire is drawn, always: a space whose shape only appears when you
         press something is a space with no shape. The brief → process links are
         the busiest family, so they are drawn faintest rather than not at all. */
      line.visible = true;
      this.edgeLines.push({
        from: edge.from,
        to: edge.to,
        kind: edge.kind,
        line,
        midpoint: curve.getPoint(0.5),
        curve,
        arrow,
      });
      this.scene.add(line);
    }
  }

  /**
   * What a selected node is attached to, drawn in the space.
   *
   * Its pages become real 3D cards on a ring around it — each one an `<a>`, so a
   * page opens by clicking it where it hangs — and every wire that touches the
   * node becomes a stream: particles running from one end to the other.
   */
  private setFocus(node: AtlasNode | null) {
    this.focusId = node?.id ?? null;
    this.clearFocus();

    if (node?.pages?.length && !this.inside) {
      const source = new THREE.Vector3(...node.position);
      const radius = clamp(22 + node.pages.length * 3.6, 28, 56);
      const pages = node.pages;
      pages.forEach((page, index) => {
        const angle = (index / pages.length) * Math.PI * 2 - Math.PI / 2;
        const target = new THREE.Vector3(
          source.x + Math.cos(angle) * radius,
          source.y + 6 + Math.sin(angle * 2) * 5,
          source.z + Math.sin(angle) * radius
        );
        const element = document.createElement("div");
        element.className = "atlas-page-card";
        const anchor = document.createElement("a");
        anchor.href = page.href;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = `${page.label} ↗`;
        element.appendChild(anchor);
        const object = new CSS3DObject(element);
        object.position.copy(target);
        object.scale.setScalar(0.06);
        /* CSS3D is hit-tested in three dimensions: a card near the camera takes
           clicks meant for the tray underneath it. So the card is display only,
           and a plane in the world carries the click. The anchor stays in the
           tab order, which is how a keyboard opens it. */
        element.style.pointerEvents = "none";
        /* Face the middle of the ring, so every card is readable from inside it. */
        object.lookAt(source);
        this.scene.add(object);
        this.pageObjects.push(object);

        /* A pill roughly the label's size — 26px type, .9em of side padding —
           a little generous, because a click on the edge of a link should open
           the link. Both sides are pickable: the ring is entered from outside
           as often as from within. */
        const planeWidth = Math.min(9, (page.label.length * 15 + 64) * 0.06);
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(planeWidth, 3),
          new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
        );
        plane.position.copy(target);
        plane.lookAt(source);
        this.scene.add(plane);
        this.pageTargets.push({ mesh: plane, href: page.href });

        const curve = new THREE.QuadraticBezierCurve3(
          source.clone(),
          new THREE.Vector3().lerpVectors(source, target, 0.5).setY(Math.max(source.y, target.y) + 8),
          target.clone()
        );
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(26)),
          new THREE.LineBasicMaterial({ color: 0x8ef0d0, transparent: true, opacity: 0.5, depthWrite: false })
        );
        this.scene.add(line);
        this.pageLines.push(line);
        this.pageCurves.push(curve);
      });
    }

    const wires = this.edgeLines.filter((edge) => edge.from === node?.id || edge.to === node?.id);
    const curves = [...wires.map((edge) => edge.curve), ...this.pageCurves];
    if (!curves.length) return;

    const perCurve = 5;
    const count = curves.length * perCurve;
    const positions = new Float32Array(count * 3);
    const at: number[] = [];
    for (let index = 0; index < count; index += 1) at.push((index % perCurve) / perCurve + Math.random() * 0.05);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        map: speckTexture(),
        color: 0xd8f6ff,
        alphaTest: 0.05,
        size: 1.6,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    );
    this.scene.add(points);
    this.stream = { points, curves, at };
  }

  /** Take the node geometry out, textures and all, before rebuilding it. */
  private clearNodes() {
    for (const group of this.nodeGroups) {
      this.scene.remove(group);
      group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        for (const entry of list) {
          const mapped = entry as THREE.MeshStandardMaterial;
          mapped.map?.dispose();
          entry.dispose();
        }
      });
    }
    this.nodeGroups.length = 0;
    this.pickables.length = 0;
    this.suns.length = 0;
    /* The sky is one batch, so it is disposed once rather than per node. */
    if (this.sunField) {
      this.scene.remove(this.sunField.root);
      this.sunField.dispose();
      this.sunField = null;
    }
    if (this.bloomField) {
      this.scene.remove(this.bloomField.root);
      this.bloomField.dispose();
      this.bloomField = null;
    }
    if (this.haloRing) {
      this.scene.remove(this.haloRing);
      this.haloRing.geometry.dispose();
      (this.haloRing.material as THREE.Material).dispose();
      this.haloRing = null;
    }
    this.sunSeeds.length = 0;
    this.sunBloom.length = 0;
    this.fieldColours.clear();
    this.fieldIds.clear();
    this.labels.length = 0;
    this.cards.length = 0;
    this.plated.clear();
    this.panelFaces.clear();
  }

  private clearFocus() {
    for (const target of this.pageTargets) {
      this.scene.remove(target.mesh);
      target.mesh.geometry.dispose();
      (target.mesh.material as THREE.Material).dispose();
    }
    this.pageTargets.length = 0;
    for (const object of this.pageObjects) {
      this.scene.remove(object);
      /* CSS3D leaves its element in the host; take it out with the object. */
      object.element.remove();
    }
    for (const line of this.pageLines) {
      this.scene.remove(line);
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    }
    if (this.stream) {
      this.scene.remove(this.stream.points);
      this.stream.points.geometry.dispose();
      (this.stream.points.material as THREE.Material).dispose();
      this.stream = null;
    }
    this.pageObjects = [];
    this.pageLines = [];
    this.pageCurves = [];
  }

  /** Edges follow their endpoints: hide a district and its wiring goes with it.
   *  Nothing else hides them: a wire that only appears once you press something
   *  is a space with no shape until it is asked. */
  private updateEdges() {
    const shown = new Set(this.pickables.filter((entry) => entry.mesh.visible).map((entry) => entry.node.id));
    for (const edge of this.edgeLines) {
      const on = shown.has(edge.from) && shown.has(edge.to);
      edge.line.visible = on;
      edge.arrow.visible = on;
    }
  }

  /**
   * Let go of the forms and the beads.
   *
   * Both are one geometry and one material each, built per node and per path rather
   * than shared, so disposing them is a real thing and not a formality: a look that
   * changes or a district that is rebuilt would otherwise leak a few hundred buffers
   * a time.
   */
  private disposeForms() {
    for (const structure of this.structures) {
      structure.object.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material?.dispose();
      });
      structure.object.removeFromParent();
    }
    this.structures.length = 0;
    for (const edge of this.edgeLines) {
      edge.arrow.geometry.dispose();
      (edge.arrow.material as THREE.Material).dispose();
      edge.arrow.removeFromParent();
    }
  }

  private buildNodes() {
    for (const node of this.atlas.nodes) {
      /* Every sun is its kind's colour, with a few degrees of hue drift of its
         own — a district of identical spheres reads as a diagram, and the same
         district with a little variation reads as a sky. */
      const colour = new THREE.Color(kindColour[node.kind]);
      if (node.kind !== "site") {
        const drift = ((node.id.charCodeAt(node.id.length - 1) * 37) % 11) / 11 - 0.5;
        const hsl = { h: 0, s: 0, l: 0 };
        colour.getHSL(hsl);
        colour.setHSL((hsl.h + drift * 0.05 + 1) % 1, Math.min(1, hsl.s * (1 + Math.abs(drift) * 0.2)), hsl.l);
      }
      const group = new THREE.Group();
      group.position.set(...node.position);

      if (node.kind === "brief") {
        const card = cardSprite(node);
        this.cards.push({ sprite: card, base: card.scale.clone() });
        card.renderOrder = 2;
        const pick = new THREE.Mesh(
          new THREE.PlaneGeometry(node.size * 2.6, node.size * 1.6),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        group.add(card, pick);
        this.scene.add(group);
        this.pickables.push({ node, mesh: group, material: card.material });
        continue;
      }

      /* Sites stay screens: a framed box reads as a page, and a sphere would not.
         Everything else is a sun. */
      const isSite = node.kind === "site";
      /* In the city every node is a building: a footprint, a height that says
         how much is in it, and windows that say it is inhabited. */
      if (this.city) {
        const footprint = node.kind === "site" ? node.size * 1.9 : node.size * 1.45;
        const height =
          node.kind === "project" ? node.size * 4.6
            : node.kind === "pack" ? node.size * 3.9
              : node.kind === "site" ? node.size * 2.3
                : node.kind === "capability" ? node.size * 3.5
                  : node.size * 2.3;
        const geometry = new THREE.BoxGeometry(footprint, height, footprint);
        /* The texture repeats up the façade, so a tall block is not a tall smear. */
        const texture = cityTexture(colour);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(1, Math.max(1, Math.round(height / footprint)));
        const material = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: texture,
          emissive: colour,
          emissiveIntensity: 0.22,
          roughness: 0.72,
          metalness: 0.08,
          transparent: true,
          opacity: 0.97,
        });
        const building = new THREE.Mesh(geometry, material);
        building.position.y = height / 2;
        group.add(building);
        /* A plinth, so the block sits on the grid rather than in it. */
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(footprint * 1.25, 0.6, footprint * 1.25),
          new THREE.MeshStandardMaterial({ color: 0x1b2438, roughness: 0.9, transparent: true, opacity: 0.9 })
        );
        group.add(plinth);

        const crown = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: nebulaTexture(),
            color: colour.clone().lerp(new THREE.Color(0xffffff), 0.35),
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        );
        crown.position.y = height + 1.2;
        crown.scale.setScalar(footprint * 1.9);
        group.add(crown);

        if (node.kind === "project" || node.kind === "capability" || node.kind === "pack") {
          const sprite = labelSprite(node.label, { size: 26, max: 40 });
          sprite.position.y = height + 4.4;
          group.add(sprite);
          this.labels.push({ sprite, kind: node.kind, base: sprite.scale.clone(), id: node.id });
        }

        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(footprint * 0.95, 0.16, 6, 40),
          new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0 })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 0.7;
        group.add(halo);

        this.scene.add(group);
        this.nodeGroups.push(group);
        this.pickables.push({ node, mesh: building, material, halo });
        continue;
      }

      /* Nothing in this space is a rectangle. A site used to be a framed box —
         a screen — which at any distance read as a block stuck in the sky. It is
         a ringed planet now: a sphere with a ring, which is what "somewhere you
         can go" looks like when everything around it is a star. */
      /* The body itself is not a mesh here any more. Every sun and every site is
         one instance in the sky's two instanced meshes — see `atlasSunField` — so
         the sphere is described rather than built: where, how big, and what
         colour. The corona, the wide glow, the ring, the halo and the label stay
         on this node's own group, because they are per-node in a way an instance
         cannot be (yet). */
      const fieldEntry: FieldNode = {
        id: node.id,
        position: node.position,
        size: node.size,
        colour: colour.clone(),
        /* Projects and packs are the biggest discs on screen, so they keep the
           finer sphere; everything else is a 40-segment ball, as it was. */
        detail: node.kind === "project" || node.kind === "pack" ? 64 : 40,
        site: isSite,
      };
      this.sunSeeds.push(fieldEntry);
      /* Sites glow like everything else: a matte ball next to a sky of suns
         reads as a lump of rock, not a place. The ring is what says "site". */
      if (isSite) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(node.size * 1.75, node.size * 0.055, 8, 64),
          new THREE.MeshBasicMaterial({ color: colour.clone().lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: 0.8 })
        );
        ring.rotation.x = Math.PI / 2.35;
        ring.rotation.z = 0.4;
        group.add(ring);
      }
      if (!isSite) {
        this.suns.push({ id: node.id, base: colour.clone(), heat: -1, kindHeat: kindHeatFor(node.kind) });
      }
      /* Bloom, tuned rather than cranked, and now part of the sky's light rather
         than two sprites per star: a tight hot corona that belongs to the star,
         and a wide faint one that is the light it throws into the dark. The wide
         one used to be twice this bright, which smeared every node into a pink
         bruise at distance. Small, numerous nodes carry a tighter halo: a
         nine-unit halo on a two-unit sun turns a shelf of forty into a smear.

         The two bases below are the sprite materials' own numbers — what a light
         is built at, and what a filter multiplies it by — and they are not the
         same value, because the code this replaces was not consistent. Keeping
         both is how "the look has not changed" stays true. */
      const coronaColour = colour.clone().lerp(new THREE.Color(0xffffff), 0.5);
      const haloScale = node.kind === "link" ? 2.1 : node.kind === "todo" ? 2.5 : node.kind === "built" ? 2.8 : 3.1;
      /* Stars are for projects. A site keeps a dimmer blaze (it is a place, not
         a door); everything else gets a marker's worth of light, so five project
         stars read instantly instead of hiding in a field of 322 suns. */
      const bloomScale = node.kind === "project" ? 1 : isSite ? 0.5 : 0.3;
      const glowScale = node.kind === "project" ? 1 : isSite ? 0.55 : 0.45;
      const glowOpacityScale = node.kind === "project" ? 1 : isSite ? 0.5 : 0.22;
      this.sunBloom.push({
        id: node.id,
        position: node.position,
        /* The glow is what makes a star read as a star rather than a dot: the hot
           corona close in, and the wide faint halo around it. Both went up when the
           forms arrived, because a plinth and a hologram next to an unchanged star
           made the sky look like scenery with lights on it. */
        corona: {
          size: node.size * (isSite ? 4.8 : haloScale * 1.35) * bloomScale,
          colour: coronaColour,
          opacity: node.kind === "project" ? 0.78 : isSite ? 0.5 : 0.3,
          fadeBase: isSite ? 0.2 : 0.46,
        },
        glow: {
          size: node.size * (isSite ? 7.4 : haloScale * 2.9) * glowScale,
          colour: colour.clone(),
          opacity: isSite ? 0.46 * bloomScale : 0.34 * glowOpacityScale,
          fadeBase: isSite ? 0.24 : 0.2,
        },
      });

      /* The form: not everything is a ball. A project stands on a plinth you could
         walk onto, a process is a column because it is read bottom to top, a room or
         a page is a cage because it is a space with parts in it, and a part is drawn
         as the thing it is — a coin, a diary, a blade, a crate — hanging over its own
         star like a hologram of it. Everything here is a handful of triangles inside
         the node's own group, so it moves, hides and is disposed with the node. */
      this.buildForm(node, group, colour);

      /* Only projects wear their name in the sky. Everything else is findable by
         search, by its panel, and inside its project — signage for all of it was
         the noise that made the sky unreadable. Hover still names a thing. */
      const showLabel = node.kind === "project";
      if (showLabel) {
        const sprite = labelSprite(node.label, { size: 26, max: 40 });
        sprite.position.y = node.size + 2.2;
        group.add(sprite);
        this.labels.push({ sprite, kind: node.kind, base: sprite.scale.clone(), id: node.id });
      } else {
        /* The group has nothing left to draw: the body is in its batch and the
           light in its own. It stays because it is the pickable's place in the
           world and its visibility flag. */
      }

      this.scene.add(group);
      this.nodeGroups.push(group);
      this.fieldColours.set(node.id, colour.clone());
      /* The group is the pickable, not the sphere: it carries the node's place in
         the world (which the screen-space fallback measures against) and its
         `visible` flag (which is how a district is filtered). The body is found
         through the instanced hit instead. */
      this.pickables.push({
        node,
        mesh: group,
        fade: (value: number) => {
          this.sunField?.setFade(node.id, 0.35 + value * 0.65);
          this.bloomField?.setFade(node.id, value);
        },
      });
    }

    /* The sky is built once, after the loop, because an instance batch needs every
       star before it can allocate: a batch cannot be added to later. */
    if (this.sunSeeds.length) {
      this.sunField = buildSunField(this.sunSeeds);
      this.scene.add(this.sunField.root);
      this.bloomField = buildBloomField(this.sunBloom, haloTexture());
      this.scene.add(this.bloomField.root);
      for (const entry of this.sunSeeds) this.fieldIds.add(entry.id);
      this.sunSeeds.length = 0;
      this.sunBloom.length = 0;

      /* One ring for the whole sky. It is only ever visible on the selected node —
         the other hundred were draw calls rendering nothing — so it is a unit torus
         that is moved and scaled instead of a torus per star. The tube-to-radius
         ratio is the old geometry's: 0.03 of a 1.34 radius. */
      this.haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.03 / 1.34, 8, 44),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
      );
      this.haloRing.rotation.x = Math.PI / 2;
      this.haloRing.visible = false;
      this.scene.add(this.haloRing);
    }
  }

  /**
   * The shape a node takes beyond its star.
   *
   * The grammar is in `atlasStructure.ts` and the testable half is there; this is
   * only the drawing of it. Each form is deliberately cheap: one disc and a rim, one
   * open cylinder, one wireframe, or one part. The space has 322 things in it and a
   * form that costs a draw call per thing would be a form nobody could fly through.
   */
  private buildForm(node: AtlasNode, group: THREE.Group, colour: THREE.Color) {
    const form = formFor(node.kind);
    if (form.plinth) {
      const radius = node.size * form.plinth * 0.85;
      const base = -node.size * 1.4;
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 38),
        new THREE.MeshBasicMaterial({
          color: colour,
          transparent: true,
          opacity: 0.07,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = base;
      group.add(disc);
      this.structures.push({ object: disc, spin: 0, bob: 0, baseY: base, phase: 0, within: 3000 });
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius, Math.max(0.05, radius * 0.02), 6, 44),
        new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.5, depthWrite: false })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = base;
      group.add(rim);
      this.structures.push({ object: rim, spin: 0, bob: 0, baseY: base, phase: 0, within: 3000 });
      /* Three spokes, so a plinth reads as somewhere you could land rather than a
         plate the star happens to sit on. */
      for (let index = 0; index < 3; index += 1) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(radius * 0.92, Math.max(0.05, radius * 0.014), 0.18),
          new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.26, depthWrite: false })
        );
        spoke.position.set(0, base, 0);
        spoke.rotation.y = (index * Math.PI) / 3;
        spoke.translateX(radius * 0.5);
        group.add(spoke);
        this.structures.push({ object: spoke, spin: 0, bob: 0, baseY: base, phase: 0, within: 3000 });
      }
    }
    if (form.pillar) {
      const height = node.size * form.pillar;
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(node.size * 0.1, node.size * 0.34, height, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: colour,
          transparent: true,
          opacity: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      pillar.position.y = -(node.size * 1.05 + height / 2);
      group.add(pillar);
      this.structures.push({ object: pillar, spin: 0, bob: 0, baseY: pillar.position.y, phase: 0, within: 3000 });
    }
    if (form.cage) {
      const cage = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(node.size * form.cage, 0)),
        new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity: 0.13 })
      );
      group.add(cage);
      this.structures.push({
        object: cage,
        spin: 0.05 + (node.id.length % 4) * 0.02,
        bob: 0,
        baseY: 0,
        phase: node.position[0],
        within: 520,
      });
    }
    if (form.family === "hologram") {
      /* The part, as the thing it is. `partShape` reads the name, so a deposit is a
         coin and a diary is a board wherever either of them lives. */
      const hologram = partThing(partShape({ group: node.district, label: node.label, note: node.line }), colour);
      hologram.scale.setScalar(node.size * 0.95);
      hologram.position.y = node.size * 2.1;
      group.add(hologram);
      this.structures.push({
        object: hologram,
        spin: 0.2,
        bob: node.size * 0.22,
        baseY: hologram.position.y,
        phase: node.position[2],
        within: 300,
      });
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(node.size * 0.18, node.size * 0.55, node.size * 2.4, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: colour,
          transparent: true,
          opacity: 0.05,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      beam.position.y = node.size * 1.15;
      group.add(beam);
      this.structures.push({ object: beam, spin: 0, bob: 0, baseY: beam.position.y, phase: 0, within: 300 });
    }
  }

  private buildGalleryPanels() {
    const sites = this.atlas.nodes.filter((node) => node.kind === "site");
    for (const node of sites) {
      const element = document.createElement("div");
      element.className = "atlas-panel";
      element.style.width = "900px";
      element.style.height = "620px";
      const address = (node.href ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
      element.innerHTML = `
        <div class="atlas-panel-head">
          <span class="bw-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="bw-address">🔒 ${escapeHtml(address)}</span>
          <strong>${escapeHtml(node.label)}</strong>
        </div>
        <div class="atlas-panel-body">
          <div class="atlas-panel-plate">
            <img alt="" />
            <div class="atlas-panel-steps">
              ${(node.funnel ?? []).map(() => "<img alt=\"\" />").join("")}
            </div>
            <p class="atlas-panel-caption">Reading the page…</p>
          </div>
          <div class="atlas-panel-card">
            <p class="eyebrow">${escapeHtml(String(node.bullets[1] ?? "Reference site"))}</p>
            <h3>${escapeHtml(node.label)}</h3>
            <p>${escapeHtml(String(node.bullets[0] ?? ""))}</p>
            <p class="atlas-panel-note">Select it and choose “Load the live page”. Most big sites refuse to be framed by another domain; when that happens the frame stays blank and the tab link is the way in.</p>
          </div>
        </div>`;
      this.panels.set(node.id, element);
      const object = new CSS3DObject(element);
      /* CSS3D panels are one-sided in practice: seen from behind, the text
         mirrors. The space is entered from -Z, so each panel turns its face
         that way (π), fanning outwards slightly at the edges of the row. */
      const curve = Math.PI + clamp(node.position[0] / 260, -0.22, 0.22);
      object.position.set(node.position[0], node.position[1], node.position[2] - 8);
      object.rotation.set(0, curve, 0);
      object.scale.setScalar(0.0114);
      element.style.pointerEvents = "none";
      this.scene.add(object);
    }
  }

  /* ---------------------------------------------------------------- plates */

  /**
   * The plate goes in the site's own panel, not floating beside it: the panel is
   * the page-shaped thing in the gallery, so the picture of the page belongs on
   * its face. Filled when the read comes back; until then the panel is the card
   * it always was.
   */
  setPanelPlate(nodeId: string, image: string, caption: string) {
    const element = this.panels.get(nodeId);
    if (!element) return;
    const img = element.querySelector<HTMLImageElement>(".atlas-panel-plate img");
    if (!img) return;
    img.src = image;
    img.alt = caption;
    const note = element.querySelector<HTMLElement>(".atlas-panel-caption");
    if (note) note.textContent = caption;
    this.plated.add(nodeId);
    element.dataset.plated = "true";
  }

  /** One step of a site's funnel, filled in the order a buyer walks them. */
  setPanelStep(nodeId: string, index: number, image: string) {
    const element = this.panels.get(nodeId);
    if (!element) return;
    const img = element.querySelectorAll<HTMLImageElement>(".atlas-panel-steps img")[index];
    if (!img) return;
    img.src = image;
    img.alt = `Step ${index + 1} of the funnel`;
  }

  /** True when this site's panel already holds its plate. */
  hasPlate(nodeId: string): boolean {
    return this.plated.has(nodeId);
  }

  /* ---------------------------------------------------------------- board */

  /**
   * Hand the engine the element the card is rendered into. It is moved into the
   * CSS3D layer and carried in the world from here; React keeps owning what is
   * inside it.
   */
  attachBoard(element: HTMLElement) {
    if (this.boardObject) return;
    element.style.pointerEvents = "auto";
    const object = new CSS3DObject(element);
    object.scale.setScalar(0.014);
    object.visible = false;
    this.boardObject = object;
    this.scene.add(object);
    this.placeBoard(null);
  }

  /**
   * Hang the board in front of wherever you are standing, to the left, facing
   * you. Placing it relative to the camera rather than the node means it is
   * always readable on arrival, whichever side you flew in from — and it stays
   * put while you move, so you can fly into it and read it like a page.
   */
  private placeBoard(node: AtlasNode | null) {
    const object = this.boardObject;
    if (!object) return;
    if (!node) {
      object.visible = false;
      this.boardPending = false;
      return;
    }
    /* Place it where you will be standing when the flight lands, not where you
       are standing now — otherwise the card is hung behind you on the way in. */
    const from = this.flight
      ? this.flight.to.clone()
      : this.camera.getWorldPosition(new THREE.Vector3());
    /* The axes you are looking along, pitch included, so the card sits in the
       lower left of the frame however far down you are angled at the star. */
    const orientation = this.rig.quaternion.clone().multiply(this.camera.quaternion);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(orientation);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(orientation);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(orientation);
    /* A phone is a narrow window, and its panel already covers the middle of it:
       a second copy of the same words behind that panel is not a board, it is a
       hidden duplicate. The card is for screens with room beside the node. */
    const narrow = this.camera.aspect < 1;
    if (narrow) {
      object.visible = false;
      this.boardPending = false;
      return;
    }
    const stop = from
      .clone()
      .addScaledVector(forward, 13)
      .addScaledVector(right, -3.3)
      .addScaledVector(up, -1);
    object.position.copy(stop);
    /* Show it when you arrive, not before: the flight comes in from behind and
       would otherwise be a wall of text flying past the camera. */
    this.boardPending = this.flight !== null;
    object.visible = !this.boardPending;
  }

  /** Fly to the board and fill the view with it: the same card, at 2D size. */
  readBoard() {
    if (!this.boardObject || !this.boardObject.visible) return;
    const board = this.boardObject.position.clone();
    const forward = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(this.boardObject.quaternion)
      .multiplyScalar(13);
    const stop = board.clone().add(forward);
    this.flight = { from: this.rig.position.clone(), to: stop, look: board, t: 0 };
    this.handlers.onStatus?.("Reading it up close — scroll inside the card, drag to look away.");
  }

  /* --------------------------------------------------------------- input */

  private bindEvents() {
    this.stage.addEventListener("pointerdown", this.onPointerDown);
    this.stage.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("resize", this.resize);
    this.stage.addEventListener("wheel", this.onWheel, { passive: false });
    this.stage.addEventListener("dblclick", this.onDoubleClick);
  }

  /**
   * Two clicks on the same star: in.
   *
   * The picking is the same code a single click uses, so the thing you hit is
   * the thing that opens, including the thumb-width fallback for a small star.
   * Panels keep their own double clicks, exactly as they keep their clicks.
   */
  private onDoubleClick = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest?.(".atlas-panel, .atlas-hud, .atlas-board")) return;
    const node = this.nodeAt(event.clientX, event.clientY);
    if (!node) return;
    this.select(node.id);
    this.handlers.onEnter?.(node);
  };

  private onPointerDown = (event: PointerEvent) => {
    /* A click inside a live page, or on a panel laid over the world, belongs to
       that panel — including a drag that is really a scroll. */
    if ((event.target as HTMLElement).closest?.(".atlas-panel, .atlas-hud, .atlas-board")) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.handlers.onInteract?.();
    if (this.pointers.size === 2) {
      /* Two fingers: pinch to dolly, and stop looking while they do it. */
      this.pinchDistance = this.pinchSpan();
      this.dragging = false;
      return;
    }
    this.dragging = true;
    this.dragDistance = 0;
    this.last = { x: event.clientX, y: event.clientY };
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
  };

  private pinchSpan() {
    const [a, b] = [...this.pointers.values()];
    if (!a || !b) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private onPointerMove = (event: PointerEvent) => {
    if (this.pointers.has(event.pointerId)) this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.pointers.size === 2) {
      const span = this.pinchSpan();
      if (this.pinchDistance > 0 && span > 0) {
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
        this.flight = null;
        this.rig.position.addScaledVector(forward, (span - this.pinchDistance) * 0.12);
        this.clampRig();
      }
      this.pinchDistance = span;
      return;
    }

    if (!this.dragging) {
      /* Desktop nicety: the pointer tells you what is under it before you click. */
      if (event.pointerType === "mouse" && this.handlers.onHover) {
        this.handlers.onHover(this.nodeAt(event.clientX, event.clientY));
      }
      return;
    }
    const dx = event.clientX - this.last.x;
    const dy = event.clientY - this.last.y;
    this.last = { x: event.clientX, y: event.clientY };
    this.dragDistance += Math.abs(dx) + Math.abs(dy);
    this.yaw -= dx * 0.0019 * this.lookSpeed;
    this.pitch = clamp(this.pitch - dy * 0.0016 * this.lookSpeed, -1.32, 1.32);
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);
  };

  /** The card under the pointer, if there is one. */
  private pageAt(clientX: number, clientY: number): string | null {
    if (!this.pageTargets.length) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.pageTargets.map((entry) => entry.mesh), false)[0];
    if (!hit) return null;
    return this.pageTargets.find((entry) => entry.mesh === hit.object)?.href ?? null;
  }

  /**
   * The node under the current raycast, if the ray is on one.
   *
   * This is the exact half of picking, factored out of `nodeAt` so a headset
   * can ask the same question from a controller instead of a pointer: the
   * raycast is exact in both cases, and what happens on a miss — a thumb's
   * width of screen on desktop, an angle of wobble in VR — belongs to the
   * caller, because a screen pixel and a pointing hand forgive differently.
   */
  private pickFromRay(): AtlasNode | null {
    const visible = this.pickables.filter((entry) => entry.mesh.visible);
    /* Two kinds of target: the sky's instance batches, whose hit says which
       instance rather than which object, and everything that is still its own
       object (the brief's cards, the city's blocks, the gallery's screens). */
    const targets: THREE.Object3D[] = visible
      .filter((entry) => !this.fieldIds.has(entry.node.id))
      .map((entry) => entry.mesh);
    if (this.sunField) for (const batch of this.sunField.meshes) targets.push(batch.mesh);
    const hit = this.raycaster.intersectObjects(targets, true)[0];
    if (hit && this.sunField && hit.object instanceof THREE.InstancedMesh) {
      const found = this.sunField.nodeAt(hit.object, hit.instanceId ?? -1);
      /* The instance's id is turned back into the node the space knows: a batch
         that is out of step with the registry would silently pick the wrong star,
         so the node is looked up by id rather than trusted by index. */
      const node = found ? this.atlas.nodes.find((entry) => entry.id === found.id) ?? null : null;
      if (node) return node;
    }
    if (hit) {
      const owner = visible.find((entry) => {
        let object: THREE.Object3D | null = hit.object;
        while (object) {
          if (object === entry.mesh) return true;
          object = object.parent;
        }
        return false;
      });
      if (owner) return owner.node;
    }
    return null;
  }

  /**
   * What was clicked.
   *
   * The raycast is exact, which is right for a big sun and wrong for everything
   * else: a two-unit star forty metres away is four pixels wide, and asking a
   * person to hit four pixels with a mouse — or a thumb — is asking them to miss.
   * So the geometry gets the first word, and if it misses, the nearest node
   * within a thumb's width on screen gets the click instead. That is why some of
   * the planets could not be clicked before.
   */
  private nodeAt(clientX: number, clientY: number): AtlasNode | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.pickFromRay() ?? this.nearestOnScreen(clientX, clientY, 20);
  }

  /**
   * The node closest to the pointer in two dimensions, within `tolerance` pixels
   * and in front of the camera. Distance in the world breaks the tie, so a star
   * behind another is not chosen over the one you can see.
   */
  private nearestOnScreen(clientX: number, clientY: number, tolerance: number): AtlasNode | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const projected = new THREE.Vector3();
    let best: { node: AtlasNode; pixels: number; depth: number } | null = null;
    for (const entry of this.pickables) {
      if (!entry.mesh.visible) continue;
      projected.set(...entry.node.position).project(this.camera);
      if (projected.z < -1 || projected.z > 1) continue;
      const x = rect.left + ((projected.x + 1) / 2) * rect.width;
      const y = rect.top + ((1 - projected.y) / 2) * rect.height;
      const pixels = Math.hypot(x - clientX, y - clientY);
      if (pixels > tolerance) continue;
      const depth = this.camera.position.distanceTo(projected.clone().setFromMatrixPosition(entry.mesh.matrixWorld));
      if (!best || pixels < best.pixels || (pixels === best.pixels && depth < best.depth)) {
        best = { node: entry.node, pixels, depth };
      }
    }
    return best?.node ?? null;
  }

  private onPointerUp = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    if (this.pointers.size < 2) this.pinchDistance = 0;
    const wasDragging = this.dragging;
    this.dragging = false;
    if (!wasDragging || this.dragDistance > 6) return;
    const inner = this.insideAt(event.clientX, event.clientY);
    if (inner) {
      window.open(inner, "_blank", "noopener,noreferrer");
      return;
    }
    const page = this.pageAt(event.clientX, event.clientY);
    if (page) {
      window.open(page, "_blank", "noopener,noreferrer");
      return;
    }
    const node = this.nodeAt(event.clientX, event.clientY);
    if (!node) {
      this.select(null);
      return;
    }
    /* A project is a door, not a card: one click steps inside its own space,
       alone. Everything else frames first, then dives on the second click. */
    if (node.kind === "project") {
      this.select(node.id);
      this.handlers.onEnter?.(node);
      return;
    }
    /* First click frames the star; clicking the same star again flies inside
       its corona, which is where the surface detail lives. */
    if (node.id === this.selected) this.diveTo(node.id);
    else this.flyTo(node);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && /input|textarea|select/i.test(target.tagName)) return;
    this.keys.add(event.key.toLowerCase());
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(event.key.toLowerCase())) event.preventDefault();
    if (event.key === "f" && this.selected) this.flyToId(this.selected);
    /* X switches between flying where you look and flying level. It is a mode, not
       a modifier, because a modifier you have to hold is a modifier you forget. */
    if (event.key.toLowerCase() === FLIGHT_KEYS.toggleAim) this.setFollowAim(!this.followAim);
    if (event.key === "Escape") {
      if (this.driving) this.drive(false);
      else if (this.inside) this.closeInside();
      else this.select(null);
    }
  };

  private onKeyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.key.toLowerCase());
  };

  private onWheel = (event: WheelEvent) => {
    const overBoard = (event.target as HTMLElement).closest?.(".atlas-board");
    if (overBoard) {
      /* Inside the card the wheel is the page's: scroll it, and zoom the card
         itself with the modifier, exactly like a 2D document. The scroll is done
         by hand because the card hangs in a transformed layer, and a browser
         will not always find the scroll chain through one. */
      event.preventDefault();
      if ((event.ctrlKey || event.metaKey) && this.boardObject) {
        const next = clamp(this.boardObject.scale.x * (event.deltaY < 0 ? 1.09 : 0.92), 0.008, 0.05);
        this.boardObject.scale.setScalar(next);
        return;
      }
      const scroller = overBoard.querySelector(".atlas-board-scroll");
      if (scroller) scroller.scrollTop += event.deltaY;
      return;
    }
    if ((event.target as HTMLElement).closest?.(".atlas-panel")) return;
    event.preventDefault();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
    const step = clamp(event.deltaY, -240, 240) * -0.06;
    this.flight = null;
    this.rig.position.addScaledVector(forward, step);
  };

  /* ------------------------------------------------------------ behaviour */

  select(id: string | null) {
    /* Leaving a site puts its plate back: the live page is a visit, not a
       conversion. Without this the panel would stay a frame for the rest of the
       session, and the picture of the page would be gone. */
    if (this.selected && this.selected !== id) this.restorePanel(this.selected);
    this.selected = id;
    const node = id ? this.atlas.nodes.find((entry) => entry.id === id) ?? null : null;
    this.setFocus(node);
    this.placeBoard(node);
    this.updateEdges();
    for (const entry of this.pickables) {
      const bright = !node || entry.node.id === node.id;
      if (entry.material) entry.material.opacity = bright ? 1 : 0.6;
      entry.fade?.(bright ? 1 : 0.5);
      if (entry.halo && entry.halo.material instanceof THREE.MeshBasicMaterial) {
        entry.halo.material.opacity = entry.node.id === node?.id ? 0.6 : 0;
      }
    }
    /* The sky's one ring follows the selection instead of a torus per star being
       lit and unlit. Its colour is the node's own, so the ring still reads as
       belonging to the star it circles. */
    if (this.haloRing) {
      const ringed = node && this.fieldIds.has(node.id) ? node : null;
      this.haloRing.visible = Boolean(ringed);
      if (ringed && this.haloRing.material instanceof THREE.MeshBasicMaterial) {
        this.haloRing.position.set(ringed.position[0], ringed.position[1], ringed.position[2]);
        this.haloRing.scale.setScalar(ringed.size * 1.34);
        this.haloRing.material.color.copy(this.fieldColours.get(ringed.id) ?? new THREE.Color(0xffffff));
        this.haloRing.material.opacity = 0.6;
      }
    }
    /* The CSS3D board is invisible inside a headset; in VR the selection is
       carried by a plane in the world instead (see refreshVrBoard). */
    this.refreshVrBoard(node);
    this.handlers.onSelect(node);
  }

  /** Thumbstick, buttons and anything else that is not a keyboard key. */
  setMoveInput(input: Partial<{ forward: number; strafe: number; lift: number; boost: boolean }>) {
    this.touch = { ...this.touch, ...input };
    if (input.forward || input.strafe || input.lift) {
      this.flight = null;
      this.handlers.onInteract?.();
    }
  }

  /**
   * The second stick. Kept as a held vector rather than a gesture so it can be
   * applied per frame at the same rate as a drag — a stick that only turned when
   * the finger moved would stall the moment you held it still.
   */
  /** How fast a drag or a stick turns you. 1 is the house rate. */
  setLookSpeed(speed: number) {
    this.lookSpeed = Math.max(0.2, Math.min(2.5, speed));
  }

  /** Turbo, latched: the button stays on until it is pressed again. */
  setBoost(on: boolean) {
    this.latchedBoost = on;
  }

  get boosting() {
    return this.keys.has("shift") || this.touch.boost || this.latchedBoost;
  }

  /** Which of the looks the room wears. Everything else stays put. */
  setTheme(theme: AtlasTheme) {
    const look = THEMES[theme] ?? THEMES.nebula;
    this.theme = theme;
    /* The glow multiplier is the bloom's now: one uniform's worth of light, the
       same for every star, and a look change re-multiplies the ones already faded. */
    this.bloomField?.setGlowScale(look.glow);
    this.edgeScale = look.edges;
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.setHex(look.fog.colour);
      this.scene.fog.near = look.fog.near;
      this.scene.fog.far = look.fog.far;
    }
    if (this.ambient) {
      this.ambient.color.setHex(look.ambient.colour);
      this.ambient.intensity = look.ambient.intensity;
    }
    if (this.keyLight) {
      this.keyLight.color.setHex(look.key.colour);
      this.keyLight.intensity = look.key.intensity;
    }
    if (this.coolLight) {
      this.coolLight.color.setHex(look.cool.colour);
      this.coolLight.intensity = look.cool.intensity;
    }
    if (this.grid) {
      const material = this.grid.material as THREE.LineBasicMaterial;
      material.color.setHex(look.grid.tint);
      material.opacity = look.grid.opacity;
      material.needsUpdate = true;
    }
    /* City is not a paint job: buildings are different objects, so the nodes are
       rebuilt. The selection is put back afterwards, with its cards and its
       streams, so a look change costs nothing but a frame. */
    const city = theme === "city";
    if (city !== this.city) {
      this.city = city;
      const keep = this.selected;
      this.clearNodes();
      this.buildNodes();
      this.select(keep);
      /* The gallery's live-page screens belong to a sky of suns: laid flat over a
         city they are a row of TVs on the pavement. */
      for (const panel of this.panels.values()) panel.style.display = city ? "none" : "";
      /* A sun can be entered; a block cannot be looked through. Coming into the
         city from inside one, the camera backs off to the skyline. */
      if (city && this.rig.position.length() < 110) {
        const centre = new THREE.Vector3(0, 10, 0);
        this.flight = {
          from: this.rig.position.clone(),
          to: new THREE.Vector3(0, 40, 134),
          look: centre,
          t: 0,
        };
      }
    }

    /* Heat and flat are the sun shader's own dials: a star, or a diagram. */
    const target = look.tint ? new THREE.Color(look.tint.colour) : null;
    this.sunField?.setLook({ heat: look.heat, flat: look.flat });
    for (const sun of this.suns) {
      const colour = sun.base.clone();
      if (target) colour.lerp(target, look.tint!.amount);
      this.sunField?.setColour(sun.id, colour);
      /* A tint is a new colour, and heat is re-decided next frame anyway: forget
         the remembered value so the highlight is written again. */
      sun.heat = -1;
    }
    for (const star of this.stars) {
      if (look.starTint === null) star.material.color.setHex(star.colour);
      else star.material.color.setHex(look.starTint);
    }
  }

  get currentTheme() {
    return this.theme;
  }

  setLookInput(input: { x?: number; y?: number }) {
    this.look = { x: input.x ?? this.look.x, y: input.y ?? this.look.y };
    if (this.look.x || this.look.y) {
      this.flight = null;
      this.handlers.onInteract?.();
    }
  }

  /**
   * Hang a set of holograms in an arc in front of wherever the visitor is looking.
   *
   * They are placed relative to the *camera*, not the world, because the point of
   * a hologram is that it is in front of you: a plate you have to go looking for
   * is a signpost, and the space already has those.
   */
  setHolograms(entries: HologramEntry[]) {
    this.clearHolograms();
    if (!entries.length) return;
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.rig.quaternion);
    const shown = entries.slice(0, 9);
    const spread = 5.4;
    shown.forEach((entry, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const base = this.rig.position.clone()
        .addScaledVector(forward, 9.5 + row * 0.4)
        .addScaledVector(right, (column - 1) * spread)
        .add(new THREE.Vector3(0, 1.1 - row * 1.55, 0));
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: hologramTexture(entry, entry.accent ?? "#7dd3fc"),
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: true,
        })
      );
      sprite.position.copy(base);
      sprite.scale.set(5.4, 2.9, 1);
      this.scene.add(sprite);
      this.holograms.push({ sprite, base, phase: index * 0.7 });
    });
  }

  /**
   * Stand the chalkboard in the room, in front of wherever the visitor is.
   *
   * Placed once, where you are looking, and then part of the world: turn around
   * and it is behind you, fly away and it is smaller. That is what makes it a
   * thing in the space rather than a HUD — and it is why it is only placed when
   * asked for, since a board you did not ask for is furniture in your way.
   */
  setChalkboard(board: Chalkboard, size = { width: 34, height: 19 }) {
    this.clearChalkboard();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
    forward.y = 0;
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
    forward.normalize();
    const at = this.rig.position.clone().addScaledVector(forward, 30);
    at.y = Math.max(6, this.rig.position.y + 2.5);

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size.width, size.height),
      new THREE.MeshBasicMaterial({ map: chalkboardTexture(board), side: THREE.DoubleSide, transparent: true })
    );
    mesh.position.copy(at);
    /* Facing back at the visitor, which is the only way a board is readable. */
    mesh.lookAt(this.rig.position.x, at.y, this.rig.position.z);
    this.scene.add(mesh);
    this.chalkboard = mesh;
  }

  clearChalkboard() {
    if (!this.chalkboard) return;
    this.scene.remove(this.chalkboard);
    const material = this.chalkboard.material as THREE.MeshBasicMaterial;
    material.map?.dispose();
    material.dispose();
    this.chalkboard.geometry.dispose();
    this.chalkboard = null;
  }

  /** Where the board stands, so a control can fly to it. */
  chalkboardAt(): THREE.Vector3 | null {
    return this.chalkboard ? this.chalkboard.position.clone() : null;
  }

  /**
   * Hang the blueprint.
   *
   * The Blueprint chip used to be a light: cyan grid, same stars. This is the other
   * thing — the sheet from `blueprint.ts`, printed at 2048×2896 and hung 26 m ahead
   * of you at the A-series proportion, with the sky's own labels switched off so the
   * drawing is what there is to read. Coming out of Blueprint takes the sheet down
   * and puts the labels back, so the two looks are two rooms rather than a filter.
   */
  setBlueprint(sheet: BlueprintSheet) {
    this.clearBlueprint();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
    forward.y = 0;
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
    forward.normalize();
    const height = 30;
    const width = height * (sheet.width / sheet.height);
    const at = this.rig.position.clone().addScaledVector(forward, 26);
    at.y = Math.max(height / 2 + 4, this.rig.position.y + 1);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: blueprintTexture(sheet), side: THREE.DoubleSide }),
    );
    mesh.position.copy(at);
    mesh.lookAt(this.rig.position.x, at.y, this.rig.position.z);
    this.scene.add(mesh);
    this.blueprint = mesh;
  }

  clearBlueprint() {
    if (!this.blueprint) return;
    this.scene.remove(this.blueprint);
    const material = this.blueprint.material as THREE.MeshBasicMaterial;
    material.map?.dispose();
    material.dispose();
    this.blueprint.geometry.dispose();
    this.blueprint = null;
  }

  blueprintAt(): THREE.Vector3 | null {
    return this.blueprint ? this.blueprint.position.clone() : null;
  }

  /**
   * The car, parked.
   *
   * A real `.gltf` — the Kenney Car Kit's saloon, CC0, 143 KB, no textures — put on
   * the ground a few metres to the right of where you are standing, nose turned
   * three quarters towards you. It is a file loaded by three's own loader, so what
   * you walk round is the model: no shape is invented here, and if the file cannot
   * be read the space says so instead of putting a box on the tarmac.
   */
  async setCar(): Promise<{ ok: boolean; because?: string }> {
    this.clearCar();
    try {
      const gltf = await new GLTFLoader().loadAsync(CAR.gltf);
      const model = gltf.scene;
      model.scale.setScalar(CAR_PLACEMENT.atlas.scale);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
      forward.y = 0;
      if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
      forward.normalize();
      const right = new THREE.Vector3(forward.z, 0, -forward.x);
      const at = this.rig.position
        .clone()
        .addScaledVector(forward, CAR_PLACEMENT.atlas.z)
        .addScaledVector(right, CAR_PLACEMENT.atlas.x);
      at.y = 0;
      model.position.copy(at);
      model.rotation.y = CAR_PLACEMENT.atlas.turn;
      this.scene.add(model);
      this.carModel = model;
      return { ok: true };
    } catch (error) {
      return { ok: false, because: (error as Error).message };
    }
  }

  clearCar() {
    if (!this.carModel) return;
    this.scene.remove(this.carModel);
    this.carModel.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[];
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material.dispose();
      }
    });
    this.carModel = null;
  }

  /** Where the car is parked, so a control can go and look at it. */
  carAt(): THREE.Vector3 | null {
    return this.carModel ? this.carModel.position.clone() : null;
  }

  /**
   * Set the name budget from `atlasLegibility.ts`.
   *
   * An empty list means "no names at all"; `null` restores the room as it was.
   * The stars are untouched — a star without a name is still a star you can fly
   * at and click, which is the whole point of calming the sky rather than
   * emptying it.
   */
  setNamed(ids: string[] | null) {
    this.calm = ids ? new Set(ids) : null;
  }

  /**
   * Hang a sheet of what a node holds over the node itself.
   *
   * Used for the few things big enough to be worth glass — a project with its
   * pages, a pack with its parts — so the room says *what* a thing is, not only
   * that it is there. Position is the node's own, so the sheet moves with the
   * ring rather than with your head, unlike the reading holograms in front of you.
   */
  setNodeSheets(entries: { id: string; title: string; sub?: string; tag?: string; accent?: string }[]) {
    this.clearNodeSheets();
    entries.forEach((entry, index) => {
      const node = this.atlas.nodes.find((candidate) => candidate.id === entry.id);
      if (!node) return;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: hologramTexture(entry, entry.accent ?? "#7dd3fc"),
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: true,
        })
      );
      const base = new THREE.Vector3(node.position[0], node.position[1] + node.size * 2 + 2.6, node.position[2]);
      sprite.position.copy(base);
      sprite.scale.set(6, 3.2, 1);
      this.scene.add(sprite);
      this.nodeSheets.push({ sprite, base, phase: index * 0.9 });
    });
  }

  clearNodeSheets() {
    for (const entry of this.nodeSheets) {
      this.scene.remove(entry.sprite);
      (entry.sprite.material as THREE.SpriteMaterial).map?.dispose();
      (entry.sprite.material as THREE.SpriteMaterial).dispose();
    }
    this.nodeSheets = [];
  }

  clearHolograms() {
    for (const entry of this.holograms) {
      this.scene.remove(entry.sprite);
      (entry.sprite.material as THREE.SpriteMaterial).map?.dispose();
      (entry.sprite.material as THREE.SpriteMaterial).dispose();
    }
    this.holograms = [];
  }

  /**
   * Hang a browser window for each homepage over the thing it is a picture of.
   *
   * The window's chrome — dots and address bar — is drawn here and the screenshot
   * is drawn into the window under it, so the render reads as a page in a browser
   * rather than a floating picture. A screenshot is a *render* from a service that keeps a headless browser, so it
   * arrives late, it may never arrive, and it is a day old at best. Each plate is
   * therefore born with its own address on it: a picture with no address is a
   * picture you cannot check, and a blank plate that says which page it is waiting
   * for is more honest than a broken texture. They are sprites, so they face you
   * from wherever you stand — a plate you have to walk behind is a plate you read
   * once.
   */
  setShots(entries: { label: string; shot: string; url: string; position: [number, number, number] }[]) {
    this.clearShots();
    if (!entries.length) return;
    for (const entry of entries) {
      const width = 16;
      const height = width * (800 / 1200);
      const material = new THREE.SpriteMaterial({
        map: blankPlate(entry.url),
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.set(entry.position[0], entry.position[1] + height / 2 + 5, entry.position[2]);
      sprite.scale.set(width, height, 1);
      sprite.userData.label = entry.label;
      this.scene.add(sprite);
      this.shots.push(sprite);

      /* Drawn into the window rather than used raw: the chrome stays on top of
         the render whatever the render itself looks like. A renderer that refuses
         leaves the window as it was born — chrome, address, and loading. */
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (!this.shots.includes(sprite)) return;
        const texture = browserWindowTexture(entry.url, image);
        material.map?.dispose();
        material.map = texture;
        material.needsUpdate = true;
      };
      image.onerror = () => undefined;
      image.src = entry.shot;
    }
  }

  private clearPartObjects() {
    for (const entry of this.partObjects) {
      this.scene.remove(entry.object);
      entry.object.traverse((child) => {
        const mesh = child as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.MeshStandardMaterial | undefined;
        material?.dispose?.();
      });
    }
    this.partObjects = [];
  }

  clearShots() {
    for (const sprite of this.shots) {
      this.scene.remove(sprite);
      const material = sprite.material as THREE.SpriteMaterial;
      material.map?.dispose();
      material.dispose();
    }
    this.shots = [];
  }

  shotCount(): number {
    return this.shots.length;
  }

  /** The number of holograms currently hanging, so the HUD can say something true. */
  hologramCount(): number {
    return this.holograms.length;
  }

  /** Pulse a set of nodes — used when a search result should be findable in the dark. */
  highlightNodes(ids: string[]) {
    this.highlight = new Set(ids);
    this.highlightUntil = performance.now() + 6000;
  }

  clearHighlight() {
    this.highlight.clear();
    this.highlightUntil = 0;
  }

  /** Where the visitor is, so the space can be resumed rather than restarted. */
  getPose(): [number, number, number] {
    return [this.rig.position.x, this.rig.position.y, this.rig.position.z];
  }

  stopFlight() {
    this.flight = null;
  }

  /** Put a live page inside its gallery panel. The click has to come from real
   * DOM outside the 3D layer: Chromium does not hit-test CSS3D content. */
  /**
   * Open a node's insides **in the space** — the Atlas version, not the overlay.
   *
   * The page you land on hangs in the middle as the real page (fetched through
   * `/api/site?page=`, so a site that refuses framing still shows up); its other
   * pages are planets on a ring around it, each with its name under it; and every
   * link read off the landing page is drawn as a stream running from the page it
   * is on to the page it points at. That is the site at work: what it is, what it
   * leads to, and which way the traffic goes.
   */
  openInside(id: string) {
    const node = this.atlas.nodes.find((entry) => entry.id === id);
    if (!node) return;
    const pages = node.pages ?? [];
    if (!pages.length) {
      this.handlers.onStatus(`${node.label} has nothing recorded inside it.`);
      return;
    }
    this.closeInside(false);
    /* The pills the selection draws are the same pages at a smaller scale: two
       rings of the same thing at once is a mess, so the inside view replaces
       them while it is open. */
    this.focusId = null;
    this.clearFocus();
    /* The other stars' plate panels belong to the room outside; standing inside
       one node with six strangers' panels across the view is not a room. */
    this.scene.traverse((object) => {
      const element = (object as CSS3DObject).element as HTMLElement | undefined;
      if (element?.classList?.contains("atlas-panel")) object.visible = false;
    });

    const origin = new THREE.Vector3(...node.position);
    /* The parts, as holograms: what a project is made of stands in the room with
       it, rather than only in the panel. Everything else inside is a page; these
       are the pieces of the thing the pages are built from. */
    const group = new THREE.Group();
    const targets: { mesh: THREE.Mesh; href: string }[] = [];
    const curves: THREE.QuadraticBezierCurve3[] = [];
    const radius = clamp(20 + pages.length * 2.4, 26, 40);
    const label = (text: string, position: THREE.Vector3, accent: boolean) => {
      const element = document.createElement("div");
      element.className = accent ? "atlas-inside-label is-accent" : "atlas-inside-label";
      element.textContent = text;
      const object = new CSS3DObject(element);
      object.position.copy(position);
      object.scale.setScalar(0.03);
      this.scene.add(object);
      this.inside?.labels.push(object);
      return object;
    };
    const at = new Map<string, THREE.Vector3>();

    /* The parts, as things. A coin is money, a grid is the diary, a blade is a
       page, a box is the catalogue — landed on the floor around the node, each
       with its own name underneath, so the room says what it is made of before
       you read a single label. */
    const parts: { group: string; label: string; note?: string }[] =
      node.parts ?? (node.modules ?? []).map((module) => ({ group: "Inside it", label: module }));
    if (parts.length) {
      const shown = parts.slice(0, 10);
      const span = Math.min(Math.PI * 1.1, 0.42 * shown.length);
      const accent = new THREE.Color(kindColour[node.kind]);
      shown.forEach((part, index) => {
        const angle = shown.length === 1 ? 0 : -span / 2 + (span * index) / (shown.length - 1);
        const shape = partShape(part);
        const object = partThing(shape, accent);
        const base = new THREE.Vector3(
          origin.x + Math.sin(angle) * 17,
          origin.y - 7,
          origin.z + Math.cos(angle) * 17
        );
        object.position.copy(base);
        object.lookAt(origin.x, base.y, origin.z);
        object.scale.setScalar(shape === "blade" ? 1.15 : 1);
        this.scene.add(object);
        this.partObjects.push({ object, base, phase: index * 0.7 });
        label(part.label, base.clone().add(new THREE.Vector3(0, -1.9, 0)), false);
      });
    }

        /* The landing page is the middle: it is what the star *is*. */
    const landing = pages[0]!;
    const landingColour = new THREE.Color(kindColour[node.kind]);
    const heart = new THREE.Mesh(sphereFor(node.size * 1.5, 48, 34), sunMaterial(landingColour, 3.7));
    heart.position.copy(origin);
    group.add(heart);
    const heartCrown = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTexture(),
        color: landingColour.clone().lerp(new THREE.Color(0xffffff), 0.4),
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        fog: false,
      })
    );
    heartCrown.renderOrder = 3;
    heartCrown.scale.setScalar(node.size * 7);
    heartCrown.position.copy(origin);
    group.add(heartCrown);
    /* The middle star carries the landing page's own name, in the same orange
       the HUD uses for "this is the page you would see first". */
    at.set(landing.href, origin);
    const landingPlane = new THREE.Mesh(new THREE.PlaneGeometry(node.size * 3.4, node.size * 3.4), new THREE.MeshBasicMaterial({ visible: false }));
    landingPlane.position.copy(origin);
    group.add(landingPlane);
    targets.push({ mesh: landingPlane, href: landing.href });

    pages.slice(1).forEach((page, index) => {
      const total = Math.max(pages.length - 1, 1);
      /* The ring stands up, facing the way you arrive: a halo of pages around
         the landing page, not a flat orbit that would sit in the gallery row
         and be mistaken for the neighbouring sites. */
      const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
      const position = new THREE.Vector3(
        origin.x + Math.cos(angle) * radius,
        origin.y + Math.sin(angle) * radius + 2,
        origin.z + 14 + Math.sin(angle * 2) * 3
      );
      at.set(page.href, position);
      const planet = new THREE.Mesh(sphereFor(1.9, 32, 22), sunMaterial(new THREE.Color(kindColour[node.kind]), index * 1.7));
      planet.position.copy(position);
      group.add(planet);
      const planetaryGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTexture(),
          color: new THREE.Color(kindColour[node.kind]).lerp(new THREE.Color(0xffffff), 0.5),
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          fog: false,
        })
      );
      planetaryGlow.renderOrder = 3;
      planetaryGlow.position.copy(position);
      planetaryGlow.scale.setScalar(9);
      group.add(planetaryGlow);
      label(page.label, position.clone().add(new THREE.Vector3(0, -3.6, 0)), false);
      const reach = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ visible: false }));
      reach.position.copy(position);
      group.add(reach);
      targets.push({ mesh: reach, href: page.href });

      /* The record says these pages belong together; the stream between the
         middle and each of them is that claim, drawn. */
      const curve = new THREE.QuadraticBezierCurve3(
        origin.clone(),
        new THREE.Vector3().lerpVectors(origin, position, 0.5).add(new THREE.Vector3(0, 0, 14)),
        position.clone()
      );
      curves.push(curve);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(28)),
        new THREE.LineBasicMaterial({ color: 0x9fd7ff, transparent: true, opacity: 0.4, depthWrite: false })
      );
      group.add(line);
    });

    /* And what the star is wired to in the Atlas itself: its neighbours on an
       outer ring, each joined by the pathway that already exists between them.
       A site is not only its pages; it is the project it was built for, the
       modules it runs on, the work it belongs to. Those are the connections. */
    const neighbours = [
      ...new Set(
        this.edgeLines
          .filter((edge) => edge.from === id || edge.to === id)
          .map((edge) => (edge.from === id ? edge.to : edge.from))
      ),
    ]
      .map((other) => this.atlas.nodes.find((entry) => entry.id === other))
      .filter((other): other is AtlasNode => Boolean(other))
      .slice(0, 7);
    neighbours.forEach((other, index) => {
      const angle = (index / Math.max(neighbours.length, 1)) * Math.PI * 2 - Math.PI / 2 + 0.3;
      const far = radius * 1.5;
      const position = new THREE.Vector3(
        origin.x + Math.cos(angle) * far,
        origin.y - 14 + Math.sin(index * 1.9) * 3,
        origin.z + Math.sin(angle) * far
      );
      const star = new THREE.Mesh(
        sphereFor(1.5, 26, 18),
        sunMaterial(new THREE.Color(kindColour[other.kind]), index * 0.9)
      );
      star.position.copy(position);
      group.add(star);
      const neighbourGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTexture(),
          color: new THREE.Color(kindColour[other.kind]),
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          fog: false,
        })
      );
      neighbourGlow.renderOrder = 3;
      neighbourGlow.position.copy(position);
      neighbourGlow.scale.setScalar(8);
      group.add(neighbourGlow);
      const caption = labelSprite(other.label, { size: 30, max: 26, colour: "#cfd9ff", weight: 700 });
      caption.position.copy(position).add(new THREE.Vector3(0, -3.2, 0));
      group.add(caption);
      const curve = new THREE.QuadraticBezierCurve3(
        origin.clone(),
        new THREE.Vector3().lerpVectors(origin, position, 0.5).setY(Math.max(origin.y, position.y) + 5),
        position.clone()
      );
      curves.push(curve);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
        new THREE.LineBasicMaterial({ color: 0x8c5bff, transparent: true, opacity: 0.35, depthWrite: false })
      );
      group.add(line);
    });

    this.scene.add(group);
    this.inside = { id, group, targets, curves, stream: null, panel: null, links: 0, drawn: new Set(), labels: [] };
    label(landing.label, origin.clone().add(new THREE.Vector3(0, -node.size * 2.8, 0)), true);

    /* The landing page itself, hanging above the middle — in its own browser
       window, chrome and all, so it reads as a page you could open. */
    const frame = document.createElement("div");
    frame.className = "atlas-inside-page";
    const chrome = document.createElement("div");
    chrome.className = "bw-chrome";
    chrome.innerHTML = `<span class="bw-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="bw-address">🔒 ${escapeHtml(landing.href.replace(/^https?:\/\//, ""))}</span><span class="bw-live">LIVE</span>`;
    frame.appendChild(chrome);
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.setAttribute("title", `${node.label}, the page itself`);
    frame.appendChild(iframe);
    const object = new CSS3DObject(frame);
    object.position.copy(origin).add(new THREE.Vector3(0, radius + node.size * 2.2, 26));
    object.scale.setScalar(0.038);
    this.scene.add(object);
    this.inside.panel = object;
    void fetch(`/api/site?page=${encodeURIComponent(landing.href)}`)
      .then((response) => (response.ok ? response.text() : null))
      .then((html) => {
        if (!html || !this.inside || this.inside.id !== id) return;
        iframe.srcdoc = html;
        frame.dataset.ready = "1";
      })
      .catch(() => {
        /* A page that will not be read leaves the frame empty rather than lying
           about it: the label under the middle star already names the page. */
      });

    this.rebuildInsideStream();

    /* Now the links, read off the pages themselves. */
    void this.readInsideLinks(id, pages.slice(0, 5).map((page) => page.href), at);

    /* The camera: stand back far enough to hold the ring and the panel above it. */
    const stop = origin.clone().add(new THREE.Vector3(0, radius * 0.7, radius * 3.05 + 42));
    this.flight = { from: this.rig.position.clone(), to: stop, look: origin.clone().add(new THREE.Vector3(0, radius * 0.5, 12)), t: 0 };
    this.handlers.onInside?.(node);
    this.handlers.onStatus(`${node.label}: open in the space — ${pages.length} pages, its landing page hanging above them.`);
  }

  /** Read each page's links and draw the ones that end on a page we have. */
  private async readInsideLinks(id: string, hrefs: string[], at: Map<string, THREE.Vector3>) {
    for (const href of hrefs) {
      let links: { label: string; href: string }[] = [];
      try {
        const response = await fetch("/api/site", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ url: href, links: true }),
        });
        const body = (await response.json()) as { ok?: boolean; links?: { label: string; href: string }[] };
        if (body.ok && Array.isArray(body.links)) links = body.links;
      } catch {
        links = [];
      }
      if (!this.inside || this.inside.id !== id) return;
      const from = at.get(href);
      if (!from) continue;
      for (const link of links) {
        const to = at.get(link.href);
        if (!to || to === from) continue;
        if (this.inside.drawn.has(`${href}>${link.href}`)) continue;
        this.inside.drawn.add(`${href}>${link.href}`);
        const curve = new THREE.QuadraticBezierCurve3(
          from.clone(),
          new THREE.Vector3().lerpVectors(from, to, 0.5).setY(Math.max(from.y, to.y) + 10),
          to.clone()
        );
        this.inside.curves.push(curve);
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(26)),
          new THREE.LineBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: 0.6, depthWrite: false })
        );
        this.inside.group.add(line);
        this.inside.links += 1;
      }
      this.rebuildInsideStream();
    }
    if (this.inside) {
      this.handlers.onStatus(
        this.inside.links
          ? `${this.inside.links} links read off the pages, running as streams.`
          : "None of those pages linked to another page in this ring."
      );
    }
  }

  private rebuildInsideStream() {
    if (!this.inside) return;
    if (this.inside.stream) {
      this.scene.remove(this.inside.stream.points);
      this.inside.stream.points.geometry.dispose();
      (this.inside.stream.points.material as THREE.Material).dispose();
      this.inside.stream = null;
    }
    const curves = this.inside.curves;
    if (!curves.length) return;
    const perCurve = 4;
    const count = curves.length * perCurve;
    const positions = new Float32Array(count * 3);
    const ata: number[] = [];
    for (let index = 0; index < count; index += 1) ata.push((index % perCurve) / perCurve + Math.random() * 0.05);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        map: speckTexture(),
        color: 0xd8f6ff,
        alphaTest: 0.05,
        size: 1.7,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    );
    this.scene.add(points);
    this.inside.stream = { points, at: ata, curves };
  }

  closeInside(notify = true) {
    if (!this.inside) return;
    this.clearHolograms();
    this.clearPartObjects();
    this.scene.remove(this.inside.group);
    this.inside.group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material?.dispose?.();
    });
    for (const entry of this.inside.labels) {
      entry.element.remove();
      this.scene.remove(entry);
    }
    if (this.inside.panel) {
      this.inside.panel.element.remove();
      this.scene.remove(this.inside.panel);
    }
    if (this.inside.stream) {
      this.scene.remove(this.inside.stream.points);
      this.inside.stream.points.geometry.dispose();
      (this.inside.stream.points.material as THREE.Material).dispose();
    }
    this.inside = null;
    this.scene.traverse((object) => {
      const element = (object as CSS3DObject).element as HTMLElement | undefined;
      if (element?.classList?.contains("atlas-panel")) object.visible = true;
    });
    if (notify) this.handlers.onInside?.(null);
  }

  /** The page under the pointer, in a node that is open in the space. */
  private insideAt(clientX: number, clientY: number): string | null {
    if (!this.inside?.targets.length) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.inside.targets.map((entry) => entry.mesh), false)[0];
    if (!hit) return null;
    return this.inside.targets.find((entry) => entry.mesh === hit.object)?.href ?? null;
  }

  loadSite(id: string): boolean {
    const panel = this.panels.get(id);
    const node = this.atlas.nodes.find((entry) => entry.id === id);
    if (!panel || !node?.href) return false;
    const body = panel.querySelector<HTMLElement>(".atlas-panel-body");
    if (!body) return false;
    /* Keep the face we had — the plate, its funnel, its caption — so the live
       page is something you can step out of rather than a one-way door. */
    if (body.dataset.live !== "true") this.panelFaces.set(id, body.innerHTML);
    body.dataset.live = "true";
    body.innerHTML = `
      <div class="atlas-panel-live">
        <iframe src="${escapeHtml(node.href)}" title="${escapeHtml(node.label)}" loading="lazy" referrerpolicy="no-referrer"></iframe>
      </div>
      <div class="atlas-panel-live-side">
        <p class="eyebrow">Live page</p>
        <p class="atlas-panel-note">If this is empty it is not a fault in this space: many sites send <code>X-Frame-Options</code> and refuse to be framed by another domain. The tab link is the way in. Nothing here is proxied or scraped.</p>
        <button type="button" class="btn ghost atlas-panel-back">Show the plate again</button>
      </div>`;
    const back = body.querySelector(".atlas-panel-back");
    back?.addEventListener("click", () => this.restorePanel(id));
    this.handlers.onStatus(`${node.label}: live page requested. If the frame stays blank, the site refuses to be framed.`);
    return true;
  }

  /** Close the live page and put the plate back: the panel's own face. */
  restorePanel(id: string) {
    const panel = this.panels.get(id);
    const body = panel?.querySelector<HTMLElement>(".atlas-panel-body");
    const face = this.panelFaces.get(id);
    if (!body || !face) return;
    body.innerHTML = face;
    delete body.dataset.live;
    this.handlers.onStatus("Back to the plate.");
  }

  flyToId(id: string) {
    const node = this.atlas.nodes.find((entry) => entry.id === id);
    if (!node) return;
    this.flyTo(node);
  }

  /**
   * Fly inside the corona. Close enough that the sun fills the view and you can
   * see the granulation move, not so close that the surface clips the near
   * plane. A site opens its live preview on the way in; that is the only node
   * kind with a page to show.
   */
  diveTo(id: string) {
    const node = this.atlas.nodes.find((entry) => entry.id === id);
    if (!node) return;
    const target = new THREE.Vector3(...node.position);
    const direction = new THREE.Vector3().subVectors(this.rig.position, target);
    if (direction.lengthSq() < 0.01) direction.set(0, 0.25, 1);
    direction.normalize();
    const distance = Math.max(node.size * (node.kind === "site" ? 5.2 : 3.7), 9);
    const stop = target.clone().addScaledVector(direction, distance);
    /* Stay above the grid, and look slightly down on the star rather than
       dead-level with its equator. */
    stop.y = Math.max(stop.y, target.y + node.size * 0.35);
    this.flight = { from: this.rig.position.clone(), to: stop, look: target, t: 0 };
    this.select(node.id);
    if (node.kind === "site") this.loadSite(node.id);
    this.handlers.onStatus(
      node.kind === "site"
        ? `${node.label}: up close, with its page requested.`
        : `${node.label}: up close.`
    );
  }

  flyTo(node: AtlasNode) {
    const target = new THREE.Vector3(...node.position);
    const direction = new THREE.Vector3().subVectors(this.rig.position, target).normalize();
    if (direction.lengthSq() < 0.01) direction.set(0, 0.2, 1).normalize();
    /* A node with pages is a room: stand back far enough that the ring of cards
       it opens around itself is in the frame, not just the star at the middle. */
    const ring = node.pages?.length ? clamp(22 + node.pages.length * 3.6, 28, 56) : 0;
    const stop =
      node.kind === "site"
        ? new THREE.Vector3(target.x, target.y, target.z - 20)
        : target.clone().addScaledVector(direction, Math.max(node.kind === "brief" ? 12 : 17, Math.round(ring * 1.1)));
    stop.y = node.kind === "site" ? target.y : Math.max(6, target.y + 4);
    this.flight = { from: this.rig.position.clone(), to: stop, look: target, t: 0 };
    this.select(node.id);
  }

  focusDistrict(centre: [number, number, number], distance = 46) {
    const target = new THREE.Vector3(...centre);
    const stop = target.clone().add(new THREE.Vector3(0, 8, distance));
    this.flight = { from: this.rig.position.clone(), to: stop, look: target, t: 0 };
  }

  /**
   * What the space is fed by, drawn in the space.
   *
   * A ring of beacons above the hub: the Studio's own inventory, the sites and
   * their pages, GitHub, Anything, Vercel. Green answered, red did not, and the
   * name under each carries the count or the reason. The HUD says the same thing
   * in a sentence; this says it where you are standing.
   */
  setSources(sources: { id: string; label: string; ok: boolean; note: string; count?: number }[]) {
    if (this.worldGroup) {
      this.scene.remove(this.worldGroup);
      this.worldGroup.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material?.dispose?.();
      });
      this.worldGroup = null;
    }
    if (!sources.length) return;
    const group = new THREE.Group();
    const hub = this.atlas.districts.find((district) => district.id === "library")?.centre ?? [0, 0, 0];
    const centre = new THREE.Vector3(hub[0], hub[1] + 26, hub[2]);
    const radius = 58;
    const good = new THREE.Color(0x5ef0c0);
    const bad = new THREE.Color(0xff7a6b);
    sources.forEach((source, index) => {
      const angle = (index / sources.length) * Math.PI * 2 + Math.PI / 2;
      const colour = source.ok ? good : bad;
      const position = new THREE.Vector3(
        centre.x + Math.cos(angle) * radius,
        centre.y + 14 + Math.sin(index * 1.3) * 3,
        centre.z + Math.sin(angle) * radius
      );
      const planet = new THREE.Mesh(sphereFor(1.6, 24, 16), sunMaterial(colour, index * 1.9));
      planet.position.copy(position);
      group.add(planet);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTexture(),
          color: colour,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          fog: false,
        })
      );
      halo.renderOrder = 3;
      halo.position.copy(position);
      halo.scale.setScalar(9);
      group.add(halo);
      const caption = labelSprite(
        `${source.label}${source.ok && typeof source.count === "number" ? ` · ${source.count}` : ""}`,
        { size: 40, max: 26, weight: 700, colour: source.ok ? "#c7ffe9" : "#ffd9d3" }
      );
      /* Bigger than a node's own name: five beacons are read from across the
         room, where a star's label is read from a few paces away. */
      caption.scale.multiplyScalar(2.3);
      caption.position.copy(position).add(new THREE.Vector3(0, -4.2, 0));
      group.add(caption);
      /* A spoke back to the middle: the beacons are a ring around the world,
         not five things stranded in the dark. */
      const spoke = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([position.clone(), centre.clone()]),
        new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity: 0.16, depthWrite: false })
      );
      group.add(spoke);
    });
    this.scene.add(group);
    this.worldGroup = group;
  }

  setFilter(kind: NodeKind | "all") {
    for (const entry of this.pickables) {
      const visible = kind === "all" || entry.node.kind === kind;
      entry.mesh.visible = visible;
      /* An instance has no `visible`, so the body is scaled out of sight instead:
         a district that is filtered must vanish, not linger as an unlabelled sun. */
      if (this.fieldIds.has(entry.node.id)) {
        this.sunField?.setHidden(entry.node.id, !visible);
        this.bloomField?.setHidden(entry.node.id, !visible);
      }
    }
    for (const label of this.labels) {
      label.sprite.visible = kind === "all" || label.kind === kind;
    }
    for (const card of this.cards) card.sprite.visible = kind === "all" || kind === "brief";
    this.updateEdges();
  }

  /**
   * Enter the space in a headset (Meta Quest-class WebXR).
   *
   * The session is requested with a floor and hands where the hardware offers
   * them, and the reference space is pinned to `local-floor` before the
   * session starts — that is the space in which the wearer's feet are the
   * origin, which is what makes the rig's position a place instead of an
   * offset. Where a floor is on offer it is used; where it is not, three
   * falls back to a head-relative space and the space still opens. Either
   * way the staging below is the same.
   *
   * Returns false — and says why, in the status line — when no headset is
   * reachable from this browser. A browser without WebXR never gets here:
   * the button that calls this is disabled until support is proven.
   */
  async enterVR(): Promise<boolean> {
    const xr = (navigator as Navigator & { xr?: XRSystem }).xr;
    /* Already presenting is not a failure — the wearer is in, and the button
       behind them cannot be reached. Silence is correct there. */
    if (this.renderer.xr.isPresenting) return false;
    if (!xr) {
      this.handlers.onStatus("This browser has no WebXR \u2014 open the Studio in the Quest browser to enter in a headset.");
      return false;
    }
    let supported = false;
    try {
      supported = await xr.isSessionSupported("immersive-vr");
    } catch {
      supported = false;
    }
    if (!supported) {
      this.handlers.onStatus("No headset is connected to this browser \u2014 put the Quest on, open the Studio there, and the button lights up.");
      return false;
    }
    let session: XRSession | null = null;
    try {
      this.renderer.xr.setReferenceSpaceType("local-floor");
      /* A slightly reduced framebuffer is the difference between a steady
         72Hz and reprojection judder on Quest-class panels; the wearer
         reads judder as the two eyes disagreeing. Restored on session end. */
      this.renderer.xr.setFramebufferScaleFactor(0.85);
      session = await xr.requestSession("immersive-vr", {
        optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"],
      });
      await this.renderer.xr.setSession(session);
    } catch (problem) {
      /* A granted session whose handover failed is still a session: it must
         be ended by hand or the headset stays parked in an app with no
         renderer attached. */
      void session?.end().catch(() => undefined);
      this.handlers.onStatus(
        problem instanceof Error
          ? `The headset session did not start: ${problem.message}`
          : "The headset session did not start."
      );
      return false;
    }
    if (!this.xrBuilt) this.buildXRDevices();
    return true;
  }

  /**
   * The sessionstart half of entering: remember where the screen was, then
   * stand somewhere worth standing. The desktop arrival viewpoint is reused
   * deliberately — a headset's first sight of the space should be the same
   * composed view, not wherever a wander happened to end.
   */
  private onXRSessionStart() {
    this.presenting = true;
    this.cssHost.style.display = "none";
    this.host.classList.add("is-vr");
    /* Desktop fog is tuned for a screen: at headset spawn distances it
       eats exactly the labels and suns the wearer came to read. Push it
       far out for the session; the screen gets its fog back on exit. */
    if (this.scene.fog instanceof THREE.Fog) {
      this.savedFog = { near: this.scene.fog.near, far: this.scene.fog.far };
      this.scene.fog.near = 220;
      this.scene.fog.far = 1400;
    }
    /* A drive and an open room are desktop arrangements: both hang their
       meaning on CSS3D panels a headset cannot see, and entering a room
       would swap this engine for the room's own view mid-session. VR always
       starts from the sky. */
    if (this.driving) this.drive(false);
    if (this.inside) this.closeInside(false);
    this.savedPose = { position: this.rig.position.clone(), yaw: this.yaw, pitch: this.pitch };
    const home = this.vrHomePose();
    if (home && !this.city) {
      this.rig.position.copy(home.position);
      this.yaw = home.yaw;
    }
    /* The rig's yaw is the user's heading in the room; the camera's local
       rotation is the headset's to fill, frame by frame, and is zeroed here
       so no flat-screen pitch survives into the first pose. */
    this.rig.rotation.set(0, this.yaw, 0);
    this.camera.rotation.set(0, 0, 0);
    this.pitch = 0;
    this.flight = null;
    this.keys.clear();
    this.xrHover = [null, null];
    this.xrSqueeze = [false, false];
    this.xrSnapLatched = [false, false];
    if (this.selected) {
      const node = this.atlas.nodes.find((entry) => entry.id === this.selected) ?? null;
      this.refreshVrBoard(node);
      this.vrHelpPending = false;
    } else {
      /* Nothing selected: the card's first headset job is teaching, not
         describing. It is drawn now (into the selection board's own canvas)
         and placed on the first presenting frame, when the headset pose is
         real; the first selection replaces it with the node's own story. */
      const board = this.ensureVrBoard();
      this.drawVrHelp();
      board.visible = true;
      this.vrHelpPending = true;
    }
    this.handlers.onStatus(
      "In the headset: point at a star and pull the trigger to fly to it — trigger on empty sky dashes that way. Thumbstick glides and snap-turns; squeeze + thumbstick flies up and down. A pinch does the same as a trigger."
    );
  }

  /**
   * The sessionend half: put the screen back exactly as it was. The wearer
   * has-body travelled in VR; the desktop viewpoint they left is restored
   * whole — position and heading — because a space you must re-find after
   * every headset session is a space you stop visiting.
   */
  private onXRSessionEnd() {
    this.presenting = false;
    this.cssHost.style.display = "";
    this.host.classList.remove("is-vr");
    if (this.savedFog && this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = this.savedFog.near;
      this.scene.fog.far = this.savedFog.far;
      this.savedFog = null;
    }
    this.renderer.xr.setFramebufferScaleFactor(1);
    this.vrHelpPending = false;
    if (this.vrBoard) this.vrBoard.visible = false;
    for (const ring of this.xrRings) ring.visible = false;
    this.xrHover = [null, null];
    this.xrSqueeze = [false, false];
    this.xrSnapLatched = [false, false];
    if (this.savedPose) {
      this.rig.position.copy(this.savedPose.position);
      this.yaw = this.savedPose.yaw;
      this.pitch = this.savedPose.pitch;
      this.savedPose = null;
    }
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    this.flight = null;
    this.keys.clear();
  }

  /**
   * Where a headset arrives: the same projects viewpoint the desktop
   * constructor uses, recomputed from the atlas as it stands now. Yaw only —
   * pitch is the wearer's neck, and this function has no business supplying one.
   */
  private vrHomePose(): { position: THREE.Vector3; yaw: number } | null {
    const projects = this.atlas.nodes.filter((n) => n.kind === "project");
    if (!projects.length) return null;
    const centre = new THREE.Vector3();
    for (const p of projects) centre.add(new THREE.Vector3(p.position[0], p.position[1], p.position[2]));
    centre.divideScalar(projects.length);
    let spread = 0;
    for (const p of projects) {
      spread = Math.max(spread, Math.hypot(p.position[0] - centre.x, p.position[2] - centre.z));
    }
    /* Much closer than the desktop arrival: in a headset, a star 150 units
       away is a speck with a faded name, and nothing at that range can be
       pointed at. Thirty-odd units puts the projects at reading distance
       with their labels honest, and the trigger does the travelling. */
    const dist = Math.min(Math.max(spread * 0.55 + 20, 30), 58);
    const position = new THREE.Vector3(centre.x, centre.y + dist * 0.18, centre.z + dist);
    /* Among the suns, never inside one: step back until clear of every
       project, so the first sight is the ring of them, not a corona. */
    for (let step = 0; step < 10; step++) {
      const tooClose = projects.some(
        (p) =>
          position.distanceTo(new THREE.Vector3(p.position[0], p.position[1], p.position[2])) <
          p.size * 3 + 8
      );
      if (!tooClose) break;
      position.z += 6;
    }
    const dir = centre.clone().sub(position).normalize();
    return { position, yaw: Math.atan2(-dir.x, -dir.z) };
  }

  /**
   * The hands' hardware, built once: for each side, a pointing beam and a
   * grip marker on the controller, a skeleton of joint spheres on the hand,
   * and a target ring that lives in the world where the beam lands.
   *
   * Everything is a child of the rig — the original wiring added each
   * controller to the rig and then to the scene, and the second add silently
   * reparented it, so the beams stayed at the world origin while the wearer
   * travelled. A controller that does not travel with you is not a hand.
   */
  private buildXRDevices() {
    this.xrBuilt = true;
    /* Sprites (labels, coronas, halos) are decoration, never targets — and
       a billboard raycast is the expensive kind. One pass now takes every
       sprite out of every hover test this session will run; without it,
       each sweep paid for well over a thousand sprite intersections and
       the frame time wandered, which in a headset is felt as the eyes
       disagreeing with each other. */
    this.scene.traverse((object) => {
      if (object instanceof THREE.Sprite) object.raycast = () => undefined;
    });
    /* One unit of beam, anchored at the controller and running down its -Z:
       scaling z stretches it to whatever the ray currently reaches, so the
       beam and the ring always agree about where "pointed at" ends. */
    const rayGeometry = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 6, 1, true);
    rayGeometry.rotateX(Math.PI / 2);
    rayGeometry.translate(0, 0, -0.5);
    const rayMaterial = new THREE.MeshBasicMaterial({
      color: 0xff5df2,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const jointGeometry = new THREE.SphereGeometry(1, 8, 6);
    const jointMaterial = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let index = 0; index < 2; index++) {
      const controller = this.renderer.xr.getController(index) as unknown as XrSpaceLike;
      const ray = new THREE.Mesh(rayGeometry, rayMaterial);
      ray.frustumCulled = false;
      controller.add(ray);
      controller.addEventListener("selectstart", () => this.onXRTrigger(index));
      controller.addEventListener("squeezestart", () => {
        this.xrSqueeze[index] = true;
      });
      controller.addEventListener("squeezeend", () => {
        this.xrSqueeze[index] = false;
      });
      this.rig.add(controller);
      this.xrControllers.push(controller);
      this.xrRays.push(ray);

      const grip = this.renderer.xr.getControllerGrip(index);
      grip.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.018, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0xff2bd6 })
        )
      );
      this.rig.add(grip);

      /* Hands: when tracking is present the manager poses each joint space;
         a small sphere on every joint is the difference between invisible
         hands and hands you can see pinch with. The pinch itself usually
         also arrives as a select on the controller space — onXRTrigger
         de-duplicates the pair. */
      const hand = this.renderer.xr.getHand(index) as unknown as XrSpaceLike;
      if (hand.joints) {
        for (const joint of Object.values(hand.joints)) {
          if (!joint) continue;
          const knuckle = new THREE.Mesh(jointGeometry, jointMaterial);
          const radius = joint.jointRadius;
          knuckle.scale.setScalar(
            radius && Number.isFinite(radius) ? Math.min(0.014, Math.max(0.005, radius)) : 0.008
          );
          joint.add(knuckle);
          hand.add(joint);
        }
      }
      hand.addEventListener("pinchstart", () => this.onXRTrigger(index));
      this.rig.add(hand);
      this.xrHands.push(hand);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1, 40),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      ring.visible = false;
      ring.frustumCulled = false;
      this.scene.add(ring);
      this.xrRings.push(ring);
    }
  }

  /** A controller's ray in world space: its origin, and where its -Z points. */
  private xrRay(index: number): { origin: THREE.Vector3; direction: THREE.Vector3 } | null {
    const device = this.xrControllers[index];
    if (!device) return null;
    return {
      origin: device.getWorldPosition(new THREE.Vector3()),
      direction: new THREE.Vector3(0, 0, -1).applyQuaternion(
        device.getWorldQuaternion(new THREE.Quaternion())
      ),
    };
  }

  /**
   * What a pointing hand is on: the exact raycast first, and on a miss the
   * most nearly pointed-at node within a wobble's worth of angle — the VR
   * counterpart of the desktop's thumb-width forgiveness.
   */
  private nodeOnRay(
    origin: THREE.Vector3,
    direction: THREE.Vector3
  ): { node: AtlasNode; distance: number } | null {
    this.raycaster.set(origin, direction);
    const picked = this.pickFromRay();
    if (picked) {
      return { node: picked, distance: origin.distanceTo(new THREE.Vector3(...picked.position)) };
    }
    const near = nearestNodeToRay(
      origin,
      direction,
      this.pickables.filter((entry) => entry.mesh.visible).map((entry) => entry.node)
    );
    if (!near) return null;
    const node = this.atlas.nodes.find((entry) => entry.id === near.id) ?? null;
    return node ? { node, distance: near.distance } : null;
  }

  /**
   * Per-frame (every other frame) beam-and-ring housekeeping: where each
   * beam lands, ringed; how long the beam reaches; and the status line — but
   * only when the target changes, because a status write per frame is a
   * React render per frame, in a headset, twice.
   */
  private updateXRHover() {
    for (let index = 0; index < 2; index++) {
      const ray = this.xrRay(index);
      const ring = this.xrRings[index];
      const beam = this.xrRays[index];
      if (!ray || !ring || !beam) continue;
      const hit = this.nodeOnRay(ray.origin, ray.direction);
      const node = hit?.node ?? null;
      if (node !== this.xrHover[index]) {
        this.xrHover[index] = node;
        if (node) this.handlers.onStatus(`\u201C${node.label}\u201D \u2014 trigger to fly there.`);
      }
      if (hit) {
        ring.visible = true;
        ring.position.set(hit.node.position[0], hit.node.position[1], hit.node.position[2]);
        ring.lookAt(ray.origin);
        ring.scale.setScalar(Math.max(hit.node.size * 1.5, 0.8));
        beam.scale.set(1, 1, Math.min(Math.max(hit.distance, 0.5), 160));
      } else {
        ring.visible = false;
        beam.scale.set(1, 1, 120);
      }
    }
  }

  /**
   * Trigger (or pinch): fly to what is pointed at, or dash along the beam
   * when nothing is. Two arrivals can report the same gesture — a pinch is
   * a select as well as a pinchstart — so the same hand inside a quarter
   * second is one gesture, not two.
   */
  private onXRTrigger(index: number) {
    const now = performance.now();
    if (now - this.xrLastTrigger[index] < 250) return;
    this.xrLastTrigger[index] = now;
    const ray = this.xrRay(index);
    if (!ray) return;
    const hit = this.nodeOnRay(ray.origin, ray.direction);
    this.flight = null;
    this.handlers.onInteract?.();
    if (hit) {
      const { node } = hit;
      if (node.id === this.selected) {
        this.diveTo(node.id);
      } else {
        /* A project is a door on desktop: a click steps inside its own space,
           which unmounts this engine. In a headset that door stays a star —
           framed like everything else — because the room it would open is
           exactly the view this session cannot survive swapping to. The
           screen remains where doors are opened. */
        this.flyTo(node);
      }
      return;
    }
    const to = dashDestination(this.rig.position, ray.direction, VR_DASH_DISTANCE, {
      maxRadius: 300,
      minY: EYE_HEIGHT,
      maxY: 160,
    });
    this.rig.position.set(to.x, to.y, to.z);
    this.clampRig();
    this.handlers.onStatus("Dashed ahead \u2014 point at a star and pull the trigger to fly to it.");
  }

  /**
   * The thumbsticks, polled from the session while presenting. Forward is
   * level glide along the wearer's heading (the rig's yaw — snap turns own
   * it), squeeze turns the stick vertical, and left/right snap-turn in
   * latched 30° steps. This is the whole VR locomotion surface; everything
   * it decides was decided in atlasVr.ts first.
   */
  private updateXRInput(delta: number) {
    const session = this.renderer.xr.getSession();
    if (!session) return;
    for (const source of session.inputSources) {
      const gamepad = source.gamepad;
      if (!gamepad) continue;
      const index = source.handedness === "right" ? 1 : 0;
      /* Touch controllers report the thumbstick as axes 2/3 (0/1 are the
         touchpad); a pad with only the one pair gets that pair believed. */
      const stickX = applyDeadzone(gamepad.axes.length >= 4 ? gamepad.axes[2] ?? 0 : gamepad.axes[0] ?? 0);
      const stickY = applyDeadzone(gamepad.axes.length >= 4 ? gamepad.axes[3] ?? 0 : gamepad.axes[1] ?? 0);

      const turn = snapTurn(this.yaw, stickX, this.xrSnapLatched[index]);
      this.xrSnapLatched[index] = turn.latched;
      if (turn.yaw !== this.yaw) {
        this.yaw = turn.yaw;
        this.rig.rotation.y = this.yaw;
      }

      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.rig.quaternion);
      forward.y = 0;
      if (forward.lengthSq() < 1e-6) continue;
      forward.normalize();

      let moved = false;
      if (this.xrSqueeze[index]) {
        if (stickY) {
          this.rig.position.y += -stickY * VR_GLIDE_SPEED * delta;
          moved = true;
        }
      } else if (stickY) {
        this.rig.position.addScaledVector(forward, -stickY * VR_GLIDE_SPEED * delta);
        moved = true;
      }
      if (moved) {
        this.flight = null;
        this.clampRig();
        this.handlers.onInteract?.();
      }
    }
  }

  /* ------------------------------------------------- the board, in-world */

  /**
   * The selection card a headset can actually read. The desktop board is a
   * React element in the CSS3D layer, and DOM does not exist inside an
   * immersive session — so in VR the same facts are drawn to a canvas
   * texture on a plane that hangs where it was placed, like its desktop
   * sibling, and turns to face the wearer rather than chasing their head.
   */
  private ensureVrBoard(): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
    if (this.vrBoard) return this.vrBoard;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 640;
    this.vrBoardCanvas = canvas;
    this.vrBoardTexture = new THREE.CanvasTexture(canvas);
    this.vrBoardTexture.colorSpace = THREE.SRGBColorSpace;
    this.vrBoardTexture.minFilter = THREE.LinearFilter;
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 4.5),
      new THREE.MeshBasicMaterial({ map: this.vrBoardTexture, transparent: true })
    );
    board.visible = false;
    board.renderOrder = 20;
    this.scene.add(board);
    this.vrBoard = board;
    return board;
  }

  /** Show, redraw or hide the in-headset card for a selection. */
  private refreshVrBoard(node: AtlasNode | null) {
    const board = this.ensureVrBoard();
    if (!this.presenting || !node) {
      board.visible = false;
      return;
    }
    this.drawVrBoard(node);
    this.placeVrBoard();
    board.visible = true;
  }

  /** Hang the card in front of the wearer, a little below eye line. */
  private placeVrBoard() {
    const board = this.vrBoard;
    if (!board) return;
    const cameraPos = this.camera.getWorldPosition(new THREE.Vector3());
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(
      this.camera.getWorldQuaternion(new THREE.Quaternion())
    );
    board.position.copy(cameraPos).addScaledVector(forward, 7);
    board.position.y -= 0.3;
    board.lookAt(cameraPos);
  }

  /** Keep the card facing the wearer as they move around it, without moving it. */
  private aimVrBoard() {
    if (!this.vrBoard?.visible) return;
    this.vrBoard.lookAt(this.camera.getWorldPosition(new THREE.Vector3()));
  }

  /** Word-wrap for the canvas card, with an ellipsis when the space runs out. */
  private wrapCanvasText(
    context: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number
  ): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";
    let consumed = 0;
    for (const word of words) {
      const trial = current ? `${current} ${word}` : word;
      if (context.measureText(trial).width <= maxWidth || !current) {
        current = trial;
        consumed++;
      } else {
        lines.push(current);
        current = word;
        consumed++;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (consumed < words.length && lines.length) {
      const last = lines.length - 1;
      lines[last] = `${lines[last].replace(/\s+\S*$/, "")}\u2026`;
    }
    return lines;
  }

  /**
   * The card's first headset job is teaching, not describing: drawn into the
   * same canvas as the selection board and shown until the first selection
   * replaces it with the node's own story. A wearer who arrives to a wall of
   * undifferentiated stars has been given a place with no door; this is the door.
   */
  private drawVrHelp() {
    const canvas = this.vrBoardCanvas;
    const texture = this.vrBoardTexture;
    if (!canvas || !texture) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "rgba(9, 5, 18, 0.92)";
    context.beginPath();
    context.roundRect(6, 6, width - 12, height - 12, 28);
    context.fill();
    context.strokeStyle = "#ff2bd6";
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(6, 6, width - 12, height - 12, 28);
    context.stroke();
    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillStyle = "#f5efff";
    context.font = "700 58px Manrope, system-ui, sans-serif";
    context.fillText("You are standing in the Atlas", 48, 44);
    context.font = "400 34px Manrope, system-ui, sans-serif";
    context.fillStyle = "#a893d6";
    context.fillText("Every star is a project, process or post.", 48, 122);
    const rows: [string, string][] = [
      ["Trigger / pinch on a star", "Fly to it; again to dive in"],
      ["Trigger on empty sky", "Dash that way"],
      ["Thumbstick up / down", "Glide forward / back"],
      ["Thumbstick left / right", "Snap-turn 30\u00B0"],
      ["Squeeze + thumbstick", "Fly up / down"],
    ];
    let y = 200;
    context.font = "500 31px Manrope, system-ui, sans-serif";
    for (const [gesture, meaning] of rows) {
      context.fillStyle = "#ff8df0";
      context.fillText(gesture, 48, y);
      context.fillStyle = "#d9ccf5";
      context.fillText(meaning, 520, y);
      y += 56;
    }
    context.font = "400 30px Manrope, system-ui, sans-serif";
    context.fillStyle = "#a893d6";
    context.fillText("Point at a star to begin \u2014 this card steps aside for its story.", 48, y + 12);
    texture.needsUpdate = true;
  }

  private drawVrBoard(node: AtlasNode) {
    const canvas = this.vrBoardCanvas;
    const texture = this.vrBoardTexture;
    if (!canvas || !texture) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const fit = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}\u2026` : text);
    const width = canvas.width;
    const height = canvas.height;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "rgba(9, 5, 18, 0.92)";
    context.beginPath();
    context.roundRect(6, 6, width - 12, height - 12, 28);
    context.fill();
    const accent = kindColour[node.kind];
    context.strokeStyle = accent;
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(6, 6, width - 12, height - 12, 28);
    context.stroke();
    context.fillStyle = accent;
    context.fillRect(48, 54, 14, 96);
    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillStyle = "#f5efff";
    context.font = "700 62px Manrope, system-ui, sans-serif";
    context.fillText(fit(node.label, 30), 86, 50);
    context.font = "500 34px Manrope, system-ui, sans-serif";
    context.fillStyle = accent;
    context.fillText(fit(`${node.kind} \u00B7 ${node.category ?? node.district}`, 52), 88, 130);
    let y = 200;
    context.font = "400 36px Manrope, system-ui, sans-serif";
    context.fillStyle = "#d9ccf5";
    for (const line of this.wrapCanvasText(context, node.line, width - 140, 2)) {
      context.fillText(line, 48, y);
      y += 48;
    }
    context.font = "400 30px Manrope, system-ui, sans-serif";
    context.fillStyle = "#a893d6";
    for (const line of this.wrapCanvasText(context, node.detail, width - 140, 3)) {
      context.fillText(line, 48, y + 8);
      y += 42;
    }
    y += 16;
    context.font = "500 30px Manrope, system-ui, sans-serif";
    context.fillStyle = "#cbbcf0";
    for (const bullet of (node.bullets ?? []).slice(0, 3)) {
      if (y > height - 72) break;
      context.fillText(fit(`\u2022 ${bullet}`, 56), 48, y);
      y += 42;
    }
    texture.needsUpdate = true;
  }

  /** Narrow screens get a wider vertical field of view and a touch more tilt. */
  private fitCamera() {
    const width = this.host.clientWidth || 1;
    const height = this.host.clientHeight || 1;
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.fov = responsiveFov(aspect);
    this.camera.updateProjectionMatrix();
  }

  /**
   * Turbo pulls the frame open by a few degrees. It is not faster (the speed is
   * in the movement); it is the room widening around you, which is what makes
   * the extra speed read as speed rather than as a number changing.
   */
  private settleFov(delta: number) {
    /* While presenting, the headset's per-eye projections are the camera's;
       writing a flat-screen fov over them would fight every frame. */
    if (this.presenting) return;
    const wanted = responsiveFov(this.camera.aspect) + (this.boosting ? 8 : 0);
    if (Math.abs(this.camera.fov - wanted) < 0.01) return;
    /* The fit-to-window FOV must not be overwritten permanently: this lerps back. */
    this.camera.fov += (wanted - this.camera.fov) * Math.min(1, delta * 4);
    this.camera.updateProjectionMatrix();
  }

  resize = () => {
    /* The mirror window behind a headset is not the framebuffer: resizing
       to it mid-session would letterbox the wearer's eyes. */
    if (this.presenting) return;
    const width = this.host.clientWidth || 1;
    const height = this.host.clientHeight || 1;
    this.camera.aspect = width / height;
    this.camera.fov = responsiveFov(this.camera.aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.cssRenderer.setSize(width, height);
    /* Turning the device changes which side of the screen has room for the card. */
    if (this.boardObject && this.selected) {
      const node = this.atlas.nodes.find((entry) => entry.id === this.selected) ?? null;
      this.placeBoard(node);
    }
  };

  private start() {
    this.renderer.setAnimationLoop(() => {
      if (this.disposed) return;
      this.step();
      this.renderer.render(this.scene, this.camera);
      /* In a headset there is no DOM layer to paint into: the CSS3D pass
         would only cost main-thread time the mirror does not need. */
      if (!this.renderer.xr.isPresenting) this.cssRenderer.render(this.scene, this.camera);
    });
  }

  private step() {
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.frame++;

    /* Holograms drift: a still projection is a poster. They are anchored to the
       room, so moving your head moves the parallax, not the plate. */
    if (this.holograms.length) {
      const seconds = this.clock.elapsedTime;
      for (const entry of this.holograms) {
        entry.sprite.position.y = entry.base.y + Math.sin(seconds * 0.9 + entry.phase) * 0.12;
        (entry.sprite.material as THREE.SpriteMaterial).opacity = 0.78 + Math.sin(seconds * 1.6 + entry.phase) * 0.12;
      }
    }

    /* A sheet over a star breathes, slowly, so it reads as a projection and not
       as a sign bolted to the sky. */
    if (this.nodeSheets.length) {
      const seconds = this.clock.elapsedTime;
      for (const entry of this.nodeSheets) {
        entry.sprite.position.y = entry.base.y + Math.sin(seconds * 0.6 + entry.phase) * 0.22;
        (entry.sprite.material as THREE.SpriteMaterial).opacity = 0.72 + Math.sin(seconds * 1.1 + entry.phase) * 0.14;
      }
    }

    /* The parts turn slowly on their own axis. A coin seen edge-on is a line, so
       a still one would be a shape you only recognise from one seat. */
    if (this.partObjects.length) {
      const seconds = this.clock.elapsedTime;
      for (const entry of this.partObjects) {
        entry.object.position.y = entry.base.y + Math.sin(seconds * 0.7 + entry.phase) * 0.28;
        entry.object.rotation.y += delta * 0.35;
      }
    }

    if (this.torusField) this.torusField.update(this.clock.elapsedTime);

    /* Driving replaces flying, rather than adding to it: one set of keys cannot
       mean two things at once. The camera sits behind the car, which reuses the
       yaw/pitch the rest of the space measures with. */
    if (this.driving && this.car) {
      this.driveStep(delta);
    } else if (this.flight) {
      this.flight.t = Math.min(1, this.flight.t + delta / 1.15);
      const eased = easeInOut(this.flight.t);
      this.rig.position.lerpVectors(this.flight.from, this.flight.to, eased);
      /* In a headset the flight carries the body and leaves the head alone:
         rotating the wearer's world to face the destination is the one
         movement guaranteed to turn a stomach. The star gets bigger; the
         horizon stays where the neck left it. */
      if (!this.presenting) {
        const direction = new THREE.Vector3().subVectors(this.flight.look, this.rig.position).normalize();
        const wanted = Math.atan2(-direction.x, -direction.z);
        this.yaw = lerpAngle(this.yaw, wanted, Math.min(1, delta * 6));
        const pitch = Math.asin(clamp(direction.y, -1, 1));
        this.pitch = this.pitch + (pitch - this.pitch) * Math.min(1, delta * 6);
        cameraLook(this.rig, this.camera, this.yaw, this.pitch);
      }
      if (this.flight.t >= 1) this.flight = null;
    } else if (this.presenting) {
      /* The headset drives: stick glide and snap turns, in updateXRInput. */
      this.updateXRInput(delta);
    } else {
      this.applyKeys(delta);
    }

    /* The card arrives with you: it is kept out of sight until the flight that
       brings you to it is over, however that flight ended. */
    if (!this.flight && this.boardPending && this.boardObject) {
      this.boardPending = false;
      this.boardObject.visible = true;
    }

    /* Gentle drift so the space never looks like a still image; searched-for
       nodes breathe harder until the highlight expires. */
    const hot = this.highlight.size > 0 && this.highlightUntil > performance.now();
    if (!hot && this.highlight.size) this.highlight.clear();
    for (const entry of this.pickables) {
      /* A star that is an instance has no mesh of its own to turn or pulse: its
         body and its light are in batches, and scaling the group here would scale
         the label hanging over it. City blocks and the brief's cards still do. */
      if (this.fieldIds.has(entry.node.id)) continue;
      entry.mesh.rotation.y += delta * (entry.node.kind === "project" ? 0.12 : 0.05);
      const pulse = 1 + Math.sin(this.frame * 0.02 + entry.mesh.position.x) * 0.03;
      const beat = 1 + Math.sin(this.frame * 0.11) * 0.09;
      const scale = entry.node.id === this.selected ? 1.18 : hot && this.highlight.has(entry.node.id) ? beat : pulse;
      entry.mesh.scale.setScalar(scale);
      if (entry.material && "emissiveIntensity" in entry.material) {
        const material = entry.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = hot && this.highlight.has(entry.node.id) ? 2.1 : entry.node.kind === "project" ? 1.1 : 0.8;
      }
    }

    if (this.presenting) {
      if (this.frame % 4 === 0) this.updateXRHover();
      /* The help card is placed on the first presenting frame, when the
         headset pose exists to place it from. */
      if (this.vrHelpPending) {
        this.placeVrBoard();
        this.vrHelpPending = false;
      }
      this.aimVrBoard();
    }

    /* Labels keep a readable size on screen instead of shrinking into pixels.
       A budgeted sky is enforced here, in the same pass that already decides
       which names are close enough to read: a name outside the plan is not
       drawn at all, and the star under it stays exactly where it was. */
    for (const label of this.labels) {
      const allowed = this.calm ? this.calm.has(label.id) : true;
      const world = label.sprite.getWorldPosition(this.scratch);
      const away = world.distanceTo(this.rig.position);
      const factor = clamp(away / 34, 0.55, 2.4);
      label.sprite.scale.set(label.base.x * factor, label.base.y * factor, 1);
      /* Thirteen process names inside one sphere become a wall of text from
         across the room; they appear when you are close enough to read them. */
      if (!allowed) label.sprite.visible = false;
      else if (label.kind === "capability" || label.kind === "step") label.sprite.visible = away < (this.presenting ? 150 : 62);
      /* Far names fade instead of shrinking into a dark smear: past the point
         where a name could be read it is texture, and texture is not a label. */
      const fade = clamp(1 - (away - 70) / 110, 0, 1);
      /* In a headset the wearer cannot lean closer to read: names they are
         meant to point at keep a readable floor instead of fading to 0. */
      (label.sprite.material as THREE.SpriteMaterial).opacity =
        this.presenting && allowed ? Math.max(fade, 0.55) : fade;
      if (away > 180 && !this.presenting) label.sprite.visible = false;
      if (!allowed) label.sprite.visible = false;
    }
    for (const card of this.cards) {
      const world = card.sprite.getWorldPosition(this.scratch);
      const away = world.distanceTo(this.rig.position);
      const factor = clamp(away / 42, 0.55, 1.9);
      card.sprite.scale.set(card.base.x * factor, card.base.y * factor, 1);
      /* A brief is a hologram that exists only when you are near it: full at
         fourteen units, gone by forty-six. Not faint — gone. Fourteen rectangles
         on the horizon are the wall this space exists not to be, and the stars are
         what you should see from anywhere in the room. */
      const material = card.sprite.material as THREE.SpriteMaterial;
      material.opacity = clamp(1 - (away - 14) / 32, 0, 1);
      card.sprite.visible = material.opacity > 0.02;
    }

    /* Stars turn slowly and breathe; edges fade with distance so the far side of
       the space recedes instead of drawing every wire at once. */
    const seconds = this.clock.elapsedTime;
    this.sunField?.update(seconds);
    for (const sun of this.suns) {
      /* A searched-for sun burns hotter than its neighbours, and the selected one
         keeps a little extra heat so it still reads once the camera is inside its
         corona. Heat is an instance attribute now, so it is written when it
         changes rather than every frame for every star. */
      const heat = (hot && this.highlight.has(sun.id) ? 1.5 : sun.kindHeat) + (sun.id === this.selected ? 0.25 : 0);
      if (heat !== sun.heat) {
        sun.heat = heat;
        this.sunField?.setHeat(sun.id, heat);
      }
    }
    for (const star of this.stars) {
      star.points.rotation.y += delta * star.speed;
      star.material.opacity = star.base * (0.86 + Math.sin(seconds * 0.6 + star.phase) * 0.08);
    }
    for (const label of this.districtLabels) {
      const away = label.centre.distanceTo(this.rig.position);
      label.sprite.material.opacity = clamp((away - 26) / 34, 0, 1);
    }
    for (const edge of this.edgeLines) {
      if (!edge.line.visible) continue;
      const material = edge.line.material as THREE.LineBasicMaterial;
      const away = edge.midpoint.distanceTo(this.rig.position);
      const focused = this.focusId !== null && (edge.from === this.focusId || edge.to === this.focusId);
      /* Always visible, at any distance: the floor is what changed. A path used to
         fade to a fifth of itself at the far side of the space, which made the sky
         look like loose stars. Now the far field still shows the wiring, faintly, and
         the near field shows the weight of it. */
      material.opacity =
        (focused
          ? clamp(1 - away / 700, 0.55, 1)
          : clamp(0.9 - away / 900, 0.34, 0.9) * (edge.kind === "proves" ? 0.7 : 1)) * this.edgeScale;
      const arrowMaterial = edge.arrow.material as THREE.MeshBasicMaterial;
      arrowMaterial.opacity = material.opacity * 0.85;
      edge.arrow.scale.setScalar(clamp(1.4 - away / 420, 0.6, 1.4));
    }
    /* The structures keep their small motion: a cage turns, a hologram breathes on
       its beam. Nothing here is load-bearing — it is the difference between a model
       of the space and the space. */
    for (const structure of this.structures) {
      const away = structure.object.getWorldPosition(this.scratch).distanceTo(this.rig.position);
      structure.object.visible = this.formsOn && away < structure.within;
      if (!structure.object.visible) continue;
      if (structure.spin) structure.object.rotation.y = seconds * structure.spin + structure.phase;
      if (structure.bob) structure.object.position.y = structure.baseY + Math.sin(seconds * 0.9 + structure.phase) * structure.bob;
    }

    /* The insides of an open node: its landing page turns to face you and its
       streams keep running. */
    if (this.inside) {
      if (this.inside.panel) this.inside.panel.quaternion.copy(this.camera.quaternion);
      for (const entry of this.inside.labels) entry.quaternion.copy(this.camera.quaternion);
      const running = this.inside.stream;
      if (running) {
        const attribute = running.points.geometry.getAttribute("position") as THREE.BufferAttribute;
        const perCurve = 4;
        const point = new THREE.Vector3();
        running.curves.forEach((curve, curveIndex) => {
          for (let index = 0; index < perCurve; index += 1) {
            const slot = curveIndex * perCurve + index;
            const progress = running.at[slot] ?? 0;
            curve.getPoint(progress % 1, point);
            attribute.setXYZ(slot, point.x, point.y, point.z);
            running.at[slot] = (progress + delta * 0.24) % 1;
          }
        });
        attribute.needsUpdate = true;
      }
    }

    /* The streams: particles walking the selected node's wires. */
    if (this.stream) {
      const attribute = this.stream.points.geometry.getAttribute("position") as THREE.BufferAttribute;
      const perCurve = 5;
      this.stream.curves.forEach((curve, curveIndex) => {
        const point = new THREE.Vector3();
        for (let index = 0; index < perCurve; index += 1) {
          const slot = curveIndex * perCurve + index;
          const at = this.stream!.at[slot]!;
          curve.getPoint(at % 1, point);
          attribute.setXYZ(slot, point.x, point.y, point.z);
          this.stream!.at[slot] = (at + delta * 0.22) % 1;
        }
      });
      attribute.needsUpdate = true;
    }

    if (this.frame % 12 === 0) {
      const position = this.rig.position;
      const district = nearestDistrict(this.atlas, [position.x, position.y, position.z]);
      const near = nearestNode(this.atlas, [position.x, position.y, position.z]);
      this.handlers.onTick({
        position: [Math.round(position.x), Math.round(position.y), Math.round(position.z)],
        district,
        heading: compass(this.yaw),
        pitch: this.pitch,
        followAim: this.followAim,
        near: near && near.distance < 14 ? near.node.label : null,
      });
    }
  }

  private applyKeys(delta: number) {
    /* Every axis in one place, and the arithmetic in `flight.ts` where a test can
       hold it: forward, strafe, lift, and a pitch-following forward that makes a
       diagonal out of "aim up and go". */
    const held = (...codes: readonly string[]) => codes.some((code) => this.keys.has(code));
    const forwardAxis =
      (held("w", "arrowup") ? 1 : 0) - (held("s", "arrowdown") ? 1 : 0) + this.touch.forward;
    const strafeAxis =
      (held("d", "arrowright") ? 1 : 0) - (held("a", "arrowleft") ? 1 : 0) + this.touch.strafe;
    const liftAxis =
      (held("e", " ") ? 1 : 0) - (held("q") ? 1 : 0) + this.touch.lift;

    const aimAxis = (held(...FLIGHT_KEYS.aimUp) ? 1 : 0) - (held(...FLIGHT_KEYS.aimDown) ? 1 : 0);
    if (aimAxis) {
      this.pitch = pitchAfterHold(this.pitch, aimAxis as -1 | 0 | 1, delta);
      cameraLook(this.rig, this.camera, this.yaw, this.pitch);
      this.handlers.onAim?.(this.pitch, this.followAim);
    }

    const move = flightVector({
      yaw: this.yaw,
      pitch: this.pitch,
      forward: forwardAxis,
      strafe: strafeAxis,
      lift: liftAxis,
      followAim: this.followAim,
    });
    const direction = new THREE.Vector3(move.x, move.y, move.z);
    const boosting = this.keys.has("shift") || this.touch.boost || this.latchedBoost;
    const boost = boosting ? BOOST : 1;
    if (boosting !== this.wasBoosting) {
      this.wasBoosting = boosting;
      this.handlers.onBoost?.(boosting);
    }
    if (direction.lengthSq() > 0) this.handlers.onInteract?.();
    this.velocity.lerp(direction.multiplyScalar(SPEED * boost), Math.min(1, delta * 9));
    this.rig.position.addScaledVector(this.velocity, delta);

    this.settleFov(delta);

    /* Turn with the keyboard too: a space you can only explore with a mouse is half a space. */
    const turn = (this.keys.has("z") ? 1 : 0) - (this.keys.has("c") ? 1 : 0);
    if (turn) {
      this.yaw += turn * delta * 1.6;
      cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    }

    /* The right stick turns at the same rate as a drag, held or tapped. */
    if (this.look.x || this.look.y) {
      this.yaw -= this.look.x * delta * 1.7 * this.lookSpeed;
      this.pitch = clamp(this.pitch - this.look.y * delta * 1.2 * this.lookSpeed, -1.32, 1.32);
      cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    }
    this.clampRig();
  }

  /**
   * Aim, from a button or a shortcut rather than a drag.
   *
   * A phone has no mouse and a keyboard user should not have to learn a gesture to
   * look up, so the same change is available three ways: drag, the aim keys, and
   * these two clicks. One step is about 6°, which is small enough to compose with
   * forward into a diagonal and large enough to feel like something happened.
   */
  aim(direction: -1 | 1) {
    this.pitch = pitchAfterStep(this.pitch, direction);
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    this.handlers.onAim?.(this.pitch, this.followAim);
    this.handlers.onStatus(`${flightLine(this.pitch, this.followAim)}`);
    return this.pitch;
  }

  /** Aim straight at a point: what a "look at that star" control does. */
  aimAt(target: Vector3Like) {
    const dx = target.x - this.rig.position.x;
    const dy = target.y - this.rig.position.y;
    const dz = target.z - this.rig.position.z;
    const flat = Math.hypot(dx, dz);
    this.yaw = Math.atan2(-dx, -dz);
    this.pitch = clamp(Math.atan2(dy, flat), -1.32, 1.32);
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    this.handlers.onAim?.(this.pitch, this.followAim);
    return { yaw: this.yaw, pitch: this.pitch };
  }

  /** Level flight or aim flight. Returns the mode now in force. */
  setFollowAim(on: boolean) {
    this.followAim = on;
    this.handlers.onAim?.(this.pitch, this.followAim);
    this.handlers.onStatus(flightLine(this.pitch, this.followAim));
    return this.followAim;
  }

  get aimState(): { pitch: number; followAim: boolean; label: string; direction: Vector3Like } {
    return {
      pitch: this.pitch,
      followAim: this.followAim,
      label: pitchLabel(this.pitch),
      direction: aimDirection(this.yaw, this.pitch),
    };
  }

  /** Keep the visitor inside the space, in every input path. */
  private clampRig() {
    if (this.rig.position.y < EYE_HEIGHT) this.rig.position.y = EYE_HEIGHT;
    if (this.rig.position.y > 160) this.rig.position.y = 160;
    const radius = Math.hypot(this.rig.position.x, this.rig.position.z);
    if (radius > 300) {
      this.rig.position.x *= 300 / radius;
      this.rig.position.z *= 300 / radius;
      this.handlers.onStatus("That is the edge of the atlas — the space is bounded so you cannot get lost.");
    }
  }

  /* ------------------------------------------------------ the car and rings */

  /**
   * The rings between the districts: one instanced field, moving.
   *
   * They are not part of the atlas and they say nothing. What they do is give the
   * dark a shape, so that distance reads as distance: a ring passing behind a star
   * is the cheapest depth cue there is, and it costs one draw call.
   */
  private buildTorus() {
    this.torusField = buildTorusField();
    this.scene.add(this.torusField.object);
    this.torusField.setVisible(this.torusOn);
    this.torusField.update(this.clock.elapsedTime);
  }

  /**
   * Stars only, or stars with their forms.
   *
   * The forms are the grammar — what a thing *is*, drawn — and they are also the
   * thing that can make a sky of 324 lights look like a diagram. This is the switch
   * between the two readings, and it is instant: no rebuild, no reload, just the
   * visibility flag the frame loop already writes.
   */
  setForms(on: boolean) {
    this.formsOn = on;
    if (!on) for (const structure of this.structures) structure.object.visible = false;
  }

  formsVisible(): boolean {
    return this.formsOn;
  }

  setTorusField(on: boolean) {
    this.torusOn = on;
    if (!this.torusField) {
      if (on) this.buildTorus();
      return;
    }
    this.torusField.setVisible(on);
  }

  torusVisible(): boolean {
    return Boolean(this.torusField?.object.visible);
  }

  /**
   * The wrap shop's car, standing in the room.
   *
   * It is built once and kept across a theme change: it is not a node, it is a
   * thing in the space. It is parked where `freeSpot` says the floor is empty,
   * because a fixed coordinate puts it inside a district the moment the districts
   * move.
   */
  private ensureCar() {
    if (!this.carOn) return;
    if (this.car) return;
    this.car = buildCar(this.carWrap);
    const spot = freeSpot(this.atlas.nodes.map((node) => node.position));
    this.carState = startingCar([spot.x, spot.z], spot.heading);
    this.scene.add(this.car.group);
    this.placeCar();
  }

  private placeCar() {
    if (!this.car) return;
    this.car.group.position.set(this.carState.x, 0, this.carState.z);
    /* The model is built along +x and heading 0 means "facing -z", so the group
       carries a quarter turn the arithmetic does not know about. */
    this.car.group.rotation.y = this.carState.heading + Math.PI / 2;
  }

  /** The same keys that fly the space, read as a car. */
  private carControls(): CarInput {
    const ahead = (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0) - (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0);
    const round = (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) - (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0);
    return {
      throttle: clamp(ahead + this.touch.forward, -1, 1),
      steer: clamp(round + this.touch.strafe, -1, 1),
      brake: this.keys.has(" "),
      boost: this.keys.has("shift") || this.touch.boost,
    };
  }

  private driveStep(delta: number) {
    this.carState = stepCar(this.carState, this.carControls(), delta);
    this.placeCar();
    const chase = chaseCamera(this.carState);
    this.rig.position.set(chase.position[0], chase.position[1], chase.position[2]);
    this.yaw = this.carState.heading;
    this.pitch = -0.26;
    cameraLook(this.rig, this.camera, this.yaw, this.pitch);
    this.settleFov(delta);
  }

  /** Get in, or get out. Returns whether the car is now being driven. */
  drive(on: boolean): boolean {
    if (on) this.ensureCar();
    if (!this.car) {
      this.handlers.onStatus("There is no car in this space to drive.");
      return false;
    }
    if (on === this.driving) return this.driving;
    this.driving = on;
    this.carState = { ...this.carState, speed: 0 };
    if (on) {
      this.flight = null;
      this.velocity.set(0, 0, 0);
      this.handlers.onInteract?.();
      this.handlers.onStatus(
        "Driving. W and S for throttle, A and D to steer, Space to brake, Shift for more, Esc to get out."
      );
    } else {
      this.placeCar();
      this.handlers.onStatus(`Parked, facing ${describeHeading(this.carState.heading)}.`);
    }
    return this.driving;
  }

  /** Put it back where it started: the empty part of the floor, facing the middle. */
  parkCar(): boolean {
    const spot = freeSpot(this.atlas.nodes.map((node) => node.position));
    this.carState = startingCar([spot.x, spot.z], spot.heading);
    this.placeCar();
    return Boolean(this.car);
  }

  /** Put a wrap on it: one line, because the paint is one material. */
  setCarWrap(id: string): string {
    const wrap = wrapById(id);
    this.carWrap = wrap.id;
    this.car?.setPaint(wrap.paint);
    return describeWrap(wrap);
  }

  /** Have a car in the space at all. */
  showCar(on: boolean): boolean {
    this.carOn = on;
    if (!on) {
      this.drive(false);
      if (this.car) this.car.group.visible = false;
      return false;
    }
    this.ensureCar();
    if (this.car) this.car.group.visible = true;
    return Boolean(this.car);
  }

  /** Everything the panel needs, so the panel can be a panel. */
  carInfo() {
    return {
      present: Boolean(this.car?.group.visible),
      driving: this.driving,
      wrap: this.carWrap,
      colour: this.car?.colour() ?? wrapById(this.carWrap).paint,
      speed: describeSpeed(this.carState.speed),
      heading: describeHeading(this.carState.heading),
      wraps: WRAPS.map((wrap) => ({ id: wrap.id, name: wrap.name, paint: wrap.paint, note: wrap.note })),
    };
  }

  dispose() {
    if (this.renderer.xr.isPresenting) {
      /* Free the headset on the way out; the session-end handler restores
         the screen pose, which is harmless mid teardown. */
      void this.renderer.xr.getSession()?.end().catch(() => undefined);
    }
    if (this.car) {
      this.scene.remove(this.car.group);
      this.car.dispose();
      this.car = null;
    }
    if (this.torusField) {
      this.scene.remove(this.torusField.object);
      this.torusField.dispose();
      this.torusField = null;
    }
    this.closeInside(false);
    this.disposeForms();
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.clearHolograms();
    this.clearShots();
    this.stage.removeEventListener("pointerdown", this.onPointerDown);
    this.stage.removeEventListener("pointermove", this.onPointerMove);
    this.stage.removeEventListener("wheel", this.onWheel);
    this.stage.removeEventListener("dblclick", this.onDoubleClick);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("resize", this.resize);
    this.plated.clear();
    this.panelFaces.clear();
    this.renderer.dispose();
    this.sizing?.disconnect();
    this.sizing = null;
    try {
      /* Give the context slot back: Safari allows only a handful of live
         contexts, and a leaked one is a space that will not start next time. */
      this.renderer.forceContextLoss();
    } catch {
      /* Losing the context is a courtesy to the next visit, never a requirement. */
    }
    this.host.innerHTML = "";
    this.cssHost.innerHTML = "";
  }
}

function cameraLook(rig: THREE.Object3D, camera: THREE.Camera, yaw: number, pitch: number) {
  rig.rotation.set(0, yaw, 0);
  camera.rotation.set(pitch, 0, 0, "YXZ");
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function lerpAngle(from: number, to: number, t: number) {
  let delta = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return from + delta * t;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
