/**
 * Pictures of the built Studio, taken by a real browser.
 *
 * Used by the `Sandbox` workflow and nowhere else: the Studio itself does not
 * depend on Playwright, and a sandbox that needs a browser to build is a sandbox
 * that cannot build. Each page is shot at a desktop size, with a small wait for
 * fonts and the first render, and named after the route so two runs can be
 * compared by filename.
 *
 * Limitations, said here rather than discovered later: headless chromium has no
 * GPU, so the WebGL space is expected to be blank; and a page behind Vercel's
 * protection answers with a login screen, which is why the workflow shoots the
 * local preview and not a deployment.
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://127.0.0.1:4173";
const out = process.argv[3] ?? "shots";

/* The routes worth a picture: the three doors a person actually opens, the two
   new tabs, and the estate pages the build writes. */
const routes: { path: string; name: string; wait?: number }[] = [
  { path: "/", name: "01-projects" },
  { path: "/#tab=anything", name: "02-anything", wait: 4_000 },
  { path: "/#tab=seo", name: "03-seo", wait: 2_000 },
  { path: "/#tab=builder", name: "04-builder", wait: 2_000 },
  { path: "/#tab=shelf", name: "05-shelf" },
  { path: "/#tab=atlas", name: "06-atlas", wait: 6_000 },
  { path: "/process/index.html", name: "07-process-index" },
  { path: "/templates/accountant/index.html", name: "08-template-accountant" },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

for (const route of routes) {
  const url = `${base}${route.path}`;
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45_000 });
    await page.waitForTimeout(route.wait ?? 1_200);
    const file = join(out, `${route.name}.png`);
    await page.screenshot({ path: file, fullPage: false });
    console.log(`shot ${route.name} ← ${url}`);
  } catch (problem) {
    console.log(`could not shoot ${route.name} (${url}): ${problem instanceof Error ? problem.message : problem}`);
  }
}

await browser.close();
