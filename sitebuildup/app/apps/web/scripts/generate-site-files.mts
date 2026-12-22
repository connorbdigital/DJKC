#!/usr/bin/env tsx
/**
 * Writes `public/robots.txt`, `public/sitemap.xml` and `public/llms.txt`.
 *
 * Why a build step and not three hand-written files: on 21 December the deployed
 * site served a sitemap missing nine of its own routes, a robots.txt that did not
 * name its sitemap, and a 404 for llms.txt — because all three were typed by hand
 * and nothing noticed when they stopped being true. They are outputs now. Run
 * before `next dev` and `next build`, so the copies served always match the code.
 *
 * The blog is read off `src/app/blog`, which is the only list of posts there is:
 * a new post is in the sitemap the moment its folder exists.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { BUSINESS } from "../src/data/business";
import { llmsFile, robotsFile, sitemapUrls, sitemapXml } from "../src/lib/siteFiles";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const publicDir = path.join(appRoot, "public");
const blogDir = path.join(appRoot, "src", "app", "blog");

function blogSlugs(): string[] {
  if (!fs.existsSync(blogDir)) return [];
  return fs
    .readdirSync(blogDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("[") && !entry.name.startsWith("_"))
    .map((entry) => entry.name)
    .sort();
}

function write(name: string, body: string): void {
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, name), body, "utf8");
}

const slugs = blogSlugs();
/* The site's own address from `data/business.ts`, not APP_URL: a preview
   deployment must not write its preview host into the sitemap that production
   serves. Changing the domain is one edit there, and these three files follow. */
const origin = BUSINESS.url;
const lastmod = new Date().toISOString().slice(0, 10);

write("robots.txt", robotsFile(origin));
write("sitemap.xml", sitemapXml(origin, slugs, lastmod));
write("llms.txt", llmsFile(origin, slugs));

const urls = sitemapUrls(origin, slugs);
console.log(`site files: ${urls.length} URLs · ${slugs.length} posts · ${urls[0]}`);
