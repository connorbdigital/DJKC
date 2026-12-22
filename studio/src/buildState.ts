/**
 * Where each project is, and what it needs next.
 *
 * The Studio can audit a page, sweep a build, rank a supplier's checklist — and
 * none of that answers the question somebody asks on a Monday morning: **is this
 * project finished, and what is the next thing to do on it?** A todo lane lists
 * failures; a build has a shape. This module is that shape: six stages, walked in
 * order, with the stage a project is standing on and the one thing that moves it.
 *
 * Three rules:
 *
 *   - A stage is `done` only when something in the repository or on the live site
 *     proves it. `unknown` is its own answer, and it is never rounded up to done —
 *     "we have not checked" and "it is done" are different states, and a dashboard
 *     that confuses them is a dashboard that lies politely.
 *   - The next action comes from the stage, not from a wish list. If the site is
 *     not published, nothing about its answer rate matters yet.
 *   - The three properties come first because they are the ones with a live
 *     audience. Everything else in the Atlas follows the same ladder when it has
 *     something published to stand on.
 */
import { PLATFORM_SITES, type PlatformId, type PlatformSite } from "./answerPlatform";

export type Signal = "yes" | "no" | "unknown";
export type StageId = "brief" | "built" | "published" | "measured" | "answerable" | "earning";

export interface Stage {
  id: StageId;
  label: string;
  what: string;
}

/** The ladder, in the order a build actually climbs it. */
export const STAGES: Stage[] = [
  { id: "brief", label: "Brief", what: "What it is for, who it is for, and what it says that is true." },
  { id: "built", label: "Built", what: "Pages exist in the repository and the build passes." },
  { id: "published", label: "Published", what: "It answers on its own address, over https, for anybody." },
  { id: "measured", label: "Measured", what: "Something has read the live pages — SEO, AEO and GEO — and the numbers are dated." },
  { id: "answerable", label: "Answerable", what: "A search engine, an answer engine and a model can each quote it without guessing." },
  { id: "earning", label: "Earning", what: "There is a way to take money on it, and it has taken some." },
];

export interface Need {
  label: string;
  why: string;
  when: "now" | "next" | "then";
  /** Where it gets done: a tab in this Studio, or a file. */
  where: string;
}

export interface ProjectState {
  siteId: PlatformId;
  name: string;
  url: string;
  stage: StageId;
  /** Every stage with its state and the reason for it. */
  ladder: { stage: Stage; signal: Signal; note: string }[];
  needs: Need[];
  /** The single thing to do next, in one sentence. */
  next: string;
  line: string;
}

interface Facts {
  built: { value: Signal; note: string };
  published: { value: Signal; note: string };
  measured: { value: Signal; note: string };
  answerable: { value: Signal; note: string };
  earning: { value: Signal; note: string };
}

/**
 * What is actually known about each property, and how it is known.
 *
 * These are readings, not ambitions: each one names the evidence. Where the
 * evidence would need a network the Studio does not have, the value is
 * `unknown` and the note says so, because a green tick nobody verified is worse
 * than an honest question mark.
 */
const FACTS: Record<string, Facts> = {
  djkc: {
    built: { value: "yes", note: "React + Vite in this repository, with generated search pages and api/ on Vercel." },
    published: { value: "yes", note: "kaysie.sitebuildup.co.uk answers over https, on its own subdomain." },
    measured: { value: "unknown", note: "No sweep of the live pages has been recorded yet — run the Snapshots workflow, then read the workspace." },
    answerable: { value: "no", note: "The sweep of the built pages found no contact facts, no external source and no question heading with an answer under it." },
    earning: { value: "unknown", note: "The Stripe deposit route exists in api/deposit.ts; whether the key is set in the deployment is not visible from here." },
  },
  sitebuildup: {
    built: { value: "yes", note: "The agency site at the apex, with pricing, services and about." },
    published: { value: "yes", note: "sitebuildup.co.uk answers over https; www redirects to it." },
    measured: { value: "unknown", note: "No dated reading of the live pages is stored in this repository yet." },
    answerable: { value: "no", note: "Nothing here has been judged for an answer engine; nothing claims it has." },
    earning: { value: "no", note: "No invoice, subscription or direct-debit route is wired: a build fee would be chased by hand. See the Money tab." },
  },
  ecommerce: {
    built: { value: "yes", note: "The catalogue builds 62 pages, a feed, llms.txt and the legal pages from one script." },
    published: { value: "unknown", note: "It answers on a preview host; whether that is the address a customer should use is a decision, not a fact." },
    measured: { value: "unknown", note: "The built pages have not been swept here since the last change." },
    answerable: { value: "no", note: "No supplier-commitments page, no own domain and no legal identity on the live build: a distributor's first three questions are unanswered." },
    earning: { value: "no", note: "The build refuses to charge a card until the seller details are filled in — deliberately." },
  },
};

export const FIRST_THREE: PlatformId[] = ["djkc", "sitebuildup", "ecommerce"];

