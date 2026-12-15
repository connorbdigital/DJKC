/**
 * The workbench: one project, every page, and the file that writes each one.
 *
 * The Studio can measure a page — the AEO, GEO and SEO auditors all do — and it can
 * show you where a thing hangs in the sky. What it could not do is answer the only
 * question that follows a measurement: *now what do I open?* A queue of failures
 * that does not name the file that produces the page is a queue somebody has to
 * re-derive by hand every time.
 *
 * So this module turns a sweep into work: for each failure, how many pages it is on,
 * what the fix is (in the auditor's own words, not a second copy), and **which file
 * in this repository writes those pages**. The file is the whole point — it is the
 * difference between a report and a workbench.
 *
 * Nothing here runs in the browser against the network: `buildWorkbench` runs at
 * build time over the audit sweeps and writes `public/workbench.json`, which the tab
 * reads. That is why the tab works with the laptop unplugged.
 */

import { answerChecks } from "./aeoGeo";
import { seoOf } from "./seoParity";
import type { AnswerSweep, SweptPage } from "./answerSweep";
import type { SeoLane } from "./seoParity";

export interface PageOwner {
  /** The project a page belongs to, in the Studio's own names. */
  project: string;
  /**
   * The file that writes the page, relative to the repository root. Empty when the
   * page is not produced by this repository — and then `note` says why, because
   * "no file" has to be explained rather than left blank.
   */
  file: string;
  note: string;
}

/**
 * Where each page comes from.
 *
 * Ordered: the first match wins. Every entry was checked against the repository, and
 * `workbench.test.ts` fails if a named file stops existing — a workbench that points
 * at a deleted file is worse than one that points nowhere.
 */
const SAVED = "This row is the saved copy the sweep reads without a network, not the live address.";

const OWNERS: { match: RegExp; owner: PageOwner }[] = [
  {
    match: /kaysie\.sitebuildup\.co\.uk/,
    owner: {
      project: "DJKC",
      file: "scripts/build-static-pages.mts",
      note: "Every DJKC page is written by this script — the copy, the schema and the canonical all live in it.",
    },
  },
  {
    match: /\/snapshots\/djkc\//,
    owner: {
      project: "DJKC",
      file: "scripts/build-static-pages.mts",
      note: `Every DJKC page is written by this script. ${SAVED}`,
    },
  },
  {
    match: /^https:\/\/www\.sitebuildup\.co\.uk/,
    owner: {
      project: "SiteBuildup",
      file: "",
      note: "Rendered in the browser by Next.js (created.app). The copy is not in this repository, so the fix is in that project's source or its prerender settings — not something a file here can change.",
    },
  },
  {
    match: /\/snapshots\/sitebuildup\//,
    owner: {
      project: "SiteBuildup",
      file: "",
      note: `Rendered in the browser by Next.js, and the copy is not in this repository. ${SAVED}`,
    },
  },
  {
    match: /ecommerce-two-psi-13\.vercel\.app/,
    owner: {
      project: "The shop",
      file: "commerce/catalogue/scripts/build-site.mts",
      note: "The shop's pages, feed and schema are one build: this script, reading commerce/src.",
    },
  },
  {
    match: /\/snapshots\/ecommerce\//,
    owner: {
      project: "The shop",
      file: "commerce/catalogue/scripts/build-site.mts",
      note: `The shop's pages, feed and schema are one build: this script, reading commerce/src. ${SAVED}`,
    },
  },
  {
    match: /\/process\//,
    owner: {
      project: "The Studio",
      file: "studio/scripts/write-process-pages.mts",
      note: "One page per process in the capability library, written from studio/src/features.ts.",
    },
  },
  {
    match: /\/templates\//,
    owner: {
      project: "The Studio",
      file: "studio/scripts/write-template-pages.mts",
      note: "The template demos, written from studio/src/siteTemplates.ts and templatesFromRepos.ts.",
    },
  },
  {
    match: /\/blog\//,
    owner: {
      project: "The Studio",
      file: "studio/scripts/write-briefs.mts",
      note: "The blog plan and its pages come from the briefs the Studio writes.",
    },
  },
  {
    match: /studio-connorbdigital\.vercel\.app/,
    owner: {
      project: "The Studio",
      file: "studio/index.html",
      note: "The Studio's own shell: the noscript summary, the structured data and the meta tags are in this file.",
    },
  },
];

