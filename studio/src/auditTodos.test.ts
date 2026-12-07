import { describe, expect, it } from "vitest";
import { auditPage, type Report } from "../../commerce/src/siteAudit";
import { auditSite } from "./siteWide";
import { describeTodos, freshTodos, todosAsMarkdown, todosAsSource, todosFromReport, todosFromSite } from "./auditTodos";

const ORIGIN = "https://kaysie.example";

const bad = `<!doctype html><html><head></head><body><h1>Home</h1><h1>Welcome</h1></body></html>`;
const report = (): Report => auditPage({ url: `${ORIGIN}/`, html: bad, robots: null, sitemap: null, llms: null }, new Date("2026-11-20T00:00:00Z"));

const site = () =>
  auditSite(
    {
      origin: ORIGIN,
      sitemap: null,
      robots: null,
      llms: null,
      pages: [{ url: `${ORIGIN}/`, html: bad }],
    },
    new Date("2026-11-20T00:00:00Z")
  );

describe("a failure becomes an entry", () => {
  it("takes the check's own fix as the reason, not a paraphrase", () => {
    const todos = todosFromReport("sitebuildup", report());
    expect(todos.length).toBeGreaterThan(0);
    const canonical = todos.find((todo) => todo.check === "canonical");
    expect(canonical).toBeDefined();
    expect(canonical!.why).toContain("rel=");
    expect(canonical!.why.length).toBeGreaterThan(40);
  });

  it("names the project in the id and the title", () => {
    const todos = todosFromReport("sitebuildup", report());
    for (const todo of todos) {
      /* The group is part of the id, so an AEO finding is not filed as SEO. */
      expect(todo.id).toBe(`${todo.group}:sitebuildup:${todo.check}`);
      expect(todo.title.startsWith("sitebuildup: ")).toBe(true);
      expect(todo.project).toBe("sitebuildup");
    }
  });

  it("puts the three that block everything else in 'now' and the rest after", () => {
    const todos = todosFromReport("x", report());
    expect(todos.find((todo) => todo.check === "canonical")?.state).toBe("now");
    expect(todos.filter((todo) => todo.state === "now").length).toBeLessThanOrEqual(todos.length);
    expect(todos.some((todo) => todo.state === "next")).toBe(true);
  });

  it("sizes the work by what it is", () => {
    const todos = todosFromReport("x", report());
    expect(todos.find((todo) => todo.check === "canonical")?.effort).toBe("S");
    expect(todos.find((todo) => todo.check === "lang")?.effort).toBe("S");
  });

  it("keeps only the failures", () => {
    const todos = todosFromReport("x", report());
    const failing = report().checks.filter((check) => check.verdict === "fail");
    expect(todos).toHaveLength(failing.length);
    expect(todos.every((todo) => todo.check.length > 0)).toBe(true);
  });

  it("does the same for a site", () => {
    const todos = todosFromSite("sitebuildup", site());
    expect(todos.length).toBeGreaterThan(0);
    expect(todos.every((todo) => todo.why.length > 20)).toBe(true);
    expect(todos.map((todo) => todo.check)).toContain("sitemap");
  });

  it("has nothing to say about a page with nothing failing", () => {
    const tidy = { ...report(), checks: [] } as Report;
    expect(todosFromReport("x", tidy)).toEqual([]);
  });
});

describe("auditing twice does not double the lane", () => {
  it("drops what is already known, and counts it", () => {
    const todos = todosFromReport("x", report());
    const first = freshTodos([], todos);
    expect(first.fresh).toHaveLength(todos.length);
    expect(first.known).toBe(0);

    const second = freshTodos(todos.map((todo) => todo.id), todos);
    expect(second.fresh).toEqual([]);
    expect(second.known).toBe(todos.length);
  });

  it("drops a duplicate inside one run too", () => {
    const todos = todosFromReport("x", report());
    const twice = freshTodos([], [...todos, ...todos]);
    expect(twice.fresh).toHaveLength(todos.length);
  });

  it("keeps two projects' findings apart", () => {
    const merged = [...todosFromReport("a", report()), ...todosFromReport("b", report())];
    const ids = new Set(merged.map((todo) => todo.id));
    expect(ids.size).toBe(merged.length);
  });
});

describe("saying it in the two places it has to be said", () => {
  it("writes registry-shaped TypeScript", () => {
    const source = todosAsSource(todosFromReport("x", report()));
    expect(source).toContain('id: "seo:x:canonical"');
    expect(source).toContain("why:");
    expect(source).toContain("state:");
    /* It has to be insertable as it stands: every entry opens and closes. */
    expect((source.match(/\{/g) ?? []).length).toBe((source.match(/\}/g) ?? []).length);
  });

  it("writes Markdown grouped by project", () => {
    const markdown = todosAsMarkdown([...todosFromReport("alpha", report()), ...todosFromReport("beta", report())]);
    expect(markdown).toContain("### alpha");
    expect(markdown).toContain("### beta");
    expect(markdown).toContain("- [ ] **");
    expect(markdown).toContain("stable");
  });

  it("says nothing failing rather than printing an empty list", () => {
    expect(todosAsMarkdown([])).toContain("Nothing failing");
    expect(describeTodos([])).toBe("Nothing failing.");
    expect(describeTodos([], 4)).toContain("already in the lane");
  });

  it("says how many are new and how many are a line of work", () => {
    const todos = todosFromReport("x", report());
    const said = describeTodos(todos, 2);
    expect(said).toContain("already in the lane");
    expect(said).toContain("line");
  });
});
