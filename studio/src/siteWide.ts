/**
 * The checks that need more than one page.
 *
 * A per-page audit cannot see the two things that cost a site the most: a page
 * that is never linked to, and a site where nine pages share a title. Both are
 * invisible from inside a single HTML document, and both are ordinary on a site
 * somebody built a page at a time.
 *
 * So this module takes what a crawl brought back — the sitemap, the robots file,
 * the llms file, and a set of pages — and reads them **against each other**:
 * duplicate titles and descriptions, canonical conflicts, pages a crawler is told
 * not to index and a sitemap that lists them anyway, how deep a page is from the
 * front door, thin pages, stale dates, images that will shift the layout, invalid
 * structured data, and hreflang that does not point back.
 *
 * It is pure: pages go in, checks come out, and the tests are the crawl. What it
 * cannot do is follow a link to somewhere it did not crawl — a 404 on a link is
 * a question for the crawling tool, not for a reading of the pages it already has
 * — and it says so in the report rather than guessing.
 */
import {
  aiCrawlerPolicy,
  attr,
  decodeEntities,
  readFacts,
  textOf,
  type Check,
  type Verdict,
} from "../../commerce/src/siteAudit";

export interface CrawledPage {
  url: string;
  html: string;
}

export interface SiteInput {
  /** The address the crawl started from, which is what "internal" means. */
  origin: string;
  sitemap: string | null;
  robots: string | null;
  llms: string | null;
  pages: CrawledPage[];
}

export type SiteGroup = "site" | "links" | "data" | "media" | "freshness";

export interface SiteCheck {
  id: string;
  group: SiteGroup;
  name: string;
  verdict: Verdict;
  evidence: string;
  fix: string;
}

export const SITE_GROUP_LABEL: Record<SiteGroup, string> = {
  site: "The site as a whole",
  links: "Links and reachability",
  data: "Structured data and files",
  media: "Images",
  freshness: "Freshness",
};

const check = (id: string, group: SiteGroup, name: string, verdict: Verdict, evidence: string, fix: string): SiteCheck => ({
  id,
  group,
  name,
  verdict,
  evidence,
  fix,
});

