/**
 * The link audit: every link the Studio and the Atlas emit, checked against the
 * things it claims to point at.
 *
 * A link is a promise, and a promise in a hash is easy to break silently: rename a
 * tab and every `#tab=old-name` still looks fine in the source and lands on the
 * projects page. So the links are gathered from the modules that own them — the
 * tabs, the places, the parts, the sky, the menus, the index — plus the literals
 * written into components, and every one is resolved against the same three worlds:
 * the tabs that exist, the nodes that exist, and the files in this repository.
 *
 * Four verdicts, and only one of them is a failure:
 *
 *   - **ok** — a hash this router knows, a repository file that is there, or an
 *     address outside the repository.
 *   - **external** — an address on somebody else's server. Not checked: this audit
 *     runs with the network unplugged, and a link that works on the laptop because
 *     the wifi is on is not the same claim.
 *   - **empty** — a link with nothing in it. A button that goes nowhere.
 *   - **broken** — a hash no tab or node answers to, a repository file that is not
 *     there, a page in `public/` that was never written.
 *
 * `scripts/audit-links.mts` writes `docs/LINKS.md` from this; `linkAudit.test.ts`
 * fails the suite when anything is broken, so the promise is held by the build.
 */

import type { Atlas } from "./atlas";
import { buildAtlas } from "./atlas";
import { atlasMenu, partEntries, studioEverything, type Entry } from "./everything";
import { indexSections } from "./siteIndex";
import { LINKS } from "./resources";
import { PLACES } from "./studioAtlas";
import { studioParts } from "./studioParts";
import { TABS, tabFromHash } from "./tabs";

export type LinkStatus = "ok" | "external" | "empty" | "broken" | "content";
export type LinkKind = "tab" | "atlas" | "city" | "repo-file" | "public-file" | "external" | "empty" | "unknown" | "content";

export interface LinkCheckable {
  href: string;
  /** Where the link came from, in words a person can act on. */
  source: string;
  /**
   * `app` for a link in the Studio's own interface, `content` for HTML the Studio
   * writes or shows — a built page's anchor to /prices, a template's ./privacy.html.
   * Content is not audited here: its addresses belong to the page it makes, not to
   * this app, and marking it as broken would be a false alarm every time.
   */
  as?: "app" | "content";
}

export interface LinkWorld {
  /** Tab ids the router knows. */
  tabs: Set<string>;
  /** Atlas node ids, for `#atlas/<id>`. */
  nodes: Set<string>;
  /** Every file in the repository, relative to its root. */
  repoFiles: Set<string>;
  /** Every file under `studio/public`, relative to `public/`. */
  publicFiles: Set<string>;
}

export interface LinkFinding extends LinkCheckable {
  status: LinkStatus;
  kind: LinkKind;
  /** What it resolved to, or why it did not. */
  why: string;
}

/**
 * What a link is, before it is checked.
 *
 * The order matters: `#atlas/<id>` is an atlas link even though it starts with
 * `#atlas`, and a `#tab=` is a tab whatever follows it.
 */
