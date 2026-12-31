/**
 * Headset locomotion: the arithmetic of moving around the Atlas while wearing
 * the space instead of looking at it.
 *
 * The desktop answers "where do I go?" with keys and drags; a headset answers
 * with a pointing hand and a thumbstick, and the two answers have to be the
 * same journey or the space stops being one place. So the rules live here,
 * pure and testable, and the engine only referees poses:
 *
 *  - **Point and pull the trigger** on a star and you fly to it — the same
 *    framing a click gives, arrived at by pointing.
 *  - **Point at empty sky and pull the trigger** and you dash there: a
 *    horizontal move of a fixed distance, because a dash that also pitches
 *    with your wrist is a dash into the floor or the sky, and because your
 *    altitude is the one thing a flying space should never quietly take away.
 *  - **Thumbstick up/down** glides you level, the way holding W does; left
 *    and right **snap-turn** you 30° at a time rather than rotating your
 *    stomach smoothly, which is the one locomotion everyone agrees is
 *    comfortable in a headset.
 *  - **Squeeze held + thumbstick** flies up and down, so the stick stays one
 *    gesture with a modifier instead of two sticks nobody has.
 *
 * Bounds are the space's own: the same radius and height limits the desktop
 * clamp enforces, passed in rather than assumed, so there is exactly one
 * edge of the world however you arrived at it.
 */

export interface VrVector {
  x: number;
  y: number;
  z: number;
}

/** How far one trigger-dash on empty sky carries you. */
export const VR_DASH_DISTANCE = 14;

/** Thumbstick glide speed, in world units per second at full deflection. */
export const VR_GLIDE_SPEED = 12;

/** One snap turn: 30°, the angle a neck turns without thinking about it. */
export const VR_SNAP_TURN = Math.PI / 6;

/** Stick deflection (after the deadzone) that counts as "turn now". */
export const VR_TURN_THRESHOLD = 0.65;

/** A latched turn stays latched until the stick comes back inside this. */
export const VR_TURN_RESET = 0.25;

/** Controller sticks drift; inside this they say nothing at all. */
export const VR_STICK_DEADZONE = 0.15;

const length2d = (v: VrVector) => Math.hypot(v.x, v.z);

/**
 * The direction flattened onto the horizontal plane, unit-length — or null
 * when the direction has no horizontal part worth honouring (aiming straight
 * up or straight down). A dash needs a "where to", and "up" is not one.
 */
export function flattenDirection(direction: VrVector): VrVector | null {
  const len = length2d(direction);
  if (len < 1e-4 || !Number.isFinite(len)) return null;
  return { x: direction.x / len, y: 0, z: direction.z / len };
}

/**
 * Where a dash ends: a fixed distance along the flattened aim, inside the
 * same bounds the desktop clamp keeps. Height is preserved — a dash changes
 * where you stand, never how high you are floating — and a near-vertical aim
 * goes nowhere, which is the honest answer to pointing at the ceiling.
 */
export function dashDestination(
  from: VrVector,
  direction: VrVector,
  distance: number,
  bounds: { maxRadius: number; minY: number; maxY: number }
): VrVector {
  const flat = flattenDirection(direction);
  const to = flat
    ? { x: from.x + flat.x * distance, y: from.y, z: from.z + flat.z * distance }
    : { x: from.x, y: from.y, z: from.z };
  const radius = Math.hypot(to.x, to.z);
  if (radius > bounds.maxRadius && radius > 0) {
    const scale = bounds.maxRadius / radius;
    to.x *= scale;
    to.z *= scale;
  }
  to.y = Math.min(bounds.maxY, Math.max(bounds.minY, to.y));
  return to;
}

/**
 * A stick axis with its deadzone taken out and the remaining travel rescaled
 * to full range, so a gentle lean still glides gently and full deflection is
 * still full. NaN — a gamepad that reported nothing — reads as centred.
 */
export function applyDeadzone(value: number, deadzone = VR_STICK_DEADZONE): number {
  if (!Number.isFinite(value)) return 0;
  const magnitude = Math.abs(value);
  if (magnitude <= deadzone) return 0;
  return Math.sign(value) * ((magnitude - deadzone) / (1 - deadzone));
}

/** Yaw wrapped to [-π, π), the same convention the rest of the engine keeps. */
export function wrapYaw(yaw: number): number {
  return ((yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

/**
 * One snap turn, latched. Holding the stick right must turn you once, not
 * spin you like a top — so a turn fires at the threshold, the latch holds
 * while the stick stays out, and it releases only when the stick comes home.
 *
 * Sign convention matches the engine's yaw: positive yaw turns left, so a
 * stick pushed right (positive axis) turns right (yaw decreases).
 */
export function snapTurn(
  yaw: number,
  axis: number,
  latched: boolean
): { yaw: number; latched: boolean } {
  const magnitude = Math.abs(axis);
  if (latched) {
    return magnitude < VR_TURN_RESET ? { yaw, latched: false } : { yaw, latched };
  }
  if (magnitude >= VR_TURN_THRESHOLD) {
    return { yaw: wrapYaw(yaw - Math.sign(axis) * VR_SNAP_TURN), latched: true };
  }
  return { yaw, latched };
}

export interface VrRayNode {
  id: string;
  position: [number, number, number];
  /** Node radius, so a big sun is an easier target than a speck — as on desktop. */
  size: number;
}

/**
 * The generous fallback for a ray that missed every mesh: the node the ray
 * most nearly points at, within an angle that grows as the node gets closer
 * and bigger. Desktop picking forgives a thumb's width on screen; this is
 * the same forgiveness measured in angle instead of pixels, because a
 * pointing hand wobbles and a star a mile off is allowed to be missed.
 *
 * Returns the winner's id, the distance along the ray to its closest point,
 * and the angle off the ray — the ray's ring is drawn at the first two.
 */
export function nearestNodeToRay(
  origin: VrVector,
  direction: VrVector,
  nodes: readonly VrRayNode[]
): { id: string; distance: number; angle: number } | null {
  const dirLen = Math.hypot(direction.x, direction.y, direction.z);
  if (!(dirLen > 0) || !Number.isFinite(dirLen)) return null;
  const dir = { x: direction.x / dirLen, y: direction.y / dirLen, z: direction.z / dirLen };
  let best: { id: string; distance: number; angle: number } | null = null;
  for (const node of nodes) {
    const to = {
      x: node.position[0] - origin.x,
      y: node.position[1] - origin.y,
      z: node.position[2] - origin.z,
    };
    const along = to.x * dir.x + to.y * dir.y + to.z * dir.z;
    if (along <= 0) continue;
    /* The closest point on the (infinite) ray, and how far the node sits from it. */
    const miss = Math.hypot(
      to.x - dir.x * along,
      to.y - dir.y * along,
      to.z - dir.z * along
    );
    const angle = Math.atan2(miss, along);
    /* A node justifies a ray that passes within roughly its own diameter,
       widened for a wobbling hand and for far targets whose size has shrunk
       below pointing accuracy. At spawn distance in a headset a star is a
       degree or two wide; a tolerance tighter than the wobble is a target
       that cannot be hit, however willing the hand. */
    const tolerance = Math.atan2(Math.max(node.size * 2.2, 0.9), along) + 0.03;
    if (angle > tolerance) continue;
    if (!best || angle < best.angle || (angle === best.angle && along < best.distance)) {
      best = { id: node.id, distance: along, angle };
    }
  }
  return best;
}
