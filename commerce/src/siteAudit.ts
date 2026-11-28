/**
 * An audit of one page for three different readers.
 *
 * Google's crawler, an answer engine building a summary, and a generative engine
 * deciding whether to name you all want different things from the same bytes, and
 * they fail in different ways. This module reads a page — and the three files that
 * sit beside it, `robots.txt`, `sitemap.xml` and `llms.txt` — and says which of
 * those three readers is being let down, with the evidence and the fix.
 *
 * Two rules govern everything here:
 *
 *   1. **Only what can be seen from outside.** No traffic, no rankings, no "domain
 *      authority". Everything is a fact about the bytes that were served, which is
 *      why every check carries its `evidence` — the string it actually found.
 *   2. **`unknown` is a real answer.** A check that needs `robots.txt` and could
 *      not read it is not a pass and not a fail. Saying so is more useful than a
 *      green tick nobody can trust.
 *
 * The audit is pure: the page and the three files arrive as strings, the clock
 * arrives as a date. Fetching lives in `api/audit.ts`.
 */

export type Verdict = "pass" | "fail" | "unknown";
export type Group = "seo" | "aeo" | "geo" | "product" | "service";
export type Kind = "product" | "service" | "page";

export interface Check {
  /** Stable id, so a report can be diffed against the next run. */
  id: string;
  group: Group;
  name: string;
  verdict: Verdict;
  /** What was actually found, in the page's own words where possible. */
  evidence: string;
  /** The one action that would turn this into a pass. Empty when passing. */
  fix: string;
}

export interface Report {
  url: string;
  kind: Kind;
  checks: Check[];
  counts: { pass: number; fail: number; unknown: number };
  /** Percentage of the checks that could be decided, or null if none could. */
  score: number | null;
  /** One paragraph, in order: what kind of page, how it did, what to fix first. */
  verdict: string;
  /** The fixes for the first three failures, in the order they should be done. */
  first: string[];
  /** When the audit ran, from the injected clock. */
  checkedAt: string;
}

export interface AuditInput {
  url: string;
  html: string;
  /** Contents of `/robots.txt`, or null when it could not be read. */
  robots?: string | null;
  /** Contents of `/sitemap.xml`, or null when it could not be read. */
  sitemap?: string | null;
  /** Contents of `/llms.txt`, or null when it could not be read. */
  llms?: string | null;
}

/* ------------------------------------------------------------------ reading */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  pound: "£",
  euro: "€",
  times: "×",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) {
      const value = Number.parseInt(code.slice(2), 16);
      return Number.isFinite(value) ? String.fromCodePoint(value) : whole;
    }
    if (code.startsWith("#")) {
      const value = Number.parseInt(code.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** Tags out, entities decoded, whitespace collapsed. */
export function textOf(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function attr(tag: string, name: string): string | null {
  const found = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i").exec(tag);
  if (!found) return null;
  const value = found[2] ?? found[3] ?? found[4] ?? "";
  return decodeEntities(value).trim();
}

const all = (html: string, tag: string): string[] => html.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) ?? [];
const tagsOf = (html: string, tag: string): string[] =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi"))].map((match) => match[1] ?? "");

export interface Facts {
  title: string;
  description: string | null;
  canonical: string | null;
  lang: string | null;
  viewport: boolean;
  h1: string[];
  h2: string[];
  h3: string[];
  images: { src: string; alt: string | null }[];
  meta: Record<string, string>;
  jsonLd: Record<string, unknown>[];
  brokenJsonLd: number;
  text: string;
  textLength: number;
  words: number;
  externalLinks: { href: string; text: string }[];
  internalLinks: number;
  lists: number;
  tables: number;
  types: string[];
  sameAs: string[];
  dateModified: string | null;
  author: string | null;
  firstParagraph: string;
  questionHeadings: string[];
  product: {
    name: string | null;
    price: string | null;
    currency: string | null;
    availability: string | null;
    identifier: string | null;
    brand: string | null;
    rating: string | null;
    reviews: string | null;
  };
  service: {
    telephone: string | null;
    address: string | null;
    areaServed: string | null;
    priceRange: string | null;
  };
}

const jsonLdBlocks = (html: string): { blocks: Record<string, unknown>[]; broken: number } => {
  const blocks: Record<string, unknown>[] = [];
  let broken = 0;
  for (const match of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const source = (match[1] ?? "").trim();
    if (!source) continue;
    try {
      const parsed = JSON.parse(source) as unknown;
      for (const node of Array.isArray(parsed) ? parsed : [parsed]) {
        if (node && typeof node === "object") blocks.push(node as Record<string, unknown>);
      }
    } catch {
      broken += 1;
    }
  }
  return { blocks, broken };
};

/** Every node in every `@graph`, so a page can be read without knowing its shape. */
const flatten = (blocks: Record<string, unknown>[]): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    out.push(record);
    if (record["@graph"]) walk(record["@graph"]);
  };
  blocks.forEach(walk);
  return out;
};

