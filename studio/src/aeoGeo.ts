/**
 * Answer-engine and generative-engine work, done on a page you have in your hand.
 *
 * The audit in `commerce/src/siteAudit.ts` asks whether a page is well formed for
 * three readers. This asks a narrower, harder question: **if a person asked a
 * question and a model answered from this page, what would it be able to quote,
 * and would it be right?** That is a different reading — passages rather than
 * tags, facts rather than headings — and it can be done with nothing but a string,
 * which is why it works in a container with no egress and no key.
 *
 * Two engines, deliberately scored apart:
 *
 * - **AEO (answer engines)** want a question, an answer, and the answer before the
 *   pitch: question-shaped headings, a first paragraph that answers, a definition,
 *   steps for the how-to, a FAQ block, and passages short enough to lift.
 * - **GEO (generative engines)** want checkable facts: a price with a currency, a
 *   date, an address, a phone number, a unit, a named publisher, a source — and
 *   the same fact stated the same way everywhere on the page. A model that cannot
 *   check a number either omits it or guesses, and a guess is worse than silence.
 *
 * Pure: a string in, data out. Every finding carries the sentence it came from.
 */
import type { Report } from "../../commerce/src/siteAudit";

export type Engine = "aeo" | "geo";

export const ENGINE_LABEL: Record<Engine, string> = {
  aeo: "Answer engine (AEO)",
  geo: "Generative engine (GEO)",
};

export type AnswerVerdict = "pass" | "fail" | "unknown";

export interface AnswerCheck {
  id: string;
  engine: Engine;
  name: string;
  verdict: AnswerVerdict;
  /** The sentence, count or absence the verdict rests on. */
  evidence: string;
  fix: string;
}

export interface Passage {
  /** The text, as it would be quoted. */
  text: string;
  words: number;
  /** The heading it sits under, if it sits under one. */
  under: string | null;
  /** Whether a model could lift this without it losing its meaning. */
  quotable: boolean;
  /** Why not, when it is not. */
  because?: string;
}

export interface Question {
  text: string;
  /** The answer that follows it, flattened to one passage. */
  answer: string;
  words: number;
  /** True when the answer is short enough to be lifted whole. */
  tight: boolean;
}

export interface Fact {
  kind: "price" | "date" | "time" | "phone" | "address" | "measure" | "email";
  value: string;
  /** Where it was found, so a person can check it rather than trust it. */
  where: string;
}

export interface AnswerReport {
  url: string;
  checks: AnswerCheck[];
  answers: Record<Engine, { score: number | null; pass: number; fail: number; unknown: number }>;
  passages: Passage[];
  questions: Question[];
  facts: Fact[];
  /** The sentences a model would do best to quote, in order. */
  best: Passage[];
  /** What is missing for the two engines, in the order worth fixing. */
  gaps: string[];
  /** A one-paragraph summary, written from the counts. */
  verdict: string;
  /** The page's own title, for the panel. */
  title: string;
}

/* ------------------------------------------------------------------ reading */

const text = (html: string): string =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

const words = (text: string): number => (text ? text.split(/\s+/).filter(Boolean).length : 0);

const sentences = (text: string): string[] =>
  text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"'])/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

const titleOf = (html: string): string => {
  const title = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return title ? text(title[1] ?? "") : "";
};

