/**
 * Take the homepage screenshots ourselves.
 *
 * The Atlas hangs a picture of every homepage over the star it belongs to. Those
 * pictures have been coming from a third-party renderer, which is fine as a
 * fallback and wrong as a source: a plate that may never arrive, may be a day old,
 * and cannot be checked is a plate you learn not to trust.
 *
 * This script is the source instead. A real browser, a real page, a dated file per
 * homepage in `public/shots/`, and a manifest in `src/generated/shots.json` that
 * the Atlas prefers over anything fetched. Run weekly by
 * `.github/workflows/shots.yml`, which opens a pull request with the new pictures
 * so that a visual change is something you can see rather than something you
 * notice later.
 *
 *   npx tsx scripts/shoot-homepages.mts                 # every page it can reach
 *   npx tsx scripts/shoot-homepages.mts --base https://studio.example.com
 *
 * Playwright is not a dependency of the Studio — it is a tool for one job, and
 * this script says so rather than half-installing it.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

interface Target {
  id: string;
  label: string;
  url: string;
}

const base = (() => {
  const index = process.argv.indexOf("--base");
  return index === -1 ? null : process.argv[index + 1];
})();

const WIDTH = 1200;
const HEIGHT = 800;

async function loadTargets(): Promise<Target[]> {
  /* `atlas.ts` asks Vite for its globs conditionally, so a plain node process can
     import it — it simply knows no dates and no earlier shots. */
  const { SITE_SHOTS } = (await import("../src/atlas")) as { SITE_SHOTS: Target[] };
  const { SITE_TEMPLATES } = (await import("../src/siteTemplates")) as {
    SITE_TEMPLATES: { id: string; name: string }[];
  };
  const templates = base
    ? SITE_TEMPLATES.map((template) => ({
        id: `template-${template.id}`,
        label: template.name,
        url: new URL(`/templates/${template.id}/`, base).toString(),
      }))
    : [];
  return [...SITE_SHOTS, ...templates];
}

async function main() {
  let playwright: typeof import("playwright");
  try {
    playwright = await import("playwright");
  } catch {
    console.error(
      "playwright is not installed. This is the one job that needs it:\n\n  npm i -D playwright && npx playwright install chromium\n"
    );
    process.exit(1);
  }

  const targets = await loadTargets();
  const folder = join(process.cwd(), "public", "shots");
  await mkdir(folder, { recursive: true });

  const browser = await playwright.chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  const manifest: Record<string, { file: string; takenAt: string; url: string }> = {};
  const failed: string[] = [];

  for (const target of targets) {
    try {
      /* `domcontentloaded` rather than `load`, because a page with a chat widget
         and an analytics tag may never go quiet, and a picture of the top of the
         page is the picture this is for. */
      await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await page.waitForTimeout(1200);
      const file = `/shots/${target.id}.jpg`;
      await page.screenshot({ path: join(process.cwd(), "public", file), type: "jpeg", quality: 82 });
      manifest[target.id] = { file, takenAt: new Date().toISOString(), url: target.url };
      console.log(`shot ${target.id} ← ${target.url}`);
    } catch (error) {
      failed.push(`${target.id} (${target.url}): ${(error as Error).message}`);
      console.warn(`no shot for ${target.id}: ${(error as Error).message}`);
    }
  }

  await browser.close();
  await writeFile(
    join(process.cwd(), "src", "generated", "shots.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  );
  console.log(`\n${Object.keys(manifest).length} of ${targets.length} homepages captured.`);
  if (failed.length) console.log(`\nstill missing:\n  ${failed.join("\n  ")}`);
}

await main();
