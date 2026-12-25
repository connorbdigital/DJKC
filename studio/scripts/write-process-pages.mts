/**
 * Writes one page per process in the library.
 *
 *   npm run pages:processes   (into public/process/, so the dev server has them too)
 *
 * The Atlas already draws each process as a star, but a star is a place, not a
 * page: you cannot read it without the 3D renderer, link to it from outside, or
 * hand it to someone who is not in the space. These are the same twenty
 * processes as plain HTML — what it is, why it exists, what breaks without it,
 * every file it writes, and the steps a human still has to do. Nothing is
 * invented here: it is the feature library, rendered.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CAPABILITIES, CATEGORIES, categoryInfo } from "../src/features";
import { libraryTree, libraryTreeText } from "../src/libraryTree";
import { buildAtlas } from "../src/atlas";
import { roomsText } from "../src/rooms";
import { readFileSync } from "node:fs";

/* `public/`, not `dist/`: Vite copies `public/` into the build, so the deployed
   site gets them either way — and the dev server can serve them too. Writing into
   `dist/` made every `/process/…` link work in production and 404 on a laptop,
   which is exactly the kind of broken link nobody sees until they are showing
   somebody. */
const OUT = path.resolve("public", "process");

const esc = (value: string) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

const STAMP = new Date().toISOString().slice(0, 10);
const SITE = "https://studio-connorbdigital.vercel.app";
const REPO = "https://github.com/connorbdigital/DJKC/blob/main/studio";

const CSS = `
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#07040d;color:#f4efff;font:16px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:#8ef0d0;text-decoration:none}
a:hover{color:#fff}
.wrap{max-width:880px;margin:0 auto;padding:26px 20px 72px}
.top{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff1f;padding-bottom:16px;margin-bottom:32px}
.brand{font:700 13px/1 ui-monospace,monospace;letter-spacing:.24em;text-transform:uppercase;color:#fff;border:1px solid #7c5cff;padding:9px 11px;border-radius:8px}
nav{display:flex;flex-wrap:wrap;gap:16px;font:500 12px/1 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
nav a{color:#a99cbd}
.eyebrow{font:500 11px/1 ui-monospace,monospace;letter-spacing:.3em;text-transform:uppercase;color:#b9a5ff;margin:0 0 14px}
h1{font-size:clamp(28px,5vw,44px);line-height:1.08;margin:0 0 16px;letter-spacing:-.02em}
h2{font-size:21px;line-height:1.25;margin:38px 0 10px}
h3{font-size:16px;margin:22px 0 6px}
p{color:#d9cdf0;margin:0 0 14px;max-width:70ch}
ul,ol{color:#d9cdf0;padding-left:20px;max-width:70ch}
li{margin:0 0 7px}
.lede{font-size:18px;color:#f0e8fa}
.card{border:1px solid #ffffff1f;border-radius:16px;padding:18px 20px;margin:16px 0;background:#ffffff08}
.warn{border-color:#ff2bd655;background:#ff2bd612}
table{width:100%;border-collapse:collapse;margin:10px 0 8px;font-size:14px}
th,td{text-align:left;padding:10px;border-bottom:1px solid #ffffff1a;vertical-align:top}
th{font:500 10px/1.7 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#9b8ab0}
code{font:13px/1.5 ui-monospace,monospace;color:#8ef0d0;background:#ffffff0d;padding:1px 5px;border-radius:5px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;padding:0;list-style:none}
.chips li{border:1px solid #ffffff24;border-radius:999px;padding:4px 11px;font:500 11px/1.4 ui-monospace,monospace;letter-spacing:.08em;color:#c9bbd8}
.foot{margin-top:48px;border-top:1px solid #ffffff1f;padding-top:18px;font-size:13px;color:#9b8ab0}
.muted{color:#9b8ab0;font-size:13px}
`;