const str = (value: unknown): string | null => {
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return str(record.name) ?? str(record["@id"]) ?? str(record.url);
  }
  return null;
};

/** A postal address is an object, not a string: join the parts that are there. */
const addressText = (node: unknown): string | null => {
  if (!node) return null;
  if (typeof node === "string") return node.trim() || null;
  if (typeof node !== "object") return null;
  const record = node as Record<string, unknown>;
  const parts = [record.streetAddress, record.addressLocality, record.addressRegion, record.postalCode]
    .map((part) => str(part))
    .filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(", ") : str(record);
};

const typesOf = (node: Record<string, unknown>): string[] => {
  const value = node["@type"];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  return [];
};

export function readFacts(html: string): Facts {
  const meta: Record<string, string> = {};
  for (const tag of all(html, "meta")) {
    const name = attr(tag, "name") ?? attr(tag, "property");
    const content = attr(tag, "content");
    if (name && content !== null) meta[name.toLowerCase()] = content;
  }

  const canonicalTag = all(html, "link").find((tag) => (attr(tag, "rel") ?? "").toLowerCase() === "canonical");
  const { blocks, broken } = jsonLdBlocks(html);
  const nodes = flatten(blocks);
  const types = [...new Set(nodes.flatMap(typesOf))];
  const text = textOf(html);

  const find = (...wanted: string[]): Record<string, unknown> | null =>
    nodes.find((node) => typesOf(node).some((type) => wanted.some((want) => type.toLowerCase() === want.toLowerCase()))) ??
    null;

  const productNode = find("Product", "ProductGroup");
  const offers = (productNode?.offers ?? null) as unknown;
  const offerNode = (Array.isArray(offers) ? offers[0] : offers) as Record<string, unknown> | null;
  const ratingNode = (productNode?.aggregateRating ?? null) as Record<string, unknown> | null;
  const localNode = find("LocalBusiness", "Service", "ProfessionalService", "HomeAndConstructionBusiness", "Store", "Organization", "OnlineStore");
  const addressNode = (localNode?.address ?? offerNode?.address ?? null) as Record<string, unknown> | null;

  const images = all(html, "img").map((tag) => ({ src: attr(tag, "src") ?? "", alt: attr(tag, "alt") }));

  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((match) => ({
    href: attr(`<a ${match[1] ?? ""}>`, "href") ?? "",
    text: textOf(match[2] ?? ""),
  }));

  const authorNode = (productNode?.author ??
    nodes.find((node) => node.author)?.author ??
    null) as unknown;

  const headings2 = tagsOf(html, "h2").map(textOf).filter(Boolean);
  const headings3 = tagsOf(html, "h3").map(textOf).filter(Boolean);

  const timeTag = all(html, "time").map((tag) => attr(tag, "datetime")).find(Boolean) ?? null;
  const modified =
    str(nodes.find((node) => node.dateModified)?.dateModified) ??
    str(nodes.find((node) => node.datePublished)?.datePublished) ??
    timeTag;

  const firstParagraph = tagsOf(html, "p").map(textOf).find((paragraph) => paragraph.length >= 60) ?? "";
  const questionHeadings = [...headings2, ...headings3].filter((heading) =>
    /^(what|how|why|when|where|who|which|can|do|does|is|are|should|will)\b/i.test(heading) || heading.includes("?")
  );

  return {
    title: textOf(tagsOf(html, "title")[0] ?? ""),
    description: meta.description ?? null,
    canonical: canonicalTag ? attr(canonicalTag, "href") : null,
    lang: attr(all(html, "html")[0] ?? "", "lang"),
    viewport: Boolean(meta.viewport),
    h1: tagsOf(html, "h1").map(textOf).filter(Boolean),
    h2: headings2,
    h3: headings3,
    images,
    meta,
    jsonLd: nodes,
    brokenJsonLd: broken,
    text,
    textLength: text.length,
    words: text ? text.split(/\s+/).length : 0,
    externalLinks: anchors.filter((anchor) => /^https?:\/\//i.test(anchor.href)),
    internalLinks: anchors.filter((anchor) => anchor.href && !/^(https?:|mailto:|tel:|#)/i.test(anchor.href)).length,
    lists: all(html, "ul").length + all(html, "ol").length,
    tables: all(html, "table").length,
    types,
    sameAs: nodes.flatMap((node) => {
      const value = node.sameAs;
      if (typeof value === "string") return [value];
      if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
      return [];
    }),
    dateModified: modified,
    author: str(authorNode) ?? (/\bBy\s+([A-Z][\p{L}.'-]+(?:\s+[A-Z][\p{L}.'-]+)?)/u.exec(text)?.[1] ?? null),
    firstParagraph,
    questionHeadings,
    product: {
      name: str(productNode?.name),
      price: str(offerNode?.price) ?? str(offerNode?.lowPrice),
      currency: str(offerNode?.priceCurrency),
      availability: str(offerNode?.availability)?.replace(/^https?:\/\/schema\.org\//, "") ?? null,
      identifier: str(productNode?.gtin13) ?? str(productNode?.gtin) ?? str(productNode?.gtin14) ?? str(productNode?.mpn) ?? str(productNode?.sku),
      brand: str(productNode?.brand),
      rating: str(ratingNode?.ratingValue),
      reviews: str(ratingNode?.reviewCount) ?? str(ratingNode?.ratingCount),
    },
    service: {
      telephone: str(localNode?.telephone) ?? str(offerNode?.telephone),
      address: addressText(addressNode),
      areaServed: str(localNode?.areaServed),
      priceRange: str(localNode?.priceRange),
    },
  };
}

/* ------------------------------------------------------------------ judging */

const check = (
  id: string,
  group: Group,
  name: string,
  verdict: Verdict,
  evidence: string,
  fix = ""
): Check => ({ id, group, name, verdict, evidence, fix: verdict === "pass" ? "" : fix });

const countOf = (pattern: RegExp, text: string): number => (text.match(pattern) ?? []).length;

const AI_CRAWLERS = ["gptbot", "claudeBot".toLowerCase(), "perplexityBot".toLowerCase(), "google-extended", "oai-searchbot", "ccbot"];

/** Which of the named AI crawlers `robots.txt` mentions, and whether it bans any. */
export function aiCrawlerPolicy(robots: string): { named: string[]; banned: string[] } {
  const named: string[] = [];
  const banned: string[] = [];
  let currentAgents: string[] = [];
  let currentRules: string[] = [];
  const flush = (): void => {
    const isAi = currentAgents.some((agent) => AI_CRAWLERS.includes(agent));
    if (isAi) {
      for (const agent of currentAgents.filter((name) => AI_CRAWLERS.includes(name))) {
        if (!named.includes(agent)) named.push(agent);
        if (currentRules.some((rule) => /^disallow\s*:\s*\/\s*$/i.test(rule)) && !banned.includes(agent)) banned.push(agent);
      }
    }
    currentAgents = [];
    currentRules = [];
  };
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    if (/^user-agent\s*:/i.test(line)) {
      if (currentRules.length > 0) flush();
      currentAgents.push(line.split(":")[1]!.trim().toLowerCase());
      continue;
    }
    if (/^(allow|disallow)\s*:/i.test(line)) currentRules.push(line);
    if (/^user-agent\s*:/i.test(line) && currentRules.length) flush();
  }
  flush();
  return { named, banned };
}

/** Whether `robots.txt` blocks everything for everybody. */
export function bansEverything(robots: string): boolean {
  const groups = robots.split(/\r?\n\s*\r?\n/);
  return groups.some((group) => /user-agent\s*:\s*\*/i.test(group) && /disallow\s*:\s*\/\s*$/im.test(group));
}

export function auditPage(input: AuditInput, now: Date = new Date()): Report {
  const facts = readFacts(input.html);
  const pageUrl = (() => {
    try {
      return new URL(input.url);
    } catch {
      return null;
    }
  })();
  /**
   * What kind of page this is decides which extra rules apply. A shop's home page
   * carries a telephone number and an address too, so presence is not evidence:
   * only an explicit Service or local-business type makes a page a service page.
   */
  const localTypes = ["LocalBusiness", "ProfessionalService", "Service", "HomeAndConstructionBusiness", "Restaurant", "Store", "Dentist"];
  const isLocal = facts.types.some((type) => localTypes.includes(type));
  const kind: Kind = facts.product.name || facts.types.includes("Product") ? "product" : isLocal ? "service" : "page";

  const checks: Check[] = [];
  const titleLength = facts.title.length;
  const ownHost = pageUrl?.host ?? "";

  /* ---------------------------------------------------------------- seo */
  checks.push(
    check(
      "title",
      "seo",
      "A title of the right length",
      !facts.title ? "fail" : titleLength >= 15 && titleLength <= 65 ? "pass" : "fail",
      !facts.title ? "no <title> found" : `${titleLength} characters: “${facts.title}”`,
      "Write a title of 15–65 characters: the product or service, then the brand. Google truncates around 60."
    )
  );

  const description = facts.description ?? "";
  checks.push(
    check(
      "description",
      "seo",
      "A meta description that earns the click",
      !description ? "fail" : description.length >= 50 && description.length <= 160 ? "pass" : "fail",
      !description ? "no meta description" : `${description.length} characters`,
      "Write 50–160 characters that state the offer and one concrete fact — a price, a delivery time, a guarantee."
    )
  );

  checks.push(
    check(
      "h1",
      "seo",
      "Exactly one H1",
      facts.h1.length === 1 ? "pass" : "fail",
      facts.h1.length === 0 ? "none" : facts.h1.length === 1 ? `“${facts.h1[0]}”` : `${facts.h1.length} of them`,
      "One H1, matching the title. Two H1s is a page that could not decide what it is about."
    )
  );

  const canonicalAbsolute = Boolean(facts.canonical && /^https?:\/\//i.test(facts.canonical));
  checks.push(
    check(
      "canonical",
      "seo",
      "A canonical that names itself",
      canonicalAbsolute ? "pass" : "fail",
      facts.canonical ?? "no rel=canonical",
      "Add <link rel=\"canonical\" href=\"the full absolute URL\">. Without it, ?ref= and trailing-slash versions compete with each other."
    )
  );

  checks.push(
    check(
      "lang",
      "seo",
      "A declared language",
      facts.lang ? "pass" : "fail",
      facts.lang ? `lang="${facts.lang}"` : "no lang on <html>",
      'Add lang="en-GB" to <html>. Screen readers and translation both need it.'
    )
  );

  /* `alt=""` is a decision, not an omission: it tells a screen reader to skip the
     image. Only an img with no alt attribute at all is a failure. */
  const missingAlt = facts.images.filter((image) => image.alt === null).length;
  checks.push(
    check(
      "alt",
      "seo",
      "Every image has alt text",
      facts.images.length === 0 ? "pass" : missingAlt === 0 ? "pass" : "fail",
      facts.images.length === 0 ? "no images" : `${facts.images.length} images, ${missingAlt} without alt`,
      "Describe what is in the picture in a few words. An empty alt is right only for decoration."
    )
  );

  checks.push(
    check(
      "jsonld",
      "seo",
      "Structured data that parses",
      facts.brokenJsonLd > 0 ? "fail" : facts.jsonLd.length > 0 ? "pass" : "fail",
      facts.jsonLd.length === 0
        ? "no JSON-LD"
        : `${facts.jsonLd.length} nodes${facts.brokenJsonLd ? `, ${facts.brokenJsonLd} blocks would not parse` : ""}${facts.types.length ? `: ${facts.types.slice(0, 6).join(", ")}` : ""}`,
      "Add one JSON-LD block with the most specific type that is true — Product, Service or LocalBusiness — and validate it before shipping."
    )
  );

  const ogTitle = facts.meta["og:title"];
  const ogImage = facts.meta["og:image"];
  checks.push(
    check(
      "og",
      "seo",
      "A link preview that is not blank",
      ogTitle && ogImage ? "pass" : "fail",
      ogTitle && ogImage ? `og:title and og:image set` : `og:title ${ogTitle ? "set" : "missing"}, og:image ${ogImage ? "set" : "missing"}`,
      "Set og:title, og:description and og:image. This is the card that appears when somebody shares the link."
    )
  );

  checks.push(
    check(
      "robots",
      "seo",
      "robots.txt does not block this page",
      input.robots === null || input.robots === undefined
        ? "unknown"
        : bansEverything(input.robots)
          ? "fail"
          : "pass",
      input.robots === null || input.robots === undefined
        ? "robots.txt could not be read"
        : bansEverything(input.robots)
          ? "a user-agent: * group disallows everything"
          : `${input.robots.split(/\r?\n/).filter((line) => line.trim()).length} rules, nothing blanket-blocked`,
      "Remove the blanket Disallow. A site that blocks every crawler has no SEO problem — it has no SEO."
    )
  );

  checks.push(
    check(
      "sitemap",
      "seo",
      "In the sitemap",
      input.sitemap === null || input.sitemap === undefined
        ? "unknown"
        : !input.sitemap.includes("<urlset") && !input.sitemap.includes("<sitemapindex")
          ? "fail"
          : input.sitemap.includes(input.url.replace(/\/$/, "")) || input.sitemap.includes(ownHost)
            ? "pass"
            : "fail",
      input.sitemap === null || input.sitemap === undefined
        ? "sitemap.xml could not be read"
        : `${countOf(/<url>/g, input.sitemap)} URLs declared`,
      "List the page in sitemap.xml with a lastmod date. It is how a crawler knows there is something new without re-reading everything."
    )
  );

  /* ---------------------------------------------------------------- aeo */
  checks.push(
    check(
      "questions",
      "aeo",
      "Headings phrased as questions",
      facts.questionHeadings.length > 0 ? "pass" : "fail",
      facts.questionHeadings.length > 0
        ? `${facts.questionHeadings.length}, e.g. “${facts.questionHeadings[0]}”`
        : facts.h2.length + facts.h3.length === 0
          ? "no section headings at all"
          : `none of the ${facts.h2.length + facts.h3.length} headings ask anything`,
      'Write the section headings the way people ask: "How long does delivery take?", not "Delivery". An answer engine matches the question.'
    )
  );

  const answerWords = facts.firstParagraph ? facts.firstParagraph.split(/\s+/).length : 0;
  checks.push(
    check(
      "answer-first",
      "aeo",
      "The answer comes before the pitch",
      answerWords === 0 ? "fail" : answerWords >= 15 && answerWords <= 120 ? "pass" : "fail",
      answerWords === 0 ? "no opening paragraph" : `opening paragraph is ${answerWords} words`,
      "Put a 40–80 word answer in the first paragraph, then the detail. A summary engine quotes the first thing that answers the question."
    )
  );

  const hasFaq = facts.types.includes("FAQPage") || facts.types.includes("Question");
  checks.push(
    check(
      "faq",
      "aeo",
      "Questions marked up, not just written",
      hasFaq ? "pass" : facts.questionHeadings.length > 0 ? "fail" : "unknown",
      hasFaq ? "FAQPage or Question in JSON-LD" : facts.questionHeadings.length > 0 ? `${facts.questionHeadings.length} question headings with no markup` : "no questions on the page",
      "Wrap the questions you already answer in FAQPage markup. It is the cheapest structured data there is and the most quoted."
    )
  );

  checks.push(
    check(
      "dates",
      "aeo",
      "A visible, machine-readable date",
      facts.dateModified ? "pass" : "fail",
      facts.dateModified ?? "no dateModified, datePublished or <time>",
      "Add dateModified to the JSON-LD and show “Updated 20 November 2026” on the page. Answer engines quote dated facts and skip undated ones."
    )
  );

  /* Attribution takes two shapes. An article needs the person who wrote it; a
     product or shop page needs the business behind it. Both answer the same
     question — who is accountable for this claim — so both pass here. */
  const publisher =
    (facts.meta["og:site_name"] ?? null) ??
    (() => {
      const organisation = facts.jsonLd.find((node) =>
        typesOf(node).some((type) => /Organization|OnlineStore|Store|LocalBusiness/.test(type))
      );
      return organisation ? str(organisation.name) : null;
    })();
  checks.push(
    check(
      "author",
      "aeo",
      "Something to attribute it to",
      facts.author || publisher ? "pass" : "fail",
      facts.author ? `author: ${facts.author}` : publisher ? `published by ${publisher}` : "no author and no publisher",
      "Name the person who wrote it, or the business that publishes it, in the markup and on the page. An unattributed page is a page nobody is accountable for."
    )
  );

  /* Only the main content counts. A link in the footer is a credit, not a source,
     and counting it would let any page pass this check by crediting its builder. */
  const mainHtml = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(input.html)?.[1] ?? input.html;
  const mainAnchors = [...mainHtml.matchAll(/<a\b([^>]*)>/gi)].map((match) => attr(`<a ${match[1] ?? ""}>`, "href") ?? "");
  const external = mainAnchors.filter(
    (href) => /^https?:\/\//i.test(href) && !href.startsWith(`https://${ownHost}`) && !href.startsWith(`http://${ownHost}`)
  );
  checks.push(
    check(
      "citations",
      "aeo",
      "Sources it can cite",
      external.length === 0 ? "fail" : "pass",
      external.length === 0
        ? "no outbound links to a source in the main content"
        : `${external.length} source${external.length === 1 ? "" : "s"} linked${external[0] ? `, first to ${new URL(external[0] as string).host}` : ""}`,
      "Link the primary source for every number you state — the regulator, the standards body, the study. A claim with a link is quotable; a bare claim is not."
    )
  );

  checks.push(
    check(
      "llms",
      "aeo",
      "A facts file for assistants",
      input.llms === null || input.llms === undefined ? "unknown" : input.llms.length >= 200 ? "pass" : "fail",
      input.llms === null || input.llms === undefined ? "llms.txt not found" : `llms.txt is ${input.llms.length} bytes`,
      "Publish /llms.txt: the name, what you sell, prices, delivery, returns, in plain lines. It is not a ranking factor; it is the file an assistant reads instead of guessing."
    )
  );

  const structured = facts.lists + facts.tables;
  checks.push(
    check(
      "structure",
      "aeo",
      "Facts in lists and tables",
      structured >= 3 ? "pass" : "fail",
      `${facts.lists} lists, ${facts.tables} tables`,
      "Put the specifications, sizes, prices and delivery times in lists or tables. Prose hides facts from extraction; a table of them gets quoted."
    )
  );

  /* ---------------------------------------------------------------- geo */
  const policy = input.robots === null || input.robots === undefined ? null : aiCrawlerPolicy(input.robots);
  checks.push(
    check(
      "ai-crawlers",
      "geo",
      "Named AI crawlers are allowed",
      policy === null ? "unknown" : policy.banned.length > 0 ? "fail" : policy.named.length >= 2 ? "pass" : policy.named.length === 1 ? "fail" : "fail",
      policy === null
        ? "robots.txt could not be read"
        : policy.named.length === 0
          ? "no AI crawler named at all"
          : `${policy.named.join(", ")}${policy.banned.length ? ` — banned: ${policy.banned.join(", ")}` : " allowed"}`,
      "Name GPTBot, ClaudeBot, PerplexityBot and Google-Extended in robots.txt with an explicit Allow and the sitemap. Blocking them is a decision to be absent from the answer."
    )
  );

  checks.push(
    check(
      "readable-without-js",
      "geo",
      "The content is in the HTML, not the JavaScript",
      facts.textLength >= 800 ? "pass" : "fail",
      `${facts.textLength} characters of text before any script runs`,
      "Render the text server-side. A page whose words arrive by JavaScript is a page most crawlers see as empty."
    )
  );

  checks.push(
    check(
      "entity",
      "geo",
      "The business is a described entity",
      facts.sameAs.length > 0 ? "pass" : facts.types.some((type) => /Organization|LocalBusiness|Store/.test(type)) ? "fail" : "fail",
      facts.sameAs.length > 0 ? `${facts.sameAs.length} sameAs links` : "no sameAs links to confirm the identity",
      "Add Organization or LocalBusiness markup with sameAs links to the profiles that are really yours. That is how a model tells you from a shop with a similar name."
    )
  );

  /* ------------------------------------------------------------ product */
  if (kind === "product") {
    checks.push(
      check(
        "product-offer",
        "product",
        "Price and availability in the markup",
        facts.product.price && facts.product.currency && facts.product.availability ? "pass" : "fail",
        facts.product.price
          ? `${facts.product.currency ?? "?"} ${facts.product.price}, ${facts.product.availability ?? "availability not stated"}`
          : "no price in the Product markup",
        "Add offers with price, priceCurrency and availability. Without them a product is a description, not something an assistant can offer."
      )
    );
    checks.push(
      check(
        "product-identifier",
        "product",
        "A barcode or SKU",
        facts.product.identifier ? "pass" : "fail",
        facts.product.identifier ?? "no gtin, mpn or sku",
        "Add gtin13 (the barcode) or your own sku. It is what lets a shopping engine match your page to the same item elsewhere."
      )
    );
    checks.push(
      check(
        "product-brand",
        "product",
        "A brand",
        facts.product.brand ? "pass" : "fail",
        facts.product.brand ?? "no brand in the markup",
        "Add brand to the Product markup. Own-brand items are the only ones where you control the price."
      )
    );
    const hasRating = Boolean(facts.product.rating);
    const hasReviews = Boolean(facts.product.reviews);
    checks.push(
      check(
        "product-rating",
        "product",
        "Stars only where there are reviews",
        hasRating && !hasReviews ? "fail" : hasRating && hasReviews ? "pass" : "pass",
        hasRating ? `${facts.product.rating} from ${facts.product.reviews ?? "no count"}` : "no rating claimed",
        "Never publish a rating without a review count behind it. An unbacked star rating is a misleading commercial practice under the DMCCA 2024, not just a rich-result risk."
      )
    );
  }

  /* ------------------------------------------------------------ service */
  if (kind === "service") {
    checks.push(
      check(
        "service-contact",
        "service",
        "A phone number and an address a customer can check",
        facts.service.telephone && facts.service.address ? "pass" : "fail",
        [facts.service.telephone, facts.service.address].filter(Boolean).join(" · ") || "neither in the markup",
        "Put telephone and the full postal address in LocalBusiness markup, matching Companies House and Google Business Profile exactly."
      )
    );
    checks.push(
      check(
        "service-area",
        "service",
        "Where you actually work",
        facts.service.areaServed ? "pass" : "fail",
        facts.service.areaServed ?? "no areaServed",
        'Add areaServed — "Leeds", "West Yorkshire", "GB". “We serve everyone” is not a service area and ranks for nothing.'
      )
    );
    checks.push(
      check(
        "service-price",
        "service",
        "A price signal",
        facts.service.priceRange ? "pass" : "fail",
        facts.service.priceRange ?? "no priceRange",
        'Add priceRange ("££") or, better, a real starting price on the page. Enquiries arrive pre-qualified when the price is visible.'
      )
    );
  }

  const counts = {
    pass: checks.filter((entry) => entry.verdict === "pass").length,
    fail: checks.filter((entry) => entry.verdict === "fail").length,
    unknown: checks.filter((entry) => entry.verdict === "unknown").length,
  };
  const decided = counts.pass + counts.fail;
  const score = decided === 0 ? null : Math.round((counts.pass / decided) * 100);
  const failures = checks.filter((entry) => entry.verdict === "fail");

  const groupTally = (["seo", "aeo", "geo"] as Group[])
    .map((group) => {
      const inGroup = checks.filter((entry) => entry.group === group);
      const failed = inGroup.filter((entry) => entry.verdict === "fail").length;
      return `${group.toUpperCase()} ${inGroup.length - failed}/${inGroup.length}`;
    })
    .join(", ");

  const verdict = [
    kind === "product" ? "This is a product page." : kind === "service" ? "This is a service page." : "This is a content page.",
    score === null
      ? "Nothing could be decided from what was served."
      : `${counts.pass} of ${decided} decidable checks passed (${score}%): ${groupTally}.`,
    counts.unknown > 0 ? `${counts.unknown} could not be checked${counts.unknown === 1 ? "" : ""} and are marked unknown rather than passed.` : "",
    failures.length === 0 ? "Nothing in the HTML is working against you." : `The first fix is: ${failures[0]!.fix}`,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    url: input.url,
    kind,
    checks,
    counts,
    score,
    verdict,
    first: failures.slice(0, 3).map((entry) => entry.fix),
    /* Stamped from the injected clock, never read from the wall: a report that
       cannot be reproduced cannot be diffed against the next run. */
    checkedAt: now.toISOString(),
  };
}

/** The report as plain text — for a terminal, a message, or an email. */
export function reportText(report: Report, now: Date = new Date()): string {
  const line = (entry: Check): string => {
    const mark = entry.verdict === "pass" ? "✓" : entry.verdict === "fail" ? "✗" : "?";
    return `${mark} ${entry.name} — ${entry.evidence}`;
  };
  const groups: Group[] = ["seo", "aeo", "geo", "product", "service"];
  const sections = groups
    .map((group) => {
      const inGroup = report.checks.filter((entry) => entry.group === group);
      if (inGroup.length === 0) return "";
      return [`${group.toUpperCase()}`, ...inGroup.map((entry) => `  ${line(entry)}`)].join("\n");
    })
    .filter(Boolean);

  return [
    `Audit of ${report.url}`,
    `Run ${now.toISOString().slice(0, 10)} — ${report.counts.pass} passed, ${report.counts.fail} failed, ${report.counts.unknown} unknown`,
    "",
    ...sections,
    "",
    report.verdict,
    ...(report.first.length ? ["", "Fix first:", ...report.first.map((fix, index) => `  ${index + 1}. ${fix}`)] : []),
  ].join("\n");
}
