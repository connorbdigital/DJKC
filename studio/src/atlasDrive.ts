/**
 * Driving: the arithmetic of a car in the space, with no renderer in it.
 *
 * The Atlas is a room you fly through. A room is also somewhere you can put
 * something down and play with it, and the thing this repository has always been
 * able to describe but never show is a *customer's* product — the wrap shop's car.
 *
 * So the car is a real object in the space: a body you can recolour and a set of
 * numbers that move it. The numbers live here, as a pure function, because the
 * questions worth asking about driving — does it slow down when you let go, does
 * it stay inside the room, can it reverse, does steering do anything at a
 * standstill — are all answerable without a browser, and are exactly the things
 * that go wrong when a "fun" feature is written straight into a frame loop.
 *
 * Units are metres and seconds, and the room is a circle: the space is a disc
 * with the districts on it, and a car that can leave the disc is a car that ends
 * up behind the sky.
 */

export interface CarState {
  /** Position on the floor. The space is flat here: y is the car's own height. */
  x: number;
  z: number;
  /** Radians. 0 points -z, which is "into the screen" at the starting pose. */
  heading: number;
  /** Metres per second along the heading. Negative is reverse. */
  speed: number;
}

export interface CarInput {
  /** -1 to 1: brake and reverse at the bottom, full throttle at the top. */
  throttle: number;
  /** -1 to 1: left and right. */
  steer: number;
  /** Held: the brakes, which is not the same as lifting off. */
  brake: boolean;
  /** Held: twice the top speed, for the length of a straight. */
  boost: boolean;
}

export interface CarLimits {
  /** The radius of the floor. */
  radius: number;
  /** Top speed forward, metres per second. */
  top: number;
  /** Top speed in reverse. */
  reverse: number;
  /** Metres per second squared. */
  accel: number;
  /** How fast the car sheds speed when nothing is asked of it. */
  drag: number;
  /** Radians per second at full lock and full speed. */
  turn: number;
}

export const DEFAULT_LIMITS: CarLimits = {
  radius: 150,
  top: 26,
  reverse: 8,
  accel: 13,
  drag: 5.5,
  turn: 1.5,
};

export const IDLE_INPUT: CarInput = { throttle: 0, steer: 0, brake: false, boost: false };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function startingCar(at: [number, number] = [0, 46], heading = 0): CarState {
  return { x: at[0], z: at[1], heading, speed: 0 };
}

/**
 * One step. `dt` is seconds and is clamped, because a tab that was in the
 * background hands back a two-second delta and a car that teleports through a
 * district on its way back is worse than a car that pauses.
 */
export function stepCar(
  state: CarState,
  input: CarInput,
  dt: number,
  limits: Partial<CarLimits> = {}
): CarState {
  const rules = { ...DEFAULT_LIMITS, ...limits };
  const seconds = clamp(dt, 0, 0.05);
  if (seconds === 0) return { ...state };

  const throttle = clamp(input.throttle, -1, 1);
  const steer = clamp(input.steer, -1, 1);
  const top = input.boost ? rules.top * 1.8 : rules.top;

  let speed = state.speed;

  /* Throttle and brake are different: one asks for speed, the other removes it.
     Lifting off is a third thing, and it is drag, not braking. */
  if (input.brake) {
    const braking = rules.accel * 1.6 * seconds;
    speed = Math.abs(speed) <= braking ? 0 : speed - Math.sign(speed) * braking;
  } else if (throttle !== 0) {
    /* Pushing forward when already rolling backwards is a brake first, then a
       change of direction: a car does not reverse into a wall of its own engine. */
    if (Math.sign(throttle) !== Math.sign(speed) && speed !== 0) {
      const braking = rules.accel * 1.4 * seconds;
      speed = Math.abs(speed) <= braking ? 0 : speed - Math.sign(speed) * braking;
    } else {
      speed += throttle * rules.accel * seconds;
    }
  } else {
    const shed = rules.drag * seconds;
    speed = Math.abs(speed) <= shed ? 0 : speed - Math.sign(speed) * shed;
  }

  speed = clamp(speed, -rules.reverse, top);

  /* A steering wheel does nothing to a parked car. Scaling the turn by the speed
     is what stops the car pirouetting on the spot.

     The sign is minus because forward is -z at heading 0: turning right means the
     heading runs down, and steering into reverse turns the car the other way,
     which is `Math.sign(speed)`. */
  const grip = clamp(Math.abs(speed) / 6, 0, 1);
  const heading = state.heading - steer * rules.turn * grip * seconds * Math.sign(speed || 1);

  /* Forward in this space is -z at heading 0, which matches how the camera faces. */
  const x = state.x - Math.sin(heading) * speed * seconds;
  const z = state.z - Math.cos(heading) * speed * seconds;

  const distance = Math.hypot(x, z);
  if (distance <= rules.radius) return { x, z, heading, speed };

  /* The edge of the room: slide along it and lose the speed that was pointing out
     of it, rather than stopping dead or driving off the disc. */
  const nx = x / distance;
  const nz = z / distance;
  const limited: CarState = {
    x: nx * rules.radius,
    z: nz * rules.radius,
    heading,
    speed: speed * 0.35,
  };
  return limited;
}

