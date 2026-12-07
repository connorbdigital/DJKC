import { describe, expect, it } from "vitest";
import { auditPage, type Report } from "../../commerce/src/siteAudit";
import {
  auditBrief,
  auditable,
  AUDIT_GROUPS,
  auditProject,
  groupScore,
  NOT_VISIBLE,
  rankAudits,
  seoLine,
  seoSummary,
  type AuditedProject,
} from "./projectSeo";

const good = `<!doctype html><html lang="en-GB"><head>
<title>Wedding DJ in Leeds — KC Decks</title>
<meta name="description" content="A wedding DJ in Leeds with the kit, the lights and the timing. From £495, one price, no surprises on the night.">
<link rel="canonical" href="https://kaysie.example/">
<meta property="og:title" content="Wedding DJ in Leeds">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"KC Decks"}</script>
</head><body><h1>Wedding DJ in Leeds</h1>
<p>What does a wedding DJ cost? From £495, including the kit and the lights. That is the price, and it does not change on the night.</p>
<h2>What does a wedding DJ cost?</h2><p>From £495.</p>
</body></html>`;

const bad = `<!doctype html><html><head></head><body><h1>Home</h1><h1>Welcome</h1></body></html>`;

const run = (url: string, html: string, extras: { robots?: string; sitemap?: string; llms?: string } = {}): Report =>
  auditPage({ url, html, robots: extras.robots ?? null, sitemap: extras.sitemap ?? null, llms: extras.llms ?? null }, new Date("2026-11-20T00:00:00Z"));

describe("which projects can be audited at all", () => {
  it("keeps the published ones and says why the others are not", () => {
    const { audit, skipped } = auditable([
      { id: "a", name: "sitebuildup", url: "https://sitebuildup.co.uk/" },
      { id: "b", name: "New project", url: null },
      { id: "c", name: "plain", url: "http://insecure.example/" },
    ]);
    expect(audit.map((project) => project.id)).toEqual(["a"]);
    expect(skipped.map((project) => project.id)).toEqual(["b", "c"]);
    expect(skipped[0]!.reason).toContain("not published");
    expect(skipped[1]!.reason).toContain("https");
  });

  it("survives an account with nothing in it", () => {
    expect(auditable([])).toEqual({ audit: [], skipped: [] });
  });
});

describe("the numbers, per group", () => {
  it("counts only the checks in that group", () => {
    const report = run("https://kaysie.example/", good);
    for (const group of AUDIT_GROUPS) {
      const score = groupScore(report, group.id);
      expect(score.pass + score.fail + score.unknown).toBe(report.checks.filter((check) => check.group === group.id).length);
    }
  });

  it("gives no score when nothing could be decided", () => {
    const empty = { ...run("https://kaysie.example/", good), checks: [], score: null, counts: { pass: 0, fail: 0, unknown: 4 } } as Report;
    expect(groupScore(empty, "seo").score).toBeNull();
    expect(seoLine(empty)).toContain("could not be decided");
  });

  it("says how it did in one line", () => {
    const line = seoLine(run("https://kaysie.example/", good));
    expect(line).toMatch(/\d+ pass · \d+ fail/);
    expect(line).toContain("%");
  });
});

describe("worst first", () => {
  const make = (name: string, html: string): AuditedProject => ({
    id: name,
    name,
    url: `https://${name}.example/`,
    report: run(`https://${name}.example/`, html),
  });

  it("puts the project with more failures first, and an undecidable one last", () => {
    const goodOne = make("good", good);
    const badOne = make("bad", bad);
    const unknown = { ...make("unknown", bad), report: { ...make("unknown", bad).report, score: null } };
    expect(rankAudits([goodOne, unknown, badOne]).map((audit) => audit.name)).toEqual(["bad", "good", "unknown"]);
  });

  it("does not rearrange the list it was given", () => {
    const list = [make("good", good), make("bad", bad)];
    const copy = [...list];
    rankAudits(list);
    expect(list).toEqual(copy);
  });

  it("summarises the account without inventing a score for an empty one", () => {
    const summary = seoSummary([make("good", good), make("bad", bad)]);
    expect(summary.audited).toBe(2);
    expect(summary.scored).toBe(2);
    expect(summary.average).toBeGreaterThan(0);
    expect(summary.best).not.toBeNull();
    expect(summary.worst).not.toBeNull();
    expect(summary.failures).toBeGreaterThan(0);

    const empty = seoSummary([]);
    expect(empty.average).toBeNull();
    expect(empty.best).toBeNull();
    for (const group of AUDIT_GROUPS) expect(empty.groups[group.id].score).toBeNull();
  });

  it("rolls the groups up across projects", () => {
    const summary = seoSummary([make("good", good), make("bad", bad)]);
    const seo = summary.groups.seo;
    expect(seo.pass + seo.fail + seo.unknown).toBeGreaterThan(0);
    expect(seo.score).not.toBeNull();
  });
});

