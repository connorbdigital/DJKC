import { describe, expect, it } from "vitest";
import {
  AIM_RATE,
  flightAsMarkdown,
  AIM_STEP,
  FLIGHT_AXES,
  FLIGHT_KEYS,
  PITCH_LIMIT,
  aimDirection,
  clampPitch,
  flightLine,
  flightVector,
  levelForward,
  pitchAfterHold,
  pitchAfterStep,
  pitchDegrees,
  pitchLabel,
  rightVector,
} from "./flight";

const base = { yaw: 0, pitch: 0, forward: 0, strafe: 0, lift: 0, followAim: true };
const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 5);

describe("the axes of flight", () => {
  it("looks along -Z when it is looking straight ahead", () => {
    near(levelForward(0).z, -1);
    const aim = aimDirection(0, 0);
    /* Level aim is the level forward: the two modes agree until you look up. */
    near(aim.x, 0);
    near(aim.y, 0);
    near(aim.z, -1);
  });

  it("aims up when pitch is positive, and the aim stays a unit vector", () => {
    const up = aimDirection(0, Math.PI / 6);
    near(up.y, 0.5);
    near(Math.hypot(up.x, up.y, up.z), 1);
    const sideways = aimDirection(Math.PI / 2, 0);
    near(sideways.x, -1);
  });

  it("flies where you look when aim flight is on: up and forward is a diagonal", () => {
    const move = flightVector({ ...base, pitch: Math.PI / 6, forward: 1 });
    expect(move.y).toBeGreaterThan(0.4);
    expect(move.z).toBeLessThan(-0.8);
    near(Math.hypot(move.x, move.y, move.z), 1);
  });

  it("stays on the horizon when aim flight is off, whatever you are looking at", () => {
    const move = flightVector({ ...base, pitch: Math.PI / 3, forward: 1, followAim: false });
    near(move.y, 0);
    near(move.z, -1);
  });

  it("combines forward, strafe and lift without ever going faster than one", () => {
    const move = flightVector({ ...base, pitch: 0.4, forward: 1, strafe: 1, lift: 1 });
    near(Math.hypot(move.x, move.y, move.z), 1);
    expect(move.x).toBeGreaterThan(0.3);
    expect(move.y).toBeGreaterThan(0.3);
  });

  it("keeps strafe horizontal, so sideways is sideways", () => {
    const move = flightVector({ ...base, strafe: 1 });
    near(move.y, 0);
    near(move.x, 1);
    near(rightVector(Math.PI / 2).x, 0);
  });

  it("has no direction when nothing is held", () => {
    expect(flightVector(base).raw).toBe(0);
  });

  it("clamps a stick that reports more than one, and swallows NaN", () => {
    near(flightVector({ ...base, forward: 1.4 }).raw, 1);
    expect(flightVector({ ...base, forward: Number.NaN }).raw).toBe(0);
  });

  it("clamps the aim to the camera's own limit", () => {
    near(clampPitch(9), PITCH_LIMIT);
    expect(pitchAfterStep(0, 1)).toBeCloseTo(AIM_STEP, 6);
    expect(pitchAfterHold(0, 1, 0.5)).toBeCloseTo(AIM_RATE * 0.5, 6);
    expect(pitchAfterStep(PITCH_LIMIT, 1)).toBe(PITCH_LIMIT);
    expect(pitchAfterHold(PITCH_LIMIT, 0, 1)).toBe(PITCH_LIMIT);
  });

  it("says where the aim is pointing, in degrees a person can picture", () => {
    expect(pitchLabel(0)).toBe("level");
    expect(pitchDegrees(Math.PI / 6)).toBe(30);
    expect(pitchLabel(Math.PI / 6)).toBe("30° up");
    expect(pitchLabel(-Math.PI / 4)).toBe("45° down");
  });

  it("tells you which mode you are in, in one line", () => {
    expect(flightLine(0, true)).toContain("where you look");
    expect(flightLine(0, false)).toContain("level flight");
    expect(flightLine(Math.PI / 6, true)).toContain("30° up");
  });

  it("writes the controls down, with every axis and the default mode", () => {
    const md = flightAsMarkdown();
    for (const axis of FLIGHT_AXES) expect(md).toContain(`| ${axis.axis} |`);
    expect(md).toContain("Aim flight is on by default");
    expect(md).toContain("30° up");
  });

  it("names every axis and every key, so none of them is hidden", () => {
    expect(FLIGHT_AXES.map((axis) => axis.axis)).toEqual(["forward", "strafe", "lift", "pitch"]);
    expect(FLIGHT_KEYS.aimUp).toContain("r");
    expect(FLIGHT_KEYS.aimDown).toContain("v");
    expect(FLIGHT_KEYS.toggleAim).toBe("x");
  });
});