const FALLBACK_OWNER: PageOwner = {
  project: "Unknown",
  file: "",
  note: "This page is not one of the three properties or the Studio, so no file here writes it.",
};

export function ownerOf(url: string): PageOwner {
  return OWNERS.find((entry) => entry.match.test(url))?.owner ?? FALLBACK_OWNER;
}

/**
 * Every check the two auditors know, with the fix each one asks for.
 *
 * The texts are taken from the auditors themselves by running them over a minimal
 * page, so a reworded fix in `aeoGeo.ts` or `seoParity.ts` arrives here without a
 * second copy to forget. A check that does not appear on the minimal page simply
 * has no fix to offer, and is dropped rather than invented.
 */
export function fixCatalogue(): Map<string, { name: string; fix: string; engine: string }> {
  const catalogue = new Map<string, { name: string; fix: string; engine: string }>();
  const probe = "<html><body><h1>Probe</h1><p>A page with one paragraph, written for a probe.</p></body></html>";
  /* A check that already passes on the probe has nothing to ask for and carries no
     fix; those are left out rather than filed under an empty string. */
  const keep = (key: string, name: string, fix: string, engine: string) => {
    if (fix.trim().length < 10) return;
    catalogue.set(key, { name, fix, engine });
  };
  for (const check of answerChecks({ url: "https://example.test/", html: probe })) {
    keep(`${check.engine}:${check.id}`, check.name, check.fix, check.engine);
  }
  for (const check of seoOf("https://example.test/", probe).report.checks) {
    keep(`seo:${check.id}`, check.name, check.fix, "seo");
  }
  return catalogue;
}

export interface WorkPage {
  url: string;
  title: string;
  aeo: number | null;
  geo: number | null;
  seo: number | null;
  failed: number;
  worst: string;
  owner: PageOwner;
  /** What a reader without JavaScript gets, when the page is a shell. */
  shell?: SweptPage["shell"];
  recovered?: boolean;
  /** noindex: measured, listed, and kept out of the queue. */
  private?: boolean;
}

export interface WorkItem {
  /** `aeo:answer-first`, or `render:shell` for the JavaScript-only pages. */
  id: string;
  engine: string;
  name: string;
  fix: string;
  /** The pages it is on, worst first. */
  pages: string[];
  count: number;
  /** How many pages × how many checks: the order to work in. */
  weight: number;
  /** The files to open, deduplicated, in the order the pages appear. */
  files: { file: string; project: string; pages: number }[];
}

export interface WorkbenchProject {
  project: string;
  pages: WorkPage[];
  queue: WorkItem[];
  /** Mean scores across the project's pages, null when nothing could be judged. */
  average: { aeo: number | null; geo: number | null; seo: number | null };
  /** Pages that cannot be read without JavaScript, in the project. */
  shells: number;
  line: string;
}

export interface Workbench {
  taken: string;
  projects: WorkbenchProject[];
  line: string;
}

const mean = (values: (number | null)[]): number | null => {
  const scored = values.filter((value): value is number => value !== null);
  return scored.length ? Math.round(scored.reduce((total, value) => total + value, 0) / scored.length) : null;
};

/**
 * Build the workbench from the two sweeps.
 *
 * The answer sweep carries the failing check ids per page; the SEO lane carries the
 * page scores. Pages are matched by URL, so a page missing from one lane is still
 * worked on in the other rather than dropped.
 */