const NEEDS: Record<string, Need[]> = {
  djkc: [
    { label: "Answer the price question in the first line of the prices page", why: "It is the one question every visitor and every assistant asks, and the page currently makes them scroll for it.", when: "now", where: "AEO & GEO → DJKC" },
    { label: "Put a venue, a date and a name on the front page", why: "Contact facts are what an answer engine quotes; without them the site is unquotable however good the copy is.", when: "now", where: "AEO & GEO → DJKC" },
    { label: "Run the snapshots workflow, then read the live workspace", why: "Every score in this Studio is currently a reading of the built pages, not of the live ones.", when: "next", where: "Actions → Snapshots" },
    { label: "Confirm the Stripe key is set, and test one deposit end to end", why: "The route is written; whether it is live is the difference between a booking and an enquiry.", when: "next", where: "Vercel → djkc → Environment" },
  ],
  sitebuildup: [
    { label: "Switch on invoicing, and decide the terms", why: "A build fee with no invoice route is chased by hand; the Money tab has the options and what each needs.", when: "now", where: "Money" },
    { label: "Publish what a care plan includes, and what it costs", why: "A monthly sum needs a page: what is covered, what is extra, how to cancel.", when: "next", where: "Money → subscriptions" },
    { label: "Answer the agency's own questions the way it sells them", why: "It audits clients for answer engines and does not pass its own audit — the first thing a prospect checks.", when: "next", where: "AEO & GEO → SiteBuildup" },
    { label: "Store a dated reading of the live pages", why: "Without a baseline, every improvement is a claim rather than a comparison.", when: "then", where: "Actions → Snapshots" },
  ],
  ecommerce: [
    { label: "Point the shop at its own domain", why: "It is the first thing a supplier and a customer both look for, and every other answer depends on it.", when: "now", where: "Vercel → ecommerce → Domains" },
    { label: "Fill in the seller details so the build will take an order", why: "The build refuses to charge while the legal identity, address and contact are blank — that is the guard, not a bug.", when: "now", where: "commerce/catalogue/site.ts" },
    { label: "Publish the supplier commitments page", why: "The four terms are in an email; a distributor wants them on the site, dated, where a listing can be pointed at.", when: "now", where: "Supplier" },
    { label: "Send the Aosom reply with the domain and the referral answer in it", why: "The email is waiting on two brackets, and nothing else on this list blocks it.", when: "next", where: "Supplier → the reply" },
  ],
};

/** The ladder for one property, walked in order until the first thing not proven. */
export function stateOf(site: PlatformSite): ProjectState {
  const facts = FACTS[site.id] ?? {
    built: { value: "unknown" as Signal, note: "Nothing here knows whether this is built." },
    published: { value: "unknown" as Signal, note: "No published address recorded." },
    measured: { value: "unknown" as Signal, note: "No dated reading." },
    answerable: { value: "unknown" as Signal, note: "Not judged." },
    earning: { value: "unknown" as Signal, note: "No payment route recorded." },
  };

  const order: { stage: Stage; fact: { value: Signal; note: string } }[] = [
    { stage: STAGES[0]!, fact: { value: "yes", note: "It exists, and this Studio is the brief: the pages it has and the questions it answers." } },
    { stage: STAGES[1]!, fact: facts.built },
    { stage: STAGES[2]!, fact: facts.published },
    { stage: STAGES[3]!, fact: facts.measured },
    { stage: STAGES[4]!, fact: facts.answerable },
    { stage: STAGES[5]!, fact: facts.earning },
  ];

  const ladder = order.map((entry) => ({ stage: entry.stage, signal: entry.fact.value, note: entry.fact.note }));
  /* The stage a project is standing on is the last one it has *proved*, and a
     stage marked unknown stops the climb exactly as a no does. */
  const standing = ladder.reduce((reached, entry, index) => (entry.signal === "yes" ? index : reached), 0);
  const stage = STAGES[standing]!.id;

  const needs = NEEDS[site.id] ?? [];
  const next = needs.find((need) => need.when === "now") ?? needs[0];
  const signalWord = (signal: Signal): string => (signal === "yes" ? "done" : signal === "no" ? "not yet" : "not checked");
  const blocked = ladder.filter((entry) => entry.signal !== "yes").length;

  return {
    siteId: site.id,
    name: site.label,
    url: site.url,
    stage,
    ladder,
    needs,
    next: next ? `${next.label} — ${next.where}.` : "Nothing outstanding that this Studio knows about.",
    line: `${site.label}: ${STAGES[standing]!.label.toLowerCase()}, ${blocked} of ${ladder.length} stages ${signalWord(blocked === 1 ? "no" : "no")}; next ${next ? next.label.toLowerCase() : "nothing"}.`,
  };
}

/** The three properties first, in the order the Studio already ranks them. */
export function firstThree(sites: PlatformSite[] = PLATFORM_SITES): PlatformSite[] {
  const byId = new Map(sites.map((site) => [site.id, site]));
  return FIRST_THREE.map((id) => byId.get(id)).filter((site): site is PlatformSite => Boolean(site));
}

export function projectStates(sites: PlatformSite[] = PLATFORM_SITES): ProjectState[] {
  return firstThree(sites).map(stateOf);
}

/** One line for a header: which stage each one is on. */
export function whereLine(states: ProjectState[] = projectStates()): string {
  if (!states.length) return "No properties to place yet.";
  return states.map((state) => `${state.name.split(" — ")[0]} is ${STAGES.find((stage) => stage.id === state.stage)!.label.toLowerCase()}`).join(" · ") + ".";
}

/** Every "now" across the three, which is the order to work in. */
export function nowLane(states: ProjectState[] = projectStates()): { project: string; need: Need }[] {
  return states.flatMap((state) => state.needs.filter((need) => need.when === "now").map((need) => ({ project: state.name, need })));
}

export function buildStateAsMarkdown(states: ProjectState[] = projectStates()): string {
  const lines = ["# Where each project is", "", whereLine(states), ""];
  for (const state of states) {
    lines.push(`## ${state.name}`, "", state.url, "");
    for (const entry of state.ladder) {
      const mark = entry.signal === "yes" ? "✓" : entry.signal === "no" ? "✗" : "?";
      lines.push(`- ${mark} **${entry.stage.label}** — ${entry.note}`);
    }
    lines.push("", "**Next:**", "");
    for (const need of state.needs) lines.push(`- [${need.when}] ${need.label} — ${need.why} (${need.where})`);
    lines.push("");
  }
  return lines.join("\n");
}
