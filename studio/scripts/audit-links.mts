/**
 * Check every link the Studio and the Atlas emit, against the files that exist.
 *
 *   npm run links
 *
 * Writes `docs/LINKS.md` and exits non-zero when anything is broken, so the same
 * audit can run in CI. The network is not used: a link to somebody else's server is
 * reported as unchecked rather than assumed to work, because this has to be true on
 * a laptop with the wifi off.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildAtlas } from "../src/atlas.ts";
import { auditLinks, linksAsMarkdown, literalLinks, studioLinks, type LinkWorld } from "../src/linkAudit.ts";
import { TABS } from "../src/tabs.ts";

const root = new URL("..", import.meta.url).pathname;
const repo = join(root, "..");

const walk = (dir: string, base: string, out: Set<string>, filter: (file: string) => boolean) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    /* `.github` counts: the workflows are what the Studio's guards point at, so an
       audit that could not see them would call a working link broken. */
    if ((entry.startsWith(".") && entry !== ".github") || entry === "node_modules") continue;
    const full = join(dir, entry);
    const relative = base ? `${base}/${entry}` : entry;
    if (statSync(full).isDirectory()) walk(full, relative, out, filter);
    else if (filter(relative)) out.add(relative);
  }
};

/* Every file in the repository, minus the ones a link would never name. */
const repoFiles = new Set<string>();
walk(repo, "", repoFiles, (file) => !file.startsWith("studio/node_modules/") && !file.includes("/.git/"));

/* Everything the Studio serves: `public/`, and the files Vite copies to the root. */
const publicFiles = new Set<string>();
walk(join(root, "public"), "", publicFiles, () => true);

const atlas = buildAtlas();
const world: LinkWorld = {
  tabs: new Set(TABS.map((tab) => tab.id)),
  nodes: new Set(atlas.nodes.map((node) => node.id)),
  repoFiles,
  publicFiles,
};

/* The literals typed into components: the half a data audit cannot see. */
const sources: { path: string; text: string }[] = [];
const walkSources = (dir: string) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry !== "node_modules") walkSources(full);
      continue;
    }
    /* Tests carry fixture HTML with made-up addresses: they are not links the app
       emits, and auditing them would train the reader to ignore the audit. */
    if (!/\.(tsx?|html)$/.test(entry) || /\.test\.tsx?$/.test(entry)) continue;
    sources.push({ path: `studio/${full.slice(root.length).replace(/^\//, "")}`, text: readFileSync(full, "utf8") });
  }
};
walkSources(join(root, "src"));
sources.push({ path: "studio/index.html", text: readFileSync(join(root, "index.html"), "utf8") });

/* Four modules that carry HTML rather than an interface: the builder's blocks, the
   template sites, the page proxy's rewrites, and the anatomy tab's sample page. Their
   `href`s belong to the page they make — `./privacy.html` is a file inside a template
   directory, `#contact` is a placeholder in a page being drafted — so they are
   reported as content, not audited as broken. */
const CONTENT_MODULES = new Set([
  "studio/src/builder.ts",
  "studio/src/templateSites.ts",
  "studio/src/pageProxy.ts",
  "studio/src/components/Anatomy.tsx",
]);

const literals = literalLinks(sources, CONTENT_MODULES);

const report = auditLinks([...studioLinks(atlas), ...literals], world);
writeFileSync(join(repo, "docs", "LINKS.md"), `${linksAsMarkdown(report)}\n`);

console.log(report.line);
console.log(`wrote docs/LINKS.md — ${report.findings.length} links from ${new Set(report.findings.map((finding) => finding.source.split(" · ")[0])).size} sources.`);
for (const finding of [...report.broken, ...report.empty].slice(0, 40)) {
  console.log(`  BROKEN ${finding.href || "(empty)"} — ${finding.why} — ${finding.source}`);
}
if (report.broken.length || report.empty.length) process.exitCode = 1;
