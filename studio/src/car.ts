/**
 * The car.
 *
 * It is a real `.gltf` — the Kenney Car Kit's sedan, the model a great many small
 * racing games start from, CC0, taken from a Godot project that ships the kit as
 * GLB and converted to `.gltf` + `.bin` here so it loads with no decoder and no
 * network. It is parked in the Atlas on the ground in front of you, and it is
 * small enough (143 KB of geometry, seven flat materials, no textures) that
 * putting it on every screen in the Studio costs less than one photograph.
 *
 * Nothing here is procedural: the file is the model, and if it fails to load the
 * screens say so rather than drawing a stand-in shape.
 */

export interface CarSource {
  /** Served from `public/`, so the path is the URL. */
  gltf: string;
  /** The buffer the `.gltf` points at. Kept beside the file, not inlined. */
  bin: string;
  name: string;
  /** What it is, in one line, for the caption. */
  what: string;
  credit: string;
  licence: string;
  /** Where the file came from, so the next person can re-fetch it. */
  from: string;
  /** Bytes of geometry — the reason it is cheap to show everywhere. */
  bytes: number;
}

export const CAR: CarSource = {
  gltf: "/models/car/sedanSports.gltf",
  bin: "/models/car/sedanSports.bin",
  name: "sedanSports",
  what: "A saloon car from the Kenney Car Kit — the low-poly set small racing games are built from.",
  credit: "Kenney Car Kit",
  licence: "CC0-1.0",
  from: "kidscancode/3d_car_sphere → assets/kenney_car_kit/sedanSports.glb",
  bytes: 143248,
};

/** Where the car is allowed to be, and how big. One place, so it is not tuned twice. */
export interface CarPlacement {
  /** Metres, in the Atlas, in front of and to the right of the rig. */
  atlas: { x: number; z: number; scale: number; turn: number };
  /** The Studio strip: camera distance and size, in the model's own units. */
  strip: { distance: number; height: number };
}

export const CAR_PLACEMENT: CarPlacement = {
  /* Parked to the right of where you stand, three quarters on, so the Atlas does
     not become a car showroom. */
  atlas: { x: 6.5, z: 7.5, scale: 0.032, turn: Math.PI * 0.72 },
  strip: { distance: 7.4, height: 3.1 },
};

/**
 * The Kenney kit is authored in centimetres: the saloon is about 430 units long.
 * A scale of 0.032 puts it at 13.8 m — too long for a road car, so the strip uses
 * the number below and the Atlas uses the one above; both are metres.
 */
export function carMetres(placement: CarPlacement = CAR_PLACEMENT): number {
  return Math.round(430 * placement.atlas.scale * 10) / 10;
}

/** The caption under the strip: what it is, who made it, what it cost to show. */
export function carCaption(source: CarSource = CAR): string {
  return `${source.name}.gltf — ${source.credit}, ${source.licence}. ${Math.round(source.bytes / 1024)} KB of geometry, no textures.`;
}

/** The same facts for the docs, so the credit cannot be lost from the page. */
export function carAsMarkdown(source: CarSource = CAR, placement: CarPlacement = CAR_PLACEMENT): string {
  return [
    "# The car",
    "",
    `${source.what}`,
    "",
    `- File: \`public${source.gltf}\` (${Math.round(source.bytes / 1024)} KB) with \`public${source.bin}\` beside it.`,
    `- Credit: ${source.credit} — ${source.licence}.`,
    `- Taken from: ${source.from}, converted from GLB to glTF + bin with no change to the geometry.`,
    `- In the Atlas: parked ${placement.atlas.x} m to the right and ${placement.atlas.z} m ahead, ${carMetres(placement)} m long.`,
    `- On every tab: the strip at the foot of the Studio, at ${placement.strip.distance} units from the camera.`,
    "",
    "It is shown as the file it is. If it fails to load, the screen says the file could not be read — it does not",
    "draw a box and call it a car.",
    "",
  ].join("\n");
}
