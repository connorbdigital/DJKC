import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deploysBody } from "../api/deploys";
import { DEPLOY_PROJECTS, NOT_CONFIGURED } from "./deploys";

const now = Date.UTC(2026, 10, 20, 12, 0, 0);

const deployment = (over: Record<string, unknown> = {}) => ({
  uid: "dpl_1",
  name: "studio",
  url: "studio-abc.vercel.app",
  state: "READY",
  target: "production",
  created: now - 2 * 3600_000,
  ready: now - 2 * 3600_000 + 60_000,
  meta: { githubCommitSha: "9ebef9e1234567890abcdef", githubCommitRef: "main" },
  ...over,
});

const realFetch = globalThis.fetch;

beforeEach(() => {
  vi.unstubAllEnvs();
  delete process.env.VERCEL_TOKEN;
  delete process.env.VERCEL_TEAM_ID;
  delete process.env.VERCEL_ORG_ID;
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("the deploys endpoint", () => {
  it("says it is not configured rather than showing an empty list", async () => {
    const body = await deploysBody(now);
    expect(body.configured).toBe(false);
    expect(body.deploys).toEqual([]);
    expect(body.note).toBe(NOT_CONFIGURED);
    expect(body.note).toContain("VERCEL_TOKEN");
    /* The three projects are still named, so the page has a shape. */
    expect((body.projects as { name: string }[]).map((project) => project.name)).toEqual(
      DEPLOY_PROJECTS.map((project) => project.name)
    );
  });

  it("asks Vercel once, with the token, and never returns it", async () => {
    process.env.VERCEL_TOKEN = "vercel_secret_token_do_not_leak";
    const seen: { url: string; headers: Record<string, string> }[] = [];
    globalThis.fetch = vi.fn(async (url: URL | string, init?: RequestInit) => {
      seen.push({ url: String(url), headers: (init?.headers ?? {}) as Record<string, string> });
      return new Response(JSON.stringify({ deployments: [deployment()] }), { status: 200 });
    }) as unknown as typeof fetch;

    const body = await deploysBody(now);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.url).toContain("api.vercel.com");
    expect(seen[0]!.url).toContain("limit=30");
    expect(seen[0]!.headers.Authorization).toBe("Bearer vercel_secret_token_do_not_leak");
    expect(JSON.stringify(body)).not.toContain("vercel_secret_token_do_not_leak");
    expect(body.configured).toBe(true);
  });

  it("turns a raw deployment into a sentence with the commit in it", async () => {
    process.env.VERCEL_TOKEN = "t";
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ deployments: [deployment()], pagination: {} }), { status: 200 })
    ) as unknown as typeof fetch;

    const body = await deploysBody(now);
    const states = body.states as { project: string; sentence: string }[];
    const studio = states.find((state) => state.project === "studio")!;
    expect(studio.sentence).toBe("Live from 9ebef9e, 1 hour ago.");
  });

  it("passes the team through when the deployment knows it", async () => {
    process.env.VERCEL_TOKEN = "t";
    process.env.VERCEL_TEAM_ID = "team_abc";
    let asked = "";
    globalThis.fetch = vi.fn(async (url: URL | string) => {
      asked = String(url);
      return new Response(JSON.stringify({ deployments: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    await deploysBody(now);
    expect(asked).toContain("teamId=team_abc");
  });

  it("explains a refused token without repeating Vercel's body", async () => {
    process.env.VERCEL_TOKEN = "expired";
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ error: { message: "Invalid token: expired" } }), { status: 403 })
    ) as unknown as typeof fetch;

    const body = await deploysBody(now);
    expect(body.ok).toBe(false);
    expect(body.configured).toBe(true);
    expect(body.status).toBe(403);
    expect(String(body.error)).toContain("refused the token");
    expect(JSON.stringify(body)).not.toContain("expired");
  });

  it("survives Vercel answering HTML, and a fetch that throws", async () => {
    process.env.VERCEL_TOKEN = "t";
    globalThis.fetch = vi.fn(async () => new Response("<html>bad gateway</html>", { status: 200 })) as unknown as typeof fetch;
    const notJson = await deploysBody(now);
    expect(notJson.ok).toBe(false);
    expect(String(notJson.error)).toContain("not JSON");

    globalThis.fetch = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    const thrown = await deploysBody(now);
    expect(thrown.ok).toBe(false);
    expect(String(thrown.error)).toContain("could not reach Vercel");
  });

  it("reports a timeout as a timeout", async () => {
    process.env.VERCEL_TOKEN = "t";
    globalThis.fetch = vi.fn(async () => {
      const problem = new Error("aborted");
      problem.name = "AbortError";
      throw problem;
    }) as unknown as typeof fetch;
    const body = await deploysBody(now);
    expect(body.status).toBe(504);
    expect(String(body.error)).toContain("did not answer within 8 seconds");
  });

  it("keeps the page about this repository's three projects", async () => {
    process.env.VERCEL_TOKEN = "t";
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          deployments: [
            deployment(),
            deployment({ uid: "dpl_2", name: "some-other-thing", target: "production" }),
          ],
        }),
        { status: 200 }
      )
    ) as unknown as typeof fetch;

    const body = await deploysBody(now);
    const states = body.states as { project: string }[];
    expect(states.map((state) => state.project)).toEqual(["djkc", "ecommerce", "studio"]);
    expect(body.others).toBe(1);
  });
});
