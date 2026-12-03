import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRIDGE_REFUSES, BRIDGE_SURFACE, GENERATE_SUFFIX, ME_PATH, PROJECTS_PATH, PROJECT_PREFIX } from "./anything";

/**
 * "May the Studio write to Anything?" is a decision, and this is where it is
 * enforced. Anything's API can create, rename, publish and delete; this bridge
 * forwards three reads and one prompt, and a fifth call has to be argued for in
 * this file rather than appear in a diff.
 */
const source = readFileSync(new URL("../api/anything.ts", import.meta.url), "utf8");

describe("the Anything bridge's surface", () => {
  it("is three reads and one write, and nothing else", () => {
    expect(BRIDGE_SURFACE.map((call) => `${call.method} ${call.path}`)).toEqual([
      `GET ${ME_PATH}`,
      `GET ${PROJECTS_PATH}`,
      `GET ${PROJECT_PREFIX}{id}`,
      `POST ${PROJECT_PREFIX}{id}${GENERATE_SUFFIX}`,
    ]);
    for (const call of BRIDGE_SURFACE) expect(call.what.length).toBeGreaterThan(10);
  });

  it("issues no method the decision does not cover", () => {
    const methods = [...source.matchAll(/method:\s*"([A-Z]+)"/g)].map((match) => match[1]);
    expect(new Set(methods)).toEqual(new Set(["GET", "POST"]));
    for (const verb of ["PUT", "PATCH", "DELETE"]) {
      expect(source.toUpperCase()).not.toContain(`METHOD: "${verb}"`);
    }
  });

  it("builds every upstream path from a declared prefix", () => {
    /* No call is made to a path written in place: they all come from the three
       constants above, so the table and the code cannot drift. */
    const callLiterals = [...source.matchAll(/(?:fetch|anythingTarget)\(\s*"(\/v0\/[^"]*)"/g)].map((match) => match[1]);
    expect(callLiterals).toEqual([]);
    for (const name of ["ME_PATH", "PROJECTS_PATH"]) expect(source).toContain(name);
    for (const prefix of [ME_PATH, PROJECTS_PATH, PROJECT_PREFIX]) expect(prefix.startsWith("/v0/api/")).toBe(true);
  });

  it("says what it refuses, in words a person can quote", () => {
    expect(BRIDGE_REFUSES).toHaveLength(6);
    for (const refusal of BRIDGE_REFUSES) expect(refusal.length).toBeGreaterThan(8);
  });
});
