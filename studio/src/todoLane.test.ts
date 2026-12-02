import { describe, expect, it } from "vitest";
import { laneOf, landedLine, laneText, parseDone, toggleDone } from "./todoLane";
import { TODOS } from "./resources";

describe("the lane", () => {
  it("survives whatever is in storage", () => {
    expect(parseDone(null)).toEqual([]);
    expect(parseDone("not json")).toEqual([]);
    expect(parseDone('{"a":1}')).toEqual([]);
    expect(parseDone('["a","a",2,""]')).toEqual(["a"]);
  });

  it("ticks and unticks without losing the rest", () => {
    expect(toggleDone([], "a")).toEqual(["a"]);
    expect(toggleDone(["a", "b"], "a")).toEqual(["b"]);
  });

  it("puts what is due first and the small things before the big ones", () => {
    const lane = laneOf(TODOS, []);
    const order = lane.open.map((todo) => todo.state);
    expect(lane.open).toHaveLength(TODOS.length);
    expect(order[0]).toBe("now");
    /* The states run once each, in order, without coming back. */
    const rank = { now: 0, next: 1, later: 2 } as const;
    const ranks = order.map((state) => rank[state]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    /* Within a state, no L comes before an S. */
    const nowEfforts = lane.open.filter((todo) => todo.state === "now").map((todo) => todo.effort);
    const effort = { S: 0, M: 1, L: 2 } as const;
    const efforts = nowEfforts.map((entry) => effort[entry]);
    expect(efforts).toEqual([...efforts].sort((a, b) => a - b));
  });

  it("counts what is left in each state, and never in the ticked ones", () => {
    const first = TODOS[0]!;
    const lane = laneOf(TODOS, [first.id]);
    expect(lane.done.map((todo) => todo.id)).toEqual([first.id]);
    expect(lane.open).toHaveLength(TODOS.length - 1);
    expect(lane.byState.now + lane.byState.next + lane.byState.later).toBe(TODOS.length - 1);
    expect(lane.nextUp?.id).not.toBe(first.id);
  });

  it("writes the line the changelog wants, and the lane as text", () => {
    const todo = TODOS[0]!;
    const line = landedLine(todo, "#999", "2026-01-02");
    expect(line).toContain(todo.title);
    expect(line).toContain("#999, 2026-01-02");
    const text = laneText(TODOS, [todo.id]);
    expect(text).toContain(`${TODOS.length - 1} open`);
    expect(text).not.toContain(`1. [${todo.state}/${todo.effort}/${todo.where}] ${todo.title}`);
  });
});