describe("auditing one project", () => {
  it("runs the shop's engine, not a copy of it", () => {
    const audited = auditProject({ id: "p1", name: "sitebuildup", url: "https://sitebuildup.co.uk/" }, { html: good });
    expect(audited.report.score).not.toBeNull();
    expect(audited.report.checks.length).toBeGreaterThan(10);
    /* Same function, same shape: the checks carry the engine's own fix lines. */
    expect(audited.report.checks.every((check) => typeof check.fix === "string")).toBe(true);
  });

  it("reads robots, sitemap and llms when they were fetched", () => {
    const withFiles = auditProject(
      { id: "p", name: "x", url: "https://kaysie.example/" },
      {
        html: good,
        robots: "User-agent: GPTBot\nAllow: /\n",
        sitemap: '<?xml version="1.0"?><urlset><url><loc>https://kaysie.example/</loc></url></urlset>',
        llms: `# KC Decks\n\n> A wedding DJ in Leeds, with the kit, the lights and the timing.\n\n## Prices\n\n- Wedding, from £495, including kit, lights and travel within 30 miles.\n- Party, from £395.\n\n## Delivery\n\n- Set up by 5pm on the day, collected the following morning.\n\n## Contact\n\n- hello@kcdecks.example, answered within one working day.`, 
      }
    );
    /* The AI-crawler check is only decidable once robots.txt has been read. */
    const crawlers = withFiles.report.checks.find((check) => check.id === "ai-crawlers");
    expect(crawlers?.verdict).not.toBe("unknown");
    expect(crawlers?.evidence.toLowerCase()).toContain("gptbot");
    /* And llms.txt is no longer reported as missing. */
    expect(withFiles.report.checks.find((check) => check.id === "llms")?.verdict).not.toBe("fail");
  });
});

describe("the brief that follows", () => {
  it("lists the failures with the engine's own fix, in order", () => {
    const report = run("https://kaysie.example/", bad);
    const brief = auditBrief({ name: "sitebuildup" }, report);
    expect(brief).toContain("sitebuildup");
    expect(brief).toContain("[SEO]");
    expect(brief).toContain("Do: ");
    expect(brief.indexOf("1. ")).toBeLessThan(brief.indexOf("2. "));
  });

  it("says there is nothing to fix when there is not, and names what it cannot see", () => {
    const passing = { ...run("https://kaysie.example/", good), checks: [], counts: { pass: 12, fail: 0, unknown: 3 }, score: 100 } as Report;
    const brief = auditBrief({ name: "x" }, passing);
    expect(brief).toContain("passes every check");
    expect(brief).toContain("Search Console");
  });

  it("stays inside a brief's ceiling", () => {
    const report = run("https://kaysie.example/", bad);
    expect(auditBrief({ name: "x" }, report, 400).length).toBeLessThanOrEqual(400);
  });
});

describe("what it refuses to guess at", () => {
  it("names the things no page can tell you", () => {
    const said = NOT_VISIBLE.map((entry) => entry.what.toLowerCase()).join(" ");
    for (const missing of ["rank", "people came", "links to it", "vitals", "firewall", "validates"]) expect(said).toContain(missing);
    for (const entry of NOT_VISIBLE) expect(entry.where.length).toBeGreaterThan(10);
  });

  it("explains what each group is for, in a person's words", () => {
    for (const group of AUDIT_GROUPS) {
      expect(group.what.length).toBeGreaterThan(60);
      expect(group.label).toMatch(/^(SEO|AEO|GEO)$/);
    }
  });
});
