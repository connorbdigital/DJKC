/**
 * What a page says to something that does not run JavaScript.
 *
 * Three of the properties in this Studio are built by frameworks that render on the
 * client. A crawler, an answer engine, or `curl` gets the shell: a `<head>` full of
 * script tags and a `<body>` with one word in it. Reading that page with the same
 * audit used everywhere else does not produce a low score — it produces a score of
 * zero, and a zero that says nothing about the copy, because there was no copy to
 * read. That is a bad measurement, and it hides a real problem behind a fake one.
 *
 * So this module separates the two questions a page has to answer:
 *
 *  1. **What does a reader without JavaScript see?** — the visible text, counted
 *     the way a crawler counts it. For sitebuildup.co.uk the answer was one word:
 *     "Pricing". That is the finding, and it is worth saying out loud.
 *  2. **What does the page actually say?** — the text is in the document, shipped
 *     as a serialised payload inside inline `<script>` tags (Next.js's `self.__next_f`
 *     rows, or an `__NEXT_DATA__` block). It can be recovered, and once recovered it
 *     can be audited: headings, paragraphs, questions, the lot.
 *
 * The recovered text is never presented as if the crawler saw it. Every report
 * carries both numbers, and the verdict says which one the page passes.
 */

export type ShellVerdict = "server-rendered" | "shell";

export interface ShellReport {
  verdict: ShellVerdict;
  /** Visible text with the scripts and the `<noscript>` block removed. */
  visibleWords: number;
  /**
   * Text inside `<noscript>`. It is the page's own answer to "what if JavaScript
   * does not run", and a crawler that does not run JavaScript does read it — so it
   * counts, separately, rather than being thrown away with the scripts.
   */
  noscriptWords: number;
  /** Which text the audit used: the payload, the noscript block, or the document. */
  source: "payload" | "noscript" | "document";
  /** Words recovered from the serialised payload, if there was one. */
  payloadWords: number;
  /** The best text available: payload when the shell is empty, visible otherwise. */
  words: number;
  /** The framework that produced the shell, when its fingerprint is present. */
  framework: string | null;
  /**
   * The HTML the audit should read: the payload when it is recoverable, the
   * noscript block when that is what a reader gets, the document otherwise.
   */
  recoveredHtml: string;
  /** Words in `recoveredHtml`, which is the number the findings are about. */
  count: number;
  /** One line, in the words the answer needs. */
  line: string;
}

const words = (text: string): number => text.split(/\s+/).filter((word) => /[a-z0-9]/i.test(word)).length;

const stripTags = (html: string): string => html.replace(/<[^>]+>/g, " ");

/** Visible text: scripts, styles and the noscript fallback removed. */
export function visibleText(html: string): string {
  const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html)?.[1] ?? html;
  const cleaned = body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  return stripTags(cleaned).replace(/\s+/g, " ").trim();
}

/** The `<noscript>` blocks, as HTML, because they are a page in their own right. */
export function noscriptHtml(html: string): string {
  const blocks = [...html.matchAll(/<noscript[^>]*>([\s\S]*?)<\/noscript>/gi)].map((match) => match[1] ?? "");
  const kept = blocks
    .map((block) => block.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "))
    .join("\n");
  return kept.trim() ? `<html><body>${kept}</body></html>` : "";
}

/** A body with one word and a head full of scripts is a shell, not a page. */
export function isShell(html: string, threshold = 40): boolean {
  /* The test is about the authored page, not the fallback: a `<noscript>` block is
     the author's note to a reader without JavaScript, and a note is not the page.
     So the fallback is excluded here and reported separately by `shellReport`. */
  const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html)?.[1] ?? html;
  const withoutFallback = body.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const elements = (withoutFallback.match(/<(p|h[1-6]|li|div|section|article|table)\b/gi) ?? []).length;
  return words(visibleText(html)) < threshold || elements < 4;
}

