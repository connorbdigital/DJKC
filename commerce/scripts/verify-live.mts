/**
 * `npm run verify` — is what is deployed actually what is in the repository?
 *
 * Two modes, and they answer different questions:
 *
 *   npm run verify                      the built output in catalogue/dist (no network)
 *   npm run verify -- --url https://…   the live deployment (and its functions)
 *
 * The first proves the build is right. The second proves the deployment is current,
 * which is a different failure and the one this project has actually had: the code
 * merged, the tests passed, and the host was still serving a build from three
 * merges earlier because the deploy quota had run out.
 *
 * Exit code 1 if anything is wrong, so it can be put in CI or in a cron.
 */
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { checkSite, judge, livePaths, summarise, type CheckResult } from "../src/liveCheck.js";

const args = process.argv.slice(2);
const urlIndex = args.indexOf("--url");
const target = urlIndex >= 0 ? args[urlIndex + 1] : undefined;

const tick = (ok: boolean) => (ok ? "\u001b[32m✓\u001b[39m" : "\u001b[31m✗\u001b[39m");

const print = (results: CheckResult[]): void => {
  const width = Math.max(...results.map((result) => result.name.length));
  for (const result of results) {
    console.log(`  ${tick(result.ok)} ${result.name.padEnd(width)}  ${result.detail}`);
  }
  const { passed, failed, next, current } = summarise(results);
  console.log("");
  console.log(`  ${passed} answered as expected, ${failed} did not${current ? "" : " (this deployment is stale)"}.`);
  if (next) console.log(`  next: ${next}`);
};

const local = async (): Promise<CheckResult[]> => {
  const out = path.resolve("catalogue/dist");
  try {
    await stat(out);
  } catch {
    console.error(`  ${tick(false)} no build at ${path.relative(process.cwd(), out)} — run npm run site first.`);
    process.exit(1);
  }

  const results: CheckResult[] = [];
  for (const pathname of livePaths) {
    /* The functions cannot be read from disk, so the local pass skips them and says
       so rather than pretending a 404. */
    if (pathname.startsWith("/api/")) {
      results.push({
        name: pathname,
        ok: true,
        detail: "a function — only the live check can read this one",
      });
      continue;
    }
    const file = path.join(out, pathname === "/" ? "index.html" : pathname.replace(/^\//, ""));
    try {
      results.push(judge(pathname, 200, await readFile(file, "utf8")));
    } catch {
      results.push(judge(pathname, 404, ""));
    }
  }
  return results;
};

const run = async (): Promise<void> => {
  if (!target) {
    console.log("\n  checking the build in catalogue/dist\n");
    const results = await local();
    print(results);
    console.log("\n  The functions and the host are not in this pass. When a deployment is");
    console.log("  promoted, run:  npm run verify -- --url https://your-domain.co.uk\n");
    process.exitCode = summarise(results).failed ? 1 : 0;
    return;
  }

  console.log(`\n  checking ${target}\n`);
  const results = await checkSite(target, async (address) => {
    const response = await fetch(address, {
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      headers: { "user-agent": "kc-commerce-verify" },
    });
    return { status: response.status, body: await response.text() };
  });
  print(results);

  /* The two readings a human would otherwise have to interpret by hand. */
  const readiness = results.find((result) => result.name === "/api/readiness");
  const checkout = results.find((result) => result.name === "/api/checkout");
  if (readiness?.ok && checkout?.ok) {
    console.log("\n  The shop can be opened in this order: the key takes the money, the webhook");
    console.log("  records it, the store remembers it. Anything still 'no' above names its click.");
  }
  console.log("");
  process.exitCode = summarise(results).failed ? 1 : 0;
};

await run();
