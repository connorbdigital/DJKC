/**
 * Flying: the axes.
 *
 * The space used to move on three of them and look on two, and they were separate
 * worlds — you could walk forward, or you could look up at a star, but pressing
 * forward while looking up still walked along the floor. That is the wrong shape
 * for a place you are meant to fly through, and it is why a visit felt like
 * driving a lift with a telescope bolted to it.
 *
 * So movement has one more axis, `followAim`, and the arithmetic lives here rather
 * than in the render loop so it can be tested:
 *
 *  - **level flight** (the old behaviour): forward is horizontal whatever you are
 *    looking at. Good for reading a district, and the default is not level — see
 *    below.
 *  - **aim flight**: forward follows the *aim*, pitch included, so looking up and
 *    holding forward climbs. Pitch up 30°, hold forward and right, and you fly a
 *    diagonal up and to the right at 30°, which is the thing that was missing.
 *  - lift and strafe stay their own axes, so an input can combine any of the four:
 *    forward, strafe, lift, and now pitch-following forward.
 *
 * Everything is unit-length after combining, because a diagonal that is faster than
 * a straight line makes the geometry of the space nonsense: you would take twice as
 * long to cross a district the wrong way.
 */

/** The camera's own limit, in radians, either side of the horizon. */
export const PITCH_LIMIT = 1.32;

/** How fast a held key changes the aim, in radians per second. */
export const AIM_RATE = 1.25;

/** How far a single click of the aim button moves it, in radians (about 6°). */
export const AIM_STEP = 0.105;

export type Axis = "forward" | "strafe" | "lift";

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export function clampPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return 0;
  return Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, pitch));
}

/** Where you are looking, as a unit vector. Positive pitch is up. */
export function aimDirection(yaw: number, pitch: number): Vector3Like {
  const p = clampPitch(pitch);
  const cos = Math.cos(p);
  return { x: -Math.sin(yaw) * cos, y: Math.sin(p), z: -Math.cos(yaw) * cos };
}

/** The horizontal forward — what "level flight" moves along. */
export function levelForward(yaw: number): Vector3Like {
  return { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
}

/** Strafe right, always horizontal: sideways is sideways, not sideways-and-up. */
export function rightVector(yaw: number): Vector3Like {
  return { x: Math.cos(yaw), y: 0, z: -Math.sin(yaw) };
}

export interface FlightInput {
  yaw: number;
  pitch: number;
  /** -1..1 from keys or the stick. */
  forward: number;
  strafe: number;
  lift: number;
  /** Follow the aim (pitch included) rather than the horizon. */
  followAim: boolean;
}

export interface FlightResult extends Vector3Like {
  /** Length before normalising, so a caller can tell "no input" from "tiny input". */
  raw: number;
}

/**
 * The movement vector for one frame.
 *
 * Normalised when there is any input at all, so holding two keys does not double
 * the speed — and clamped per-axis first, because a stick that reports 1.2 should
 * not outrun a key.
 */
export function flightVector(input: FlightInput): FlightResult {
  const forwardAxis = clampAxis(input.forward);
  const strafeAxis = clampAxis(input.strafe);
  const liftAxis = clampAxis(input.lift);

  const forward = input.followAim ? aimDirection(input.yaw, input.pitch) : levelForward(input.yaw);
  const right = rightVector(input.yaw);

  const x = forward.x * forwardAxis + right.x * strafeAxis;
  const y = forward.y * forwardAxis + liftAxis;
  const z = forward.z * forwardAxis + right.z * strafeAxis;
  const raw = Math.hypot(x, y, z);
  if (raw === 0) return { x: 0, y: 0, z: 0, raw: 0 };
  return { x: x / raw, y: y / raw, z: z / raw, raw };
}

const clampAxis = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(-1, value)) : 0);

/** A held aim key, applied for `delta` seconds. */
export function pitchAfterHold(pitch: number, direction: -1 | 0 | 1, delta: number): number {
  if (!direction) return clampPitch(pitch);
  return clampPitch(pitch + direction * AIM_RATE * delta);
}

/** A clicked aim button, applied once. */
export function pitchAfterStep(pitch: number, direction: -1 | 0 | 1): number {
  if (!direction) return clampPitch(pitch);
  return clampPitch(pitch + direction * AIM_STEP);
}

/** Pitch in degrees, rounded, for a label. */
export function pitchDegrees(pitch: number): number {
  return Math.round((clampPitch(pitch) * 180) / Math.PI);
}

/** How the aim reads: "8° up", "level", "12° down". */
export function pitchLabel(pitch: number): string {
  const degrees = pitchDegrees(pitch);
  if (degrees === 0) return "level";
  return `${Math.abs(degrees)}° ${degrees > 0 ? "up" : "down"}`;
}

/** One line for the status bar: where you are aiming and how you will move. */
export function flightLine(pitch: number, followAim: boolean): string {
  const aim = pitchLabel(pitch);
  return followAim
    ? `Aiming ${aim} — forward flies where you look, so up and forward is one diagonal.`
    : `Aiming ${aim} — level flight: forward stays on the horizon, use E and Q to climb and drop.`;
}

/** The keys, in one place, because a control nobody can find is not a control. */
export const FLIGHT_KEYS = {
  aimUp: ["r", "pageup"],
  aimDown: ["v", "pagedown"],
  toggleAim: "x",
} as const;

/** Every movement and aim axis, for the help panel and for the tests. */
export const FLIGHT_AXES: { axis: Axis | "pitch"; keys: string; what: string }[] = [
  { axis: "forward", keys: "W / S, ↑ / ↓", what: "Forward and back — along the aim when aim flight is on" },
  { axis: "strafe", keys: "A / D, ← / →", what: "Sideways" },
  { axis: "lift", keys: "E / Space, Q", what: "Straight up and straight down" },
  { axis: "pitch", keys: "R / V, PgUp / PgDn", what: "Aim up and down; hold to sweep the sky" },
];

/** The controls as a document, so the axes are written down where a person looks. */
export function flightAsMarkdown(): string {
  const rows = FLIGHT_AXES.map((axis) => `| ${axis.axis} | ${axis.keys} | ${axis.what} |`);
  return [
    "# Flying: the axes",
    "",
    "The Atlas has four movement axes and one aim axis, and they combine. Press forward while aiming up",
    "and you climb at that angle — up and forward is one diagonal, not two separate moves.",
    "",
    "| axis | keys | what it does |",
    "| --- | --- | --- |",
    ...rows,
    "",
    `**Aim flight is on by default** (toggle with \`${FLIGHT_KEYS.toggleAim}\`). Forward follows the aim, pitch included.`,
    "Level flight keeps forward on the horizon, which is easier for reading a district and is one key away.",
    "",
    "- A single click of ▲ or ▼ moves the aim about 6°; hold it and it sweeps at about 8 steps a second.",
    `- Aim keys: ${FLIGHT_KEYS.aimUp.join(" / ")} up, ${FLIGHT_KEYS.aimDown.join(" / ")} down. Dragging looks, and the right stick looks on a pad.`,
    `- Every combined input is normalised, so a diagonal is the same speed as a straight line — otherwise the geometry of the space would reward flying sideways-and-up.`,
    `- The aim is clamped to ±${Math.round((PITCH_LIMIT * 180) / Math.PI)}°, which is the camera's own limit.`,
    "",
    "## Try it",
    "",
    "1. Hold `R` until the readout says about 30° up.",
    "2. Hold `W` — you climb. Hold `W` and `D` — you climb and slide right, one diagonal.",
    "3. Press `X` and hold `W` again: you move forward on the horizon, and `E` is still the way up.",
    "",
  ].join("\n");
}