/** Which framework shipped the shell, by fingerprint. Honest: null when unsure. */
export function frameworkOf(html: string): string | null {
  if (/self\.__next_f\.push|__NEXT_DATA__|cdn\.created\.app/.test(html)) return "Next.js";
  if (/window\.__NUXT__/.test(html)) return "Nuxt";
  if (/data-reactroot|__REACT_DEVTOOLS|id="root"[^>]*>\s*<\/div>[\s\S]{0,400}?\/assets\/[^"]+\.js/.test(html)) return "React";
  if (/ng-version=|ng-server-context/.test(html)) return "Angular";
  if (/id="svelte"|__sveltekit/.test(html)) return "SvelteKit";
  return null;
}

/** Copy the framework writes itself: on every page of every app it builds. */
const STOCK_COPY =
  /\b(the page you are looking for|page could not be found|something went wrong|application error|this page could not be found|loading\.\.\.|404|not found)\b/i;

const unescape = (value: string): string =>
  value
    .replace(/\\n/g, " ")
    .replace(/\\"/g, '"')
    .replace(/\\u([0-9a-f]{4})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\\//g, "/")
    .replace(/\\\\/g, "\\");

/**
 * Recover the strings a serialised React payload carries.
 *
 * Two shapes are common and both are plain text once unwrapped: named fields
 * (`"children":"…"`, `"title":"…"`) and the bare prose strings Next.js leaves in its
 * flight rows. The named fields are read first because they are the ones a page uses
 * for headings and body copy; the bare strings are the fallback, and are filtered to
 * things that look like sentences rather than chunk hashes.
 */
export function recoverPayloadText(html: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  const push = (value: string) => {
    /* A payload nests JSON inside strings, so the same text arrives escaped twice.
       Unescape until it stops changing, then keep only the prose. */
    let text = value;
    for (let round = 0; round < 3; round += 1) {
      const next = unescape(text);
      if (next === text) break;
      text = next;
    }
    text = text.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
    text = text.replace(/\s+/g, " ").trim();
    if (text.length < 24 || text.length > 520) return;
    if (seen.has(text)) return;
    /* Markup, CSS and module paths are not copy: a sentence has words, spaces and
       no braces, and it does not start with a chunk hash. */
    if (/[{}<>]|--tw-|@media|\bpx\b.*\bpx\b/.test(text)) return;
    if (/^(self\.__next_f|static\/chunks|webpack|\$Sreact|\d+:HL|https?:)/.test(text)) return;
    /* Every Next.js app ships the same few strings — the 404, the error boundary,
       the "loading" label. They are the framework talking, not the site, and they
       arrive on every page, which is how they give every page the same score. */
    if (STOCK_COPY.test(text)) return;
    const letters = (text.match(/[a-z]/gi) ?? []).length;
    if (letters < text.length * 0.6) return;
    const wordCount = text.split(/\s+/).filter((word) => /[a-z]{2}/i.test(word)).length;
    if (wordCount < 4) return;
    seen.add(text);
    found.push(text);
  };

  /* Named fields are the reliable half: headings, body copy, labels. */
  for (const match of html.matchAll(/"(children|text|title|label|heading|subtitle|description|body|content|copy|answer|question)":"((?:[^"\\]|\\.)*)"/g)) {
    push(match[2] ?? "");
  }

  /* The flight rows carry the same text as one long escaped blob; unwrap it a level
     and take the quoted values inside. */
  for (const row of html.matchAll(/self\.__next_f\.push\((\[[\s\S]*?\])\)<\/script>/g)) {
    for (const literal of (row[1] ?? "").matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      const blob = unescape(literal[1] ?? "");
      const inner = [...blob.matchAll(/"((?:[^"\\]|\\.){24,520})"/g)].map((match) => match[1] ?? "");
      if (inner.length) inner.forEach(push);
      else push(literal[1] ?? "");
    }
  }

  const nextData = /<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1];
  if (nextData) for (const literal of nextData.matchAll(/"((?:[^"\\]|\\.){24,520})"/g)) push(literal[1] ?? "");

  return found;
}

/** Recovered strings as HTML the existing auditors can read: questions become headings. */
export function recoveredHtml(strings: string[]): string {
  if (!strings.length) return "<html><body></body></html>";
  const parts = strings.map((text) => {
    const clean = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    const heading =
      text.endsWith("?") ||
      (text.length <= 70 && !/[.!?]$/.test(text)) ||
      (text.split(/\s+/).length <= 9 && text === text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()));
    return heading ? `<h2>${clean}</h2>` : `<p>${clean}</p>`;
  });
  return `<html><body>${parts.join("\n")}</body></html>`;
}

/**
 * The report.
 *
 * `words` is the number the audit should use — the payload when the page is a shell,
 * because otherwise every finding would be about an empty document rather than the
 * copy in it. `visibleWords` is always reported separately and is never adjusted.
 */
export function shellReport(html: string): ShellReport {
  const visible = visibleText(html);
  const visibleWords = words(visible);
  const noscript = noscriptHtml(html);
  const noscriptWords = words(stripTags(noscript));
  const shell = isShell(html);
  const framework = frameworkOf(html);
  const payload = shell ? recoverPayloadText(html) : [];
  const payloadWords = payload.reduce((total, text) => total + words(text), 0);
  const recovered = payload.length ? recoveredHtml(payload) : "";

  /* Which text stands for the page. The payload is the page as it renders; the
     noscript block is the page as its author chose to answer a reader without
     JavaScript. Either is a fairer reading than an empty document, and which one
     was used is always reported. */
  const source: ShellReport["source"] =
    shell && payloadWords >= 40 && payloadWords > visibleWords + noscriptWords && recovered
      ? "payload"
      : shell && noscriptWords >= 40
        ? "noscript"
        : "document";
  const readable = source === "payload" ? recovered : source === "noscript" ? noscript : html;
  const count = source === "payload" ? payloadWords : source === "noscript" ? noscriptWords : visibleWords;

  const line = shell
    ? source === "payload"
      ? `A crawler without JavaScript sees ${visibleWords + noscriptWords} word${visibleWords + noscriptWords === 1 ? "" : "s"}${
          framework ? ` — ${framework} renders this page in the browser` : ""
        }. Its own payload carries ${payloadWords} words, which is what it says once it runs; the audit below reads those.`
      : source === "noscript"
        ? `A crawler without JavaScript gets the noscript block: ${noscriptWords} words. The rest of the page is ${
            framework ?? "rendered"
          } and never reaches a reader without JavaScript.`
        : `A crawler without JavaScript sees ${visibleWords + noscriptWords} words and no fallback: the page is ${
            framework ?? "rendered in the browser"
          } and there is nothing to read until it runs.`
    : `Server-rendered: ${visibleWords} words in the document a crawler receives.`;

  return {
    verdict: shell ? "shell" : "server-rendered",
    visibleWords,
    noscriptWords,
    payloadWords,
    source,
    words: Math.max(visibleWords, noscriptWords, source === "payload" ? payloadWords : 0),
    framework,
    recoveredHtml: readable,
    line,
    count,
  };
}
