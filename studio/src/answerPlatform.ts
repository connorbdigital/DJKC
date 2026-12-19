/**
 * The three sites, as a place to do the work — not a place to measure it.
 *
 * The AEO & GEO tab began as a bench: one page in, a reading out, useful to
 * whoever was holding a page. But the pages that matter here are three named
 * properties — DJKC, the SiteBuildup agency, and the shop — and what they need is
 * not another score. They need a workspace each: what this business is, the pages
 * that decide whether a model can answer for it, the reading for each, and the
 * order to fix them in.
 *
 * This module is that workspace's data: the three sites, the pages worth reading
 * first, why the two engines matter to *this* trade rather than to pages in
 * general, and the plan a reading turns into. It is deliberately separate from
 * `sitePacks.ts` — a pack says what a site already has and what is wrong with it
 * today; this says what to do about the two engines that quote.
 */
import type { AnswerReport } from "./aeoGeo";
import { todosFromAnswer } from "./answerTodos";
import type { AuditTodo } from "./auditTodos";

export type PlatformId = "djkc" | "sitebuildup" | "ecommerce";

export interface PlatformPage {
  label: string;
  url: string;
  /** Why this page is read first: it is where the question is asked. */
  why: string;
}

export interface PlatformSite {
  id: PlatformId;
  label: string;
  url: string;
  /** The pack in `sitePacks.ts` that describes the property. */
  packId: string;
  line: string;
  /** Why AEO and GEO matter to this business, in one sentence. */
  soWhat: string;
  /** The pages worth reading before the rest, in order. */
  pages: PlatformPage[];
  /** Where CI should put the saved copies, relative to `public/`. */
  snapshotDir: string;
}

/**
 * The three properties, in the order they earn money.
 *
 * The DJ site first because it is the one with a price on it and a booking form
 * at the end — a quoted answer turns into a date. The agency second because it
 * sells the thing this platform is for. The shop third because a shop's facts
 * (stock, delivery, returns) are the easiest of the three to state and the most
 * damaging to get wrong.
 */
export const PLATFORM_SITES: PlatformSite[] = [
  {
    id: "djkc",
    label: "DJKC — the artist site",
    url: "https://kaysie.sitebuildup.co.uk/",
    packId: "kaysie",
    line: "A house DJ, live vocalist and producer in the North West: prices, live dates, a priced enquiry and a Stripe deposit.",
    soWhat:
      "People ask a model “how much is a DJ in Manchester” and “is this DJ any good” — the site already answers both, in prose, with no FAQ markup and no price in the text an engine can lift.",
    pages: [
      { label: "What a DJ costs", url: "https://kaysie.sitebuildup.co.uk/how-much-does-a-dj-cost.html", why: "the question a model is actually asked" },
      { label: "Prices", url: "https://kaysie.sitebuildup.co.uk/prices.html", why: "where the number lives" },
      { label: "Questions", url: "https://kaysie.sitebuildup.co.uk/faq.html", why: "already a FAQ — needs the markup" },
      { label: "Weddings", url: "https://kaysie.sitebuildup.co.uk/wedding-dj.html", why: "the occasion people search by" },
      { label: "Home", url: "https://kaysie.sitebuildup.co.uk/", why: "the first paragraph an engine reads" },
    ],
    snapshotDir: "snapshots/djkc",
  },
  {
    id: "sitebuildup",
    label: "SiteBuildup — the agency",
    url: "https://www.sitebuildup.co.uk/",
    packId: "sitebuildup",
    line: "25 pages and 32 posts selling websites, apps, AI and SEO at fixed prices.",
    soWhat:
      "“How much does a website cost” is one of the most-asked commercial questions there is, and the apex quotes two different starting prices on two different pages — an engine that notices will hedge, and one that does not notice will quote the cheaper one.",
    pages: [
      { label: "Pricing", url: "https://www.sitebuildup.co.uk/pricing", why: "the fact that has to be one number" },
      { label: "Website design", url: "https://www.sitebuildup.co.uk/services/website-design", why: "the service page a model quotes" },
      { label: "About", url: "https://www.sitebuildup.co.uk/about", why: "who is accountable" },
      { label: "Home", url: "https://www.sitebuildup.co.uk/", why: "the opening paragraph, and the counters" },
    ],
    snapshotDir: "snapshots/sitebuildup",
  },
  {
    id: "ecommerce",
    label: "The shop",
    url: "https://ecommerce-two-psi-13.vercel.app/",
    packId: "hearth-and-grain",
    line: "The storefront: catalogue, cart and a held order, deployed from this repository's sibling project.",
    soWhat:
      "A shop is the easiest of the three to make quotable — price, stock, delivery, returns — and the most damaging to leave vague, because an engine that cannot read a delivery time says nothing, and the customer buys where the answer is.",
    pages: [
      { label: "The shop", url: "https://ecommerce-two-psi-13.vercel.app/", why: "the catalogue an engine reads" },
      { label: "Where it ships from", url: "https://ecommerce-two-psi-13.vercel.app/pages/where-it-ships-from.html", why: "the fact buyers ask for first" },
    ],
    snapshotDir: "snapshots/ecommerce",
  },
];

