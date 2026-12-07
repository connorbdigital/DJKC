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
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describeProtection, isLoginWall, protectionHeaders } from "../src/previewProtection.js";

interface Target {
  id: string;
  label: string;
  url: string;
}

const argBase = (() => {
  const index = process.argv.indexOf("--base");
  return index === -1 ? null : process.argv[index + 1];
})();

/* `--local` serves `public/` from this process and shoots the template demos from
   there. It is the only way to photograph a page that Vercel protects: the
   deployed template demos answer a headless browser with a login screen, and a
   screenshot of somebody's login screen is worse than no screenshot. */
const LOCAL = process.argv.includes("--local");
const LOCAL_PORT = 4199;

const WIDTH = 1200;
const HEIGHT = 800;

async function servePublic(): Promise<{ close: () => Promise<void>; base: string }> {
  const { createServer } = await import("node:http");
  const { readFile, stat } = await import("node:fs/promises");
  const { extname } = await import("node:path");
  const root = join(process.cwd(), "public");
  const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
  };
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent((request.url ?? "/").split("?")[0]!);
    let file = join(root, path.endsWith("/") ? `${path}index.html` : path);
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      const body = await readFile(file);
      response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404, { "content-type": "text/plain" });
      response.end("not found");
    }
  });
  await new Promise<void>((resolve) => server.listen(LOCAL_PORT, "127.0.0.1", resolve));
  return {
    base: `http://127.0.0.1:${LOCAL_PORT}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function loadTargets(base: string | null): Promise<Target[]> {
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

  const local = LOCAL ? await servePublic() : null;
  const base = local?.base ?? argBase;
  const targets = await loadTargets(base);
  const folder = join(process.cwd(), "public", "shots");
  /* Start from nothing. A page that is skipped today must not keep yesterday's
     picture: a stale screenshot is the one kind of lie this job can still tell. */
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });

  const browser = await playwright.chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  /* Vercel protects preview deployments, which is right; this job is the one
     thing that needs through, so it sends the bypass header — to hosts this
     repository owns and nowhere else. See src/previewProtection.ts for the
     decision, and for why the default is fail-closed. */
  const manifest: Record<string, { file: string; takenAt: string; url: string }> = {};
  const failed: string[] = [];

  for (const target of targets) {
    try {
      /* `domcontentloaded` rather than `load`, because a page with a chat widget
         and an analytics tag may never go quiet, and a picture of the top of the
         page is the picture this is for. */
      const headers = protectionHeaders(target.url);
      if (Object.keys(headers).length) {
        await page.setExtraHTTPHeaders(headers);
      } else {
        await page.setExtraHTTPHeaders({});
      }
      console.log(`    ${describeProtection(target.url)}`);
      await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await page.waitForTimeout(1200);
      /* A login wall is not the page. Vercel protects preview deployments, so a
         headless browser asking for our own studio gets a sign-in form — the
         picture would be of Vercel, filed under "Studio". Better to leave the
         plate waiting than to file a lie. */
      const landed = page.url();
      const title = await page.title().catch(() => "");
      if (isLoginWall(landed, title)) {
        throw new Error(`a login wall (${landed})`);
      }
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
  await local?.close();
  await writeFile(
    join(process.cwd(), "src", "generated", "shots.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  );
  console.log(`\n${Object.keys(manifest).length} of ${targets.length} homepages captured.`);
  if (failed.length) console.log(`\nstill missing:\n  ${failed.join("\n  ")}`);
}

await main();