/** Headings, with the id they carry, in document order. */
export function headings(html: string): { level: number; text: string }[] {
  return [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((match) => ({ level: Number(match[1]), text: text(match[2] ?? "") }))
    .filter((heading) => heading.text.length > 0);
}

/** Paragraphs and list items: the units an answer engine lifts. */
export function paragraphs(html: string): string[] {
  const found: string[] = [];
  for (const match of html.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const body = text(match[2] ?? "");
    if (body) found.push(body);
  }
  return found;
}

/** The passage under each heading, so an answer is tied to its question. */
export function sections(html: string): { question: string; body: string }[] {
  const marks = [...html.matchAll(/<h([2-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((match) => ({
    text: text(match[2] ?? ""),
    at: (match.index ?? 0) + match[0].length,
  }));
  return marks.map((mark, index) => {
    const end = index + 1 < marks.length ? (html.indexOf("<h", mark.at) > 0 ? html.indexOf("<h", mark.at) : html.length) : html.length;
    return { question: mark.text, body: text(html.slice(mark.at, end)) };
  });
}

const QUESTION_START = /^(how|what|why|when|where|who|which|can|do|does|is|are|should|will|cost|price|much|many)\b/i;

/** Whether a heading is phrased the way somebody asks it. */
export function isQuestion(heading: string): boolean {
  return heading.trim().endsWith("?") || QUESTION_START.test(heading.trim());
}

/** JSON-LD blocks that parse, with their @type flattened to a list. */
export function structured(html: string): { types: string[]; raw: unknown }[] {
  const out: { types: string[]; raw: unknown }[] = [];
  for (const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const raw = JSON.parse(match[1] ?? "");
      const collect = (value: unknown): string[] => {
        if (Array.isArray(value)) return value.flatMap(collect);
        if (value && typeof value === "object") {
          const record = value as Record<string, unknown>;
          const own = typeof record["@type"] === "string" ? [record["@type"]] : Array.isArray(record["@type"]) ? (record["@type"] as string[]) : [];
          return [...own, ...Object.values(record).flatMap(collect)];
        }
        return [];
      };
      out.push({ types: collect(raw), raw });
    } catch {
      /* A block that does not parse is a block no engine can read; the site audit
         already fails it, and there is nothing here to quote. */
    }
  }
  return out;
}

/* ------------------------------------------------------------------ facts */

const MONEY = /(?:£|\$|€)\s?\d[\d,.]*|\d[\d,.]*\s?(?:pounds?|gbp|usd|eur)\b/gi;
const DATE = /\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/gi;
const TIME = /\b(?:[01]?\d|2[0-3]):[0-5]\d\b|\b(?:[1-9]|1[0-2])(?::[0-5]\d)?\s?(?:am|pm)\b/gi;
const PHONE = /(?:\+44\s?|\b0)(?:\d[\d\s-]{7,12}\d)\b/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const MEASURE = /\b\d[\d,.]*\s?(?:kg|g|mm|cm|km|m|ml|l|litres?|inches?|ft|feet|miles?|yards?|sqm|sq ft|hours?|hour|days?|weeks?|months?|years?|people|guests?)\b/gi;
const ADDRESS = /\b\d+[A-Za-z]?\s+[A-Z][\w'-]+(?:\s+[A-Z][\w'-]+)*\s+(?:Road|Rd|Street|St|Lane|Ln|Avenue|Ave|Close|Way|Drive|Dr|Court|Place|Terrace|Crescent|Gardens?)\b/g;

/** Every checkable fact on the page, with the paragraph it came from. */
export function factsIn(html: string): Fact[] {
  const out: Fact[] = [];
  const seen = new Set<string>();
  const push = (kind: Fact["kind"], value: string, where: string) => {
    /* A fact is the amount, not the full stop after it: "£495." and "£495" are
       the same fact, and a diff that says otherwise is a diff nobody trusts. */
    const clean = value.trim().replace(/[.,;:]+$/, "");
    if (!clean) return;
    const key = `${kind}:${clean.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ kind, value: clean, where: where.length > 90 ? `${where.slice(0, 89)}…` : where });
  };
  for (const paragraph of paragraphs(html)) {
    for (const match of paragraph.matchAll(MONEY)) push("price", match[0], paragraph);
    for (const match of paragraph.matchAll(DATE)) push("date", match[0], paragraph);
    for (const match of paragraph.matchAll(TIME)) push("time", match[0], paragraph);
    for (const match of paragraph.matchAll(EMAIL)) push("email", match[0], paragraph);
    for (const match of paragraph.matchAll(PHONE)) push("phone", match[0], paragraph);
    for (const match of paragraph.matchAll(ADDRESS)) push("address", match[0], paragraph);
    for (const match of paragraph.matchAll(MEASURE)) push("measure", match[0], paragraph);
  }
  return out;
}

/* ------------------------------------------------------------------ passages */

/**
 * A passage is quotable when it can be lifted without the reader needing the rest
 * of the page: full sentences, no dangling pronouns at the start, and short enough
 * that a model spends its answer budget on the fact rather than the preamble.
 */
export function quotability(passage: string): { quotable: boolean; because?: string } {
  const count = words(passage);
  /* The pronoun test comes first: "It costs £495" is short *and* leaning, and the
     leaning is the thing to tell somebody about. */
  if (/^(it|this|that|they|these|those|he|she)\b/i.test(passage)) return { quotable: false, because: "starts with a pronoun, so it needs the sentence before it" };
  if (count < 12) return { quotable: false, because: `too short to stand alone (${count} words)` };
  if (count > 90) return { quotable: false, because: `too long to lift (${count} words)` };
  if (!/[.!?]$/.test(passage)) return { quotable: false, because: "is not a finished sentence" };
  return { quotable: true };
}

export function passagesOf(html: string): Passage[] {
  return paragraphs(html)
    .map((passage) => {
      const judged = quotability(passage);
      return {
        text: passage,
        words: words(passage),
        under: null,
        quotable: judged.quotable,
        ...(judged.because ? { because: judged.because } : {}),
      };
    })
    .filter((passage) => passage.words >= 6);
}

/** The questions the page answers, and whether each answer is tight enough to lift. */
export function questionsOf(html: string): Question[] {
  return sections(html)
    .filter((section) => isQuestion(section.question))
    .map((section) => ({
      text: section.question,
      answer: section.body,
      words: words(section.body),
      tight: words(section.body) >= 20 && words(section.body) <= 80,
    }))
    .filter((question) => question.words > 0);
}

/* ------------------------------------------------------------------ checks */

const NAMED_TYPES = ["Organization", "LocalBusiness", "Person", "Product", "Service", "Article", "FAQPage", "HowTo", "BreadcrumbList", "WebSite"];

export interface AnswerInput {
  url: string;
  html: string;
  /** `/llms.txt`, when there is one: the file a generative engine reads first. */
  llms?: string | null;
  /** The site audit's report for the same page, when there is one, so the two agree. */
  report?: Report | null;
}

export function answerChecks(input: AnswerInput): AnswerCheck[] {
  const { html } = input;
  const body = text(html);
  const paras = paragraphs(html);
  const first = paras[0] ?? "";
  const heads = headings(html);
  const asked = heads.filter((heading) => isQuestion(heading.text));
  const faqSchema = structured(html).some((block) => block.types.includes("FAQPage"));
  const howTo = structured(html).some((block) => block.types.includes("HowTo"));
  const steps = /<ol\b/i.test(html);
  const definition = sentences(body).find((sentence) => /\bis\b|\bare\b|\bmeans\b/.test(sentence) && words(sentence) >= 8 && words(sentence) <= 45);
  const facts = factsIn(html);
  const prices = facts.filter((fact) => fact.kind === "price");
  const dates = facts.filter((fact) => fact.kind === "date" || fact.kind === "time");
  const sources = [...html.matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["']/gi)].map((match) => match[1] ?? "");
  const external = sources.filter((href) => !href.includes(new URL(input.url).host));
  const types = structured(html).flatMap((block) => block.types);
  const named = NAMED_TYPES.filter((type) => types.includes(type));
  const author = /"author"|"publisher"/i.test(html);
  const table = /<table\b/i.test(html);
  const listy = (html.match(/<(ul|ol)\b/gi) ?? []).length;

  const checks: AnswerCheck[] = [];
  const add = (check: AnswerCheck) => checks.push(check);

  add({
    id: "answer-first",
    engine: "aeo",
    name: "The answer comes before the pitch",
    verdict: words(first) >= 25 && words(first) <= 90 ? "pass" : paras.length === 0 ? "fail" : "fail",
    evidence: paras.length === 0 ? "no opening paragraph" : `${words(first)} words in the first paragraph: “${first.slice(0, 80)}${first.length > 80 ? "…" : ""}”`,
    fix: "Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up.",
  });

  add({
    id: "question-headings",
    engine: "aeo",
    name: "Headings phrased the way people ask",
    verdict: asked.length >= 2 ? "pass" : asked.length === 1 ? "fail" : heads.length === 0 ? "fail" : "fail",
    evidence: heads.length === 0 ? "no headings at all" : `${asked.length} of ${heads.length} headings are questions${asked[0] ? ` — “${asked[0].text}”` : ""}`,
    fix: "Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill.",
  });

  add({
    id: "definition",
    engine: "aeo",
    name: "One sentence that defines the thing",
    verdict: definition ? "pass" : "fail",
    evidence: definition ? `“${definition.slice(0, 100)}${definition.length > 100 ? "…" : ""}”` : "no definitional sentence (X is Y)",
    fix: "State what the thing is in one plain sentence near the top. It is the sentence a model lifts when somebody asks “what is …”.",
  });

  add({
    id: "faq",
    engine: "aeo",
    name: "A FAQ, in markup and on the page",
    verdict: faqSchema ? "pass" : questionsOf(html).length >= 3 ? "unknown" : "fail",
    evidence: faqSchema ? "FAQPage JSON-LD present" : `${questionsOf(html).length} question headings, no FAQPage markup`,
    fix: "Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at.",
  });

  add({
    id: "steps",
    engine: "aeo",
    name: "Steps, where the answer is a process",
    verdict: steps || howTo ? "pass" : "unknown",
    evidence: steps ? "an ordered list is present" : howTo ? "HowTo markup, no ordered list" : "no ordered list and no HowTo",
    fix: "If the question is “how do I …”, answer it as numbered steps on the page and in HowTo markup. A paragraph describing steps is a paragraph a model has to reinterpret.",
  });

  add({
    id: "quotable",
    engine: "aeo",
    name: "Passages short enough to lift",
    verdict: passagesOf(html).filter((passage) => passage.quotable).length >= 3 ? "pass" : "fail",
    evidence: `${passagesOf(html).filter((passage) => passage.quotable).length} of ${passagesOf(html).length} paragraphs can stand alone`,
    fix: "Keep answer paragraphs to 40–80 words, full sentences, and start them with the subject rather than “it” or “this”. A pronoun at the start is a sentence that needs the one before it.",
  });

  add({
    id: "questions-answered",
    engine: "aeo",
    name: "Every question heading has its answer",
    verdict: questionsOf(html).length === 0 ? "fail" : questionsOf(html).every((question) => question.tight) ? "pass" : "fail",
    evidence: questionsOf(html).length === 0 ? "no question headings to check" : `${questionsOf(html).filter((question) => question.tight).length} of ${questionsOf(html).length} answered in 20–80 words`,
    fix: "Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss.",
  });

  add({
    id: "prices",
    engine: "geo",
    name: "Prices, with a currency and a number",
    verdict: prices.length > 0 ? "pass" : "fail",
    evidence: prices.length ? prices.slice(0, 4).map((fact) => fact.value).join(", ") : "no price anywhere on the page",
    fix: "State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor.",
  });

  add({
    id: "dates",
    engine: "geo",
    name: "Dates and times a model can cite",
    verdict: dates.length > 0 ? "pass" : "unknown",
    evidence: dates.length ? dates.slice(0, 3).map((fact) => fact.value).join(", ") : "no date or time on the page",
    fix: "Name the day: “Saturday 14 March 2026, 7pm–midnight”, not “Saturdays”. Undated facts are facts a generative engine treats as possibly stale.",
  });

  add({
    id: "contact-facts",
    engine: "geo",
    name: "The contact facts are on the page",
    verdict: facts.some((fact) => fact.kind === "phone") || facts.some((fact) => fact.kind === "email") ? "pass" : "fail",
    evidence: facts.filter((fact) => fact.kind === "phone" || fact.kind === "email").map((fact) => fact.value).join(", ") || "no phone number or email address",
    fix: "Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing.",
  });

  add({
    id: "address",
    engine: "geo",
    name: "A place, written once, in full",
    verdict: facts.some((fact) => fact.kind === "address") ? "pass" : "unknown",
    evidence: facts.find((fact) => fact.kind === "address")?.value ?? "no postal address found",
    fix: "Write the address as a full postal address in the footer and in the LocalBusiness markup, character for character identical.",
  });

  add({
    id: "sources",
    engine: "geo",
    name: "Claims have somewhere to point",
    verdict: external.length >= 2 ? "pass" : external.length === 1 ? "fail" : "fail",
    evidence: external.length ? `${external.length} external link${external.length === 1 ? "" : "s"}: ${external.slice(0, 3).join(", ")}` : "no links off the page",
    fix: "Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working.",
  });

  add({
    id: "publisher",
    engine: "geo",
    name: "Somebody is accountable for it",
    verdict: author ? "pass" : "fail",
    evidence: author ? "author or publisher present in the markup" : "no author and no publisher",
    fix: "Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges.",
  });

  add({
    id: "schema-types",
    engine: "geo",
    name: "The most specific type that is true",
    verdict: named.length >= 2 ? "pass" : named.length === 1 ? "fail" : "fail",
    evidence: named.length ? named.join(", ") : types.length ? `only ${types.join(", ")}` : "no JSON-LD",
    fix: "Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading.",
  });

  add({
    id: "measures",
    engine: "geo",
    name: "Quantities with their units",
    verdict: facts.some((fact) => fact.kind === "measure") ? "pass" : "unknown",
    evidence: facts.filter((fact) => fact.kind === "measure").slice(0, 4).map((fact) => fact.value).join(", ") || "no measured quantity",
    fix: "Give every quantity a unit and a basis: “£495 for up to 8 hours”, not “from £495”. A number without its unit is a number a model has to interpret.",
  });

  add({
    id: "table",
    engine: "geo",
    name: "A comparison a machine can read",
    verdict: table ? "pass" : listy >= 2 ? "unknown" : "fail",
    evidence: table ? "the page has a table" : `${listy} lists, no table`,
    fix: "Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately.",
  });

  add({
    id: "llms",
    engine: "geo",
    name: "A facts file an assistant can read",
    verdict: input.llms === undefined ? "unknown" : input.llms === null ? "fail" : words(input.llms) >= 40 ? "pass" : "fail",
    evidence: input.llms === undefined ? "no llms.txt was checked" : input.llms === null ? "no /llms.txt" : `${words(input.llms)} words in /llms.txt`,
    fix: "Publish /llms.txt: who you are, what you sell, what it costs, where you are, how to book. Plain lines instead of a page a model has to infer from.",
  });

  add({
    id: "readable",
    engine: "geo",
    name: "The text is there without running anything",
    verdict: input.report ? (input.report.checks.find((check) => check.id === "readable-without-js")?.verdict ?? "unknown") : words(body) >= 150 ? "pass" : "fail",
    evidence: input.report
      ? (input.report.checks.find((check) => check.id === "readable-without-js")?.evidence ?? "not asked")
      : `${words(body)} words in the HTML`,
    fix: "Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing.",
  });

  return checks;
}

/* ------------------------------------------------------------------ the report */

export function scoreOf(checks: AnswerCheck[], engine: Engine): { score: number | null; pass: number; fail: number; unknown: number } {
  const mine = checks.filter((check) => check.engine === engine);
  const pass = mine.filter((check) => check.verdict === "pass").length;
  const fail = mine.filter((check) => check.verdict === "fail").length;
  const unknown = mine.filter((check) => check.verdict === "unknown").length;
  return { score: pass + fail === 0 ? null : Math.round((pass / (pass + fail)) * 100), pass, fail, unknown };
}

/**
 * The whole reading, with the passages and the facts a person can argue with.
 *
 * `best` is the shortlist a model would do well to quote: the quotable passages
 * with a fact or a number in them first, because a passage with a price in it is
 * the passage an answer engine actually uses.
 */
export function answerAudit(input: AnswerInput): AnswerReport {
  const checks = answerChecks(input);
  const aeo = scoreOf(checks, "aeo");
  const geo = scoreOf(checks, "geo");
  const passages = passagesOf(input.html);
  const questions = questionsOf(input.html);
  const facts = factsIn(input.html);
  const withFact = (passage: Passage) => facts.some((fact) => passage.text.includes(fact.value));
  const best = passages
    .filter((passage) => passage.quotable)
    .sort((a, b) => Number(withFact(b)) - Number(withFact(a)))
    .slice(0, 5);
  const failures = checks.filter((check) => check.verdict === "fail");
  const gaps = failures.map((check) => check.fix);

  const verdict =
    words(text(input.html)) === 0
      ? "Nothing could be judged: there is no text on this page."
      : `${aeo.score ?? "—"}% for an answer engine, ${geo.score ?? "—"}% for a generative one. ${
          failures.length === 0
            ? "Nothing here fails."
            : `${failures.length} failure${failures.length === 1 ? "" : "s"}, first: ${failures[0]!.name.toLowerCase()}.`
        }`;

  return {
    url: input.url,
    checks,
    answers: { aeo, geo },
    passages,
    questions,
    facts,
    best,
    gaps,
    verdict,
    title: titleOf(input.html),
  };
}

/* ------------------------------------------------------------------ what next */

/**
 * The directions this could go in, as data rather than a paragraph in a chat, so
 * the tab says what it is for and what it could become in the same breath.
 *
 * Each one is scoped to what can actually be built here: no key, no egress, no
 * scraping somebody else's search results.
 */
export interface AnswerOption {
  id: string;
  title: string;
  what: string;
  /** What it needs before it is real. */
  needs: string;
  effort: "S" | "M" | "L";
  /** Whether it can be worked on from this container as it stands. */
  here: boolean;
}

export const ANSWER_OPTIONS: AnswerOption[] = [
  {
    id: "bench",
    title: "The bench you are looking at",
    what: "Paste or load any page's HTML and get both readings — AEO and GEO — with the sentence each verdict rests on, the passages worth quoting, and every checkable fact on the page. Nothing is fetched, so it runs on a laptop, in CI, and in this container.",
    needs: "Nothing. Built.",
    effort: "S",
    here: true,
  },
  {
    id: "fleet",
    title: "Every built page, ranked",
    what: "Point the same reading at the pages this repository builds (73 of them) and at anything dropped into `docs/pages/`, then rank by what an engine would fail to quote. One table, worst first, with the fix beside each.",
    needs: "A build step that writes the readings to `src/generated/answers.json`, so the tab opens with the work already done.",
    effort: "M",
    here: true,
  },
  {
    id: "rewrite",
    title: "Rewrite the opening paragraph, not just flag it",
    what: "The bench already knows the first paragraph is 210 words and starts with “Welcome to…”. The next step is a version you can use: the page's own facts, rearranged into a 60-word answer, with the words that were invented marked so you can delete them. No model call — a template over the facts it found.",
    needs: "A writer for four page kinds (service, product, local business, article), and a test that it never invents a price, a date or a name.",
    effort: "L",
    here: true,
  },
  {
    id: "briefs",
    title: "Turn the gaps into todos and briefs",
    what: "Each failure already carries its own fix line. Hand them to `auditTodos.ts` so AEO and GEO findings land in the same lane as the SEO ones, per project, deduplicated across runs — the thing the audit does now, applied to the two engines that quote.",
    needs: "Wiring the bench's report through the todo emitter and a Copy button.",
    effort: "S",
    here: true,
  },
  {
    id: "monitor",
    title: "Watch it over time",
    what: "AEEO and GEO scores are only useful against last month. The diff engine already exists for the site audit; the bench can write a snapshot and show what broke and what was fixed, in the same three lines a reviewer reads.",
    needs: "A home for the snapshot (`docs/ANSWERS.json`) and a runner in the Sandbox workflow.",
    effort: "S",
    here: true,
  },
  {
    id: "live",
    title: "Ask the engines themselves",
    what: "The honest ceiling: what ChatGPT, Perplexity and Google's AI overviews actually say about a business is only knowable by asking them. That needs keys and egress, so it belongs in the Sandbox workflow, not here — and it must be a measurement, never a claim.",
    needs: "An API key per engine and a budget; a runner in CI with egress.",
    effort: "L",
    here: false,
  },
];