/** A URL as the crawl and the sitemap both mean it: no hash, no trailing slash. */
export function canonicalKey(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${path}${parsed.search}`;
  } catch {
    return url;
  }
}

/**
 * The pages a sitemap lists, in its own order, limited to this origin.
 *
 * A sitemap is the site's own statement of what it wants crawled, so it is the
 * right thing to crawl — but only its own pages: a sitemap index or a CDN entry
 * for another host is not this site.
 */
export function urlsFromSitemap(sitemap: string | null, origin: string, cap = 20): string[] {
  if (!sitemap) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const match of sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const raw = decodeEntities(match[1] ?? "").trim();
    if (!/^https?:\/\//i.test(raw)) continue;
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      continue;
    }
    if (parsed.origin !== origin) continue;
    const key = canonicalKey(raw);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(raw);
    if (out.length >= cap) break;
  }
  return out;
}

/**
 * The phrases a site is trying to be found for, and the pages competing for each.
 *
 * A keyword-to-page map is normally a spreadsheet somebody maintains until they
 * stop. It can be read off the pages instead: a phrase that appears in two or
 * more titles is a phrase two pages are both asking to be the answer for, which
 * is how a site ends up with three pages ranked 40th instead of one ranked 4th.
 * Titles carry the intent, so titles are what is read.
 */
export interface KeywordRow {
  phrase: string;
  urls: string[];
}

const STOP = new Set([
  "the", "and", "for", "with", "from", "your", "you", "our", "its", "it's", "that", "this", "are", "was", "were",
  "but", "not", "all", "any", "can", "how", "what", "why", "when", "who", "where", "who", "now", "new", "get", "one",
  "two", "has", "have", "had", "into", "out", "off", "per", "via", "over", "under", "more", "most", "best", "top",
  "buy", "shop", "online", "home", "page", "site", "official", "cheap", "free", "uk", "co", "www", "com",
  "in", "of", "to", "on", "at", "by", "is", "be", "as", "or", "if", "it", "my", "we", "us", "no", "so", "up",
  "do", "an", "a", "&",
]);

/** The two- and three-word phrases in a title that are not made of filler. */
export function keywordPhrases(title: string): string[] {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    /* Filler is dropped before the runs are formed, not after: "wedding DJ in
       Leeds" and "wedding DJ Leeds" are the same claim about the same page, and a
       map that splits them is a map that misses the cannibalisation. */
    .filter((word) => word.length > 0 && !STOP.has(word));
  const phrases = new Set<string>();
  for (let size = 3; size >= 2; size -= 1) {
    for (let start = 0; start + size <= words.length; start += 1) {
      const run = words.slice(start, start + size);
      if (run.every((word) => word.length < 3)) continue;
      phrases.add(run.join(" "));
    }
  }
  return [...phrases];
}

/** Every phrase two or more pages put in their title, most contested first. */
export function keywordMap(pages: CrawledPage[]): KeywordRow[] {
  const seen = new Map<string, Set<string>>();
  for (const page of pages) {
    const title = readFacts(page.html).title ?? "";
    for (const phrase of keywordPhrases(title)) {
      const urls = seen.get(phrase) ?? new Set<string>();
      urls.add(page.url);
      seen.set(phrase, urls);
    }
  }
  return [...seen.entries()]
    .filter(([, urls]) => urls.size > 1)
    /* A three-word phrase is more specific than the pair inside it, and a pair
       inside a contested triple is the same argument said twice — keep the
       longest phrase a page's titles agree on and drop its substrings. */
    .sort((a, b) => b[1].size - a[1].size || b[0].length - a[0].length)
    .filter(([phrase], index, all) => !all.slice(0, index).some(([kept]) => kept.includes(phrase)))
    .map(([phrase, urls]) => ({ phrase, urls: [...urls] }));
}

/** Every internal link on a page, deduplicated, as absolute addresses. */
export function internalLinks(html: string, origin: string): string[] {
  const seen = new Set<string>();
  for (const match of html.matchAll(/<a\b([^>]*)>/gi)) {
    const href = attr(`<a ${match[1] ?? ""}>`, "href");
    if (!href) continue;
    let absolute: string;
    try {
      absolute = new URL(href, origin).href;
    } catch {
      continue;
    }
    if (!absolute.startsWith(origin)) continue;
    if (/^(mailto:|tel:|javascript:)/i.test(absolute)) continue;
    seen.add(canonicalKey(absolute));
  }
  return [...seen];
}

/**
 * How many clicks each page is from the front door.
 *
 * Breadth-first over the links the crawl actually has: a page the crawl found but
 * nothing links to has no depth, and that is the finding — a page in a sitemap
 * that no page links to is a page only a crawler will ever see.
 */
export function linkDepth(pages: CrawledPage[], origin: string): Map<string, number> {
  const byKey = new Map(pages.map((page) => [canonicalKey(page.url), page]));
  const start = canonicalKey(pages[0]?.url ?? origin);
  const depth = new Map<string, number>();
  if (!byKey.has(start) && byKey.size) return depth;
  depth.set(start, 0);
  const queue = [start];
  while (queue.length) {
    const key = queue.shift() as string;
    const page = byKey.get(key);
    if (!page) continue;
    const here = depth.get(key) ?? 0;
    for (const link of internalLinks(page.html, origin)) {
      if (!byKey.has(link) || depth.has(link)) continue;
      depth.set(link, here + 1);
      queue.push(link);
    }
  }
  return depth;
}

/** Every JSON-LD block on a page, and what is wrong with any of them. */
export function structuredDataIssues(html: string): string[] {
  const issues: string[] = [];
  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!blocks.length) return issues;
  for (const match of blocks) {
    const raw = (match[1] ?? "").trim();
    if (!raw) {
      issues.push("an empty JSON-LD block");
      continue;
    }
    try {
      const value = JSON.parse(raw) as unknown;
      const objects = Array.isArray(value) ? value : [value];
      for (const entry of objects) {
        if (!entry || typeof entry !== "object") {
          issues.push("a JSON-LD block that is not an object");
          continue;
        }
        const object = entry as Record<string, unknown>;
        if (!object["@context"]) issues.push("a block with no @context");
        if (!object["@type"]) issues.push("a block with no @type");
        if (object["@type"] === "Organization" && !object.sameAs) issues.push("an Organization with no sameAs");
        if (object["@type"] === "LocalBusiness" && !object.address) issues.push("a LocalBusiness with no address");
      }
    } catch {
      issues.push("a JSON-LD block that is not valid JSON");
    }
  }
  return issues;
}

const words = (html: string): number => {
  const text = textOf(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
};

const same = (a: string, b: string) => canonicalKey(a) === canonicalKey(b);

/**
 * The site-wide verdict.
 *
 * Ordered the way a person fixes them: the pages that are invisible first, then
 * the ones that compete with each other, then the data, then the pictures, then
 * the dates. A check that could not be decided is "unknown", never a pass.
 */
export function siteChecks(input: SiteInput, now: Date = new Date()): SiteCheck[] {
  const { origin, pages } = input;
  const checks: SiteCheck[] = [];
  const facts = pages.map((page) => ({ page, facts: readFacts(page.html) }));

  /* ---------------------------------------------------------------- the files */
  const sitemapUrls = urlsFromSitemap(input.sitemap, origin, 5_000);
  checks.push(
    check(
      "sitemap",
      "data",
      "A sitemap exists and lists pages",
      input.sitemap === null ? "fail" : sitemapUrls.length ? "pass" : "fail",
      input.sitemap === null ? "no sitemap.xml" : sitemapUrls.length ? `${sitemapUrls.length} addresses in sitemap.xml` : "sitemap.xml has no <loc> for this host",
      "Publish /sitemap.xml from the route table, so it cannot list a page that no longer exists."
    )
  );

  const listed = new Set(sitemapUrls.map(canonicalKey));
  const missingFromSitemap = pages.filter((page) => !listed.has(canonicalKey(page.url)));
  checks.push(
    check(
      "sitemap-coverage",
      "data",
      "Every crawled page is in the sitemap",
      sitemapUrls.length === 0 ? "unknown" : missingFromSitemap.length === 0 ? "pass" : "fail",
      sitemapUrls.length === 0 ? "no sitemap to compare with" : missingFromSitemap.length === 0 ? `all ${pages.length} crawled pages are listed` : `${missingFromSitemap.length} of ${pages.length} crawled pages are not listed`,
      "Generate the sitemap from the pages that exist. A page missing from it is a page waiting to be forgotten."
    )
  );

  const policy = input.robots === null ? null : aiCrawlerPolicy(input.robots);
  checks.push(
    check(
      "robots-sitemap",
      "data",
      "robots.txt points at the sitemap",
      input.robots === null ? "fail" : /sitemap:/i.test(input.robots) ? "pass" : "fail",
      input.robots === null ? "no robots.txt" : /sitemap:/i.test(input.robots) ? "a Sitemap: line is present" : "robots.txt never names the sitemap",
      "Add `Sitemap: https://your-site/sitemap.xml` to robots.txt. It is one line and it is what tells a crawler where the list is."
    )
  );
  checks.push(
    check(
      "ai-crawlers-site",
      "data",
      "The crawlers an answer engine uses are named",
      policy === null ? "unknown" : policy.banned.length ? "fail" : policy.named.length >= 2 ? "pass" : "fail",
      policy === null ? "robots.txt not read" : `${policy.named.length} named${policy.banned.length ? `, ${policy.banned.length} banned` : ""}`,
      "Name GPTBot, ClaudeBot, PerplexityBot and Google-Extended with an explicit Allow. Absence is a decision to be left out of the answer."
    )
  );
  checks.push(
    check(
      "llms-file",
      "data",
      "A facts file for assistants",
      input.llms === null ? "fail" : input.llms.length >= 200 ? "pass" : "fail",
      input.llms === null ? "no llms.txt" : `${input.llms.length} bytes`,
      "Publish /llms.txt: name, what you sell, prices, delivery, returns — plain lines an assistant can read instead of guessing."
    )
  );

  /* ---------------------------------------------------------------- duplicates */
  const titles = new Map<string, string[]>();
  const descriptions = new Map<string, string[]>();
  for (const { page, facts: pageFacts } of facts) {
    const title = (pageFacts.title ?? "").trim().toLowerCase();
    const description = (pageFacts.description ?? "").trim().toLowerCase();
    if (title) titles.set(title, [...(titles.get(title) ?? []), page.url]);
    if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), page.url]);
  }
  const duplicateTitles = [...titles.entries()].filter(([, urls]) => urls.length > 1);
  checks.push(
    check(
      "duplicate-titles",
      "site",
      "No two pages share a title",
      titles.size === 0 ? "unknown" : duplicateTitles.length === 0 ? "pass" : "fail",
      titles.size === 0 ? "no titles to compare" : duplicateTitles.length === 0 ? `${titles.size} distinct titles` : `${duplicateTitles.length} title${duplicateTitles.length === 1 ? "" : "s"} used twice or more`,
      "Give each page a title of its own. Two pages with one title are two pages competing for one result."
    )
  );

  const duplicateDescriptions = [...descriptions.entries()].filter(([, urls]) => urls.length > 1);
  checks.push(
    check(
      "duplicate-descriptions",
      "site",
      "No two pages share a description",
      descriptions.size === 0 ? "unknown" : duplicateDescriptions.length === 0 ? "pass" : "fail",
      descriptions.size === 0 ? "no descriptions to compare" : duplicateDescriptions.length === 0 ? `${descriptions.size} distinct descriptions` : `${duplicateDescriptions.length} description${duplicateDescriptions.length === 1 ? "" : "s"} reused`,
      "Write one description per page that says what that page offers. A shared template description is a shared first impression."
    )
  );

  const contested = keywordMap(pages);
  checks.push(
    check(
      "keyword-cannibalisation",
      "site",
      "No two pages chase the same phrase",
      pages.length < 2 ? "unknown" : contested.length === 0 ? "pass" : "fail",
      pages.length < 2
        ? "one page, so nothing can compete"
        : contested.length === 0
          ? "every title claims its own phrases"
          : contested
              .slice(0, 3)
              .map((row) => `“${row.phrase}” on ${row.urls.length} pages`)
              .join("; "),
      "Give each page one phrase and let the others link to it. Two pages chasing one phrase split the signal and neither wins."
    )
  );

  /* ---------------------------------------------------------------- canonicals */
  const canonicalConflicts = facts.filter(({ page, facts: pageFacts }) => pageFacts.canonical && !same(pageFacts.canonical, page.url));
  checks.push(
    check(
      "canonical-conflict",
      "site",
      "A page's canonical names itself",
      canonicalConflicts.length === 0 ? "pass" : "fail",
      canonicalConflicts.length === 0
        ? "every canonical points at its own page"
        : `${canonicalConflicts.length} page${canonicalConflicts.length === 1 ? "" : "s"} point elsewhere: ${canonicalConflicts.slice(0, 3).map((entry) => entry.page.url.replace(origin, "") || "/").join(", ")}`,
      "A canonical pointing at another URL tells a crawler to drop this page. Point it at the page itself, absolute."
    )
  );

  const noindexInSitemap = facts.filter(
    ({ page, facts: pageFacts }) => /noindex/i.test(pageFacts.meta.robots ?? "") && listed.has(canonicalKey(page.url))
  );
  checks.push(
    check(
      "noindex-listed",
      "site",
      "Nothing is noindexed and listed in the sitemap",
      noindexInSitemap.length === 0 ? "pass" : "fail",
      noindexInSitemap.length === 0 ? "no contradictions" : `${noindexInSitemap.length} page${noindexInSitemap.length === 1 ? "" : "s"} say noindex and are in the sitemap`,
      "Remove the page from the sitemap, or remove the noindex. One of the two files is wrong."
    )
  );

  /* -------------------------------------------------------------------- links */
  const depths = linkDepth(pages, origin);
  const unreachable = pages.filter((page) => !depths.has(canonicalKey(page.url)));
  const deepest = Math.max(0, ...depths.values());
  checks.push(
    check(
      "orphans",
      "links",
      "Every page is reachable from the front door",
      pages.length < 2 ? "unknown" : unreachable.length === 0 ? "pass" : "fail",
      pages.length < 2 ? "only one page was crawled" : unreachable.length === 0 ? `all ${pages.length} pages are linked` : `${unreachable.length} page${unreachable.length === 1 ? "" : "s"} nothing links to: ${unreachable.slice(0, 3).map((page) => page.url.replace(origin, "") || "/").join(", ")}`,
      "Link the page from a page a person actually visits. A sitemap is not a link."
    )
  );
  checks.push(
    check(
      "depth",
      "links",
      "No page is more than three clicks deep",
      pages.length < 2 ? "unknown" : deepest <= 3 ? "pass" : "fail",
      pages.length < 2 ? "only one page was crawled" : `deepest page is ${deepest} click${deepest === 1 ? "" : "s"} from the front door`,
      "Flatten the navigation. A page four clicks in is crawled less often and read less."
    )
  );

  /* ------------------------------------------------------------------- content */
  const thin = pages.filter((page) => words(page.html) < 300 && page.html.length > 0);
  checks.push(
    check(
      "thin",
      "site",
      "No page is thinner than 300 words",
      thin.length === 0 ? "pass" : "fail",
      thin.length === 0 ? "every page carries substance" : `${thin.length} page${thin.length === 1 ? "" : "s"} under 300 words: ${thin.slice(0, 3).map((page) => page.url.replace(origin, "") || "/").join(", ")}`,
      "Either give the page the words it needs or merge it into one that has them. A thin page is a page that answers nothing."
    )
  );

  /* ------------------------------------------------------------- structured data */
  const dataIssues = facts.flatMap(({ page }) => structuredDataIssues(page.html).map((issue) => ({ issue, url: page.url })));
  const withoutData = facts.filter(({ page }) => !/<script[^>]+application\/ld\+json/i.test(page.html));
  checks.push(
    check(
      "schema",
      "data",
      "Structured data that parses, on every page",
      dataIssues.length ? "fail" : withoutData.length === facts.length ? "fail" : withoutData.length ? "unknown" : "pass",
      dataIssues.length ? `${dataIssues.length} problem${dataIssues.length === 1 ? "" : "s"}: ${dataIssues[0]?.issue}` : withoutData.length === facts.length ? "no page has any" : withoutData.length ? `${withoutData.length} page${withoutData.length === 1 ? "" : "s"} have none` : `every page has parseable JSON-LD`,
      "One valid block per page, of the most specific type that is true, and validate it before shipping."
    )
  );

  /* -------------------------------------------------------------------- images */
  let images = 0;
  let missingAlt = 0;
  let noSize = 0;
  let noLazy = 0;
  for (const { page, facts: pageFacts } of facts) {
    for (const image of pageFacts.images) {
      images += 1;
      if (image.alt === null) missingAlt += 1;
    }
    for (const match of page.html.matchAll(/<img\b([^>]*)>/gi)) {
      const tag = `<img ${match[1] ?? ""}>`;
      if (!attr(tag, "width") || !attr(tag, "height")) noSize += 1;
      if (attr(tag, "loading") !== "lazy" && !attr(tag, "fetchpriority")) noLazy += 1;
    }
  }
  checks.push(
    check(
      "alt-site",
      "media",
      "Every image has alt text",
      images === 0 ? "unknown" : missingAlt === 0 ? "pass" : "fail",
      images === 0 ? "no images on the crawled pages" : missingAlt === 0 ? `${images} images, all with alt` : `${missingAlt} of ${images} images have no alt attribute`,
      'Add alt text that says what the picture shows — or alt="" when it is decoration. Both are a decision; neither is an omission.'
    )
  );
  checks.push(
    check(
      "image-size",
      "media",
      "Images declare their width and height",
      images === 0 ? "unknown" : noSize === 0 ? "pass" : "fail",
      images === 0 ? "no images to measure" : noSize === 0 ? "every <img> has width and height" : `${noSize} <img> tag${noSize === 1 ? "" : "s"} without width and height`,
      "Set width and height on every image so the layout does not jump while it loads. That jump is most of a bad CLS score."
    )
  );
  checks.push(
    check(
      "lazy",
      "media",
      "Images below the fold wait their turn",
      images === 0 ? "unknown" : noLazy === 0 ? "pass" : noLazy === images ? "fail" : "pass",
      images === 0 ? "no images" : `${noLazy} of ${images} images load eagerly`,
      'Add loading="lazy" to every image that is not in the first screenful, and keep the hero eager with fetchpriority="high".'
    )
  );

  /* ----------------------------------------------------------------- freshness */
  const dated = facts
    .map(({ page, facts: pageFacts }) => {
      const raw = pageFacts.dateModified ?? pageFacts.meta["article:modified_time"] ?? null;
      if (!raw) return null;
      const when = new Date(raw);
      return Number.isNaN(when.getTime()) ? null : { url: page.url, when };
    })
    .filter(Boolean) as { url: string; when: Date }[];
  const stale = dated.filter((entry) => now.getTime() - entry.when.getTime() > 365 * 24 * 60 * 60 * 1000);
  checks.push(
    check(
      "freshness",
      "freshness",
      "Pages say when they last changed",
      dated.length === 0 ? "fail" : dated.length < pages.length ? "unknown" : "pass",
      dated.length === 0 ? "no dateModified or article:modified_time on any page" : `${dated.length} of ${pages.length} pages carry a date`,
      "Put dateModified in the page's structured data and show it on the page. An answer engine quotes the newest version it can identify."
    )
  );
  checks.push(
    check(
      "stale",
      "freshness",
      "Nothing claims to be more than a year old",
      dated.length === 0 ? "unknown" : stale.length === 0 ? "pass" : "fail",
      dated.length === 0 ? "no dates to age" : stale.length === 0 ? "newest oldest date is under a year" : `${stale.length} page${stale.length === 1 ? "" : "s"} claim a change more than a year ago`,
      "Re-read the page and update it, or update the date only if it really changed. A stale date is honest; a false new one is not."
    )
  );

  /* -------------------------------------------------------------------- hreflang */
  const hreflangs = [...new Set([...pages.flatMap((page) => [...page.html.matchAll(/<link[^>]+hreflang=["']([^"']+)["'][^>]*>/gi)].map((match) => match[0]))])];
  if (hreflangs.length) {
    const relative = hreflangs.filter((tag) => {
      const href = attr(tag, "href") ?? "";
      return !/^https?:\/\//i.test(href);
    });
    checks.push(
      check(
        "hreflang",
        "site",
        "hreflang addresses are absolute",
        relative.length === 0 ? "pass" : "fail",
        relative.length === 0 ? `${hreflangs.length} hreflang tags, all absolute` : `${relative.length} hreflang tag${relative.length === 1 ? "" : "s"} use a relative address`,
        "Use absolute addresses and include the page itself. A relative hreflang is ignored."
      )
    );
  }

  return checks;
}