export function buildWorkbench(
  answers: AnswerSweep,
  seo: SeoLane | null,
  taken = answers.taken,
): Workbench {
  const catalogue = fixCatalogue();
  const seoByUrl = new Map((seo?.pages ?? []).map((page) => [page.url, page]));
  const seen = new Set<string>();

  const pages: WorkPage[] = answers.pages
    /* One row per address: the sweep can hold a page twice when a saved copy and
       the live page share a URL. */
    .filter((page) => (seen.has(page.url) ? false : (seen.add(page.url), true)))
    .map((page) => {
      const seoPage = seoByUrl.get(page.url);
      return {
        url: page.url,
        title: page.title,
        aeo: page.aeo,
        geo: page.geo,
        seo: seoPage?.score ?? null,
        failed: page.failed,
        worst: page.worst,
        owner: ownerOf(page.url),
        ...(page.shell ? { shell: page.shell } : {}),
        ...(page.recovered ? { recovered: true } : {}),
        ...(page.private ? { private: true } : {}),
      } satisfies WorkPage;
    });

  /* The queue: every failing check, by the number of pages it is on. */
  const byProject = new Map<string, WorkPage[]>();
  for (const page of pages) {
    const list = byProject.get(page.owner.project) ?? [];
    list.push(page);
    byProject.set(page.owner.project, list);
  }

  const projects: WorkbenchProject[] = [];
  for (const [project, projectPages] of byProject) {
    const items = new Map<string, WorkItem>();
    const publicPages = projectPages.filter((page) => !page.private);
    const add = (id: string, page: WorkPage, name: string, fix: string, engine: string) => {
      const item = items.get(id) ?? { id, engine, name, fix, pages: [], count: 0, weight: 0, files: [] };
      item.pages.push(page.url);
      item.count += 1;
      item.weight += 1;
      if (page.owner.file) {
        const file = item.files.find((entry) => entry.file === page.owner.file);
        if (file) file.pages += 1;
        else item.files.push({ file: page.owner.file, project: page.owner.project, pages: 1 });
      }
      items.set(id, item);
    };

    for (const page of projectPages) {
      /* A page that asks not to be found cannot be failing at being found. */
      if (page.private) continue;
      const sweepPage = answers.pages.find((entry) => entry.url === page.url);
      for (const id of sweepPage?.checks ?? []) {
        const known = catalogue.get(id);
        const [, checkId = id] = id.split(":");
        add(id, page, known?.name ?? checkId, known?.fix ?? "No fix is recorded for this check.", known?.engine ?? "audit");
      }
      /* A shell is a finding in its own right, and the biggest one there is: the
         page cannot be read at all by anything that does not run JavaScript. */
      if (page.shell && page.shell.visibleWords + page.shell.noscriptWords < 40) {
        add(
          "render:shell",
          page,
          "The page is empty without JavaScript",
          page.shell.payloadWords > 0
            ? "Server-render or prerender the page, or add a noscript summary with the same facts. Its payload already carries the copy, so this is a rendering change, not a writing one."
            : "Server-render or prerender the page, or write a noscript summary: there is no payload to recover and nothing for a crawler to read.",
          "render",
        );
      }
    }

    const queue = [...items.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const shells = publicPages.filter((page) => page.shell).length;
    const hidden = projectPages.length - publicPages.length;
    projects.push({
      project,
      pages: projectPages.sort((a, b) => (a.aeo ?? 0) + (a.geo ?? 0) - ((b.aeo ?? 0) + (b.geo ?? 0))),
      queue,
      average: {
        aeo: mean(publicPages.map((page) => page.aeo)),
        geo: mean(publicPages.map((page) => page.geo)),
        seo: mean(publicPages.map((page) => page.seo)),
      },
      shells,
      line: `${projectPages.length} page${projectPages.length === 1 ? "" : "s"} · answer engine ${mean(publicPages.map((page) => page.aeo)) ?? "—"} · generative ${
        mean(publicPages.map((page) => page.geo)) ?? "—"
      } · search ${mean(publicPages.map((page) => page.seo)) ?? "—"} · ${queue.length} things to fix${
        shells ? ` · ${shells} page${shells === 1 ? "" : "s"} unreadable without JavaScript` : ""
      }${hidden ? ` · ${hidden} noindex page${hidden === 1 ? "" : "s"} measured but not queued` : ""}.`,
    });
  }

  projects.sort((a, b) => b.queue.length - a.queue.length || a.project.localeCompare(b.project));
  return {
    taken,
    projects,
    line: `${pages.length} pages across ${projects.length} projects · ${projects.reduce((total, project) => total + project.queue.length, 0)} fixes in the queue.`,
  };
}

/** The work order a person can act on: project, file, then the checks on it. */
export function workbenchAsMarkdown(bench: Workbench): string {
  const lines = [
    "# The workbench",
    "",
    `Built from the sweeps taken ${bench.taken.slice(0, 10)}. ${bench.line}`,
    "",
    "Every failure is filed against the file that writes the page, because that is the thing somebody opens.",
    "",
  ];
  for (const project of bench.projects) {
    lines.push(`## ${project.project}`, "", project.line, "");
    lines.push("| page | AEO | GEO | SEO | no-JS |", "| --- | --- | --- | --- | --- |");
    for (const page of project.pages) {
      const noJs = page.shell
        ? `${page.shell.visibleWords + page.shell.noscriptWords} words (${page.shell.source})`
        : "server-rendered";
      lines.push(`| ${page.url.replace(/^https?:\/\//, "")} | ${page.aeo ?? "—"} | ${page.geo ?? "—"} | ${page.seo ?? "—"} | ${noJs} |`);
    }
    lines.push("", "### The queue", "");
    for (const item of project.queue.slice(0, 20)) {
      lines.push(`- **${item.name}** — ${item.count} page${item.count === 1 ? "" : "s"}${item.files.length ? ` · open \`${item.files[0]!.file}\`` : " · no file in this repository"}`);
      lines.push(`      ${item.fix}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/** The same work as a GitHub issue body, which is where a person actually tracks it. */
export function workOrderIssue(project: WorkbenchProject, bench: Workbench): { title: string; body: string } {
  const body = [
    `From the Studio's workbench, built from the sweeps taken ${bench.taken.slice(0, 10)}.`,
    "",
    project.line,
    "",
    "## The queue",
    "",
    ...project.queue.slice(0, 15).map(
      (item, index) =>
        `${index + 1}. **${item.name}** — ${item.count} page${item.count === 1 ? "" : "s"}${
          item.files.length ? `, in \`${item.files[0]!.file}\`` : ", not in this repository"
        }\n   ${item.fix}`,
    ),
    "",
    "## The pages",
    "",
    ...project.pages.map((page) => `- ${page.url} — AEO ${page.aeo ?? "—"}, GEO ${page.geo ?? "—"}, SEO ${page.seo ?? "—"}`),
  ].join("\n");
  return { title: `${project.project}: ${project.queue.length} fixes from the workbench`, body };
}

/**
 * One queue item as a brief the Agent can act on.
 *
 * The workbench can name the file; the Agent can write it. This is the sentence that
 * crosses between them — the fault, the fix, the pages and the file, in the order a
 * person would say them — so nobody has to retype the finding into the Agent tab.
 */
export function workItemBrief(project: WorkbenchProject, item: WorkItem, bench: Workbench): string {
  const files = item.files.map((file) => file.file);
  const pages = item.pages.slice(0, 6).map((url) => url.replace(/^https?:\/\//, ""));
  return [
    `Fix "${item.name}" on ${project.project} — ${item.count} page${item.count === 1 ? "" : "s"}.`,
    "",
    item.fix,
    "",
    files.length ? `The pages are written by ${files.join(", ")}.` : "No file in this repository writes these pages — say so rather than inventing one.",
    "",
    "Pages affected:",
    ...pages.map((page) => `- ${page}`),
    ...(item.pages.length > pages.length ? [`- and ${item.pages.length - pages.length} more`] : []),
    "",
    `From the workbench, built from the sweeps taken ${bench.taken.slice(0, 10)}. ${project.line}`,
  ].join("\n");
}
