import { describe, expect, it } from "vitest";
import { answerAudit, answerChecks } from "./aeoGeo";
import { describeAnswerTodos, todosFromAnswer, todosFromPage } from "./answerTodos";
import { freshTodos, todosAsMarkdown } from "./auditTodos";
import { rewriteAsMarkdown, rewriteOpening, subjectOf } from "./answerRewrite";
import { sweepAnswers, sweepDiff, sweepSnapshot } from "./answerSweep";

const URL_ = "https://kaysie.example/";

const good = `<!doctype html><html lang="en-GB"><head><title>A wedding DJ in Leeds — Kaysie</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":["LocalBusiness","FAQPage"],"author":{"@type":"Person","name":"Kaysie"}}</script></head>
<body><h1>Wedding DJ in Leeds</h1>
<p>Kaysie is a wedding DJ based in Leeds, playing weddings across Yorkshire for eight years. A full evening costs £495 for up to eight hours, including travel within 30 miles and a planning call two weeks before the day.</p>
<h2>How much does a wedding DJ cost in Leeds?</h2>
<p>A wedding DJ in Leeds usually costs between £350 and £700. Our own price is £495 for a full evening of up to eight hours, and £300 for a shorter afternoon set covering the ceremony and the drinks reception.</p>
<p>Call 0113 496 0123 or email hello@kaysie.example. The diary is open for Saturday 14 March 2026.</p>
<a href="https://www.hse.gov.uk/event-safety/">Event safety guidance</a>
<a href="https://www.gov.uk/marriage-ceremonies">Ceremony rules</a></body></html>`;

const thin = `<!doctype html><html><head><title>Home</title></head><body><h1>Welcome</h1><p>Welcome to our website. We are a company that does things.</p></body></html>`;

describe("findings, in the lane", () => {
  it("gives every failure a stable id that names the engine", () => {
    const todos = todosFromPage(thin, URL_, "sitebuildup");
    expect(todos.length).toBeGreaterThan(0);
    for (const todo of todos) {
      expect(todo.id).toBe(`${todo.group}:sitebuildup:${todo.check}`);
      expect(["aeo", "geo"]).toContain(todo.group);
      expect(todo.project).toBe("sitebuildup");
    }
  });

  it("puts the blocking ones in Now and the rest after", () => {
    const todos = todosFromPage(thin, URL_, "x");
    expect(todos.find((todo) => todo.check === "readable")?.state).toBe("now");
    expect(todos.some((todo) => todo.state === "next")).toBe(true);
  });

  it("keeps the check's own fix as the reason, plus what the page does now", () => {
    const todos = todosFromPage(thin, URL_, "x");
    for (const todo of todos) {
      expect(todo.why.length).toBeGreaterThan(60);
      expect(todo.why).toMatch(/What the page does now:/);
    }
  });

  it("sizes the work by what it is", () => {
    const todos = todosFromPage(thin, URL_, "x");
    expect(todos.find((todo) => todo.check === "table")?.effort).toBe("L");
    expect(todos.find((todo) => todo.check === "faq")?.effort).toBe("M");
    expect(todos.find((todo) => todo.check === "prices")?.effort).toBe("S");
  });

  it("does not double-count when the same page is audited twice", () => {
    const first = todosFromPage(thin, URL_, "x");
    const second = freshTodos(first.map((todo) => todo.id), todosFromPage(thin, URL_, "x"));
    expect(second.fresh).toEqual([]);
    expect(second.known).toBe(first.length);
  });

  it("writes Markdown the audit emitter already knows how to write", () => {
    expect(todosAsMarkdown(todosFromPage(thin, URL_, "x"))).toContain("- [ ] **");
  });

  it("says how many of each, and nothing at all when clean", () => {
    expect(describeAnswerTodos([])).toContain("Nothing failing");
    const said = describeAnswerTodos(todosFromPage(thin, URL_, "x"));
    expect(said).toContain("answer-engine");
    expect(said).toContain("blocking");
  });
});

