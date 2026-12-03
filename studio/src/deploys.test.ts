import { describe, expect, it } from "vitest";
import {
  DEPLOY_PROJECTS,
  NOT_CONFIGURED,
  ageOf,
  normaliseDeploy,
  normaliseDeployments,
  projectStates,
  stateWord,
  type DeployRow,
} from "./deploys";

const now = Date.UTC(2026, 10, 20, 12, 0, 0);
const hour = 3600_000;

const raw = (over: Record<string, unknown> = {}) => ({
  uid: "dpl_1",
  name: "studio",
  url: "studio-abc123.vercel.app",
  state: "READY",
  target: "production",
  created: now - 3 * hour,
  ready: now - 3 * hour + 90_000,
  meta: {
    githubCommitSha: "9ebef9e4a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
    githubCommitRef: "main",
    githubCommitMessage: "A count with no identifier: what the shop actually knows",
  },
  ...over,
});

describe("the words Vercel uses", () => {
  it("translates every state it ships, and admits the ones it does not know", () => {
    expect(stateWord("READY")).toBe("live");
    expect(stateWord("BUILDING")).toBe("building");
    expect(stateWord("INITIALIZING")).toBe("building");
    expect(stateWord("QUEUED")).toBe("queued");
    expect(stateWord("ERROR")).toBe("failed");
    expect(stateWord("CANCELED")).toBe("cancelled");
    expect(stateWord("SOMETHING_NEW")).toBe("unknown");
    expect(stateWord(undefined)).toBe("unknown");
    expect(stateWord(42)).toBe("unknown");
  });

  it("counts age coarsely, and says nothing rather than something wrong", () => {
    expect(ageOf(now - 30_000, now)).toBe("just now");
    expect(ageOf(now - 60_000, now)).toBe("1 minute ago");
    expect(ageOf(now - 2 * 60_000, now)).toBe("2 minutes ago");
    expect(ageOf(now - hour, now)).toBe("1 hour ago");
    expect(ageOf(now - 3 * hour, now)).toBe("3 hours ago");
    expect(ageOf(now - 26 * hour, now)).toBe("1 day ago");
    expect(ageOf(now - 40 * 24 * hour, now)).toBe("1 month ago");
    expect(ageOf(0, now)).toBe("at an unknown time");
    expect(ageOf(Number.NaN, now)).toBe("at an unknown time");
    /* A clock skew must not produce "-2 hours ago". */
    expect(ageOf(now + hour, now)).toBe("just now");
  });
});

describe("one deployment", () => {
  it("keeps the commit someone would paste into GitHub", () => {
    const row = normaliseDeploy(raw(), now)!;
    expect(row.commit).toBe("9ebef9e");
    expect(row.branch).toBe("main");
    expect(row.production).toBe(true);
    expect(row.url).toBe("studio-abc123.vercel.app");
    expect(row.words).toBe("live since 09:01 UTC");
    /* Age counts from the finish, so a build that took 90 seconds reads as 2h58m
       — "2 hours ago" is the honest number, not "3". */
    expect(row.age).toBe("2 hours ago");
  });

  it("does not call a preview live", () => {
    const row = normaliseDeploy(raw({ target: "preview" }), now)!;
    expect(row.production).toBe(false);
    expect(row.words).toBe("built, and it is a preview");
  });

  it("refuses a record it cannot name", () => {
    expect(normaliseDeploy(null, now)).toBeNull();
    expect(normaliseDeploy({ uid: "dpl_1" }, now)).toBeNull();
    expect(normaliseDeploy({ name: "studio" }, now)).toBeNull();
    expect(normaliseDeploy("nonsense", now)).toBeNull();
  });

  it("survives a shape change upstream rather than throwing", () => {
    const row = normaliseDeploy({ uid: "dpl_2", name: "djkc", state: "MYSTERY", meta: "not an object" }, now)!;
    expect(row.state).toBe("unknown");
    expect(row.words).toBe("in a state this page does not recognise");
    expect(row.commit).toBeNull();
    expect(row.age).toBe("at an unknown time");
  });

  it("sorts newest first and cuts to the limit", () => {
    const rows = normaliseDeployments(
      {
        deployments: [
          raw({ uid: "old", ready: now - 30 * hour }),
          raw({ uid: "new", ready: now - hour }),
          raw({ uid: "middle", ready: now - 5 * hour }),
        ],
      },
      now,
      2
    );
    expect(rows.map((row) => row.id)).toEqual(["new", "middle"]);
  });

  it("reads a bare array too, because that is what some versions answer", () => {
    expect(normaliseDeployments([raw({ uid: "one" })], now)).toHaveLength(1);
    expect(normaliseDeployments(null, now)).toEqual([]);
  });
});