function page(capability: (typeof CAPABILITIES)[number], index: number) {
  const shelf = categoryInfo(capability.category);
  const previous = CAPABILITIES[(index - 1 + CAPABILITIES.length) % CAPABILITIES.length];
  const next = CAPABILITIES[(index + 1) % CAPABILITIES.length];
  const url = `${SITE}/process/${capability.id}.html`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    name: capability.name,
    headline: capability.name,
    description: capability.summary,
    url,
    inLanguage: "en-GB",
    version: capability.version,
    dateModified: STAMP,
    author: { "@type": "Organization", name: "The Studio" },
    about: { "@type": "SoftwareApplication", name: "KC Studio", applicationCategory: "BusinessApplication", url: SITE },
    isPartOf: { "@type": "WebSite", name: "KC Studio", url: SITE },
    keywords: [capability.category, ...capability.env, ...capability.requires].join(", "),
  };
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(capability.name)} — a process in the Studio library</title>
<meta name="description" content="${esc(capability.summary.slice(0, 175))}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="noindex, follow" />
<meta property="og:title" content="${esc(capability.name)}" />
<meta property="og:description" content="${esc(capability.summary.slice(0, 175))}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/shots/project-commerce.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="${SITE}/#atlas">The Studio</a>
    <nav aria-label="Processes">
      <a href="${SITE}/#atlas">Atlas</a>
      <a href="${SITE}/#tab=processes">Processes</a>
      <a href="#" aria-current="page">${esc(shelf?.label ?? capability.category)}</a>
    </nav>
  </header>
  <main>
    <p class="eyebrow">${esc(shelf?.label ?? capability.category)} · v${esc(capability.version)}</p>
    <h1>${esc(capability.name)}</h1>
    <p class="lede">${esc(capability.summary)}</p>

    <h2>Why it exists</h2>
    <p>${esc(capability.why)}</p>

    <div class="card warn">
      <h3 style="margin-top:0">What goes wrong without it</h3>
      <p style="margin:0">${esc(capability.without)}</p>
    </div>

    <h2>The files it installs</h2>
    <table>
      <thead><tr><th>File</th><th>What it does</th><th></th></tr></thead>
      <tbody>
${capability.files
    .map(
      (file) => `        <tr><td><code>${esc(file.path)}</code></td><td>${esc(file.role)}</td><td class="muted">${file.adapt ? "adapt" : "copy"}</td></tr>`
    )
    .join("\n")}
      </tbody>
    </table>
${capability.expects.length ? `    <h2>What it reads but never writes</h2>
    <table>
      <thead><tr><th>File</th><th>Why</th></tr></thead>
      <tbody>
${capability.expects.map((file) => `        <tr><td><code>${esc(file.path)}</code></td><td>${esc(file.role)}</td></tr>`).join("\n")}
      </tbody>
    </table>` : ""}

    <h2>What it needs</h2>
    <p>Environment: ${capability.env.length ? capability.env.map((key) => `<code>${esc(key)}</code>`).join(" ") : "nothing beyond the host"}. Installs after: ${capability.requires.length ? capability.requires.map((id) => `<a href="${SITE}/#atlas/cap-${esc(id)}">${esc(id)}</a>`).join(", ") : "nothing"}.</p>

    <h2>What a human still has to do</h2>
    ${capability.manual.length ? `<ol>${capability.manual.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>` : `<p>Nothing — the pull request is the whole install.</p>`}

    <p class="muted">Copied from <code>${esc(capability.source)}</code> · updated ${esc(STAMP)} · <a href="${REPO}" rel="noreferrer">the source in the repository</a> · <a href="${SITE}/#atlas/cap-${esc(capability.id)}">see it in the Atlas</a></p>

    <nav aria-label="Other processes" class="muted">
      <p>Previous: <a href="${previous.id}.html">${esc(previous.name)}</a> · Next: <a href="${next.id}.html">${esc(next.name)}</a></p>
      <p>Shelves: ${CATEGORIES.map((category) => `${esc(category.label)} (${CAPABILITIES.filter((entry) => entry.category === category.id).length})`).join(" · ")}</p>
    </nav>
  </main>
  <footer class="foot">
    <p><strong>The Studio</strong> — every project, every shipped feature, and the processes that build them. This page is generated from <code>studio/src/features.ts</code>; nothing on it is written by hand.</p>
  </footer>
</div>
</body>
</html>
`;
}

mkdirSync(OUT, { recursive: true });
for (const [index, capability] of CAPABILITIES.entries()) {
  writeFileSync(path.join(OUT, `${capability.id}.html`), page(capability, index), "utf8");
}
/* The library as one page and as plain text: the same tree the panel draws, for
   anybody who would rather read it than fly through it. */
const tree = libraryTree();
const treeHtml = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The library as a tree | The Studio</title>
<meta name="description" content="${tree.total} processes on ${tree.branches.length} shelves, with the page for every one.">
<style>
:root{color-scheme:dark}
body{margin:0;background:#07040d;color:#f4efff;font:15px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace}
.wrap{max-width:820px;margin:0 auto;padding:34px 20px 90px}
a{color:#8ef0d0;text-decoration:none}
a:hover{color:#fff}
h1{font-size:22px;margin:0 0 6px;letter-spacing:-.01em}
p.lede{color:#a99cbd;margin:0 0 26px}
h2{font-size:15px;margin:26px 0 2px;color:#fff}
p.blurb{color:#8d81a4;font-size:13px;margin:0 0 8px 26px}
ul{list-style:none;margin:0 0 4px 26px;padding:0}
li{padding:1px 0;color:#cfc2e0;font-size:13.5px}
li .rule{color:#6b5f7f}
li a{color:#e7dcff}
li code{color:#6b5f7f;font-size:12px;margin-left:8px}
footer{margin-top:34px;color:#6b5f7f;font-size:12px}
</style>
</head>
<body>
<div class="wrap">
<h1>The library — ${tree.total} processes on ${tree.branches.length} shelves</h1>
<p class="lede">The same tree the Atlas draws, written down. Every process has a page; click one to read it.</p>
${tree.branches
  .map(
    (branch, index) => `<h2>${index === tree.branches.length - 1 ? "└─" : "├─"} ${esc(branch.label)} — ${branch.leaves.length}</h2>