describe("the opening paragraph, rewritten", () => {
  const report = answerAudit({ url: URL_, html: good });

  it("takes its subject from the page's title, not from a brand claim", () => {
    expect(subjectOf("A wedding DJ in Leeds — Kaysie")).toBe("A wedding DJ in Leeds");
    expect(subjectOf("Kaysie")).toBe("Kaysie");
  });

  it("uses only facts the page already states", () => {
    const rewritten = rewriteOpening(report);
    const onPage = report.facts.map((fact) => fact.value);
    for (const fact of rewritten.used) expect(onPage).toContain(fact.value);
    /* The prices it quotes are the page's prices. */
    expect(rewritten.paragraph).toContain("£495");
  });

  it("marks what it cannot know with a bracket rather than inventing it", () => {
    const gap = rewriteOpening(answerAudit({ url: URL_, html: thin }));
    expect(gap.paragraph).toContain("[");
    expect(gap.missing.length).toBeGreaterThan(0);
    expect(gap.paragraph).not.toMatch(/£\s?\d/);
  });

  it("keeps to a length an answer engine can lift", () => {
    const rewritten = rewriteOpening(report);
    expect(rewritten.words).toBeGreaterThan(25);
    expect(rewritten.words).toBeLessThan(120);
  });

  it("says what it used and what is still to write", () => {
    const rewritten = rewriteOpening(report);
    const markdown = rewriteAsMarkdown(rewritten, "kaysie.example");
    expect(markdown).toContain("**Facts used**");
    expect(markdown).toContain("**Still to write**");
    expect(markdown).toContain("not a paragraph to paste over them");
  });

  it("is honest when the page states no facts at all", () => {
    const rewritten = rewriteOpening(answerAudit({ url: URL_, html: thin }));
    expect(rewritten.used).toEqual([]);
    expect(rewriteAsMarkdown(rewritten, "example")).toContain("states none");
  });
});

describe("the sweep over every built page", () => {
  const pages = [
    { url: "https://a.example/", html: good },
    { url: "https://a.example/prices", html: thin },
    { url: "https://a.example/about", html: thin.replace("Home", "About") },
  ];
  const sweep = sweepAnswers(pages, "2026-11-20T00:00:00Z");

  it("scores every page and ranks the worst first", () => {
    expect(sweep.pages).toHaveLength(3);
    expect(sweep.ranked[0]!.url).toContain("/prices");
    expect(sweep.line).toContain("3 pages");
  });

  it("finds the checks the templates fail most often", () => {
    expect(sweep.common.length).toBeGreaterThan(0);
    expect(sweep.common[0]!.count).toBeGreaterThanOrEqual(2);
  });

  it("makes a snapshot the diff engine can read, and a first-run diff", () => {
    const snapshot = sweepSnapshot(sweep);
    expect(snapshot.kind).toBe("site");
    expect(snapshot.pages).toHaveLength(3);
    const first = sweepDiff(null, sweep);
    expect(first.summary).toContain("First run");
  });

  it("notices a page that got better", () => {
    const before = sweepSnapshot(sweepAnswers([{ url: "https://a.example/", html: thin }], "2026-11-01T00:00:00Z"));
    const after = sweepAnswers([{ url: "https://a.example/", html: good }], "2026-11-20T00:00:00Z");
    const diff = sweepDiff(before, after);
    expect(diff.fixed.length).toBeGreaterThan(0);
    expect(diff.scoreDelta === null || diff.scoreDelta > 0).toBe(true);
  });

  it("never reports a page with no text as a pass", () => {
    const empty = sweepAnswers([{ url: "https://a.example/", html: "<html></html>" }]);
    expect(empty.pages[0]!.failed).toBeGreaterThan(0);
    expect(empty.pages[0]!.aeo === null || empty.pages[0]!.aeo < 50).toBe(true);
  });

  it("agrees with the single-page bench on every check", () => {
    const single = answerChecks({ url: pages[0]!.url, html: pages[0]!.html });
    expect(sweep.pages[0]!.checks).toEqual(
      single.filter((check) => check.verdict === "fail").map((check) => `${check.engine}:${check.id}`)
    );
  });

  it("counts a page's failures without counting a pass", () => {
    const report = answerAudit({ url: URL_, html: good });
    const todos = todosFromAnswer(report, "kaysie");
    expect(todos).toHaveLength(report.checks.filter((check) => check.verdict === "fail").length);
  });
});