/** Where the chase camera sits: behind and above, which is where a driver looks. */
export function chaseCamera(
  state: CarState,
  distance = 9,
  height = 3.4
): { position: [number, number, number]; look: [number, number, number] } {
  return {
    position: [state.x + Math.sin(state.heading) * distance, height, state.z + Math.cos(state.heading) * distance],
    look: [state.x, 1, state.z],
  };
}

/** What a person is told while driving. */
export function describeSpeed(speed: number): string {
  const mph = Math.round(Math.abs(speed) * 2.23694);
  if (speed < -0.2) return `${mph} mph in reverse`;
  if (mph === 0) return "stopped";
  return `${mph} mph`;
}

/** A heading, in the words somebody would use to describe where they are going. */
export function describeHeading(heading: number): string {
  const turns = ((heading / (Math.PI * 2)) % 1 + 1) % 1;
  const points = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  const index = Math.round(turns * 8) % 8;
  return points[index] ?? "north";
}

/**
 * Where to park something in a room full of stars.
 *
 * The space is a disc of districts, and dropping a car at a fixed coordinate puts
 * it inside whatever happens to be there — which is invisible in code and obvious
 * the moment anyone looks. So the spot is computed: walk the rim at `radius` and
 * choose the bearing whose nearest node is furthest away, then face the middle.
 *
 * Ties go to the earliest bearing, so the answer is the same on every visit.
 */
export interface ParkingSpot {
  x: number;
  z: number;
  /** Facing the middle of the room, which is where the room is worth seeing. */
  heading: number;
  /** How far the nearest thing on the list is, in the space's own units. */
  clearance: number;
}

export function freeSpot(
  obstacles: readonly (readonly [number, number, number])[],
  options: { radius?: number; bearings?: number } = {}
): ParkingSpot {
  const radius = options.radius ?? 62;
  const bearings = Math.max(4, Math.round(options.bearings ?? 72));
  /* Only things near the floor matter: a star forty metres up is not in the way
     of a car. */
  const floor = obstacles.filter((point) => Math.abs(point[1]) < 12);

  let best: ParkingSpot | null = null;
  for (let step = 0; step < bearings; step += 1) {
    const turn = (step / bearings) * Math.PI * 2;
    const x = Math.sin(turn) * radius;
    const z = Math.cos(turn) * radius;
    let clearance = Number.POSITIVE_INFINITY;
    for (const point of floor) {
      clearance = Math.min(clearance, Math.hypot(point[0] - x, point[2] - z));
    }
    if (!best || clearance > best.clearance) {
      best = { x, z, heading: Math.atan2(x, z), clearance: floor.length ? clearance : radius };
    }
  }
  return best!;
}
