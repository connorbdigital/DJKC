import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildAtlas } from "./atlas";
import { auditLinks, checkLink, classify, literalLinks, studioLinks, type LinkWorld } from "./linkAudit";
import { TABS } from "./tabs";

/**
 * Links are promises, and the ones in a hash break quietly: rename a tab and every
 * `#tab=old` still compiles, still renders, and lands on the wrong page.
 *
 * So this is the audit as a test — the same walk `npm run links` does, held to zero.
 * The first run of it found 120 broken links: sixteen process pages that only existed
 * after a production build, three estate files written into `dist/` where a dev server
 * cannot see them, a `#atlas/stars` that its own classifier rejected, and a menu whose
 * documents all pointed into a folder the Studio does not serve.
 */

const studio = join(import.meta.dirname, "..");
const repo = join(studio, "..");

const walk = (dir: string, base: string, out: Set<string>, skip: (file: string) => boolean) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    /* `.github` is part of the repository even though it hides behind a dot: the
       workflows are the guards this Studio points at, so an audit that cannot see
       them would call a working link broken. */
    if ((entry.startsWith(".") && entry !== ".github") || entry === "node_modules") continue;
    const full = join(dir, entry);
    const relative = base ? `${base}/${entry}` : entry;
    if (statSync(full).isDirectory()) walk(full, relative, out, skip);
    else if (!skip(relative)) out.add(relative);
  }
};

const repoFiles = new Set<string>();
walk(repo, "", repoFiles, (file) => file.startsWith("studio/node_modules/"));
const publicFiles = new Set<string>();
walk(join(studio, "public"), "", publicFiles, () => false);

const atlas = buildAtlas();
const world: LinkWorld = {
  tabs: new Set(TABS.map((tab) => tab.id)),
  nodes: new Set(atlas.nodes.map((node) => node.id)),
  repoFiles,
  publicFiles,
};

const sources: { path: string; text: string }[] = [];
const collect = (dir: string) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry !== "node_modules") collect(full);
      continue;
    }
    if (!/\.(tsx?|html)$/.test(entry) || /\.test\.tsx?$/.test(entry)) continue;
    sources.push({ path: `studio/${full.slice(studio.length).replace(/^\//, "")}`, text: readFileSync(full, "utf8") });
  }
};
collect(join(studio, "src"));

const CONTENT = new Set([
  "studio/src/builder.ts",
  "studio/src/templateSites.ts",
  "studio/src/pageProxy.ts",
  "studio/src/components/Anatomy.tsx",
]);

describe("the audit itself", () => {
  it("knows what each kind of link is", () => {
    expect(classify("#tab=bench")).toEqual({ kind: "tab", target: "bench" });
    expect(classify("#atlas/room-bench")).toEqual({ kind: "atlas", target: "room-bench" });
    expect(classify("#atlas/stars")).toEqual({ kind: "atlas", target: "atlas/stars" });
    expect(classify("#atlas/paths")).toEqual({ kind: "atlas", target: "atlas/paths" });
    expect(classify("#city")).toEqual({ kind: "city", target: "city" });
    expect(classify("https://example.com/x")).toEqual({ kind: "external", target: "https://example.com/x" });
    expect(classify("https://github.com/connorbdigital/DJKC/blob/main/docs/TODO.md").kind).toBe("repo-file");
    expect(classify("mailto:hi@example.com").kind).toBe("external");
    expect(classify("")).toEqual({ kind: "empty", target: "" });
  });

  it("calls a broken hash broken, and says which", () => {
    const broken = checkLink({ href: "#tab=nope", source: "test" }, world);
    expect(broken.status).toBe("broken");
    expect(broken.why).toContain("nope");
    expect(checkLink({ href: "#atlas/no-such-node", source: "test" }, world).status).toBe("broken");
  });

  it("resolves a directory to the index.html a static server serves", () => {
    const finding = checkLink({ href: "/templates/accountant/", source: "test" }, world);
    expect(finding.status).toBe("ok");
    expect(finding.why).toContain("index.html");
  });

  it("does not audit the HTML a page builder writes", () => {
    const links = literalLinks([{ path: "studio/src/builder.ts", text: `<a href="#contact">go</a>` }], CONTENT);
    expect(links[0]!.as).toBe("content");
    expect(checkLink(links[0]!, world).status).toBe("content");
  });

  it("ignores a link written in a comment", () => {
    expect(literalLinks([{ path: "studio/src/x.ts", text: `// <a href="/nope">old</a>` }], new Set())).toEqual([]);
  });
});

describe("every link the Studio emits", () => {
  const report = auditLinks([...studioLinks(atlas), ...literalLinks(sources, CONTENT)], world);

  it("resolves: no broken hash, no missing file, no empty link", () => {
    expect(report.broken.map((finding) => `${finding.href} — ${finding.why} — ${finding.source}`)).toEqual([]);
    expect(report.empty).toEqual([]);
  });

  it("every tab is linked by its own hash, and every room and part by something that exists", () => {
    for (const tab of TABS) {
      expect(report.findings.some((finding) => finding.href === `#tab=${tab.id}` && finding.status === "ok")).toBe(true);
    }
  });

  it("every file the Studio documents link to is really in this repository", () => {
    const docs = report.findings.filter((finding) => finding.kind === "repo-file");
    expect(docs.length).toBeGreaterThan(10);
    expect(docs.every((finding) => finding.status === "ok")).toBe(true);
  });

  it("counts what it could not check rather than pretending it passed", () => {
    const external = report.findings.filter((finding) => finding.status === "external");
    expect(external.length).toBeGreaterThan(20);
    expect(report.line).toContain("outside the repository");
  });
});