describe("what the page says about each project", () => {
  const row = (over: Partial<DeployRow>): DeployRow => ({
    id: over.id ?? "dpl",
    project: over.project ?? "studio",
    state: over.state ?? "live",
    words: "",
    production: over.production ?? true,
    commit: over.commit ?? "abc1234",
    branch: "main",
    message: null,
    url: null,
    at: over.at ?? now - hour,
    age: ageOf(over.at ?? now - hour, now),
  });

  it("covers the three projects this repository deploys", () => {
    const states = projectStates([], now);
    expect(states.map((state) => state.project)).toEqual(DEPLOY_PROJECTS.map((project) => project.name));
    for (const state of states) {
      expect(state.sentence).toBe("No deployment of this project has been recorded.");
      expect(state.what.length).toBeGreaterThan(10);
    }
  });

  const only = (name: string, states: ReturnType<typeof projectStates>) => states.find((state) => state.project === name)!;

  it("answers the question in one sentence, with the commit in it", () => {
    const studio = only("studio", projectStates([row({ commit: "1ad3762", at: now - 2 * hour })], now));
    expect(studio.sentence).toBe("Live from 1ad3762, 2 hours ago.");
    expect(studio.live?.commit).toBe("1ad3762");
  });

  it("reports a build in flight without pretending it has replaced production", () => {
    const studio = only("studio", projectStates(
      [
        row({ id: "building", state: "building", commit: "def5678", at: now - 60_000 }),
        row({ id: "live", state: "live", commit: "abc1234", at: now - 4 * hour }),
      ],
      now
    ));
    expect(studio.live?.commit).toBe("abc1234");
    expect(studio.arriving?.commit).toBe("def5678");
    expect(studio.sentence).toBe("Live from abc1234 (4 hours ago); def5678 is building now.");
  });

  it("does not let a preview become the answer to 'is production live'", () => {
    const studio = only("studio", projectStates([row({ state: "live", production: false, commit: "feedbee" })], now));
    expect(studio.live).toBeNull();
    expect(studio.sentence).toContain("No production deployment found");
  });

  it("says the site is still serving after a failed build", () => {
    const studio = only("studio", projectStates(
      [
        row({ id: "failed", state: "failed", commit: "bad0000", at: now - 20 * 60_000 }),
        row({ id: "live", state: "live", commit: "abc1234", at: now - 3 * hour }),
      ],
      now
    ));
    expect(studio.sentence).toBe("Live from abc1234, 3 hours ago.");
    expect(studio.latest?.state).toBe("failed");
  });

  it("warns when nothing is live and the last attempt failed", () => {
    const studio = only("studio", projectStates([row({ state: "failed", commit: "bad0000", at: now - 10 * 60_000 })], now));
    expect(studio.sentence).toContain("The last production build failed 10 minutes ago");
    expect(studio!.sentence).toContain("check Vercel");
  });

  it("notices when the live build is more than a fortnight old", () => {
    const studio = only("studio", projectStates([row({ at: now - 20 * 24 * hour })], now));
    expect(studio.sentence).toContain("more than a fortnight");
  });

  it("only counts this project's deployments", () => {
    const states = projectStates([row({ project: "ecommerce", commit: "e123456" })], now);
    expect(states.find((state) => state.project === "ecommerce")!.live?.commit).toBe("e123456");
    expect(states.find((state) => state.project === "studio")!.live).toBeNull();
  });
});

describe("the missing-token sentence", () => {
  it("names the variable, and says what the page cannot do without it", () => {
    expect(NOT_CONFIGURED).toContain("VERCEL_TOKEN");
    expect(NOT_CONFIGURED).toContain("rather than guessing");
  });
});
