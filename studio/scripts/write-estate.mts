/**
 * Writes what the space knows into files a machine can read.
 *
 *   npm run estate   (part of `npm run build`, before `vite build`)
 *
 * Three outputs, all from the same registry the Atlas draws: `atlas.json`,
 * `llms.txt` and `llms-full.txt`, plus a measured `facts.json` so the numbers in
 * the Studio stop being somebody's memory.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildAtlas } from "../src/atlas";
import { STUDIO_ORIGIN, atlasJson, factsOf, llmsFullText, llmsText } from "../src/estate";
import { STUDIO_PAGES } from "../src/studioPages";

/* `public/`, not `dist/`. Vite copies `public/` into the build, so the deployed
   site gets these either way — and the dev server serves them too. Writing straight
   into `dist/` after the build made `atlas.json`, `llms.txt`, the sitemap and the
   robots file exist on the deployment and 404 on a laptop. */
const OUT = path.resolve("public");
mkdirSync(OUT, { recursive: true });
mkdirSync(path.resolve("src", "generated"), { recursive: true });

const atlas = buildAtlas();
const facts = factsOf(atlas);

writeFileSync(path.join(OUT, "atlas.json"), `${JSON.stringify(atlasJson(atlas), null, 2)}\n`, "utf8");
writeFileSync(path.join(OUT, "llms.txt"), llmsText(atlas), "utf8");
writeFileSync(path.join(OUT, "llms-full.txt"), llmsFullText(atlas), "utf8");
writeFileSync(path.resolve("src", "generated", "facts.json"), `${JSON.stringify(facts, null, 2)}\n`, "utf8");

/* Dates: `atlas.ts` reads them through a Vite glob, which does not exist in a node
   process, so the file git wrote is read here directly. It is the same file the
   space reads in the browser — the sitemap and the label beside a star cannot
   disagree about how old a page is. */
const dates = (() => {
  try {
    return JSON.parse(readFileSync(path.resolve("src", "generated", "dates.json"), "utf8")) as Record<string, string>;
  } catch {
    return {} as Record<string, string>;
  }
})();

const lastmodFor = (paths: string[]): string | undefined => {
  let best: string | undefined;
  for (const [file, date] of Object.entries(dates)) {
    for (const wanted of paths) {
      const folder = wanted.endsWith("/") ? wanted : `${wanted}/`;
      if (file === wanted || file.startsWith(folder)) {
        if (!best || date > best) best = date;
      }
    }
  }
  return best;
};

const sourcesFor = (group: string | undefined): string[] =>
  group === "A page per process"
    ? ["studio/src/features.ts", "studio/scripts/write-process-pages.mts"]
    : group === "The template sites"
      ? ["studio/src/siteTemplates.ts", "studio/src/templateSites.ts"]
      : ["docs/", "studio/src/sitePacks.ts"];

/* The pages the build writes are under /process and /templates; the sitemap is the
   list of every one of them, with the date from git where there is one. */
const urls = [
  "/",
  ...atlas.nodes
    .filter((node) => node.kind === "page" && node.href)
    .map((node) => node.href!),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((url) => {
    const page = [...STUDIO_PAGES].find((entry) => entry.url === url);
    const lastmod = lastmodFor(sourcesFor(page?.group));
    return `  <url>\n    <loc>${STUDIO_ORIGIN}${url}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n  </url>`;
  })
  .join("\n")}
</urlset>
`;
writeFileSync(path.join(OUT, "sitemap.xml"), sitemap, "utf8");
writeFileSync(
  path.join(OUT, "robots.txt"),
  `User-agent: *\nAllow: /\n\n# AI crawlers are welcome, and this is where to read\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${STUDIO_ORIGIN}/sitemap.xml\n`,
  "utf8"
);

console.log(`estate written: atlas.json, llms.txt, llms-full.txt, sitemap.xml (${urls.length} urls), facts.json`);
console.log(`measured: ${facts.nodes} nodes · ${facts.pages} pages · ${facts.templates} templates · ${facts.todos} todos`);
