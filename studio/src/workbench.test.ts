import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sweepAnswers } from "./answerSweep";
import { sweepSeo } from "./seoParity";
import {
  workItemBrief,
  buildWorkbench,
  fixCatalogue,
  ownerOf,
  workOrderIssue,
  workbenchAsMarkdown,
  type Workbench,
} from "./workbench";

/**
 * The workbench exists to answer one question after a measurement: *what do I open?*
 *
 * So the tests are about the answers to that: the file named for a page exists, a
 * failure is filed against the file that writes the page, a page that cannot be read
 * without JavaScript appears as work in its own right, and the order is by how many
 * pages a fix unblocks.
 */

const root = join(import.meta.dirname, "..", "..");

const page = (body: string, extraHead = "") =>
  `<html><head><title>A page</title>${extraHead}</head><body>${body}</body></html>`;

const thin = page(`<h1>Prices</h1><p>Ask us.</p>`);
const full = page(
  `<h1>How much does a wedding DJ cost in Leeds?</h1>
   <p>A wedding reception in Leeds starts at £450 for five hours, with lights and a PA included.</p>
   <h2>What is included?</h2>
   <p>Every booking includes a planning call, a full rig and travel inside West Yorkshire.</p>
   <p>Written and maintained by Connor, who answers the phone himself, every day of the week.</p>
   <address>Email hello@example.com or call 07700 900000.</address>`,
);

const shell = (payload: string) =>
  page(`<div id="root"></div><script>self.__next_f.push([1,"${payload}"])</script>`);

const hidden = page(
  `<h1>Private dashboard</h1><p>Nothing here is meant to be found.</p>`,
  `<meta name="robots" content="noindex, nofollow" />`,
);

const pages = [
  { url: "https://kaysie.sitebuildup.co.uk/private.html", html: hidden },
  { url: "https://kaysie.sitebuildup.co.uk/prices.html", html: thin },
  { url: "https://kaysie.sitebuildup.co.uk/faq.html", html: full },
  {
    url: "https://www.example-host.test/pricing",
    html: shell(
      "Pricing that fits how you work: a build starts at two thousand pounds, hosting is fifteen pounds a month, and you can leave whenever you want to. Every build includes the copy, the photography and the search setup, because a site nobody finds is a brochure in a drawer.",
    ),
  },
];

const bench = (): Workbench => {
  const answers = sweepAnswers(pages);
  return buildWorkbench(answers, sweepSeo(pages), answers.taken);
};

describe("ownerOf", () => {
  it("names the project and the file that writes the page", () => {
    const djkc = ownerOf("https://kaysie.sitebuildup.co.uk/prices.html");
    expect(djkc.project).toBe("DJKC");
    expect(djkc.file).toBe("scripts/build-static-pages.mts");
    expect(existsSync(join(root, djkc.file))).toBe(true);
  });

  it("files a saved copy against the site it came from, and says it is a copy", () => {
    const saved = ownerOf("https://studio.example/snapshots/djkc/index.html");
    expect(saved.project).toBe("DJKC");
    expect(saved.note).toContain("saved copy");
  });

  it("says there is no file here when the page is not produced by this repository", () => {
    const built = ownerOf("https://www.sitebuildup.co.uk/pricing");
    expect(built.project).toBe("SiteBuildup");
    expect(built.file).toBe("");
    expect(built.note).toContain("Next.js");
  });
});

describe("fixCatalogue", () => {
  it("takes the fixes from the auditors themselves", () => {
    const catalogue = fixCatalogue();
    const some = [...catalogue.values()];
    expect(some.length).toBeGreaterThan(10);
    expect(some.every((entry) => entry.fix.length > 10)).toBe(true);
    expect([...catalogue.keys()].some((key) => key.startsWith("aeo:"))).toBe(true);
    expect([...catalogue.keys()].some((key) => key.startsWith("seo:"))).toBe(true);
  });
});

