/**
 * Save the three real sites, so their readings can be done anywhere.
 *
 * The AEO & GEO platform is meant for three live properties, and this container
 * cannot reach any of them: its egress is GitHub, npm and PyPI. A deployment's
 * proxy can — but a reading that only works on a deployment is a reading nobody
 * can review in a pull request.
 *
 * So this fetches the pages that decide the answers, writes them into
 * `public/snapshots/<site>/`, and records what was taken and when in a manifest.
 * The tab then reads the saved copy with no network at all, and the sweep picks
 * the same pages up, which is what makes "how are our three sites doing" a
 * question with an answer on a laptop.
 *
 * Run it where there is egress — the `Snapshots` workflow, or a laptop:
 *
 *   npm run snapshots           the pages listed in `answerPlatform.ts`
 *   npm run snapshots -- --sitemap   also the first pages of each site's sitemap
 *
 * It writes, and nothing else: no branch, no pull request, no deploy. The
 * workflow is what decides to commit.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PLATFORM_SITES, snapshotName } from "../src/answerPlatform.ts";

const root = new URL("..", import.meta.url).pathname;
const withSitemap = process.argv.includes("--sitemap");
const cap = Number(process.argv.find((arg) => arg.startsWith("--cap="))?.split("=")[1] ?? (withSitemap ? 12 : 0));

interface Read {
  url: string;
  html: string;
}

const read = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": "StudioSnapshots/1.0 (+https://github.com/connorbdigital/DJKC)",
        accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return null;
    const text = await response.text();
    return text.length > 2_000_000 ? text.slice(0, 2_000_000) : text;
  } catch {
    return null;
  }
};

const urlsFrom = (sitemap: string, origin: string): string[] => {
  const out: string[] = [];
  for (const match of sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const url = match[1] ?? "";
    if (!url.startsWith(origin)) continue;
    if (out.includes(url)) continue;
    out.push(url);
    if (out.length >= cap) break;
  }
  return out;
};

const manifest: {
  taken: string;
  note: string;
  sites: Record<string, { label: string; url: string; pages: { url: string; file: string; bytes: number }[] }>;
} = {
  taken: new Date().toISOString(),
  note: "Saved by scripts/fetch-snapshots.mts. Read in the AEO & GEO tab with no network.",
  sites: {},
};

let saved = 0;
let failed = 0;

for (const site of PLATFORM_SITES) {
  const folder = join(root, "public", site.snapshotDir);
  mkdirSync(folder, { recursive: true });
  const list: Read[] = [];
  const seen = new Set<string>();

  for (const page of site.pages) {
    if (seen.has(page.url)) continue;
    seen.add(page.url);
    const html = await read(page.url);
    if (html) list.push({ url: page.url, html });
    else failed += 1;
  }

  if (withSitemap) {
    const origin = new URL(site.url).origin;
    const sitemap = await read(`${origin}/sitemap.xml`);
    if (sitemap) {
      for (const url of urlsFrom(sitemap, origin)) {
        if (seen.has(url)) continue;
        seen.add(url);
        const html = await read(url);
        if (html) list.push({ url, html });
        else failed += 1;
      }
    }
  }

  const pages = list.map((page) => {
    const file = snapshotName(page.url);
    writeFileSync(join(folder, file), page.html);
    saved += 1;
    return { url: page.url, file: `${site.snapshotDir}/${file}`, bytes: Buffer.byteLength(page.html) };
  });

  manifest.sites[site.id] = { label: site.label, url: site.url, pages };
  console.log(`${site.id}: ${pages.length} page${pages.length === 1 ? "" : "s"} saved${pages.length === 0 ? " — nothing answered" : ""}`);
}

writeFileSync(join(root, "public", "snapshots", "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log("");
console.log(`${saved} page${saved === 1 ? "" : "s"} saved, ${failed} could not be read`);
/* A run that saves nothing is a run that should say so loudly: the workflow that
   commits it must not commit an empty folder as though it had worked. */
if (saved === 0) {
  console.error("nothing was saved: there is no egress here, or the sites refused the reader");
  process.exit(1);
}
