import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ENDPOINT,
  PROJECTS_KEY,
  TOKEN_KEY,
  loadProjects,
  normalise,
  readBrowserProjects,
  readToken,
  saveProjects,
  writeBrowserProjects,
  writeToken,
} from "./atlasProjectStore";

/**
 * The store's rules, without a browser and without a network.
 *
 * `fetchImpl` is injected everywhere, so every branch below is a real fetch
 * answer rather than a mock of this module. The four things being protected:
 * the browser copy always works, a token is required to touch the cloud, a
 * mismatch is shown rather than merged, and no failure loses a project.
 */

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const project = (label: string, line = "A restaurant site with a table booking form") => ({ label, line });
const answer = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("the browser copy", () => {
  it("round-trips through the Atlas's own validator", () => {
    writeBrowserProjects(normalise([project("Hilltop"), project("A")]));
    const read = readBrowserProjects();
    /* "A" is one character, and the Atlas refuses a label that short. */
    expect(read.map((entry) => entry.label)).toEqual(["Hilltop"]);
    expect(read[0]!.id).toBe("project-own-hilltop");
  });

  it("survives rubbish, and storage that throws", () => {
    expect(readBrowserProjects("not json")).toEqual([]);
    expect(readBrowserProjects("null")).toEqual([]);
    expect(readBrowserProjects(JSON.stringify([{ nope: true }, 42]))).toEqual([]);

    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
        setItem: () => {
          throw new Error("blocked");
        },
        removeItem: () => {},
      },
    });
    expect(readBrowserProjects()).toEqual([]);
    expect(() => writeBrowserProjects(normalise([project("Hilltop")]))).not.toThrow();
  });

  it("keeps the key stable, because a rename is a lost project", () => {
    expect(PROJECTS_KEY).toBe("atlas:projects:v1");
    expect(TOKEN_KEY).toBe("atlas:store-token");
  });
});

describe("the token", () => {
  it("is remembered only when it is not blank", () => {
    writeToken("  secret-token  ");
    expect(readToken()).toBe("secret-token");
    writeToken("   ");
    expect(readToken()).toBe("");
  });
});

describe("loading", () => {
  it("never calls the network without a token, and says where they are", async () => {
    const call = vi.fn() as unknown as typeof fetch;
    writeBrowserProjects(normalise([project("Hilltop")]));
    const loaded = await loadProjects({ token: "", fetchImpl: call });
    expect(call).not.toHaveBeenCalled();
    expect(loaded.source).toBe("browser");
    expect(loaded.note).toContain("ATLAS_STORE_TOKEN");
    expect(loaded.projects).toHaveLength(1);
  });

  it("sends the token as a header, and nothing in the URL", async () => {
    const call = vi.fn(async () => new Response(JSON.stringify({ projects: [] }), { status: 200 })) as unknown as typeof fetch;
    await loadProjects({ token: "t0ken", browser: [], fetchImpl: call });
    const [url, init] = (call as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0]!;
    expect(url).toBe(ENDPOINT);
    expect((init.headers as Record<string, string>)["X-Atlas-Token"]).toBe("t0ken");
    expect(url).not.toContain("t0ken");
  });

  it("prefers the cloud copy, and validates it as strictly as a typed one", async () => {
    const loaded = await loadProjects({
      token: "t",
      browser: [],
      fetchImpl: answer({ projects: [project("Hilltop"), { label: "x" }, "nonsense"] }),
    });
    expect(loaded.source).toBe("cloud");
    expect(loaded.projects.map((entry) => entry.label)).toEqual(["Hilltop"]);
  });

  it("shows a mismatch instead of merging it", async () => {
    const loaded = await loadProjects({
      token: "t",
      browser: normalise([project("Mine", "Something I typed here")]),
      fetchImpl: answer({ projects: [project("Theirs", "Something typed on another machine")] }),
    });
    expect(loaded.conflict?.map((entry) => entry.label)).toEqual(["Mine"]);
    expect(loaded.note).toContain("Nothing has been overwritten");
    /* The browser copy is what is shown, because it is the one somebody can see. */
    expect(loaded.projects.map((entry) => entry.label)).toEqual(["Mine"]);
  });

  it("does not call a matching copy a conflict", async () => {
    const mine = normalise([project("Hilltop")]);
    const loaded = await loadProjects({ token: "t", browser: mine, fetchImpl: answer({ projects: mine }) });
    expect(loaded.conflict).toBeNull();
  });

  it("falls back, and says which failure it was", async () => {
    const notConfigured = await loadProjects({ token: "t", browser: normalise([project("Hilltop")]), fetchImpl: answer({ ok: false }, 503) });
    expect(notConfigured.source).toBe("browser");
    expect(notConfigured.note).toContain("not configured");

    const refused = await loadProjects({ token: "t", browser: [], fetchImpl: answer({ ok: false }, 401) });
    expect(refused.note).toContain("401");

    const broken = await loadProjects({
      token: "t",
      browser: [],
      fetchImpl: vi.fn(async () => {
        throw new TypeError("fetch failed");
      }) as unknown as typeof fetch,
    });
    expect(broken.note).toContain("could not be reached");
  });

  it("keeps a stored copy when the cloud says it has none", async () => {
    const loaded = await loadProjects({
      token: "t",
      browser: normalise([project("Hilltop")]),
      fetchImpl: answer({ projects: [] }),
    });
    expect(loaded.projects).toHaveLength(1);
    expect(loaded.source).toBe("browser");
  });
});

describe("saving", () => {
  it("always writes the browser copy first, even when the cloud will take it", async () => {
    const ok = await saveProjects(normalise([project("Hilltop")]), { token: "t", fetchImpl: answer({ ok: true }) });
    expect(ok.saved).toBe("cloud");
    expect(readBrowserProjects()).toHaveLength(1);
  });

  it("does not lose anything when the cloud refuses", async () => {
    const refused = await saveProjects(normalise([project("Hilltop")]), { token: "t", fetchImpl: answer({ ok: false }, 401) });
    expect(refused.saved).toBe("browser");
    expect(refused.note).toContain("ATLAS_STORE_TOKEN");
    expect(readBrowserProjects()).toHaveLength(1);
  });

  it("says browser-only when there is no token, without asking anyone", async () => {
    writeToken("");
    const call = vi.fn() as unknown as typeof fetch;
    const saved = await saveProjects(normalise([project("Hilltop")]), { fetchImpl: call });
    expect(call).not.toHaveBeenCalled();
    expect(saved.saved).toBe("browser");
  });

  it("posts the projects as JSON, with the token in a header", async () => {
    const call = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })) as unknown as typeof fetch;
    await saveProjects(normalise([project("Hilltop")]), { token: "t0ken", fetchImpl: call });
    const [, init] = (call as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0]!;
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["X-Atlas-Token"]).toBe("t0ken");
    expect(JSON.parse(String(init.body)).projects[0].label).toBe("Hilltop");
  });
});