describe("buildWorkbench", () => {
  const built = bench();

  it("groups the pages into projects, worst first", () => {
    const names = built.projects.map((project) => project.project);
    expect(names).toContain("DJKC");
    expect(built.projects.length).toBe(names.length);
    expect(built.line).toContain("pages across");
  });

  it("files every queue item against a page it is on, and against a file where there is one", () => {
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    expect(djkc.queue.length).toBeGreaterThan(0);
    for (const item of djkc.queue) {
      expect(item.pages.length).toBe(item.count);
      expect(item.pages.every((url) => djkc.pages.some((entry) => entry.url === url))).toBe(true);
    }
    const withFiles = djkc.queue.filter((item) => item.files.length > 0);
    expect(withFiles.length).toBeGreaterThan(0);
    expect(withFiles[0]!.files[0]!.file).toBe("scripts/build-static-pages.mts");
  });

  it("orders the queue by how many pages a fix unblocks", () => {
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const counts = djkc.queue.map((item) => item.count);
    expect([...counts].sort((a, b) => b - a)).toEqual(counts);
  });

  it("treats a page that cannot be read without JavaScript as work of its own", () => {
    const other = built.projects.find((project) => project.project !== "DJKC")!;
    const shellWork = other.queue.find((item) => item.id === "render:shell");
    expect(shellWork).toBeDefined();
    expect(shellWork!.engine).toBe("render");
    expect(shellWork!.fix).toContain("render");
  });

  it("carries the scores of both lanes, and a page missing from one lane is still worked on", () => {
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const prices = djkc.pages.find((entry) => entry.url.endsWith("prices.html"))!;
    expect(prices.aeo).not.toBeNull();
    expect(prices.seo).not.toBeNull();
    expect(djkc.average.seo).not.toBeNull();
  });

  it("keeps a shell's no-JavaScript count beside its score, so the two readings never part", () => {
    const other = built.projects.find((project) => project.project !== "DJKC")!;
    const pageWithShell = other.pages.find((entry) => entry.shell)!;
    expect(pageWithShell.shell!.visibleWords).toBe(0);
    expect(pageWithShell.shell!.payloadWords).toBeGreaterThan(0);
    expect(pageWithShell.recovered).toBe(true);
  });
});

describe("a page that asks not to be found", () => {
  it("is measured, listed, and kept out of the queue", () => {
    const built = bench();
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const privatePage = djkc.pages.find((entry) => entry.url.endsWith("private.html"))!;
    expect(privatePage.private).toBe(true);
    expect(djkc.queue.every((item) => !item.pages.includes(privatePage.url))).toBe(true);
    expect(djkc.line).toContain("noindex");
  });
});

describe("the hand-off to the Agent", () => {
  it("writes a brief with the fault, the fix, the file and the pages, in that order", () => {
    const built = bench();
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const item = djkc.queue[0]!;
    const brief = workItemBrief(djkc, item, built);
    expect(brief).toContain(item.name);
    expect(brief).toContain(item.fix);
    expect(brief).toContain("scripts/build-static-pages.mts");
    expect(brief.indexOf(item.name)).toBeLessThan(brief.indexOf(item.fix));
    expect(brief).toContain("Pages affected:");
    expect(brief).toContain(built.taken.slice(0, 10));
    expect(brief.split("\n").length).toBeGreaterThan(6);
  });

  it("says so rather than inventing a file when the page is not ours", () => {
    const built = bench();
    const other = built.projects.find((project) => project.project === "SiteBuildup");
    if (!other) return;
    const item = other.queue[0]!;
    const brief = workItemBrief(other, item, built);
    expect(brief).toContain("No file in this repository writes these pages");
  });
});

describe("the work order", () => {
  it("names the file to open, in markdown", () => {
    const built = bench();
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const markdown = workbenchAsMarkdown(built);
    expect(markdown).toContain("# The workbench");
    expect(markdown).toContain("## DJKC");
    expect(markdown).toContain("scripts/build-static-pages.mts");
    expect(markdown).toContain(djkc.line);
  });

  it("makes an issue a person can open, with the queue numbered", () => {
    const built = bench();
    const djkc = built.projects.find((project) => project.project === "DJKC")!;
    const issue = workOrderIssue(djkc, built);
    expect(issue.title).toContain("DJKC");
    expect(issue.body).toContain("## The queue");
    expect(issue.body).toContain("1. **");
    expect(issue.body).toContain("prices.html");
  });
});