export function classify(href: string): { kind: LinkKind; target: string } {
  const trimmed = href.trim();
  if (!trimmed) return { kind: "empty", target: "" };
  /* `#atlas/stars` is a sheet, not a node, so it is answered before the node form
     that it looks like. */
  if (trimmed === "#atlas" || trimmed === "#atlas/stars" || trimmed === "#atlas/paths") {
    return { kind: "atlas", target: trimmed.slice(1) };
  }
  if (trimmed.startsWith("#atlas/")) return { kind: "atlas", target: trimmed.slice("#atlas/".length) };
  if (trimmed === "#city" || trimmed === "#entrance" || trimmed === "#stars") return { kind: "city", target: trimmed.slice(1) };
  if (trimmed.startsWith("#tab=")) return { kind: "tab", target: (trimmed.slice(5).split("&")[0] ?? "") };
  if (trimmed.startsWith("#")) return { kind: "unknown", target: trimmed.slice(1) };
  if (/^(mailto:|tel:|sms:)/.test(trimmed)) return { kind: "external", target: trimmed };
  if (/^https?:\/\//.test(trimmed)) {
    const local = trimmed.replace(/^https:\/\/github\.com\/connorbdigital\/DJKC\/(blob|tree)\/main\//, "repo:");
    if (local.startsWith("repo:")) return { kind: "repo-file", target: local.slice(5) };
    return { kind: "external", target: trimmed };
  }
  if (trimmed.startsWith("/")) return { kind: "public-file", target: trimmed.slice(1) };
  return { kind: "public-file", target: trimmed };
}

/** One link, checked. */
export function checkLink(link: LinkCheckable, world: LinkWorld): LinkFinding {
  if (link.as === "content") {
    return { ...link, status: "content", kind: "content", why: "HTML this module writes or shows, not a link in the Studio's own interface." };
  }
  const { kind, target } = classify(link.href);
  const finding = (status: LinkStatus, why: string): LinkFinding => ({ ...link, status, kind, why });

  switch (kind) {
    case "empty":
      return finding("empty", "No address at all: the link goes nowhere.");
    case "unknown":
      return finding("broken", `#${target} is not a tab, a node, or one of the shouted rooms.`);
    case "tab": {
      if (!world.tabs.has(target)) return finding("broken", `#tab=${target} names no tab.`);
      /* The router is the authority, not the set: a tab id that exists but that
         `tabFromHash` refuses would be a link the app cannot follow. */
      const resolved = tabFromHash(`#tab=${target}`);
      return resolved === target ? finding("ok", `Opens the ${target} tab.`) : finding("broken", `#tab=${target} resolves to ${resolved}.`);
    }
    case "atlas": {
      if (target === "atlas" || target === "atlas/stars") return finding("ok", "Opens the Atlas, at the list of stars.");
      if (target === "atlas/paths") return finding("ok", "Opens the Atlas, at the list of every path.");
      if (!world.nodes.has(target)) return finding("broken", `#atlas/${target} names no node in the space.`);
      return finding("ok", `Flies to ${target} in the Atlas.`);
    }
    case "city":
      return finding("ok", "Opens the City.");
    case "repo-file": {
      const path = target.replace(/^repo:/, "").replace(/[?#].*$/, "");
      if (!path) return finding("broken", "A GitHub link to the repository's root is not a file.");
      /* `tree/main/crm` names a folder. A folder is in the repository when a file
         inside it is, which is the only sense in which git tracks one. */
      const folder = [...world.repoFiles].some((file) => file.startsWith(`${path}/`));
      return world.repoFiles.has(path) || folder
        ? finding("ok", path)
        : finding("broken", `${path} is not in the repository.`);
    }
    case "public-file": {
      const path = target.replace(/^\/+/, "").replace(/[?#].*$/, "");
      if (!path) return finding("ok", "The Studio's own front page.");
      /* A serverless function is not a file: `/api/anything` exists only once it is
         deployed, so file existence cannot answer for it. */
      if (path.startsWith("api/")) return finding("external", "A serverless function, which exists only when deployed.");
      /* A directory link is served by its `index.html`, and a bare name by the
         `.html` beside it: both are how a static server answers, so both count. */
      const candidates = [path, `${path}index.html`, `${path}.html`].filter(Boolean);
      const found = candidates.find((candidate) => world.publicFiles.has(candidate));
      return found ? finding("ok", `public/${found}`) : finding("broken", `public/${path} was never written.`);
    }
    default:
      return finding("external", "On somebody else's server: not checked without a network.");
  }
}

const fromEntries = (entries: Entry[], source: string): LinkCheckable[] =>
  entries
    .filter((entry) => entry.href !== undefined)
    .map((entry) => ({ href: entry.href!, source: `${source} · ${entry.label}` }));

/**
 * Every link the data modules emit.
 *
 * Gathered from where the links live rather than from the components that render
 * them, because a component that renders `entry.href` cannot break a link: the data
 * can. The literals written into components are collected separately, from the text
 * of the files.
 */
export function studioLinks(atlas: Atlas = buildAtlas()): LinkCheckable[] {
  const links: LinkCheckable[] = [];

  for (const tab of TABS) links.push({ href: `#tab=${tab.id}`, source: `tabs.ts · ${tab.label}` });
  for (const place of PLACES) links.push({ href: place.href, source: `studioAtlas.ts · ${place.room}` });
  for (const part of studioParts()) links.push({ href: part.opens, source: `studioParts.ts · ${part.label}` });

  for (const node of atlas.nodes) {
    if (node.href) links.push({ href: node.href, source: `atlas.ts · ${node.label}` });
    for (const page of node.pages ?? []) links.push({ href: page.href, source: `atlas.ts · ${node.label} → ${page.label}` });
    for (const step of node.funnel ?? []) links.push({ href: step.url, source: `atlas.ts · ${node.label} → ${step.label}` });
  }

  links.push(...fromEntries(atlasMenu(atlas), "everything.ts · Atlas menu"));
  links.push(...fromEntries(studioEverything(atlas), "everything.ts · Studio menu"));
  links.push(...fromEntries(partEntries(), "everything.ts · parts"));

  for (const section of indexSections()) {
    for (const entry of section.entries) links.push({ href: entry.href, source: `siteIndex.ts · ${entry.label}` });
  }

  for (const link of LINKS) {
    if (link.href) links.push({ href: link.href, source: `resources.ts · ${link.label}` });
  }

  /* One entry per address per source: the same `#tab=bench` from four places is one
     link with four sources, not four findings. */
  const seen = new Set<string>();
  return links.filter((link) => {
    const key = `${link.href}|${link.source}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * The links written into the components as literals.
 *
 * Only the ones that are complete: `href={something}` is resolved at render time and
 * belongs to the data audit above; `href="#tab=places"` is a promise typed by hand
 * and belongs here. Template strings with a `${` are skipped for the same reason.
 */
export function literalLinks(files: { path: string; text: string }[], contentFiles: Set<string> = new Set()): LinkCheckable[] {
  const found: LinkCheckable[] = [];
  for (const file of files) {
    const as = contentFiles.has(file.path) ? "content" : "app";
    const lines = file.text.split("\n");
    lines.forEach((line, index) => {
      /* A link in a comment is not a link: the audit reads code, not prose. */
      const code = line.trim();
      if (code.startsWith("//") || code.startsWith("*") || code.startsWith("/*")) return;
      for (const match of line.matchAll(/href=(?:"([^"]*)"|'([^']*)')/g)) {
        const href = match[1] ?? match[2] ?? "";
        if (!href.includes("${")) found.push({ href, source: `${file.path}:${index + 1}`, as });
      }
    });
  }
  return found;
}

export interface LinkReport {
  findings: LinkFinding[];
  broken: LinkFinding[];
  empty: LinkFinding[];
  line: string;
}

export function auditLinks(links: LinkCheckable[], world: LinkWorld): LinkReport {
  const findings = links.map((link) => checkLink(link, world));
  const broken = findings.filter((finding) => finding.status === "broken");
  const empty = findings.filter((finding) => finding.status === "empty");
  const ok = findings.filter((finding) => finding.status === "ok").length;
  const external = findings.filter((finding) => finding.status === "external").length;
  const content = findings.filter((finding) => finding.status === "content").length;
  return {
    findings,
    broken,
    empty,
    line: `${findings.length} links · ${ok} resolve · ${external} outside the repository · ${content} inside pages the Studio writes · ${broken.length + empty.length} broken.`,
  };
}

export function linksAsMarkdown(report: LinkReport): string {
  const lines = [
    "# Every link, checked",
    "",
    report.line,
    "",
    "The links that leave this repository cannot be resolved from here — no network, and no business guessing about somebody else's server. `docs/LINKS-LIVE.md` is that half: `.github/workflows/links.yml` fetches each one every Monday and fails the run when one is gone.",
    "",
    "A link is a promise. This document is the audit of every one the Studio and the Atlas emit, gathered from the modules that own them rather than from the buttons that render them — plus the literals typed into components by hand.",
    "",
    "**ok** means it resolves to something that exists: a tab the router knows, a node in the space, a file in this repository, or the Studio's front page. **External** means somebody else's server, which this audit does not check because it runs without a network. **Broken** means the promise is not kept.",
    "",
  ];
  if (report.broken.length || report.empty.length) {
    lines.push("## Broken", "");
    for (const finding of [...report.broken, ...report.empty]) {
      lines.push(`- \`${finding.href || "(empty)"}\` — ${finding.why} — *${finding.source}*`);
    }
    lines.push("");
  } else {
    lines.push("Nothing is broken: every hash opens a tab, a node or a room, every internal file exists, and there is no empty link.", "");
  }

  const byKind = new Map<string, LinkFinding[]>();
  for (const finding of report.findings) {
    const key = finding.kind;
    const list = byKind.get(key) ?? [];
    list.push(finding);
    byKind.set(key, list);
  }
  lines.push("| kind | links | resolves | outside | broken |", "| --- | --- | --- | --- | --- |");
  for (const [kind, findings] of [...byKind.entries()].sort()) {
    const count = (status: string) => findings.filter((finding) => finding.status === status).length;
    lines.push(`| ${kind} | ${findings.length} | ${count("ok")} | ${count("external")} | ${count("broken") + count("empty")} |`);
  }
  lines.push("", "## Every link, by source", "");
  const bySource = new Map<string, LinkFinding[]>();
  for (const finding of report.findings) {
    const list = bySource.get(finding.source) ?? [];
    list.push(finding);
    bySource.set(finding.source, list);
  }
  for (const [source, findings] of bySource) {
    lines.push(`### ${source}`, "");
    for (const finding of findings) {
      lines.push(`- \`${finding.href || "(empty)"}\` — ${finding.status}${finding.status === "ok" ? "" : `: ${finding.why}`}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
