import { describe, expect, it } from "vitest";
import {
  VR_DASH_DISTANCE,
  VR_SNAP_TURN,
  applyDeadzone,
  dashDestination,
  flattenDirection,
  nearestNodeToRay,
  snapTurn,
  wrapYaw,
} from "./atlasVr";

const BOUNDS = { maxRadius: 300, minY: 1.7, maxY: 160 };

describe("flattenDirection", () => {
  it("projects onto the horizontal and normalises", () => {
    expect(flattenDirection({ x: 3, y: 9, z: 4 })).toEqual({ x: 0.6, y: 0, z: 0.8 });
  });

  it("refuses a near-vertical aim", () => {
    expect(flattenDirection({ x: 0, y: 1, z: 0 })).toBeNull();
    expect(flattenDirection({ x: 0, y: -0.00001, z: 0 })).toBeNull();
  });

  it("refuses a zero or non-finite direction", () => {
    expect(flattenDirection({ x: 0, y: 0, z: 0 })).toBeNull();
    expect(flattenDirection({ x: NaN, y: 0, z: 1 })).toBeNull();
  });
});

describe("dashDestination", () => {
  it("moves a fixed distance level, keeping the altitude it started at", () => {
    const to = dashDestination({ x: 0, y: 40, z: 0 }, { x: 0, y: -5, z: -2 }, 10, BOUNDS);
    expect(to).toEqual({ x: 0, y: 40, z: -10 });
  });

  it("goes nowhere when aimed straight up or down", () => {
    const from = { x: 12, y: 30, z: -4 };
    expect(dashDestination(from, { x: 0, y: 1, z: 0 }, VR_DASH_DISTANCE, BOUNDS)).toEqual(from);
  });

  it("stops at the edge of the world instead of through it", () => {
    const to = dashDestination({ x: 290, y: 20, z: 0 }, { x: 1, y: 0, z: 0 }, 50, BOUNDS);
    expect(Math.hypot(to.x, to.z)).toBeCloseTo(300, 6);
    expect(to.y).toBe(20);
  });

  it("clamps the height into the same limits the desktop clamp uses", () => {
    expect(dashDestination({ x: 0, y: 0.5, z: 0 }, { x: 1, y: 0, z: 0 }, 5, BOUNDS).y).toBe(1.7);
    expect(dashDestination({ x: 0, y: 500, z: 0 }, { x: 1, y: 0, z: 0 }, 5, BOUNDS).y).toBe(160);
  });
});

describe("applyDeadzone", () => {
  it("silences the middle of the stick", () => {
    expect(applyDeadzone(0.1)).toBe(0);
    expect(applyDeadzone(-0.15)).toBe(0);
    expect(applyDeadzone(0)).toBe(0);
  });

  it("rescales what is left so full deflection is still full", () => {
    expect(applyDeadzone(1)).toBeCloseTo(1, 9);
    expect(applyDeadzone(-1)).toBeCloseTo(-1, 9);
    expect(applyDeadzone(0.575)).toBeCloseTo(0.5, 9);
  });

  it("treats a missing reading as centred, not as a lurch", () => {
    expect(applyDeadzone(NaN)).toBe(0);
    expect(applyDeadzone(Infinity)).toBe(0);
  });
});

describe("snapTurn", () => {
  it("turns right when the stick goes right — yaw decreases", () => {
    const turned = snapTurn(0, 0.9, false);
    expect(turned.yaw).toBeCloseTo(-VR_SNAP_TURN, 9);
    expect(turned.latched).toBe(true);
  });

  it("turns left when the stick goes left", () => {
    expect(snapTurn(0, -0.9, false).yaw).toBeCloseTo(VR_SNAP_TURN, 9);
  });

  it("ignores a gentle lean", () => {
    expect(snapTurn(0.4, 0.3, false)).toEqual({ yaw: 0.4, latched: false });
  });

  it("turns once while held, however long the hold", () => {
    let state = snapTurn(0, 1, false);
    for (let i = 0; i < 30; i++) state = snapTurn(state.yaw, 1, state.latched);
    expect(state.yaw).toBeCloseTo(-VR_SNAP_TURN, 9);
  });

  it("releases only when the stick comes home, then can turn again", () => {
    const held = snapTurn(0, 1, false);
    const stillHeld = snapTurn(held.yaw, 0.4, held.latched);
    expect(stillHeld).toEqual({ yaw: held.yaw, latched: true });
    const released = snapTurn(stillHeld.yaw, 0.1, stillHeld.latched);
    expect(released.latched).toBe(false);
    const again = snapTurn(released.yaw, 1, released.latched);
    expect(again.yaw).toBeCloseTo(-2 * VR_SNAP_TURN, 9);
  });

  it("wraps the yaw instead of growing past the horizon", () => {
    const turned = snapTurn(Math.PI - 0.1, -1, false);
    expect(turned.yaw).toBeLessThan(0);
    expect(turned.yaw).toBeGreaterThanOrEqual(-Math.PI);
  });
});

describe("wrapYaw", () => {
  it("keeps any heading inside [-π, π)", () => {
    expect(wrapYaw(0)).toBe(0);
    expect(wrapYaw(Math.PI)).toBeCloseTo(-Math.PI, 9);
    expect(wrapYaw(4 * Math.PI)).toBeCloseTo(0, 9);
    expect(wrapYaw(-3 * Math.PI)).toBeCloseTo(-Math.PI, 9);
  });
});

describe("nearestNodeToRay", () => {
  const nodes = [
    { id: "ahead", position: [0, 0, -50] as [number, number, number], size: 4 },
    { id: "aside", position: [30, 0, -50] as [number, number, number], size: 4 },
    { id: "behind", position: [0, 0, 40] as [number, number, number], size: 6 },
  ];

  it("finds the node the ray points at", () => {
    const hit = nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, nodes);
    expect(hit?.id).toBe("ahead");
    expect(hit?.distance).toBeCloseTo(50, 6);
    expect(hit?.angle).toBeCloseTo(0, 9);
  });

  it("never offers a node behind the hand", () => {
    const hit = nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, [
      { id: "behind", position: [0.5, 0, 40], size: 6 },
    ]);
    expect(hit).toBeNull();
  });

  it("forgives a wobble that still points at the star, and not one that does not", () => {
    const near = nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0.05, y: 0, z: -1 }, nodes);
    expect(near?.id).toBe("ahead");
    const far = nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0.5, y: 0, z: -1 }, nodes);
    expect(far?.id).not.toBe("ahead");
  });

  it("a bigger star absorbs a wider miss than a speck at the same distance", () => {
    const dir = { x: 0.12, y: 0, z: -1 };
    const big = nearestNodeToRay({ x: 0, y: 0, z: 0 }, dir, [
      { id: "sun", position: [0, 0, -50], size: 10 },
    ]);
    const small = nearestNodeToRay({ x: 0, y: 0, z: 0 }, dir, [
      { id: "speck", position: [0, 0, -50], size: 0.8 },
    ]);
    expect(big?.id).toBe("sun");
    expect(small).toBeNull();
  });

  it("prefers the smaller angle over the nearer node", () => {
    const hit = nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, [
      { id: "near-but-off", position: [2, 0, -10], size: 4 },
      { id: "far-but-true", position: [0, 0, -80], size: 4 },
    ]);
    expect(hit?.id).toBe("far-but-true");
  });

  it("refuses a zero direction", () => {
    expect(nearestNodeToRay({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, nodes)).toBeNull();
  });
});
