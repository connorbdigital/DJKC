import { describe, expect, it } from "vitest";
import {
  DEFAULT_LIMITS,
  IDLE_INPUT,
  freeSpot,
  chaseCamera,
  describeHeading,
  describeSpeed,
  startingCar,
  stepCar,
  type CarInput,
  type CarState,
} from "./atlasDrive";

const input = (over: Partial<CarInput> = {}): CarInput => ({ ...IDLE_INPUT, ...over });
const FRAME = 1 / 60;

/** Drive for `seconds` at a fixed frame rate, and give back where you ended up. */
const drive = (state: CarState, over: Partial<CarInput>, seconds: number, limits = {}): CarState => {
  let next = state;
  for (let elapsed = 0; elapsed < seconds; elapsed += FRAME) next = stepCar(next, input(over), FRAME, limits);
  return next;
};

describe("stepCar", () => {
  it("starts still, and staying still costs nothing", () => {
    const parked = startingCar();
    expect(parked).toEqual({ x: 0, z: 46, heading: 0, speed: 0 });
    expect(stepCar(parked, IDLE_INPUT, 1)).toEqual(parked);
    expect(stepCar(parked, input({ steer: 1 }), 1).heading).toBe(0);
  });

  it("accelerates, and lifts off to a stop rather than to a coast forever", () => {
    const moving = drive(startingCar(), { throttle: 1 }, 2);
    expect(moving.speed).toBeGreaterThan(10);
    const rolling = drive(moving, {}, 6);
    expect(rolling.speed).toBe(0);
    expect(rolling.z).toBeLessThan(moving.z);
  });

  it("never goes faster than the car allows, boost or not", () => {
    /* A room big enough that the edge is not what is being measured here. */
    const flat = drive(startingCar(), { throttle: 1 }, 30, { radius: 100000 });
    expect(flat.speed).toBeLessThanOrEqual(DEFAULT_LIMITS.top + 0.001);
    const boosted = drive(startingCar(), { throttle: 1, boost: true }, 30, { radius: 100000 });
    expect(boosted.speed).toBeGreaterThan(flat.speed);
    expect(boosted.speed).toBeLessThanOrEqual(DEFAULT_LIMITS.top * 1.8 + 0.001);
  });

  it("drives forward into -z, and steers right towards +x", () => {
    const straight = drive(startingCar([0, 0]), { throttle: 1 }, 1);
    expect(straight.z).toBeLessThan(0);
    expect(straight.x).toBeCloseTo(0, 3);

    const right = drive(startingCar([0, 0], 0), { throttle: 1, steer: 1 }, 2);
    expect(right.heading).toBeLessThan(0);
    expect(right.x).toBeGreaterThan(0.5);
  });

  it("reverses, and steers the other way doing it", () => {
    const back = drive(startingCar([0, 0]), { throttle: -1 }, 1.5);
    expect(back.speed).toBeLessThan(-1);
    expect(back.z).toBeGreaterThan(0);
    const reverseRight = drive(startingCar([0, 0]), { throttle: -1, steer: 1 }, 3);
    expect(reverseRight.heading).toBeGreaterThan(0);
  });

  it("brakes harder than it coasts", () => {
    const rolling = drive(startingCar([0, 0]), { throttle: 1 }, 2);
    const braking = drive(rolling, { brake: true }, 0.5);
    const coasting = drive(rolling, {}, 0.5);
    expect(braking.speed).toBeLessThan(coasting.speed);
  });

  it("treats throttle against the direction of travel as a brake first", () => {
    const rolling = drive(startingCar([0, 0]), { throttle: 1 }, 1);
    const oneFrame = stepCar(rolling, input({ throttle: -1 }), FRAME);
    /* A push backwards on a car rolling forwards slows it; it does not flip it
       into reverse in a single frame. */
    expect(oneFrame.speed).toBeLessThan(rolling.speed);
    expect(oneFrame.speed).toBeGreaterThan(-1);
  });

  it("slides along the edge of the room instead of leaving it", () => {
    /* Facing away from the middle, so it is the edge it meets. */
    const outside = drive(startingCar([0, 140], Math.PI), { throttle: 1 }, 40, { radius: 150 });
    const distance = Math.hypot(outside.x, outside.z);
    expect(distance).toBeLessThanOrEqual(150.0001);
    expect(distance).toBeGreaterThan(140);
    /* And it is still moving: the room redirects, it does not stop the car. */
    expect(Math.abs(outside.speed)).toBeGreaterThan(0);
  });

  it("clamps a two-second tab-switch to one frame's worth of movement", () => {
    const rolling = drive(startingCar([0, 0]), { throttle: 1 }, 2);
    const jumped = stepCar(rolling, input({ throttle: 1 }), 2);
    const oneFrame = stepCar(rolling, input({ throttle: 1 }), 0.05);
    expect(jumped).toEqual(oneFrame);
  });
});

describe("the car's words", () => {
  it("puts the chase camera behind the car, whichever way it points", () => {
    const north = chaseCamera({ x: 0, z: 0, heading: 0, speed: 0 });
    expect(north.position[2]).toBeGreaterThan(0);
    expect(north.position[1]).toBeGreaterThan(north.look[1]);
    const south = chaseCamera({ x: 0, z: 0, heading: Math.PI, speed: 0 });
    expect(south.position[2]).toBeLessThan(0);
    expect(south.look).toEqual([0, 1, 0]);
  });

  it("says the speed in mph, and that it is stopped or reversing", () => {
    expect(describeSpeed(0)).toBe("stopped");
    expect(describeSpeed(10)).toBe("22 mph");
    expect(describeSpeed(-3)).toBe("7 mph in reverse");
  });

  it("names the heading in points, wrapping cleanly", () => {
    expect(describeHeading(0)).toBe("north");
    expect(describeHeading(Math.PI / 2)).toBe("east");
    expect(describeHeading(Math.PI)).toBe("south");
    expect(describeHeading(-Math.PI / 2)).toBe("west");
    expect(describeHeading(Math.PI * 2)).toBe("north");
  });
});

describe("freeSpot", () => {
  const node = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];

  it("parks where the nearest star is furthest away", () => {
    /* One star sitting on the rim at +z: the car must not be parked on top of it. */
    const spot = freeSpot([node(0, 2, 62)]);
    const distance = Math.hypot(0 - spot.x, 62 - spot.z);
    expect(distance).toBeGreaterThan(50);
    expect(spot.clearance).toBeCloseTo(distance, 3);
  });

  it("ignores what is up in the air, and faces the middle", () => {
    const high = freeSpot([node(0, 80, 62)]);
    const empty = freeSpot([]);
    expect(high).toEqual(empty);
    /* Facing the middle means the heading points back at (0, 0). */
    const forwardX = -Math.sin(empty.heading);
    const forwardZ = -Math.cos(empty.heading);
    expect(forwardX * -empty.x + forwardZ * -empty.z).toBeGreaterThan(0);
  });

  it("is the same answer twice, on the same rim", () => {
    const stars = [node(20, 0, 40), node(-40, 0, 20), node(0, 0, -60)];
    expect(freeSpot(stars)).toEqual(freeSpot(stars));
    expect(Math.hypot(freeSpot(stars).x, freeSpot(stars).z)).toBeCloseTo(62, 5);
  });

  it("takes the rim it is given", () => {
    const narrow = freeSpot([], { radius: 20 });
    expect(Math.hypot(narrow.x, narrow.z)).toBeCloseTo(20, 5);
    expect(narrow.clearance).toBe(20);
  });
});