<p class="blurb">${esc(branch.blurb)}</p>
<ul>
${branch.leaves
  .map(
    (leaf) =>
      `<li><span class="rule">└─</span> <a href="./${leaf.url!.split("/").pop()}">${esc(leaf.label)}</a><code>${esc(
        leaf.url!
      )}</code></li>`
  )
  .join("\n")}
</ul>`
  )
  .join("\n")}
<footer>Written by <code>scripts/write-process-pages.mts</code> from the library data. Plain text: <a href="./index.txt">index.txt</a></footer>
</div>
</body>
</html>
`;
writeFileSync(path.join(OUT, "index.html"), treeHtml, "utf8");
writeFileSync(path.join(OUT, "index.txt"), libraryTreeText(tree), "utf8");

/* The notes are markdown in docs/, published beside the process pages so they can
   be read in the space, linked to, and handed to somebody who is not in the space. */
const markdown = (() => {
  try {
    return readFileSync(path.resolve("..", "docs", "start-again-2026-11-20.md"), "utf8");
  } catch {
    return null;
  }
})();

if (markdown) {
  const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (value: string) =>
    escapeHtml(value)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const body: string[] = [];
  let inCode = false;
  let inTable = false;
  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) {
      inCode = !inCode;
      body.push(inCode ? "<pre><code>" : "</code></pre>");
      continue;
    }
    if (inCode) {
      body.push(`${escapeHtml(line)}\n`);
      continue;
    }
    if (/^\|/.test(line)) {
      if (/^\|[\s-:|]+\|?$/.test(line)) continue;
      const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
      if (!inTable) {
        body.push("<table>");
        inTable = true;
        body.push(`<tr>${cells.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr>`);
      } else {
        body.push(`<tr>${cells.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`);
      }
      continue;
    }
    if (inTable) {
      body.push("</table>");
      inTable = false;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1]!.length;
      body.push(`<h${level}>${inline(heading[2]!)}</h${level}>`);
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      body.push("<hr>");
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      body.push(`<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      body.push(`<li>${inline(line.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }
    if (line.trim() === "") {
      body.push("");
      continue;
    }
    body.push(`<p>${inline(line)}</p>`);
  }
  if (inTable) body.push("</table>");
  if (inCode) body.push("</code></pre>");

  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>If it were started again | The Studio</title>
<meta name="description" content="sitebuildup, DJKC and the Atlas, rebuilt on paper: one source per fact, rooms computed from a registry, one renderer.">
<style>
:root{color-scheme:dark}
body{margin:0;background:#07040d;color:#f4efff;font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:760px;margin:0 auto;padding:34px 20px 90px}
a{color:#8ef0d0}
h1{font-size:clamp(24px,4vw,34px);line-height:1.1;margin:0 0 18px}
h2{font-size:21px;margin:34px 0 8px;border-top:1px solid #ffffff1f;padding-top:20px}
h3{font-size:16px;margin:24px 0 6px;color:#cfc2e0}
p{margin:0 0 12px}
li{margin:3px 0 3px 18px}
code{font-family:ui-monospace,monospace;font-size:.86em;color:#b9a5ff;background:#ffffff10;padding:1px 4px;border-radius:4px}
pre{background:#0d0a14;border:1px solid #ffffff1a;border-radius:10px;padding:14px;overflow:auto}
pre code{background:none;color:#cfc2e0}
table{border-collapse:collapse;width:100%;margin:10px 0 18px;font-size:14px}
th,td{border-bottom:1px solid #ffffff1a;text-align:left;padding:7px 8px}
th{color:#9d8db6;font-weight:600}
hr{border:0;border-top:1px solid #ffffff14;margin:26px 0}
</style>
</head>
<body>
<div class="wrap">
${body.join("\n")}
</div>
</body>
</html>
`;
  writeFileSync(path.join(OUT, "start-again.html"), html, "utf8");
}

/* Every room as text: the whole space, readable, for anyone who would rather not
   fly through it — and the file the "every district has a text view" rule points
   at. */
const atlas = buildAtlas();
writeFileSync(path.join(OUT, "rooms.txt"), roomsText(atlas.nodes, atlas.districts), "utf8");

console.log(`process pages written: ${CAPABILITIES.length} → public/process/`);