export function siteById(id: string): PlatformSite | null {
  return PLATFORM_SITES.find((site) => site.id === id) ?? null;
}

/** The hash a link can point at, so a project is a place and not a state. */
export function tabHashFor(id: PlatformId): string {
  return `#tab=answers&site=${id}`;
}

/** Where a saved copy of one page should live, given the manifest's own naming. */
export function snapshotName(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/+$/, "").replace(/^\//, "").replace(/\.html?$/, "");
    const flat = path === "" ? "index" : path.replace(/\//g, "-");
    return `${flat}.html`;
  } catch {
    return "page.html";
  }
}

/* ------------------------------------------------------------------ the plan */

export interface PlanStep {
  /** 1 is do this first. */
  order: number;
  engine: "aeo" | "geo";
  title: string;
  why: string;
  effort: "S" | "M" | "L";
  /** The pages of this site that the step applies to, when the auditor knows. */
  where: string;
  state: "now" | "next" | "later";
}

/**
 * The reading, as an order of work for one site.
 *
 * The order is not a preference: it is the emitter's own rule — the checks that
 * block the others first (a page no engine can read cannot be quoted), then
 * answer-engine work, then facts, each with the sizes the audit already knows.
 * A plan that starts with a table nobody needs is a plan nobody finishes.
 */
export function planFor(report: AnswerReport, site: PlatformSite): PlanStep[] {
  const todos = todosFromAnswer(report, site.id);
  const blocking = todos.filter((todo) => todo.state === "now");
  const rest = todos.filter((todo) => todo.state !== "now");
  const ordered: AuditTodo[] = [...blocking.sort((a, b) => rank(a) - rank(b)), ...rest.sort((a, b) => rank(a) - rank(b))];
  return ordered.map((todo, index) => ({
    order: index + 1,
    engine: todo.group === "aeo" ? "aeo" : "geo",
    title: todo.title.replace(`${site.id}: `, ""),
    why: todo.why,
    effort: todo.effort,
    where: site.url.replace(/\/$/, ""),
    state: todo.state,
  }));
}

/** Blocking, then answer engines, then facts: the same order the lane uses. */
const rank = (todo: AuditTodo): number => (todo.state === "now" ? 0 : 10) + (todo.group === "aeo" ? 0 : 1);

/** The plan as the Markdown a Copy button writes, addressed to the person doing it. */
export function planAsMarkdown(plan: PlanStep[], site: PlatformSite, report: AnswerReport): string {
  const lines = [
    `# ${site.label} — AEO and GEO`,
    "",
    `${site.url}`,
    "",
    `${report.title || "The page"} — ${report.verdict}`,
    "",
    `What this business needs from the two engines: ${site.soWhat}`,
    "",
  ];
  for (const step of plan) {
    lines.push(`## ${step.order}. ${step.title} (${step.effort}, ${step.state === "now" ? "blocking" : step.engine.toUpperCase()})`, "", step.why, "");
  }
  lines.push("## Pages this was read from", "");
  for (const page of site.pages) lines.push(`- ${page.label} — ${page.url} — ${page.why}`);
  return lines.join("\n").trimEnd();
}

/**
 * What a person should know before they start, in one line.
 *
 * Written here rather than in the component so the sentence and the data cannot
 * drift: a platform that promises "three sites sorted" while the reading says
 * something else is worse than no platform.
 */
export function platformLine(readings: { site: PlatformSite; score: { aeo: number | null; geo: number | null } | null }[]): string {
  const read = readings.filter((entry) => entry.score !== null);
  if (read.length === 0) return "No site has been read yet: open one from the list, or let the Sandbox fetch saved copies.";
  const failing = read.filter((entry) => (entry.score?.aeo ?? 100) < 60 || (entry.score?.geo ?? 100) < 60).length;
  return `${read.length} of ${PLATFORM_SITES.length} sites read · ${failing} needing work · the rest are unread, not fine.`;
}