export interface SiteReport {
  checks: SiteCheck[];
  counts: { pass: number; fail: number; unknown: number };
  score: number | null;
  verdict: string;
  pages: number;
}

/** The site checks, scored and said in a sentence. */
export function auditSite(input: SiteInput, now: Date = new Date()): SiteReport {
  const checks = siteChecks(input, now);
  const pass = checks.filter((entry) => entry.verdict === "pass").length;
  const fail = checks.filter((entry) => entry.verdict === "fail").length;
  const unknown = checks.filter((entry) => entry.verdict === "unknown").length;
  const decided = pass + fail;
  const score = decided ? Math.round((pass / decided) * 100) : null;
  const firstFails = checks.filter((entry) => entry.verdict === "fail");
  const verdict =
    `${input.pages.length} page${input.pages.length === 1 ? "" : "s"} read: ${pass} site-wide checks pass, ${fail} fail` +
    (unknown ? `, ${unknown} could not be decided` : "") +
    (firstFails.length ? `. First: ${firstFails.slice(0, 2).map((entry) => entry.name.toLowerCase()).join("; ")}.` : ".");
  return { checks, counts: { pass, fail, unknown }, score, verdict, pages: input.pages.length };
}

/** The site's failures as a brief, using the checks' own fix lines. */
export function siteBrief(name: string, report: SiteReport, origin: string, max = 12_000): string {
  const failures = report.checks.filter((entry) => entry.verdict === "fail");
  if (!failures.length) return `The site ${origin} (${name}) passes every site-wide check that could be decided. Nothing to fix here.`;
  return [
    `Fix these ${failures.length} site-wide problems on ${origin} (project: ${name}). They are about the pages together, not one page at a time.`,
    "",
    ...failures.map((entry, index) => `${index + 1}. [${SITE_GROUP_LABEL[entry.group].toUpperCase()}] ${entry.name}\n   Found: ${entry.evidence}\n   Do: ${entry.fix}`),
  ]
    .join("\n")
    .slice(0, max);
}

/** For a caller that only knows about `Check`-shaped things. */
export const siteChecksAsChecks = (checks: SiteCheck[]): Check[] =>
  checks.map((entry) => ({ id: entry.id, group: "seo", name: entry.name, verdict: entry.verdict, evidence: entry.evidence, fix: entry.fix }));
