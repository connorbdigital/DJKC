/**
 * The Atlas: every project, process, pathway and blog brief in this Studio,
 * placed in one space you can fly through.
 *
 * The layout is deterministic — the same inputs always put a node in the same
 * place — because a space you cannot learn is a space you cannot use twice.
 * Nothing here imports three.js: this file is geometry and wording, so it can be
 * tested in node and drawn by the canvas, the DOM or a headset.
 */
import { BUILDER_STEPS } from "./processDoc.js";
import { CAPABILITIES, CATEGORIES, categoryInfo } from "./features.js";
import { PACKS, resolvePack } from "./packs.js";
import { BRIEFS } from "./atlasBriefs.js";
import { SITE_TEMPLATES, templateSections } from "./siteTemplates.js";
import { templatesFromRepos } from "./templatesFromRepos.js";
import { STUDIO_PAGES, pageAddress } from "./studioPages.js";
import { PLACES, STUDIO_DISTRICTS } from "./studioAtlas.js";
import { partsOf } from "./studioParts.js";
import { SITE_PACKS, SEVERITY_LABEL, STUDIO_ORIGIN } from "./sitePacks.js";
import { wallLayout } from "./rooms.js";
import type { AnythingApp } from "./anythingClient.js";
import { categoryOrder, classifyPart } from "./anythingCategories.js";
import { LINKS, LINK_GROUP_LABEL, TODOS, type Effort, type StudioTodo, type TodoState, type TodoWhere } from "./resources.js";

export type NodeKind =
  | "project"
  | "capability"
  | "step"
  | "pack"
  | "brief"
  | "site"
  | "app"
  | "todo"
  | "link"
  | "built"
  | "component"
  | "template"
  | "page"
  /* The Studio's own rooms and their parts: every tab is a room, and what is in
     it is a part, so neither is only reachable by knowing the tab already. */
  | "room"
  | "part";
export type District =
  | "library"
  | "pages"
  | "projects"
  | "builder"
  | "packs"
  | "content"
  | "gallery"
  | "anything"
  | "shelf"
  | "studio";

export interface AtlasNode {
  id: string;
  kind: NodeKind;
  district: District;
  label: string;
  /** One line, for hover and search results. */
  line: string;
  /** The detail panel: what this is, why it exists. */
  detail: string;
  /** Bullets for the panel — files, manual steps, facts. */
  bullets: string[];
  /** Named lists, for the nodes that have more than a paragraph to say. */
  sections?: { title: string; lines: string[] }[];
  /** Pages you can open: a project's own site, tab by tab. `group` sorts them. */
  pages?: { label: string; href: string; group?: string }[];
  /** What is inside an app: the modules anything.com reports. No hrefs — they are parts, not pages. */
  modules?: string[];
  /** The steps a buyer takes, in order, as real pages. Their pictures hang under the site. */
  funnel?: { label: string; url: string }[];
  /** What a project is made of, grouped: the parts inside it, not just its pages. */
  parts?: { group: string; label: string; note?: string }[];
  /** The numbers worth quoting about it, each with the day it was measured. */
  facts?: { label: string; value: string }[];
  /** The day this node's files last changed. Absent means nobody knows. */
  date?: string;
  /** For a todo: its place in the lane, 0 = first thing to do. */
  laneIndex?: number;
  position: [number, number, number];
  /** Node radius, so the renderer and the ray-picker agree. */
  size: number;
  /** Where clicking "open" should go, if anywhere. */
  href?: string;
  /** The node this one is a part of, so the panel can fly back up to it. */
  parent?: string;
  /**
   * The category a node belongs to, in words: the Studio district for a room or a
   * part, the district label for anything else that has one. The panel shows it and
   * the menu lists by it, so a part is never just a shape with a name.
   */
  category?: string;
}

/* --------------------------------------------------------------- the lane */

/**
 * The order todos stand in along the shelf's lane: what blocks everything first,
 * then the cheapest thing to do about it, then by area so two related jobs sit
 * together. A lane is a queue, and a queue with no order is a pile.
 */
const STATE_RANK: Record<TodoState, number> = { now: 0, next: 1, later: 2 };
const EFFORT_RANK: Record<Effort, number> = { S: 0, M: 1, L: 2 };

export function todoLane(todos: StudioTodo[] = TODOS): StudioTodo[] {
  return [...todos].sort(
    (a, b) =>
      STATE_RANK[a.state] - STATE_RANK[b.state] ||
      EFFORT_RANK[a.effort] - EFFORT_RANK[b.effort] ||
      a.where.localeCompare(b.where) ||
      a.title.localeCompare(b.title)
  );
}

export interface TodoFilter {
  state?: TodoState | "all";
  where?: TodoWhere | "all";
  effort?: Effort | "all";
}

/** The lane, narrowed. "all" is the default in every dimension. */
export function filterTodos(filter: TodoFilter = {}, todos: StudioTodo[] = TODOS): StudioTodo[] {
  return todoLane(todos).filter(
    (todo) =>
      (!filter.state || filter.state === "all" || todo.state === filter.state) &&
      (!filter.where || filter.where === "all" || todo.where === filter.where) &&
      (!filter.effort || filter.effort === "all" || todo.effort === filter.effort)
  );
}

/* -------------------------------------------------------------- the route */

/**
 * The shortest chain of edges between two nodes, or null when there is none.
 *
 * Edges are walked in both directions: `contains` reads one way in the data, but
 * "how do I get from this pack to that capability" reads either way in the asking.
 * A route that does not exist is said to not exist — inventing a hop would make
 * the space a diagram of what we wish were true.
 */
export function routeBetween(atlas: Atlas, fromId: string, toId: string): string[] | null {
  const known = new Set(atlas.nodes.map((node) => node.id));
  if (!known.has(fromId) || !known.has(toId)) return null;
  if (fromId === toId) return [fromId];

  const neighbours = new Map<string, string[]>();
  const link = (a: string, b: string) => {
    const list = neighbours.get(a) ?? [];
    if (!list.includes(b)) list.push(b);
    neighbours.set(a, list);
  };
  for (const edge of atlas.edges) {
    link(edge.from, edge.to);
    link(edge.to, edge.from);
  }

  const parent = new Map<string, string>();
  const seen = new Set([fromId]);
  let frontier = [fromId];
  while (frontier.length) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const other of neighbours.get(id) ?? []) {
        if (seen.has(other)) continue;
        seen.add(other);
        parent.set(other, id);
        if (other === toId) {
          const path = [toId];
          let cursor = toId;
          while (cursor !== fromId) {
            const step = parent.get(cursor);
            if (!step) return null;
            path.unshift(step);
            cursor = step;
          }
          return path;
        }
        next.push(other);
      }
    }
    frontier = next;
  }
  return null;
}

/* --------------------------------------------------------------- the clock */

/** Nodes whose files changed on or after a date (YYYY-MM-DD), newest first. */
export function nodesSince(atlas: Atlas, since: string): AtlasNode[] {
  return atlas.nodes
    .filter((node): node is AtlasNode & { date: string } => Boolean(node.date) && node.date! >= since)
    .sort((a, b) => (a.date === b.date ? a.label.localeCompare(b.label) : b.date.localeCompare(a.date)));
}

/** How many nodes carry a date at all — the honesty figure for the time panel. */
export function datedCount(atlas: Atlas): number {
  return atlas.nodes.filter((node) => Boolean(node.date)).length;
}

export interface AtlasEdge {
  from: string;
  to: string;
  kind: "installs" | "proves" | "contains";
}

export interface Atlas {
  nodes: AtlasNode[];
  edges: AtlasEdge[];
  districts: { id: District; label: string; blurb: string; centre: [number, number, number] }[];
}

/**
 * When each file last changed, from `npm run dates` (one `git log`, written to
 * `src/generated/dates.json`).
 *
 * The Atlas asks git for the date rather than a person, for the same reason the
 * shelf is typed data: a space that proves what is true cannot carry a number
 * somebody meant to update. A file git has never seen is absent, and absent is
 * **unknown** — never "today".
 */
/* Vite replaces this call at build time. A plain node process — the screenshot
   script — has no `import.meta.glob` at all, so the failure is caught and the
   answer is "nothing known", which the rest of the file already treats as unknown
   rather than today. */
let dateFiles: Record<string, Record<string, string>> = {};
try {
  dateFiles = import.meta.glob("./generated/dates.json", { eager: true, import: "default" }) as Record<
    string,
    Record<string, string>
  >;
} catch {
  dateFiles = {};
}
const DATES: Record<string, string> = dateFiles["./generated/dates.json"] ?? {};

/** The newest commit date among a list of paths, matched by exact path or by folder. */
export function latestDate(paths: string[]): string | undefined {
  let best: string | undefined;
  for (const [file, date] of Object.entries(DATES)) {
    for (const wanted of paths) {
      const folder = wanted.endsWith("/") ? wanted : `${wanted}/`;
      if (file === wanted || file.startsWith(folder)) {
        if (!best || date > best) best = date;
        break;
      }
    }
  }
  return best;
}

/**
 * The numbers the Atlas quotes, counted from the data it is drawn from.
 *
 * Nothing here is typed: a page added to the registry changes the figure the
 * panel prints, and a test fails if a count is written into this file as prose
 * again. Test totals are deliberately absent — CI is where a test count is true.
 */
const MEASURED = {
  pages: STUDIO_PAGES.length,
  templates: SITE_TEMPLATES.length,
  todos: TODOS.length,
  packs: PACKS.length,
  features: CAPABILITIES.length,
  categories: CATEGORIES.length,
  sites: SITE_PACKS.length,
};

const REPO_DOCS = "https://github.com/connorbdigital/DJKC/blob/main";

/**
 * The three projects this Studio has actually read.
 *
 * Each one carries `paths` — the folders and files it is made of — so the Atlas
 * can ask git how old it is instead of a person remembering to type a date, and
 * `facts` — the numbers worth quoting, each with the day it was measured. The
 * pages are grouped, because a project is not a list of links: it is a front
 * door, a price, an occasion, a booking, and a record of what was decided.
 */
export const PROJECTS = [
  {
    id: "project-djkc",
    label: "DJKC — the site",
    line: "The DJKC artist site on kaysie.sitebuildup.co.uk: a house DJ, live vocalist and producer in the North West. Prices, availability, a priced enquiry and a Stripe deposit.",
    detail:
      "The first project the Studio was built for: a single-page site with a priced enquiry form, a Stripe deposit, a booking desk and static pages generated for search. Its own site on its own subdomain — not the SiteBuildup agency site at the apex, which is a separate property with separate content.",
    bullets: ["React + Vite + Tailwind", "api/ on Vercel", "Never merges itself", "Owner: connorbdigital"],
    paths: ["src/", "api/", "scripts/", "tests/", "index.html"],
    parts: [
      { group: "The site", label: "index.html + App", note: "One page that has to book a DJ, not describe one" },
      { group: "The site", label: "build-static-pages.mts", note: "The search pages, generated from the same facts" },
      { group: "The site", label: "prices.html", note: "What a night costs, before the enquiry" },
      { group: "The diary", label: "availability.ts", note: "Which dates are already taken" },
      { group: "The diary", label: "bookings.ts", note: "The desk: an enquiry, priced, with a reply route" },
      { group: "The diary", label: "calendar.ts", note: "The ICS feed, with the clock taken from the caller" },
      { group: "The diary", label: "blocked.ts", note: "Dates deliberately closed, and why" },
      { group: "Money and answers", label: "deposit.ts", note: "Stripe, for holding a date" },
      { group: "Money and answers", label: "chat.ts", note: "The assistant, rate-limited" },
    ],

    facts: [
      { label: "Host", value: "kaysie.sitebuildup.co.uk" },
      { label: "Stack", value: "React + Vite + Tailwind, api/ on Vercel" },
      { label: "Pages", value: "Generated from one page registry, for search" },
      { label: "Money", value: "A priced enquiry, then a Stripe deposit" },
    ],
    href: "https://kaysie.sitebuildup.co.uk/",
    pages: [
      { label: "Home", href: "https://kaysie.sitebuildup.co.uk/", group: "The front door" },
      { label: "Prices", href: "https://kaysie.sitebuildup.co.uk/prices.html", group: "What it costs" },
      { label: "What a DJ costs", href: "https://kaysie.sitebuildup.co.uk/how-much-does-a-dj-cost.html", group: "What it costs" },
      { label: "Weddings", href: "https://kaysie.sitebuildup.co.uk/wedding-dj.html", group: "The occasions" },
      { label: "DJ hire Manchester", href: "https://kaysie.sitebuildup.co.uk/dj-hire-manchester.html", group: "The occasions" },
      { label: "Live dates", href: "https://kaysie.sitebuildup.co.uk/shows.html", group: "Getting booked" },
      { label: "Questions", href: "https://kaysie.sitebuildup.co.uk/faq.html", group: "Getting booked" },
      { label: "Where KC plays", href: "https://kaysie.sitebuildup.co.uk/coverage.html", group: "Getting booked" },
      { label: "About KC", href: "https://kaysie.sitebuildup.co.uk/about.html", group: "Getting booked" },
    ],
  },
  {
    id: "project-studio",
    label: "Studio — the builder",
    line: "Inventory, feature library, agent drafts, pull requests, merge gate.",
    detail:
      "The app you are standing in. Reads GitHub, knows the processes on their shelves, drafts a change into a branch, opens a PR, runs the checks, and refuses to merge its own work.",
    bullets: [
      `The estate: atlas.json, llms.txt, a sitemap and a robots file — ${MEASURED.sites} live sites, ${MEASURED.pages} pages`,
      "PROCESSES.md and docs/TODO.md generated from typed data",
      "Never merges",
      "This Atlas is part of it",
    ],
    paths: ["studio/src/", "studio/scripts/", "studio/PROCESSES.md"],
    parts: [
      { group: "The library", label: "features.ts", note: "Every process, its files and what it needs" },
      { group: "The library", label: "packs.ts", note: "Four pathways resolved in dependency order" },
      { group: "The library", label: "installer.ts", note: "What goes where, and what it refuses" },
      { group: "The library", label: "processDoc.ts", note: "PROCESSES.md, generated so it cannot drift" },
      { group: "The agent", label: "agent.ts", note: "Drafts files into a branch, and never merges" },
      { group: "The agent", label: "githubProxy.ts", note: "The guarded path to the API, with budgets" },
      { group: "The agent", label: "codeSearch.ts", note: "Text search across every repository" },
      { group: "The space", label: "atlas.ts", note: "Nodes, edges, the lane, routes and dates" },
      { group: "The space", label: "atlasEngine.ts", note: "The room: suns, wires, cards, holograms" },
      { group: "The space", label: "atlasSpace.ts", note: "One project's pages as stars and streams" },
      { group: "The space", label: "city.ts", note: "The same space as a city, for the entrance" },
      { group: "The shelf", label: "resources.ts", note: "Todos, links and keys as typed data" },
      { group: "The shelf", label: "docs/TODO.md", note: "Generated from the shelf, checked by a test" },
    ],

    facts: [
      { label: "Processes", value: `${MEASURED.features} on ${MEASURED.categories} shelves` },
      { label: "Pages here", value: `${MEASURED.pages}, including ${MEASURED.templates} template sites` },
      { label: "Own address", value: STUDIO_ORIGIN.replace("https://", "") },
      { label: "Rule", value: "It drafts and opens a PR; a person merges" },
      { label: "This space", value: "One node per project, process, brief, pack and todo" },
    ],
    href: STUDIO_ORIGIN,
    pages: [
      { label: "Projects", href: `${STUDIO_ORIGIN}/#tab=projects`, group: "Build" },
      { label: "Packs", href: `${STUDIO_ORIGIN}/#tab=packs`, group: "Build" },
      { label: "Feature library", href: `${STUDIO_ORIGIN}/#tab=features`, group: "Build" },
      { label: "Search", href: `${STUDIO_ORIGIN}/#tab=search`, group: "Ask and read" },
      { label: "Agent", href: `${STUDIO_ORIGIN}/#tab=draft`, group: "Ask and read" },
      { label: "Anything", href: `${STUDIO_ORIGIN}/#tab=anything`, group: "Ask and read" },
      { label: "Shelf", href: `${STUDIO_ORIGIN}/#tab=resources`, group: "Look around" },
      { label: "Atlas (3D)", href: `${STUDIO_ORIGIN}/#tab=atlas`, group: "Look around" },
    ],
  },
  {
    id: "project-commerce",
    label: "Commerce — the shop",
    line: "Hearth & Grain: a full catalogue, a static build and the commission maths.",
    detail:
      "A storefront framework and a working shop: money as integers, a product validator, a search box that cannot dead-end, a page per product and per department, and the affiliate rates as typed data. It can also import a supplier file, price it off the UK market, refuse the lines that cannot work, and take a delivery promise from whichever warehouse the product ships from.",
    bullets: [
      "A page per product and per department, built from a CSV",
      "Product + Offer + FAQPage schema",
      "No payment provider, and it says so",
    ],
    paths: ["commerce/src/", "commerce/catalogue/", "commerce/scripts/"],
    parts: [
      { group: "Money", label: "money.ts", note: "Integer pence, VAT inside the price, one formatter" },
      { group: "Money", label: "margin.ts", note: "VAT, card fee, carriage, returns — and the profit that survives" },
      { group: "Money", label: "cart.ts", note: "Discounts and delivery, worked out in one place" },
      { group: "Money", label: "checkout.ts", note: "The basket priced on the server, guest-first" },
      { group: "Catalogue", label: "catalog.ts", note: "Product and variant model, plus the validator" },
      { group: "Catalogue", label: "importProducts.ts", note: "Supplier column maps and per-row repairs" },
      { group: "Catalogue", label: "aliExpressImport.ts", note: "Prices a supplier file off the UK market, or refuses it" },
      { group: "Catalogue", label: "search.ts", note: "Typo-tolerant, and it cannot dead-end" },
      { group: "Pages", label: "build-site.mts", note: "CSV → 64 static pages with schema, feed, sitemap" },
      { group: "Pages", label: "siteModel.ts", note: "The delivery promise, key facts and page titles" },
      { group: "Pages", label: "editorial.ts", note: "Original copy per SKU — the build refuses a line without it" },
      { group: "Sourcing", label: "lanes.ts", note: "UK, EU, US, China: windows, customs, returns addresses" },
      { group: "Sourcing", label: "SUPPLIERS.md + COMMISSION.md", note: "Where stock comes from, and what the money is" },
    ],

    facts: [
      { label: "Host", value: "ecommerce-two-psi-13.vercel.app" },
      { label: "Catalogue", value: "A page per product and per department" },
      { label: "Sourcing", value: "UK, EU, US and China lanes; price from the UK market" },
      { label: "Not built", value: "No payment provider, and it says so" },
    ],
    href: "https://ecommerce-two-psi-13.vercel.app/",
    pages: [
      { label: "The shop", href: "https://ecommerce-two-psi-13.vercel.app/", group: "The shop" },
      { label: "Where it ships from", href: "https://ecommerce-two-psi-13.vercel.app/pages/where-it-ships-from.html", group: "The shop" },
      { label: "The framework (README)", href: `${REPO_DOCS}/commerce/README.md`, group: "How it is built" },
      { label: "What's missing (GAPS.md)", href: `${REPO_DOCS}/commerce/GAPS.md`, group: "How it is built" },
      { label: "Commission maths", href: `${REPO_DOCS}/commerce/COMMISSION.md`, group: "What the money is" },
      { label: "Where stock comes from", href: `${REPO_DOCS}/commerce/SUPPLIERS.md`, group: "What the money is" },
      { label: "Importing from AliExpress", href: `${REPO_DOCS}/docs/aliexpress-import-runbook.md`, group: "What the money is" },
      { label: "The long-run plan", href: `${REPO_DOCS}/docs/aliexpress-to-stock-plan.md`, group: "What the money is" },
      { label: "Supplier research", href: `${REPO_DOCS}/docs/supplier-sourcing-2026-11-20.md`, group: "What the money is" },
      { label: "The todo", href: `${REPO_DOCS}/docs/TODO.md`, group: "The record" },
    ],
  },
  {
    id: "project-crm",
    label: "The CRM — Wigan Leads",
    line: "A small CRM for ringing businesses: leads, notes, site audits and market data, with a call-result webhook for an automated agent to post outcomes into.",
    detail:
      "Built for outreach, not for show: a lead list, a place to write what was said, the audits already done on each prospect, and the market data behind the pitch. The data is not in this repository — 118 real names and phone numbers were committed once, in public, and taken out again; it now arrives at deploy time from a private store, and a guard fails any push that tries to put it back.",
    bullets: ["Static page, no framework", "Data injected at deploy time", "Lead data never committed", "Owner: connorbdigital"],
    paths: ["crm/"],
    parts: [
      { group: "The desk", label: "index.html", note: "Dashboard, Leads & Notes, Site Audits, Market Data" },
      { group: "The desk", label: "app.b64.js", note: "The app, packed into one file" },
      { group: "The desk", label: "shim.b64.js", note: "Joins the six data parts and inflates them" },
      { group: "The desk", label: "style.css", note: "The look, in one sheet" },
      { group: "The line", label: "/api/call-result", note: "Where an agent posts what was said on a call" },
      { group: "The line", label: "TPS/CTPS screening", note: "Applied before every campaign, not after" },
      { group: "The boundary", label: "crm/data1–6.js", note: "Not in the repository: private store, injected at build" },
      { group: "The boundary", label: "crm/README.md", note: "Why the data is not here, and where it belongs" },
      { group: "The boundary", label: ".github/workflows/guard.yml", note: "Fails a push that puts it back" },
    ],
    facts: [
      { label: "Leads", value: "118 records, private" },
      { label: "Deploys from", value: "crm/ in this repository" },
      { label: "Data", value: "injected, never committed" },
    ],
    href: "https://crm-connorbdigital.vercel.app",
    pages: [
      { group: "The desk", label: "The app", href: "https://crm-connorbdigital.vercel.app", note: "Behind Vercel's own login, not a password of ours" },
      { group: "The desk", label: "The folder", href: "https://github.com/connorbdigital/DJKC/tree/main/crm", note: "What is in the repository, and what is not" },
      { group: "The boundary", label: "Why the data is not here", href: "https://github.com/connorbdigital/DJKC/blob/main/crm/README.md", note: "The private store, and how the data gets in" },
      { group: "The boundary", label: "The guard", href: "https://github.com/connorbdigital/DJKC/blob/main/.github/workflows/guard.yml", note: "The check that fails a push which puts the data back" },
      { group: "The boundary", label: "The guard's runs", href: "https://github.com/connorbdigital/DJKC/actions/workflows/guard.yml", note: "Every push it has looked at" },
    ],
  },
  {
    /* The property the client work sells from. It is not the DJKC artist site on
       kaysie.sitebuildup.co.uk — that is a subdomain with its own audit — and it is
       not in this repository: it is an Anything project published to the apex, so
       its space is built from its live pages and from what the audit read there. */
    id: "project-sitebuildup",
    label: "SiteBuildup — the agency site",
    line: "The agency site at sitebuildup.co.uk: 15 services, 37 tiers, every page in the export listed (public routes, the posts, and the areas behind sign-in), published from an Anything project called “digital solutions agency”. The export is in this repository now, at sitebuildup/app/.",
    detail:
      "The property the client work sells from. The Anything export arrived on 22 December and is in this repository at sitebuildup/app/ — a Next.js app with 15 services, 37 fixed-price tiers, every page in the export listed (public routes, the posts, and the areas behind sign-in), published from an Anything project called 'digital solutions agency'. Since the export landed: one canonical price list (priceList.ts) now feeds every card, page and schema, guarded by check-prices.mjs; invented case studies and ratings are gone, and check-proof.mjs fails the build if one returns; robots.txt, sitemap.xml (71 URLs) and llms.txt are generated from one route table; Stripe and PayPal sales record into payment_records; and the database has been restored into Supabase with the Better Auth migration applied, so migrated users keep their logins. The new build is live on Vercel. What remains is the owner's side of the fence: paste DATABASE_URL into Vercel, flip the Cloudflare DNS records to Vercel (the apex still resolves to the old host), then submit the sitemap in Search Console and Bing.",
    bullets: [
      "Anything project 'digital solutions agency' — the export is in this repository at sitebuildup/app/",
      "15 services, 37 tiers, every export page listed; one canonical price list, guarded by check-prices.mjs",
      "Live on Vercel as sitebuildup.vercel.app; the apex still points at the old host until the DNS flip",
      "Database restored into Supabase (38 tables) with the Better Auth migration applied",
      "Invented proof removed site-wide; check-proof.mjs fails the build if it returns",
      "Audit: docs/sitebuildup-apex-audit-2026-11-20.md · Handover: sitebuildup/APP.md",
      "Off-site profiles drafted — Google, Clutch, Trustpilot, LinkedIn and the directories; copy in APP.md, profiles to claim",
    ],
    /* The site itself lives on Anything; what lives here is the handover — the kit
       that produces the files the audit's brief asks for. So the folder is real and
       the project is dated from it, rather than pretending the live code is in the
       repository. */
    paths: ["sitebuildup/app/", "sitebuildup/", "studio/src/sitebuildupKit.ts"],
    parts: [
      { group: "The front door", label: "Hero", note: "Headline, the strategy-call and bundle CTAs, the guarantee line and the fact strip" },
      { group: "The front door", label: "Services grid", note: "All 15 services as cards, each linking to its page and its prices" },
      { group: "The front door", label: "Process", note: "The steps from first call to launch, in the open" },
      { group: "The front door", label: "Featured work", note: "Says plainly there are no case studies yet — nothing invented" },
      { group: "The front door", label: "ROI calculator", note: "Sliders that estimate the return on a website investment" },
      { group: "The front door", label: "Why not a freelancer", note: "The comparison table: SiteBuildUp against a freelancer and a big agency" },
      { group: "The front door", label: "Pricing on the home page", note: "Five service tabs plus the bundles, all read from the one price list" },
      { group: "The front door", label: "Blog rail", note: "The newest of the 32 posts, on the home page itself" },
      { group: "The front door", label: "FAQ", note: "The questions buyers actually ask, answered in the open" },
      { group: "The front door", label: "Contact", note: "The form, plus phone, email and WhatsApp — hello@sitebuildup.co.uk" },
      { group: "On every page", label: "Header + mobile menu", note: "Fixed header: full nav on desktop, hamburger menu under lg" },
      { group: "On every page", label: "Footer", note: "The whole-site footer with every service linked" },
      { group: "On every page", label: "UnifiedChat", note: "AI answers from the site's own content, human handover in the same window" },
      { group: "On every page", label: "WhatsApp widget", note: "Attention bubble and chat panel with a name-and-message form" },
      { group: "On every page", label: "Bundle Builder popout", note: "Slide-in mini builder; hands the selection to booking in the URL" },
      { group: "On every page", label: "Guarantee badge", note: "Floating late-delivery guarantee card, desktop only" },
      { group: "On every page", label: "Cookie banner", note: "Consent banner with a preferences modal" },
      { group: "On every page", label: "Exit-intent newsletter", note: "Newsletter modal on exit intent" },
      { group: "On every page", label: "Client providers", note: "Query client, locale, header, footer, search and WhatsApp around every page" },
      { group: "What it sells", label: "/services", note: "All 15 services and their tiers — the shop window" },
      { group: "What it sells", label: "/services/website-design", note: "Websites from £795: starter, business and custom tiers" },
      { group: "What it sells", label: "/services/e-commerce", note: "Stores from £1,995, with the shop machinery explained" },
      { group: "What it sells", label: "/services/mobile-apps", note: "Apps from £1,595, iOS and Android" },
      { group: "What it sells", label: "/services/ai-automation", note: "AI chatbots and automation from £395" },
      { group: "What it sells", label: "/services/business-automation", note: "Automations between the tools a business already pays for" },
      { group: "What it sells", label: "/services/seo-marketing", note: "SEO and marketing, priced in the open" },
      { group: "What it sells", label: "/services/answer-engine-optimisation", note: "Getting cited by AI answers, from £395" },
      { group: "What it sells", label: "/services/generative-engine-optimisation", note: "Getting quoted across generative engines" },
      { group: "What it sells", label: "/services/backend-development", note: "APIs, databases and auth, from £795" },
      { group: "What it sells", label: "/services/frontend-development", note: "Fast, accessible interfaces from £595" },
      { group: "What it sells", label: "/services/booking-systems", note: "Calendars, reminders and payments in one flow, from £395" },
      { group: "What it sells", label: "/services/crm-setup", note: "Pipelines and automations from £555" },
      { group: "What it sells", label: "/services/membership-portals", note: "Member areas with tiers and billing from £1,195" },
      { group: "What it sells", label: "/services/design-services", note: "Brand and web design from £315" },
      { group: "What it sells", label: "/services/hosting-support", note: "Hosting and support from £20, quoted in writing" },
      { group: "What it sells", label: "/pricing", note: "The whole price list on one page, derived from the catalogue" },
      { group: "What it sells", label: "/quote-calculator", note: "A quote from a few questions, without a call" },
      { group: "What it sells", label: "/comparison", note: "How the routes to a website actually compare" },
      { group: "What it sells", label: "/bundle-builder", note: "Pick the parts, watch the saving land — what an agency sells" },
      { group: "What it sells", label: "/demo", note: "Sample builds you can click through" },
      { group: "How it works", label: "Bundle discounts", note: "Premade bundles plus pick-your-own; savings computed from the canonical tiers" },
      { group: "How it works", label: "Payments recording", note: "Stripe webhooks and PayPal captures write payment_records; guest buyers get an account and a receipt" },
      { group: "How it works", label: "Multi-currency display", note: "GBP in the data; visitors see an indicative conversion in their own currency" },
      { group: "How it works", label: "Accounts (Better Auth)", note: "Email and password accounts on Supabase Postgres; migrated users keep their passwords" },
      { group: "How it works", label: "Consultation booking", note: "The free-call form writes consultation_bookings; bundle selections arrive in the URL" },
      { group: "How it works", label: "Live chat store", note: "Sessions and messages in the database, polled by the widget" },
      { group: "How it works", label: "Email (Resend)", note: "Confirmations and receipts; the keys live in Vercel env, never in code" },
      { group: "How it works", label: "Generated crawler files", note: "robots.txt, sitemap.xml (71 URLs) and llms.txt from the one route table" },
      { group: "How it works", label: "Service schema", note: "Offer and FAQ JSON-LD generated per service page from the same catalogue" },
      { group: "How it works", label: "Search verification", note: "Google and Bing tags render only when their env values are set" },
      { group: "The writing", label: "/blog", note: "32 posts, newest first — the publication the SEO pages quote" },
      { group: "The record", label: "One identity", note: "One name, one email, one phone, one address everywhere" },
      { group: "The record", label: "Legal pages", note: "Privacy, terms and cookies written from the one config — no bracketed placeholders" },
      { group: "The record", label: "Trust signals", note: "No invented clients, quotes or ratings; check-proof.mjs fails the build if one returns" },
      { group: "The source", label: "priceList.ts — the one price list", note: "15 services, 37 tiers; everything else derives from this file" },
      { group: "The source", label: "masterServices.ts", note: "Catalogue copy, icons and timelines the adapter merges with the prices" },
      { group: "The source", label: "allServicesPricing.ts", note: "The derived adapter: a second hand-kept list cannot drift back in" },
      { group: "The source", label: "business.ts — one identity", note: "Name, email, phone, address and the verifiable facts, typed once" },
      { group: "The source", label: "siteRoutes.ts + siteFiles.ts", note: "the public routes with priorities; the crawler files are functions of this table" },
      { group: "The source", label: "check-prices.mjs + check-proof.mjs", note: "The build guards: one price list, no invented proof" },
      { group: "The source", label: "db/after-restore migrations", note: "001 copies V1 logins into Better Auth tables; 002 gives new sign-ups their rows" },
      { group: "The source", label: "layout.tsx", note: "The viewport export, theme tokens, fonts and the site-wide widgets" },
      { group: "The source", label: "APP.md", note: "The handover: go-live links, account steps, the database restore and the off-site profile pack" },
      { group: "The kit", label: "sitebuildup/src/data/business.ts", note: "One identity, one price list: every price on the site renders from it" },
      { group: "The kit", label: "sitebuildup/src/data/routes.ts", note: "The kit's route table, each with its own title and description" },
      { group: "The kit", label: "sitebuildup/src/data/legal.ts", note: "Privacy, terms and cookies written from the config, no brackets" },
      { group: "The kit", label: "sitebuildup/robots.txt · sitemap.xml · llms.txt", note: "The crawler files as the kit writes them; the app generates its own" },
      { group: "Reviews & directories", label: "Google Business Profile", note: "Where local search and Google reviews happen; copy ready in APP.md, profile to claim" },
      { group: "Reviews & directories", label: "Clutch", note: "The agency directory buyers trust; reviews verified by client interview. Free Basic listing" },
      { group: "Reviews & directories", label: "Trustpilot", note: "UK star ratings in search results; claim the domain, then invite reviews" },
      { group: "Reviews & directories", label: "LinkedIn", note: "Company page completed from the same facts; already linked in the site schema" },
      { group: "Reviews & directories", label: "GoodFirms", note: "Vetted agency directory; free listing, roughly a quarter of applicants accepted" },
      { group: "Reviews & directories", label: "DesignRush", note: "Vetted directory with ranked lists; free listing, paid visibility optional" },
      { group: "Reviews & directories", label: "Sortlist", note: "European agency marketplace — where agencies went after UpCity shut down in 2025" },
      { group: "Reviews & directories", label: "The Manifest", note: "Clutch's sister directory; usually follows the Clutch profile" },
      { group: "Reviews & directories", label: "Yell", note: "UK local directory; keeps name, address and phone consistent for local search" },
      { group: "Reviews & directories", label: "Review-request email", note: "The ask template in APP.md: honest words, no incentives, one ask per finished project" },
    ],
    facts: [
      { label: "Host", value: "sitebuildup.co.uk (apex; live build currently on sitebuildup.vercel.app until DNS flips)" },
      { label: "Built on", value: "Anything — the 'digital solutions agency' project, exported into this repository" },
      { label: "Audit", value: "34/100, read 20 Nov 2026; its findings are fixed in the export — the DNS flip is the remaining step" },
      { label: "Crawler files", value: "robots.txt, sitemap.xml (71 URLs) and llms.txt serve, generated from the one route table" },
      { label: "Prices", value: "15 services, 37 tiers, from £20 (the hosting tier); one list: priceList.ts, checked at build" },
      { label: "Database", value: "Supabase Postgres (eu-west-2): 38 tables restored Dec 2026, Better Auth migration applied; DATABASE_URL sits in Vercel env" },
      { label: "Source", value: "sitebuildup/app/ — the Anything export, in this repository; handover in sitebuildup/APP.md" },
      { label: "Address", value: "71-75 Shelton Street, Covent Garden, London WC2H 9JQ (from the export)" },
    ],
    href: "https://sitebuildup.co.uk/",
    /* The plate is shot from the live Vercel build until the apex DNS points at Vercel;
       after the flip, drop this and the renderer (or our own shot) takes the apex. */
    shotUrl: "https://sitebuildup.vercel.app/",
    pages: [
      { label: "Home", href: "https://sitebuildup.co.uk/", group: "The front door" },
      { label: "Services", href: "https://sitebuildup.co.uk/services", group: "The front door" },
      { label: "Book a consultation", href: "https://sitebuildup.co.uk/book-consultation", group: "The front door" },
      { label: "Demo", href: "https://sitebuildup.co.uk/demo", group: "The front door" },
      { label: "SEO and marketing", href: "https://sitebuildup.co.uk/services/seo-marketing", group: "What it sells" },
      { label: "Website design", href: "https://sitebuildup.co.uk/services/website-design", group: "What it sells" },
      { label: "E-commerce", href: "https://sitebuildup.co.uk/services/e-commerce", group: "What it sells" },
      { label: "Mobile apps", href: "https://sitebuildup.co.uk/services/mobile-apps", group: "What it sells" },
      { label: "AI automation", href: "https://sitebuildup.co.uk/services/ai-automation", group: "What it sells" },
      { label: "Business automation", href: "https://sitebuildup.co.uk/services/business-automation", group: "What it sells" },
      { label: "Answer engine optimisation", href: "https://sitebuildup.co.uk/services/answer-engine-optimisation", group: "What it sells" },
      { label: "Generative engine optimisation", href: "https://sitebuildup.co.uk/services/generative-engine-optimisation", group: "What it sells" },
      { label: "Backend development", href: "https://sitebuildup.co.uk/services/backend-development", group: "What it sells" },
      { label: "Frontend development", href: "https://sitebuildup.co.uk/services/frontend-development", group: "What it sells" },
      { label: "Booking systems", href: "https://sitebuildup.co.uk/services/booking-systems", group: "What it sells" },
      { label: "CRM setup", href: "https://sitebuildup.co.uk/services/crm-setup", group: "What it sells" },
      { label: "Membership portals", href: "https://sitebuildup.co.uk/services/membership-portals", group: "What it sells" },
      { label: "Design services", href: "https://sitebuildup.co.uk/services/design-services", group: "What it sells" },
      { label: "Hosting and support", href: "https://sitebuildup.co.uk/services/hosting-support", group: "What it sells" },
      { label: "Pricing", href: "https://sitebuildup.co.uk/pricing", group: "What it costs" },
      { label: "Quote calculator", href: "https://sitebuildup.co.uk/quote-calculator", group: "What it costs" },
      { label: "Comparison", href: "https://sitebuildup.co.uk/comparison", group: "What it costs" },
      { label: "Bundle builder", href: "https://sitebuildup.co.uk/bundle-builder", group: "What it costs" },
      { label: "About", href: "https://sitebuildup.co.uk/about", group: "Who says it" },
      { label: "Team", href: "https://sitebuildup.co.uk/team", group: "Who says it" },
      { label: "Contact", href: "https://sitebuildup.co.uk/contact", group: "Who says it" },
      { label: "Blog", href: "https://sitebuildup.co.uk/blog", group: "The writing" },
      { label: "The SEO guide", href: "https://sitebuildup.co.uk/blog/seo-guide-uk-2026", group: "The writing" },
      { label: "Privacy", href: "https://sitebuildup.co.uk/privacy", group: "The small print" },
      { label: "Terms", href: "https://sitebuildup.co.uk/terms", group: "The small print" },
      { label: "Cookies", href: "https://sitebuildup.co.uk/cookies", group: "The small print" },
      { label: "The audit (apex)", href: `${REPO_DOCS}/docs/sitebuildup-apex-audit-2026-11-20.md`, group: "The record" },
      { label: "SEO, AEO and GEO", href: `${REPO_DOCS}/docs/sitebuildup-seo-aeo-geo-2026-11-20.md`, group: "The record" },
      { label: "What it needs to get clients", href: `${REPO_DOCS}/docs/sitebuildup-clients-2026-11-20.md`, group: "The record" },
      { label: "The prompt to Anything", href: `${REPO_DOCS}/docs/anything-prompt-digital-solutions-agency.md`, group: "The record" },
      { label: "The kit, written down", href: `${REPO_DOCS}/docs/SITEBUILDUP-KIT.md`, group: "The kit" },
      { label: "robots.txt", href: "https://sitebuildup.co.uk/robots.txt", group: "The kit" },
      { label: "sitemap.xml", href: "https://sitebuildup.co.uk/sitemap.xml", group: "The kit" },
      { label: "llms.txt", href: "https://sitebuildup.co.uk/llms.txt", group: "The kit" },
      { label: "Accessibility", href: "https://sitebuildup.co.uk/accessibility", group: "The small print" },
      { label: "Account logout", href: "https://sitebuildup.co.uk/account/logout", group: "Behind sign-in" },
      { label: "Account signin", href: "https://sitebuildup.co.uk/account/signin", group: "Behind sign-in" },
      { label: "Account signup", href: "https://sitebuildup.co.uk/account/signup", group: "Behind sign-in" },
      { label: "Admin blog", href: "https://sitebuildup.co.uk/admin/blog", group: "Behind sign-in" },
      { label: "Admin bookings", href: "https://sitebuildup.co.uk/admin/bookings", group: "Behind sign-in" },
      { label: "Admin chat dashboard", href: "https://sitebuildup.co.uk/admin/chat-dashboard", group: "Behind sign-in" },
      { label: "Admin invoices", href: "https://sitebuildup.co.uk/admin/invoices", group: "Behind sign-in" },
      { label: "Admin leads", href: "https://sitebuildup.co.uk/admin/leads", group: "Behind sign-in" },
      { label: "Admin live chat", href: "https://sitebuildup.co.uk/admin/live-chat", group: "Behind sign-in" },
      { label: "Admin", href: "https://sitebuildup.co.uk/admin", group: "Behind sign-in" },
      { label: "Admin projects", href: "https://sitebuildup.co.uk/admin/projects", group: "Behind sign-in" },
      { label: "Admin reviews", href: "https://sitebuildup.co.uk/admin/reviews", group: "Behind sign-in" },
      { label: "AI tools", href: "https://sitebuildup.co.uk/ai-tools", group: "More pages" },
      { label: "Analytics enhanced", href: "https://sitebuildup.co.uk/analytics/enhanced", group: "More pages" },
      { label: "Analytics", href: "https://sitebuildup.co.uk/analytics", group: "More pages" },
      { label: "App", href: "https://sitebuildup.co.uk/app", group: "More pages" },
      { label: "Blog AI automation cost uk 2026", href: "https://sitebuildup.co.uk/blog/ai-automation-cost-uk-2026", group: "The writing" },
      { label: "Blog AI automation guide uk 2026", href: "https://sitebuildup.co.uk/blog/ai-automation-guide-uk-2026", group: "The writing" },
      { label: "Blog AI automation tools 2025", href: "https://sitebuildup.co.uk/blog/ai-automation-tools-2025", group: "The writing" },
      { label: "Blog AI search visibility guide 2026", href: "https://sitebuildup.co.uk/blog/ai-search-visibility-guide-2026", group: "The writing" },
      { label: "Blog business automation cost uk 2026", href: "https://sitebuildup.co.uk/blog/business-automation-cost-uk-2026", group: "The writing" },
      { label: "Blog content strategy guide 2026", href: "https://sitebuildup.co.uk/blog/content-strategy-guide-2026", group: "The writing" },
      { label: "Blog conversion rate optimisation guide 2026", href: "https://sitebuildup.co.uk/blog/conversion-rate-optimisation-guide-2026", group: "The writing" },
      { label: "Blog ecommerce guide uk 2026", href: "https://sitebuildup.co.uk/blog/ecommerce-guide-uk-2026", group: "The writing" },
      { label: "Blog ecommerce website cost uk 2026", href: "https://sitebuildup.co.uk/blog/ecommerce-website-cost-uk-2026", group: "The writing" },
      { label: "Blog future of web development 2025 beyond", href: "https://sitebuildup.co.uk/blog/future-of-web-development-2025-beyond", group: "The writing" },
      { label: "Blog how much does custom website cost uk 2025", href: "https://sitebuildup.co.uk/blog/how-much-does-custom-website-cost-uk-2025", group: "The writing" },
      { label: "Blog how to build a website step by step 2026", href: "https://sitebuildup.co.uk/blog/how-to-build-a-website-step-by-step-2026", group: "The writing" },
      { label: "Blog increase website conversion rate 2025", href: "https://sitebuildup.co.uk/blog/increase-website-conversion-rate-2025", group: "The writing" },
      { label: "Blog local SEO guide uk 2026", href: "https://sitebuildup.co.uk/blog/local-seo-guide-uk-2026", group: "The writing" },
      { label: "Blog mobile app development cost uk 2026", href: "https://sitebuildup.co.uk/blog/mobile-app-development-cost-uk-2026", group: "The writing" },
      { label: "Blog mobile app guide uk 2026", href: "https://sitebuildup.co.uk/blog/mobile-app-guide-uk-2026", group: "The writing" },
      { label: "Blog mobile app vs web app 2025", href: "https://sitebuildup.co.uk/blog/mobile-app-vs-web-app-2025", group: "The writing" },
      { label: "Blog page speed optimisation guide 2026", href: "https://sitebuildup.co.uk/blog/page-speed-optimisation-guide-2026", group: "The writing" },
      { label: "Blog react native vs flutter 2026", href: "https://sitebuildup.co.uk/blog/react-native-vs-flutter-2026", group: "The writing" },
      { label: "Blog react vs nextjs guide", href: "https://sitebuildup.co.uk/blog/react-vs-nextjs-guide", group: "The writing" },
      { label: "Blog schema markup guide 2026", href: "https://sitebuildup.co.uk/blog/schema-markup-guide-2026", group: "The writing" },
      { label: "Blog secure web authentication", href: "https://sitebuildup.co.uk/blog/secure-web-authentication", group: "The writing" },
      { label: "Blog SEO mistakes killing your rankings 2025", href: "https://sitebuildup.co.uk/blog/seo-mistakes-killing-your-rankings-2025", group: "The writing" },
      { label: "Blog SEO services cost uk 2026", href: "https://sitebuildup.co.uk/blog/seo-services-cost-uk-2026", group: "The writing" },
      { label: "Blog stripe vs paypal 2026", href: "https://sitebuildup.co.uk/blog/stripe-vs-paypal-2026", group: "The writing" },
      { label: "Blog technical SEO guide 2026", href: "https://sitebuildup.co.uk/blog/technical-seo-guide-2026", group: "The writing" },
      { label: "Blog techstart AI case study", href: "https://sitebuildup.co.uk/blog/techstart-ai-case-study", group: "The writing" },
      { label: "Blog web accessibility wcag 2026", href: "https://sitebuildup.co.uk/blog/web-accessibility-wcag-2026", group: "The writing" },
      { label: "Blog website analytics guide 2026", href: "https://sitebuildup.co.uk/blog/website-analytics-guide-2026", group: "The writing" },
      { label: "Blog website design cost uk 2026", href: "https://sitebuildup.co.uk/blog/website-design-cost-uk-2026", group: "The writing" },
      { label: "Blog why your business needs AI automation 2025", href: "https://sitebuildup.co.uk/blog/why-your-business-needs-ai-automation-2025", group: "The writing" },
      { label: "Careers", href: "https://sitebuildup.co.uk/careers", group: "More pages" },
      { label: "Client portal", href: "https://sitebuildup.co.uk/client-portal", group: "More pages" },
      { label: "Client portal projects id", href: "https://sitebuildup.co.uk/client-portal/projects/[id]", group: "More pages" },
      { label: "Competitor checker", href: "https://sitebuildup.co.uk/competitor-checker", group: "More pages" },
      { label: "Contracts sign", href: "https://sitebuildup.co.uk/contracts/sign", group: "More pages" },
      { label: "Customer journey", href: "https://sitebuildup.co.uk/customer-journey", group: "More pages" },
      { label: "Files", href: "https://sitebuildup.co.uk/files", group: "More pages" },
      { label: "Hero examples agency proof", href: "https://sitebuildup.co.uk/hero-examples/agency-proof", group: "More pages" },
      { label: "Hero examples demo", href: "https://sitebuildup.co.uk/hero-examples/demo", group: "More pages" },
      { label: "Hero examples", href: "https://sitebuildup.co.uk/hero-examples", group: "More pages" },
      { label: "Hero examples personalisation", href: "https://sitebuildup.co.uk/hero-examples/personalisation", group: "More pages" },
      { label: "Hero examples results", href: "https://sitebuildup.co.uk/hero-examples/results", group: "More pages" },
      { label: "Hero examples scroll story", href: "https://sitebuildup.co.uk/hero-examples/scroll-story", group: "More pages" },
      { label: "Hero examples social proof wall", href: "https://sitebuildup.co.uk/hero-examples/social-proof-wall", group: "More pages" },
      { label: "Hero examples video bg", href: "https://sitebuildup.co.uk/hero-examples/video-bg", group: "More pages" },
      { label: "Industries", href: "https://sitebuildup.co.uk/industries", group: "More pages" },
      { label: "Landing", href: "https://sitebuildup.co.uk/landing", group: "More pages" },
      { label: "Messages", href: "https://sitebuildup.co.uk/messages", group: "More pages" },
      { label: "Mobile", href: "https://sitebuildup.co.uk/mobile", group: "More pages" },
      { label: "Mobile check", href: "https://sitebuildup.co.uk/mobile-check", group: "More pages" },
      { label: "Notifications", href: "https://sitebuildup.co.uk/notifications", group: "More pages" },
      { label: "Offline", href: "https://sitebuildup.co.uk/offline", group: "More pages" },
      { label: "Pathways check", href: "https://sitebuildup.co.uk/pathways-check", group: "More pages" },
      { label: "Payment success", href: "https://sitebuildup.co.uk/payment-success", group: "More pages" },
      { label: "Performance dashboard", href: "https://sitebuildup.co.uk/performance-dashboard", group: "More pages" },
      { label: "Portfolio slug", href: "https://sitebuildup.co.uk/portfolio/[slug]", group: "More pages" },
      { label: "Portfolio", href: "https://sitebuildup.co.uk/portfolio", group: "More pages" },
      { label: "Price comparison", href: "https://sitebuildup.co.uk/price-comparison", group: "More pages" },
      { label: "Pricing pdf", href: "https://sitebuildup.co.uk/pricing-pdf", group: "More pages" },
      { label: "Projects", href: "https://sitebuildup.co.uk/projects", group: "More pages" },
      { label: "Proposals token", href: "https://sitebuildup.co.uk/proposals/[token]", group: "More pages" },
      { label: "Pwa status", href: "https://sitebuildup.co.uk/pwa-status", group: "More pages" },
      { label: "Referrals", href: "https://sitebuildup.co.uk/referrals", group: "More pages" },
      { label: "Resources", href: "https://sitebuildup.co.uk/resources", group: "More pages" },
      { label: "Reviews submit", href: "https://sitebuildup.co.uk/reviews/submit", group: "More pages" },
      { label: "SEO strategy", href: "https://sitebuildup.co.uk/seo-strategy", group: "More pages" },
      { label: "Subscription", href: "https://sitebuildup.co.uk/subscription", group: "More pages" },
      { label: "Teams", href: "https://sitebuildup.co.uk/teams", group: "More pages" },
      { label: "Technology", href: "https://sitebuildup.co.uk/technology", group: "More pages" },
      { label: "Test", href: "https://sitebuildup.co.uk/test", group: "More pages" },
      { label: "Test stripe", href: "https://sitebuildup.co.uk/test-stripe", group: "More pages" },
      { label: "Google Business Profile", href: "https://business.google.com/create", group: "Reviews & directories" },
      { label: "Clutch — get listed", href: "https://clutch.co/get-listed", group: "Reviews & directories" },
      { label: "Trustpilot for business", href: "https://business.trustpilot.com", group: "Reviews & directories" },
      { label: "LinkedIn — SiteBuildUp page", href: "https://www.linkedin.com/company/sitebuildup", group: "Reviews & directories" },
      { label: "GoodFirms", href: "https://www.goodfirms.co", group: "Reviews & directories" },
      { label: "DesignRush", href: "https://www.designrush.com", group: "Reviews & directories" },
      { label: "Sortlist", href: "https://www.sortlist.com", group: "Reviews & directories" },
      { label: "The Manifest", href: "https://themanifest.com", group: "Reviews & directories" },
      { label: "Yell", href: "https://www.yell.com", group: "Reviews & directories" },
      { label: "The profile pack in APP.md", href: `${REPO_DOCS}/sitebuildup/APP.md`, group: "Reviews & directories" },
    ],
  },
] as const;

/** What a page has on it, what it costs to copy, and whether it will be framed. */
export interface SiteRecord {
  id: string;
  label: string;
  url: string;
  kind: string;
  /** One line: what this is. */
  what: string;
  /** What is actually there — pages, parts, counts. Ours are known; theirs are not. */
  built: string[];
  /** What to look at, and what to take from it. */
  look: string[];
  /** Whether the page can be shown inside another site, as far as anyone knows. */
  framing: "opens" | "may refuse";
  /**
   * The path a buyer actually walks, as pages on this site. Ours are known
   * because we built them; for someone else's site this stays empty rather than
   * guessing at a checkout that may not exist.
   */
  funnel?: { step: string; path: string }[];
  /** What the funnel does *not* do — the honest end of it. */
  funnelNote?: string;
  /** The supplier-shaped facts: what it gives you, what it asks for, what to check first. */
  supply?: { gives: string; wants: string; check: string };
}

/** Websites you can pull into the gallery and look at from any angle. */
export const SITES: SiteRecord[] = [
  {
    id: "site-sitebuildup",
    label: "kaysie.sitebuildup.co.uk",
    url: "https://kaysie.sitebuildup.co.uk/",
    kind: "Your site",
    what: "DJKC — a house DJ, live vocalist and producer in the North West: prices, availability, a priced enquiry form and a deposit. It lives on a subdomain of sitebuildup.co.uk, but it is not that site: the apex is the SiteBuildup agency, a separate property with separate pages.",
    built: [
      "One page that does the selling: prices, packages, availability, FAQs",
      "An enquiry form priced from the answers, with a Stripe deposit at the end",
      "A booking desk behind it, and a calendar feed for the dates already taken",
      "Static pages generated for search, plus the chat widget",
      "Its own property on kaysie.sitebuildup.co.uk — the apex sitebuildup.co.uk is a different site",
      "Built on anything.com — so its modules are in the Anything arm of this space",
    ],
    look: [
      "The price before the form: a quote that arrives before someone has to ask for it",
      "The deposit: what percentage, and what it says about a date being held",
      "The wording of the availability answer — the honest part of any booking site",
    ],
    framing: "may refuse",
    funnel: [
      { step: "Prices", path: "/prices.html" },
      { step: "The occasion page", path: "/wedding-dj.html" },
      { step: "What people ask", path: "/faq.html" },
      { step: "The form", path: "/index.html#booking" },
    ],
    funnelNote:
      "Four pages to an enquiry, and a deposit at the end of the form. There is no cart and no account, because a booking is one conversation, not a basket.",
    supply: {
      gives: "The one page that turns a search into a paid enquiry.",
      wants: "A subdomain on the SiteBuildup family, and the Anything project behind it.",
      check: "Open the Anything tab: the modules listed there are this site's actual pages.",
    },
  },
  {
    id: "site-ecommerce",
    label: "ecommerce-two-psi-13.vercel.app",
    url: "https://ecommerce-two-psi-13.vercel.app/",
    kind: "The demo shop",
    what: "The shop this repository builds: a catalogue, a department rail and a static site that never needs a server.",
    built: [
      "Products across departments, with prices as integers",
      "A search box that cannot dead-end, and a department rail on a phone",
      "A generated page per product, placeholder art, a Merchant feed and llms.txt",
      "Product, Offer and FAQPage structured data on every product page",
      "No payment provider, and the checkout says so rather than pretending",
    ],
    look: [
      "Delivery before the click: the cost is on the card, not at the checkout",
      "The staff pick and the spotted-it-cheaper note — trust artefacts, not decoration",
      "The empty state of the search: it suggests departments instead of apologising",
    ],
    framing: "may refuse",
    funnel: [
      { step: "The front door", path: "/" },
      { step: "All products", path: "/shop.html" },
      { step: "A department", path: "/department/home.html" },
      { step: "A product page", path: "/product/bamboo-folding-shelf-rack.html" },
    ],
    funnelNote:
      "It stops at the product page: no payment provider is connected, and the shop says so rather than drawing a checkout it does not have.",
    supply: {
      gives: "A storefront you can lift: the code for it is in commerce/ and installs as one pack.",
      wants: "A product feed and a payment provider — neither is in the repository.",
      check: "commerce/GAPS.md lists what a real shop has that this one does not.",
    },
  },
  {
    id: "site-studio",
    label: "studio-connorbdigital.vercel.app",
    url: "https://studio-connorbdigital.vercel.app/",
    kind: "This space",
    what: "The Studio itself: the inventory, the feature library, the draft → pull request → checks gate, the pitch sheet, and both spaces — the Atlas and the City.",
    built: [
      "Every project, process, pack and draft in one place, with the Atlas and the City over the top of it",
      "A feature library copied out of real code, with the manual steps a PR cannot do",
      "Drafts a change into a branch, opens a pull request, runs the checks, and refuses to merge its own work",
      "A pitch sheet: a URL in, five faults out, the email to send, and a list that remembers who was written to",
    ],
    look: [
      "The gate: a token asked for where it is used, never at the door",
      "The City: a corridor with a room per district, and a project with a room of its own inside",
      "The Anything tab: projects read through the deployment's key, listed and never changed",
    ],
    framing: "opens",
    supply: {
      gives: "The whole working method, running: the library, the gate, the pitch and the spaces.",
      wants: "A GitHub token for the repository tabs, and an Anything key for the Anything tab.",
      check: "Every tab except the repository ones works with no key at all — the shelf, the notes, the Atlas and the City.",
    },
  },
  {
    id: "site-amazon",
    label: "amazon.co.uk",
    url: "https://www.amazon.co.uk/",
    kind: "Reference: scale",
    what: "The catalogue at scale: a search that always answers, and a product page that has been tested on more people than any other.",
    built: [
      "Recommendation rails that survive a catalogue of hundreds of millions",
      "A buy box that answers price, delivery and returns in one block",
      "Reviews as a filter, not a feed",
    ],
    look: [
      "The first screen of a product page: price, delivery date, stock, seller",
      "How little it asks you to read before buying",
    ],
    framing: "may refuse",
  },
  {
    id: "site-argos",
    label: "argos.co.uk",
    url: "https://www.argos.co.uk/",
    kind: "Reference: checkout",
    what: "The British high-street model: reserve now, collect today, and a checkout that knows which store has it.",
    built: [
      "Stock as a promise tied to a postcode",
      "A reservation flow that exists before payment does",
      "Fulfilment options priced next to the product",
    ],
    look: [
      "The collect-today badge and what it does to conversion nerves",
      "The order the checkout asks for details in",
    ],
    framing: "may refuse",
  },
  {
    id: "site-wayfair",
    label: "wayfair.co.uk",
    url: "https://www.wayfair.co.uk/",
    kind: "Reference: catalogue",
    what: "A catalogue where the product is impossible to photograph well, so the filters do the selling.",
    built: [
      "Faceted search with dimensions as first-class filters",
      "Room-set photography that shows scale",
      "Delivery lead times on the card, because furniture is not next-day",
    ],
    look: [
      "The filter rail: what it asks before showing anything",
      "How a 2-metre sofa is described in a 300px card",
    ],
    framing: "may refuse",
  },
  {
    id: "site-ikea",
    label: "ikea.com/gb",
    url: "https://www.ikea.com/gb/en/",
    kind: "Reference: navigation",
    what: "Navigation as the product: a catalogue organised the way a room is, not the way a warehouse is.",
    built: [
      "Rooms, then categories, then products — a hierarchy you can hold in your head",
      "Assembly and dimensions as structured data, not prose",
      "A store stock check that is honest about distance",
    ],
    look: [
      "The department rail and how few words it uses",
      "The dimensions block: the one thing people actually need",
    ],
    framing: "may refuse",
  },
  {
    id: "site-therange",
    label: "therange.co.uk",
    url: "https://www.therange.co.uk/",
    kind: "Reference: taxonomy",
    what: "The discounter's catalogue: thousands of cheap things, arranged so a price-led shopper can find them.",
    built: [
      "Price-band navigation as a first-class way in",
      "Promotions that sit above the taxonomy rather than fighting it",
      "A flat hierarchy, because the shopper is not browsing a category — they are looking for a bargain",
    ],
    look: [
      "How the price filter is offered before the category",
      "The way promotions are labelled so nobody feels tricked",
    ],
    framing: "may refuse",
  },
];

/* -------------------------------------------------------------- part shapes */

export type PartShape = "coin" | "calendar" | "blade" | "box" | "plate";

/**
 * What a part should be, when it is a thing rather than a line of text.
 *
 * The rule is the part's own name, not its group: `deposit.ts` is money wherever
 * it lives, and a page is a blade whether it is a template's `/prices` or the
 * shop's `build-site`. Anything that resists classification stays a plate —
 * honest, and the reason the fallback exists.
 */
export function partShape(part: { group?: string; label: string; note?: string }): PartShape {
  /* The group first: a project names its own quarters, and those names are
     better evidence than any word in a filename. */
  const group = (part.group ?? "").toLowerCase();
  if (/money|price|payment|cost|revenue|takings/.test(group)) return "coin";
  if (/diary|date|calendar|booking|desk/.test(group)) return "calendar";
  if (/page|content|site|copy/.test(group)) return "blade";
  if (/catalog|catalogue|sourc|stock|supply|shelf|supplier/.test(group)) return "box";

  const text = `${part.label} ${part.note ?? ""}`.toLowerCase();
  if (/date|diary|calendar|availability|booking|blocked|slot|ics|schedule/.test(text)) return "calendar";
  if (/money|deposit|stripe|cart|checkout|margin|price|vat|refund|payout|invoice|cost|ledger|commission/.test(text)) return "coin";
  if (/\.(html?|tsx?|css|mts|md)$|\bpage\b|about|faq|pricing|privacy|terms|cookie|blog|editorial|site ?model|build-site|sitemap|robots/.test(text)) return "blade";
  if (/catalog|product|stock|shelf|supplier|sourcing|lane|sku|ali|import|order|fulfil/.test(text)) return "box";
  return "plate";
}

/* ---------------------------------------------------------- the screenshots */

/**
 * A homepage as a picture, from a third-party renderer.
 *
 * There is no way to screenshot another site from a browser — the same reason the
 * Studio has `/api/site` at all — so this asks a service that keeps a headless
 * browser. It is a **render**, not a live view: if the service is down, or the
 * page refuses to be drawn, the plate shows the address and says so rather than
 * pretending to a picture it does not have.
 */
export function screenshotUrl(url: string): string {
  return `https://image.thum.io/get/width/1200/crop/800/noanimate/${url}`;
}

/**
 * Screenshots we took ourselves, if any.
 *
 * `scripts/shoot-homepages.mts` writes this file: a picture per homepage in
 * `public/shots/`, taken by a real browser in CI, dated. When an entry exists it
 * is preferred — it is ours, it is checkable, and it is the same picture the
 * build shipped with. When it does not, the third-party renderer is asked as a
 * fallback, which is why neither path is allowed to be the only one.
 */
let shotFiles: Record<string, unknown> = {};
try {
  shotFiles = import.meta.glob("./generated/shots.json", { eager: true, import: "default" }) as Record<string, unknown>;
} catch {
  shotFiles = {};
}

export interface OwnShot {
  file: string;
  takenAt: string;
}

export function ownShot(id: string): OwnShot | null {
  const manifest = (Object.values(shotFiles)[0] ?? {}) as Record<string, OwnShot>;
  const entry = manifest[id];
  return entry && typeof entry.file === "string" ? entry : null;
}

/** The best picture of a homepage we have: ours if it exists, a render if not. */
export function shotFor(id: string, url: string): string {
  return ownShot(id)?.file ?? screenshotUrl(url);
}

export interface SiteShot {
  id: string;
  label: string;
  url: string;
  shot: string;
}

/** Every homepage in the space: the seven gallery sites and the three projects. */
export const SITE_SHOTS: SiteShot[] = [
  ...PROJECTS.filter((project) => project.href.startsWith("http")).map((project) => ({
    id: project.id,
    label: project.label,
    url: project.href,
    shot: shotFor(project.id, (project as { shotUrl?: string }).shotUrl ?? project.href),
  })),
  /* The same rule as the projects': ours first, the renderer only when we have
     nothing. This asked thum.io for every site even when `shots.json` already
     held a picture we took — so a site could be shot in CI, committed, and still
     be drawn from someone else's server. */
  ...SITES.map((site) => ({ id: site.id, label: site.label, url: site.url, shot: shotFor(site.id, site.url) })),
];


/**
 * What has already shipped, so the space can answer "what is built" as well as
 * "what is next". Each entry is a round that landed: what changed, why, and the
 * pull request that carried it.
 */
export const BUILT = [
  {
    id: "built-studio",
    label: "The Studio",
    line: "Inventory, a feature library, agent drafts, pull requests and a merge gate that will not merge its own work.",
    detail:
      "The app this space lives in. It reads GitHub, knows every process on the shelves, drafts a change into a branch, opens a pull request and runs the checks — and then stops, because the point is review.",
    bullets: ["73 tests when it shipped", "8 tabs, 13 processes recorded then", "Never merges, never deploys"],
  },
  {
    id: "built-storefront",
    label: "The storefront framework",
    line: "Prices as integers, a page per product, and a shop built without a server.",
    detail:
      "`commerce/` builds a shop from a catalogue file: validated products, a search that cannot dead-end, structured data on every page, a Merchant feed, llms.txt and a sitemap. No payment provider, and it says so.",
    bullets: ["A page per product and per department", "Product + Offer + FAQPage schema", "No payment provider, and it says so"],
  },
  {
    id: "built-bookings",
    label: "Priced enquiries and deposits",
    line: "A form that quotes before it asks, takes a deposit through Stripe, and leaves a booking desk behind it.",
    detail:
      "The site's commercial core: answers priced as they are given, a Stripe deposit at the end, a desk where the dates are managed, a calendar feed, and email to whoever needs to know.",
    bullets: ["Stripe deposit at booking", "Desk at /desk", "Calendar feed for taken dates"],
  },
  {
    id: "built-shelf",
    label: "The Shelf",
    line: "What to do next, where everything lives, and every key with the reason it exists — in one tab, offline.",
    detail:
      "Three columns of work with a reason each, 28 sourcing and account links in five groups, and a table of every environment variable the two deployments read with what breaks without it. Copy as Markdown turns the whole thing into a brief.",
    bullets: ["PR #20", "15 tasks, 28 links, 15 keys", "Needs no token and no network"],
  },
  {
    id: "built-github-proxy",
    label: "GitHub, read through the deployment",
    line: "The Studio reads GitHub with a server-held token, so nobody pastes a credential into a browser to look around.",
    detail:
      "`/api/github` is GET-only against an allowlist of paths, with a 12-second timeout and a 4 MB ceiling. Writes still ask for a token at the gate, where the person authorising it can see what they are authorising.",
    bullets: ["PR #21", "GET only, path allowlist", "Gate disappears once GITHUB_TOKEN is set"],
  },
  {
    id: "built-anything-key",
    label: "Anything, read-only",
    line: "Your anything.com projects and their modules, read server-side so the key never reaches the page.",
    detail:
      "An Anything tab that lists projects with credits left, and a route that forwards two list reads, one project's detail, and one write — a brief into a project you have opened, which starts a revision. Nothing that can create, rename, publish or delete. Anything's Basic auth puts the key in the username, which is exactly why it lives on the server.",
    bullets: ["PR #22", "3 paths, exact", "Missing key ≠ rejected key"],
  },
  {
    id: "built-compass",
    label: "The Atlas as a compass",
    line: "Four arms of equal length, one ring through them, spokes and rim ticks — and your Anything apps on the diagonal.",
    detail:
      "The space stopped being hand-placed: districts sit on measured arms, each district has a ring at the radius its own nodes stand at, and node sizes come from a four-step ladder. Anything's apps joined as suns, each carrying the modules inside it.",
    bullets: ["PR #23", "138 tests", "Every frame derived from the data"],
  },
] as const;

const TAU = Math.PI * 2;
const round = (value: number) => Math.round(value * 100) / 100;

/** Golden-angle sphere: evenly spread without a physics solver or a random seed. */
const spherePoint = (index: number, total: number, radius: number): [number, number, number] => {
  const y = total === 1 ? 0 : 1 - (index / (total - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = index * 2.399963229728653;
  return [round(Math.cos(theta) * r * radius), round(y * radius * 0.62), round(Math.sin(theta) * r * radius)];
};

const ringPoint = (index: number, total: number, radius: number, height: number, phase = 0): [number, number, number] => {
  const angle = phase + (index / Math.max(1, total)) * TAU;
  return [round(Math.cos(angle) * radius), round(height), round(Math.sin(angle) * radius)];
};

export const DISTRICTS: Atlas["districts"] = [
  { id: "library", label: "The library", blurb: "13 processes on 7 shelves. The centre of the space: everything else refers to it.", centre: [0, 4, 0] },
  { id: "projects", label: "Projects", blurb: "The repositories this Studio has read, and what is in them.", centre: [92, 10, 0] },
  { id: "builder", label: "How the builder works", blurb: "The eight steps between a brief and a pull request.", centre: [-92, 14, 0] },
  { id: "packs", label: "Pathways", blurb: "Four packs: a set of processes that install together, with the routes between them.", centre: [0, 34, -92] },
  { id: "content", label: "The blog plan", blurb: "Every post for sitebuildup.co.uk, with the number it argues from.", centre: [0, 16, 92] },
  { id: "gallery", label: "The gallery", blurb: "Live sites you can fly up to. Some refuse to be framed; the card tells you so.", centre: [0, 30, 310] },
  /* A diagonal, not another axis: the space is a compass, and this is the arm
     that only exists when there is an Anything account to read. */
  {
    id: "shelf",
    label: "The shelf",
    blurb: "What to do next, where everything lives, and what has already shipped.",
    centre: [92, 18, 92],
  },
  {
    id: "anything",
    label: "Anything",
    blurb: "The apps on anything.com: what each one is, what is inside it, and where it publishes.",
    centre: [-92, 20, -92],
  },
  {
    id: "pages",
    label: "The pages",
    blurb:
      "Every page the build writes: one per process, and the seven template sites. Click one and it opens at a size you can read — the space is for finding them, not for reading them.",
    centre: [-92, 18, 92],
  },
  /* The other diagonal: not the work, the instrument. Every piece of the Studio
     you can see and click is a thing, so every piece of it is a star. */
  {
    id: "studio",
    label: "The Studio itself",
    blurb: "Every component of this interface — the header, the tabs, the gate, the cards — each one a star you can open.",
    centre: [92, 20, -92],
  },
];

/**
 * One radius for the four cardinal arms, so a single ring passes through all of
 * them. The space is measured in these numbers, not eyeballed: the east and west
 * arms, the north and south arms, and the diagonal are all the same distance
 * from the library, which is what makes the shape legible from the air.
 */
export const ARM_RADIUS = 92;

/**
 * The space is deliberately small: a bigger one is impressive for ten seconds
 * and tiring for ten minutes. These distances are in "metres" of flight.
 */
export const WORLD_SCALE = 0.62;

/**
 * Four sizes, not six. A node's size says what kind of thing it is and how much
 * of the space it owns: an arm's anchor, a sun with children, a sun, a small sun.
 * Sizes off the ladder read as accidents.
 */
export const SIZE = { small: 2, medium: 2.6, large: 3.4, anchor: 4.4 } as const;

/** A project you add yourself, kept in this browser rather than in the repo. */
export interface CustomProject {
  id: string;
  label: string;
  line: string;
  detail?: string;
  href?: string;
  stack?: string[];
}

export const MAX_CUSTOM_PROJECTS = 24;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function customProjectId(label: string): string {
  const slug = slugify(label) || "project";
  return `project-own-${slug}`;
}

const safeHref = (raw: unknown): string | undefined => {
  if (typeof raw !== "string") return undefined;
  const value = raw.trim();
  if (!value) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^https?:\/\/[^\s]+$/i.test(value)) return value;
  return undefined;
};

/**
 * Anything read back from storage is untrusted: it may be from an older build,
 * or typed by someone's extension. Validate it into shape or drop it.
 */
export function parseCustomProjects(raw: unknown): CustomProject[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CustomProject[] = [];
  for (const entry of raw.slice(0, MAX_CUSTOM_PROJECTS)) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const label = typeof record.label === "string" ? record.label.trim().slice(0, 80) : "";
    if (label.length < 2) continue;
    const id = customProjectId(label);
    if (seen.has(id)) continue;
    seen.add(id);
    const line = typeof record.line === "string" ? record.line.trim().slice(0, 200) : "";
    const detail = typeof record.detail === "string" ? record.detail.trim().slice(0, 900) : "";
    const stack = Array.isArray(record.stack)
      ? record.stack.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 8)
      : [];
    const href = safeHref(record.href);
    out.push({ id, label, line, ...(detail ? { detail } : {}), ...(href ? { href } : {}), ...(stack.length ? { stack } : {}) });
  }
  return out;
}

export function buildAtlas(custom: CustomProject[] = [], apps: AnythingApp[] = []): Atlas {
  const nodes: AtlasNode[] = [];
  const edges: AtlasEdge[] = [];

  /* ------------------------------------------------------------- library */
  CAPABILITIES.forEach((capability, index) => {
    const shelf = categoryInfo(capability.category);
    nodes.push({
      id: `cap-${capability.id}`,
      kind: "capability",
      district: "library",
      label: capability.name,
      line: capability.summary,
      detail: `${capability.why}\n\nWithout it: ${capability.without}`,
      bullets: [
        `Shelf: ${shelf?.label ?? capability.category}`,
        `Version ${capability.version}`,
        `${capability.files.length} files`,
        `Install after: ${capability.requires.length ? capability.requires.join(", ") : "nothing"}`,
        ...capability.manual.slice(0, 3).map((step) => `By hand: ${step}`),
      ],
      position: spherePoint(index, CAPABILITIES.length, 34),
      size: SIZE.small,
      date: latestDate(capability.files.map((file) => file.path)),
      /* The process has a page of its own, written at build time from the same
         library entry, so a star is also a thing you can read and link to. */
      href: `/process/${capability.id}.html`,
      pages: [
        { label: "Read the process", href: `/process/${capability.id}.html` },
        { label: `Source: ${capability.source}`, href: `https://github.com/${capability.source}` },
      ],
    });
  });

  /* ------------------------------------------------- templates from the account */
  /* Five more, and a different kind of thing: each is read off a site that already
     exists in the account — its own section list, its own services, its own phone
     number. They stand behind the eight written ones, in their own rows, because a
     template with a repository behind it is a stronger claim than a template with a
     trade behind it. The link opens the repository, which is where the shape was
     read from. */
  const fromRepos = templatesFromRepos();
  fromRepos.templates.forEach((template, index) => {
    const column = index % 4;
    const row = Math.ceil(SITE_TEMPLATES.length / 4) + Math.floor(index / 4);
    const position: [number, number, number] = [(column - 1.5) * 12, 20 + row * 10, -ARM_RADIUS - 26 - row * 6];
    nodes.push({
      id: `template-${template.id}`,
      kind: "template",
      district: "projects",
      label: `${template.repo}`,
      line: template.line,
      detail: `Read off \`${template.repo}\` on the account: ${template.sections.length} sections as its author built them, ${template.pages.length} pages those sections imply${template.phone ? `, the number it publishes (${template.phone})` : ""}.\n\nThe sections: ${template.sections.join(", ")}.`,
      bullets: [
        `${template.sections.length} sections read from the source`,
        `${template.pages.length} pages implied by them`,
        ...(template.phone ? [`Phone it publishes: ${template.phone}`] : []),
        `Repository: connorbdigital/${template.repo}`,
      ],
      parts: template.pages.map((page) => ({ group: "Pages", label: page.title, note: page.because })),
      sections: [
        { title: "Sections, as built", lines: template.sections },
        { title: "Pages that follow", lines: template.pages.map((page) => `${page.title} (${page.path}) — ${page.because}`) },
        { title: "What the source site cares about", lines: template.cares },
        { title: "Still needed before it can trade", lines: template.needs },
        ...(template.services.length ? [{ title: "Services in its data file", lines: template.services }] : []),
      ],
      href: `https://github.com/connorbdigital/${template.repo}`,
      position: [round(position[0]), round(position[1]), round(position[2])],
      size: SIZE.medium,
      date: latestDate(["studio/src/repoTemplates.json"]),
    });
  });

  /* ----------------------------------------------------------- templates */
  /* A business template stands with the projects, because that is what it is: a
     whole site for a trade, the same shape as the three below it. Its edge to a
     pack says which one it installs from. Its sections carry the
     pages, the schema, the plumbing and — the part nobody ships — what else the
     business needs before it can trade. */
  SITE_TEMPLATES.forEach((template, index) => {
    const column = index % 4;
    const row = Math.floor(index / 4);
    const position: [number, number, number] = [(column - 1.5) * 12, 20 + row * 10, -ARM_RADIUS - 26 - row * 6];
    nodes.push({
      id: `template-${template.id}`,
      kind: "template",
      district: "projects",
      label: template.name,
      line: template.line,
      detail: `${template.forWho}.\n\nStarts from the "${template.pack}" pack, ships ${template.pages.length} pages, and needs ${template.needs.length} things before it can trade.\n\nBuild: ${template.build}.`,
      bullets: [
        `${template.pages.length} pages · ${template.schema.length} with schema`,
        `Starts from: ${template.pack}`,
        `Build: ${template.build}`,
        `Written for: ${template.keywords[0]}`,
      ],
      sections: templateSections(template),
      parts: template.pages.map((page) => ({ group: "Pages", label: page.title, note: page.job })),
      /* The demo is generated at build time from this same record, so the link
         opens the template rather than a description of it. */
      href: `/templates/${template.id}/`,
      position: [round(position[0]), round(position[1]), round(position[2])],
      size: SIZE.medium,
      date: latestDate(["studio/src/siteTemplates.ts"]),
    });
    if (PACKS.some((pack) => pack.id === template.pack)) {
      edges.push({ from: `template-${template.id}`, to: `pack-${template.pack}`, kind: "contains" });
    }
  });

  /* ----------------------------------------------------------- site packs */
  /* One per property that is already live, in the packs district beside the
     pathways they are made of: the site's own audit, what has to be kept current,
     and the one thing to do next. */
  SITE_PACKS.forEach((pack, index) => {
    const packsArm = DISTRICTS.find((district) => district.id === "packs")!;
    nodes.push({
      id: `sitepack-${pack.id}`,
      kind: "pack",
      district: "packs",
      label: pack.label,
      line: pack.line,
      detail: `${pack.line}\n\n${pack.headline}\n\n${pack.needs.filter((need) => need.severity === "now").length} to fix now, ${pack.needs.length} in the audit, ${pack.cadence.length} things to keep current.`,
      bullets: [
        `${pack.needs.length} findings`,
        ...(pack.resolved?.length ? ["1 fixed since the last look"] : []),
        `${pack.cadence.length} things to keep current`,
        pack.url,
      ],
      sections: [
        { title: "The note", lines: pack.note },
        { title: "What it already has", lines: pack.has },
        { title: "If it were started again", lines: pack.again },
        ...(pack.resolved?.length ? [{ title: "Already sorted", lines: pack.resolved }] : []),
        ...pack.cadence.map((entry) => ({
          title: `Keep current · ${entry.title} (${entry.when})`,
          lines: entry.lines,
        })),
        ...pack.needs.map((need) => ({
          title: `${SEVERITY_LABEL[need.severity]} · ${need.title}`,
          lines: [need.seen, `→ ${need.fix}`],
        })),
      ],
      parts: pack.needs.map((need) => ({
        group: SEVERITY_LABEL[need.severity],
        label: need.title,
        note: need.fix,
      })),
      href: pack.url,
      position: [
        round(packsArm.centre[0] + (index - (SITE_PACKS.length - 1) / 2) * 17),
        round(packsArm.centre[1] - 12),
        round(packsArm.centre[2] + 16),
      ],
      size: SIZE.large,
      date: latestDate(["studio/src/sitePacks.ts"]),
    });
  });

  /* --------------------------------------------------------------- pages */
  /* A shelf of pages, not a folder of links: every page the build writes, in the
     order a person would look for it, each one a star you can select and read.
     The wall is flat and low, because this is a library wall rather than an arm. */
  const pagesArm = DISTRICTS.find((district) => district.id === "pages")!;
  /* A wall, computed rather than measured: `wallLayout` centres every row on the
     room and steps each one back, so adding a page cannot land on top of one.
     The wall now holds the Studio's own pages first, then every project's
     pages as stars in the same district and colour (eight tighter columns keep a
     two-hundred-star wall inside the space), so a project's pages can be
     flown to from the sky and not only found inside its room. */
  const projectPageCount = PROJECTS.reduce((sum, project) => sum + (project.pages?.length ?? 0), 0);
  const pageWall = wallLayout(STUDIO_PAGES.length + projectPageCount, { origin: pagesArm.centre, columns: 8, spacing: 10, rowDepth: 0.8 });
  STUDIO_PAGES.forEach((page, index) => {
    const { position } = pageWall[index]!;
    nodes.push({
      id: page.id,
      kind: "page",
      district: "pages",
      label: page.label,
      line: page.line,
      detail: `${page.line}\n\n${pageAddress(page.url)} — written by the build, so it is the same page the site serves. Click it and it opens over the space at a size you can read.`,
      bullets: [pageAddress(page.url), page.group],
      sections: [{ title: page.group, lines: [page.line] }],
      href: page.url,
      /* When the thing that decides this page last changed. Process pages follow
         the feature library, the template demos follow the templates, the notes
         follow the docs. */
      date: latestDate(
        page.group === "A page per process"
          ? ["studio/src/features.ts", "scripts/write-process-pages.mts"]
          : page.group === "The template sites"
            ? ["studio/src/siteTemplates.ts", "studio/src/templateSites.ts"]
            : ["docs/", "studio/src/sitePacks.ts"]
      ),
      position,
      size: SIZE.small,
    });
  });

  /* Every project's pages, as stars in the same wall: same district, same
     colour, prefixed so two projects' "Privacy" never share a name. */
  let pageIndex = STUDIO_PAGES.length;
  PROJECTS.forEach((project) => {
    const short = project.label.split("—")[0]!.trim();
    (project.pages ?? []).forEach((page) => {
      const { position } = pageWall[pageIndex]!;
      pageIndex += 1;
      nodes.push({
        id: `pg-${project.id.replace(/^project-/, "")}-${pageIndex}`,
        kind: "page",
        district: "pages",
        label: `${short} — ${page.label}`,
        line: `${page.group ?? "Pages"} · ${page.href}`,
        detail: `${page.group ??  "Pages"}\n\n${page.href} — a page of ${short}. Click it and it opens over the space at a size you can read.`,
        bullets: [page.href, page.group ?? "Pages"],
        sections: [{ title: page.group ?? "Pages", lines: [page.href] }],
        href: page.href,
        date: latestDate([...project.paths]),
        position,
        size: SIZE.small,
      });
    });
  });

  /* ------------------------------------------------------------ projects */
  PROJECTS.forEach((project, index) => {
    const position = ringPoint(index, PROJECTS.length, 15, 8, 0);
    nodes.push({
      id: project.id,
      kind: "project",
      district: "projects",
      label: project.label,
      line: project.line,
      detail: project.detail,
      bullets: [...project.bullets],
      position: [round(ARM_RADIUS + position[0]), position[1], round(position[2])],
      size: SIZE.anchor,
      href: project.href,
      pages: [...project.pages],
      facts: [...project.facts],
      parts: [...project.parts],
      date: latestDate([...project.paths]),
    });
  });

  /* Projects you added yourself stand in a wider ring around the same district,
     so the authored three keep their places and yours are obviously yours. */
  custom.forEach((project, index) => {
    const ring = Math.max(26, 20 + custom.length * 1.4);
    const position = ringPoint(index, Math.max(custom.length, 3), ring, 6, Math.PI / custom.length + 0.4);
    nodes.push({
      id: project.id,
      kind: "project",
      district: "projects",
      label: project.label,
      line: project.line || project.stack?.join(" · ") || "Added to the space by hand.",
      detail: project.detail || `${project.label} was added to the Atlas from this browser. It is not in the repository, so it will not appear on another machine.`,
      bullets: [
        ...(project.stack?.length ? [project.stack.join(" · ")] : []),
        ...(project.href ? [project.href] : []),
        "Added by you · kept in this browser",
      ],
      position: [round(ARM_RADIUS + position[0]), round(8 + position[1]), round(position[2])],
      size: SIZE.anchor,
      ...(project.href ? { href: project.href } : {}),
    });
  });

  /* ------------------------------------------------------------ anything */
  /* Apps stand on the diagonal arm, on a ring of the same radius as the
     library's own, at the foot of the arm — so the arm is one place whether you
     fly at it from the library or arrive from the west. */
  const anythingArm = DISTRICTS.find((district) => district.id === "anything")!;
  /* Apps fill a ring of eight, then a second ring further out: ten apps on one
     circle is a crowd, and a ring you cannot count is not a map. */
  const PER_RING = 8;
  apps.forEach((app, index) => {
    const ring = Math.floor(index / PER_RING);
    const inRing = Math.min(PER_RING, apps.length - ring * PER_RING);
    const position = ringPoint(index % PER_RING, Math.max(inRing, 3), 17 + ring * 11, 0, Math.PI / 4);
    /* The true size of the app, not the scan's capped list: the scan stores the
       first 400 names and the full count beside them, and the line quotes the
       full count so "400 modules" never masquerades as the whole inventory. */
    const totalModules = app.moduleCount ?? app.modules.length;
    const modules = totalModules ? `${totalModules} module${totalModules === 1 ? "" : "s"}` : "no modules read";
    const where = app.url ? app.url.replace(/^https:\/\//, "").replace(/\/$/, "") : "not published";
    const updated = app.updatedAt ? new Date(app.updatedAt) : null;
    const stamp = updated && !Number.isNaN(updated.getTime())
      ? updated.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      : "unknown";
    nodes.push({
      id: `app-${app.id}`,
      kind: "app",
      district: "anything",
      label: app.name,
      line: `${app.platform === "both" ? "Web and mobile" : app.platform === "mobile" ? "Mobile" : "Web"} app · ${modules} · ${where}`,
      detail: `${app.name} is built on anything.com, in ${app.organizationName}: ${modules}, last changed ${stamp}. ${
        app.url
          ? `It publishes at ${app.url}, so the card opens the running app rather than a description of it.`
          : "It has never been published, so there is nothing to open yet."
      }\n\nRead through this deployment's key: the Atlas can see what is inside the app, and cannot change any of it.`,
      bullets: [
        `Platform: ${app.platform}`,
        /* The parts have their own list in the panel; the bullet says the size
           of it, not the first twelve names of it. */
        totalModules
          ? totalModules > app.modules.length
            ? `${totalModules} parts — the scan lists the first ${app.modules.length}, grouped by shelf below`
            : `${totalModules} parts, listed below by shelf`
          : "Nothing read from inside it yet",
        ...(app.url ? [app.url] : []),
        `Last changed ${stamp}`,
      ],
      position: [round(anythingArm.centre[0] + position[0]), round(anythingArm.centre[1] + position[1]), round(anythingArm.centre[2] + position[2])],
      size: SIZE.large,
      ...(app.modules.length
        ? {
            modules: app.modules,
            /* Grouped by shelf, like everything else in the space: a flat list of
               400 file names is an inventory nobody reads, but twelve bookings,
               forty store parts and a pile of page copy is a shape. What matched
               no rule keeps the Anything tab's own words for it. */
            parts: (() => {
              const seen = new Set<string>();
              const readings = app.modules
                .map((name) => classifyPart(name))
                .filter((reading) => {
                  const key = reading.name.trim().toLowerCase();
                  if (!key || seen.has(key)) return false;
                  seen.add(key);
                  return true;
                });
              const byShelf = categoryOrder.flatMap((category) =>
                readings
                  .filter((reading) => reading.weight > 0 && reading.category === category)
                  .map((reading) => ({ group: categoryInfo(category)?.label ?? category, label: reading.name }))
              );
              const unshelved = readings
                .filter((reading) => reading.weight === 0)
                .map((reading) => ({ group: "Page copy", label: reading.name }));
              return [...byShelf, ...unshelved];
            })(),
          }
        : {}),
      ...(app.url ? { href: app.url } : {}),
    });
  });

  /* ------------------------------------------------------------- studio */
  /* The instrument, on the other diagonal. Small suns on a ring, each with the
     file that builds it: the space is now a map of the thing it is drawn by. */
  const studioArm = DISTRICTS.find((district) => district.id === "studio")!;
  const STUDIO_PER_RING = 12;
  STUDIO_COMPONENTS.forEach((component, index) => {
    const ring = Math.floor(index / STUDIO_PER_RING);
    const inRing = Math.min(STUDIO_PER_RING, STUDIO_COMPONENTS.length - ring * STUDIO_PER_RING);
    const position = ringPoint(index % STUDIO_PER_RING, Math.max(inRing, 3), 15 + ring * 11, 0, -Math.PI / 4);
    nodes.push({
      id: `ui-${component.id}`,
      kind: "component",
      district: "studio",
      label: component.label,
      line: component.line,
      detail: component.detail,
      bullets: component.bullets,
      position: [
        round(studioArm.centre[0] + position[0]),
        round(studioArm.centre[1] + position[1]),
        round(studioArm.centre[2] + position[2]),
      ],
      size: SIZE.medium,
      href: `https://github.com/connorbdigital/DJKC/blob/main/${component.file}`,
      /* Its own room, with the two links that matter: the file that builds it,
         and the Studio it is drawn by. A component is only a description until
         you can open it. */
      pages: [
        { label: "The file on GitHub", href: `https://github.com/connorbdigital/DJKC/blob/main/${component.file}` },
        ...(component.tab
          ? [{ label: "Open it in the Studio", href: `${STUDIO_ORIGIN}/#tab=${component.tab}` }]
          : []),
        { label: "The Studio itself", href: "https://studio-connorbdigital.vercel.app" },
      ],
    });
  });

  /* ------------------------------------------------- the Studio, room by room */
  /* One category per Studio district — laid out around the arm, a ring
     of rooms inside each, and a ring of parts inside every room. So the arm is not
     a ring of suns any more: it is a map of the Studio, and every part of every tab
     is a thing in the sky that can be found, flown to and clicked rather than a
     bullet that only exists after you have already found the room. */
  const CATEGORY_RADIUS = 30;
  STUDIO_DISTRICTS.forEach((district, index) => {
    const angle = (index / STUDIO_DISTRICTS.length) * Math.PI * 2 - Math.PI / 2;
    const centre: [number, number, number] = [
      studioArm.centre[0] + Math.cos(angle) * CATEGORY_RADIUS,
      studioArm.centre[1] + Math.sin(index * 1.7) * 5,
      studioArm.centre[2] + Math.sin(angle) * CATEGORY_RADIUS,
    ];
    const rooms = PLACES.filter((place) => place.district === district.id);
    rooms.forEach((place, roomIndex) => {
      const roomAngle = (roomIndex / Math.max(rooms.length, 1)) * Math.PI * 2;
      const spread = rooms.length > 1 ? 10 : 0;
      const at: [number, number, number] = [
        centre[0] + Math.cos(roomAngle) * spread,
        centre[1] + 1.5,
        centre[2] + Math.sin(roomAngle) * spread,
      ];
      const groupWord = place.group === "build" ? "Build" : place.group === "ask" ? "Ask and read" : "Look around";
      nodes.push({
        id: `room-${place.id}`,
        kind: "room",
        district: "studio",
        category: district.label,
        label: place.room,
        line: `${place.label} — ${district.label} · ${groupWord}`,
        detail: `${place.blurb}\n\nThe room is called ${place.room}, and it is where the ${place.label} tab stands. ${
          place.holds.length ? `Inside: ${place.holds.join("; ")}.` : ""
        }`,
        bullets: [place.href, `Category: ${district.label}`, `Group: ${groupWord}`, ...place.holds],
        position: [round(at[0]), round(at[1]), round(at[2])],
        size: SIZE.medium,
        href: place.href,
        pages: [{ label: `Open ${place.label}`, href: place.href }],
        parts: partsOf(place.id).map((part) => ({ group: part.categoryLabel, label: part.label, note: part.id })),
      });

      /* Its parts: small suns, close enough to the room to read as its contents. */
      const parts = partsOf(place.id);
      parts.forEach((part, partIndex) => {
        const partAngle = (partIndex / Math.max(parts.length, 1)) * Math.PI * 2 + 0.6;
        const radius = 3.6 + Math.floor(partIndex / 8) * 1.6;
        nodes.push({
          id: part.id,
          kind: "part",
          district: "studio",
          category: part.categoryLabel,
          label: part.label,
          parent: `room-${place.id}`,
          line: `${part.label} — part of ${place.room}`,
          detail: `${part.what}\n\nIt is a part of ${place.room}, the room for ${place.label.toLowerCase()}, filed under ${part.categoryLabel}.`,
          bullets: [part.opens, `Room: ${place.room}`, `Category: ${part.categoryLabel}`],
          position: [
            round(at[0] + Math.cos(partAngle) * radius),
            round(at[1] + Math.sin(partIndex * 0.9) * 1.4),
            round(at[2] + Math.sin(partAngle) * radius),
          ],
          size: SIZE.small * 0.8,
          href: part.opens,
        });
      });
    });
  });

  /* --------------------------------------------------------------- shelf */
  /* Five rings, smallest first: what has shipped sits at the middle because it
     is the ground you stand on; the work waiting on you wraps around it; the
     links are the outermost ring, because they are reference, not tasks. */
  const shelfArm = DISTRICTS.find((district) => district.id === "shelf")!;
  BUILT.forEach((entry, index) => {
    const position = ringPoint(index, BUILT.length, 14, 0, Math.PI / 6);
    nodes.push({
      id: entry.id,
      kind: "built",
      district: "shelf",
      label: entry.label,
      line: entry.line,
      detail: entry.detail,
      bullets: [...entry.bullets],
      position: [round(shelfArm.centre[0] + position[0]), round(shelfArm.centre[1] + 4 + position[1]), round(shelfArm.centre[2] + position[2])],
      size: SIZE.medium,
    });
  });

  /* The lane: three straight rows rather than three rings, ordered by
     `todoLane()` — what blocks everything first, then the cheapest of those, then
     by area. A queue you can read from the door inwards, because a pile of tasks
     arranged in a circle is a pile with better lighting. */
  const lane = todoLane();
  (["now", "next", "later"] as const).forEach((state, row) => {
    const items = lane.filter((todo) => todo.state === state);
    items.forEach((todo, index) => {
      /* Rows run across the shelf's arm, spaced so a label has room, offset each
         row so four items do not stack into a column. */
      const position: [number, number, number] = [(index - (items.length - 1) / 2) * 8.5, 9 + row * 5.5, -6 + row * 9];
      nodes.push({
        id: `todo-${todo.id}`,
        kind: "todo",
        district: "shelf",
        label: todo.title,
        line: todo.why,
        detail: `${todo.why}\n\nEffort: ${todo.effort === "S" ? "a day" : todo.effort === "M" ? "about a week" : "a month or more"}. Part of the project: ${todo.where}. It sits under ${state === "now" ? "Now: it costs money or blocks everything else" : state === "next" ? "Next: worth doing once the blocking work is clear" : "Later: real, not yet urgent"}.`,
        bullets: [`${state.toUpperCase()} · effort ${todo.effort}`, `Area: ${todo.where}`, todo.why],
        position: [round(shelfArm.centre[0] + position[0]), round(shelfArm.centre[1] + position[1]), round(shelfArm.centre[2] + position[2])],
        size: SIZE.small,
        /* Where it sits in the queue, so the panel and the space agree. */
        laneIndex: lane.indexOf(todo),
      });
    });
  });

  /* The links keep their groups: each group is a contiguous arc, in the order
     the Shelf prints them, so the ring reads the way the page does. */
  LINKS.forEach((entry, index) => {
    const position = ringPoint(index, LINKS.length, 48, 0, Math.PI / 2);
    nodes.push({
      id: `link-${slugify(entry.label)}`,
      kind: "link",
      district: "shelf",
      label: entry.label,
      line: entry.note,
      detail: `${entry.note}${entry.down ? `\n\nDown — ${entry.down}.` : ""}\n\nGroup: ${LINK_GROUP_LABEL[entry.group]}. ${entry.href}`,
      bullets: [LINK_GROUP_LABEL[entry.group], entry.href, ...(entry.down ? [`Down — ${entry.down}`] : [])],
      position: [round(shelfArm.centre[0] + position[0]), round(shelfArm.centre[1] + position[1]), round(shelfArm.centre[2] + position[2])],
      size: SIZE.small,
      href: entry.href,
    });
  });

  /* ------------------------------------------------------------- builder */
  BUILDER_STEPS.forEach((step, index) => {
    const position = ringPoint(index, BUILDER_STEPS.length, 13, 0, Math.PI);
    nodes.push({
      id: `step-${index + 1}`,
      kind: "step",
      district: "builder",
      label: `${index + 1}. ${step.name}`,
      line: step.does,
      detail: `${step.does}\n\nWhy: ${step.why}`,
      bullets: [],
      position: [round(-92 + position[0]), round(14 + Math.sin(index * 1.1) * 5), round(position[2])],
      size: SIZE.small,
    });
    if (index > 0) edges.push({ from: `step-${index}`, to: `step-${index + 1}`, kind: "contains" });
  });

  /* --------------------------------------------------------------- packs */
  PACKS.forEach((pack, index) => {
    const position = ringPoint(index, PACKS.length, 18, 0, Math.PI / 4);
    const members = resolvePack(pack);
    nodes.push({
      id: `pack-${pack.id}`,
      kind: "pack",
      district: "packs",
      label: pack.name,
      line: pack.summary,
      detail: `A pathway through the library: ${members.length} processes that install together in one pull request.\n\nInstalls: ${members.map(
        (member) => member.name
      ).join(", ")}.\n\nBefore you start:\n${pack.before
        .map((item) => `• ${item}`)
        .join("\n")}`,
      bullets: [`${members.length} processes`, `Files written: ${members.reduce((total, member) => total + member.files.length, 0)}`, ...pack.before.map((item) => `Before: ${item}`)],
      position: [round(position[0]), round(34 + position[1]), round(-ARM_RADIUS + position[2])],
      size: SIZE.large,
    });
    for (const member of members) edges.push({ from: `pack-${pack.id}`, to: `cap-${member.id}`, kind: "installs" });
  });

  /* ------------------------------------------------------------- content */
  /* The blog plan is a wall rather than a ring: fourteen posts read as a
     content calendar, two rows of seven, curved slightly so the edges face you. */
  const COLUMNS = 7;
  BRIEFS.forEach((brief, index) => {
    const column = index % COLUMNS;
    const row = Math.floor(index / COLUMNS);
    /* Spacing is the card's own width plus a gap, not a guess: at 14 apart the
     wall reads as fourteen posts instead of one bright smear. */
    const position: [number, number, number] = [(column - (COLUMNS - 1) / 2) * 14, 10 + row * 13, 92 + Math.pow(column - 3, 2) * 1.1];
    const short = brief.title.split(/[:—]/)[0]!.trim().split(" ").slice(0, 7).join(" ");
    nodes.push({
      id: `brief-${brief.slug}`,
      kind: "brief",
      district: "content",
      label: short,
      line: brief.title,
      detail: `${brief.title}\n\n${brief.promise}\n\nTarget query: ${brief.query}\nAudience: ${brief.audience}\nService: ${brief.service}\n\n${brief.outline.map((heading) => `• ${heading}`).join("\n")}`,
      bullets: [
        `${brief.words} words · ${brief.status}`,
        ...brief.facts.map((fact) => `${fact.point} (${fact.evidence})`),
        ...brief.proof.map((file) => `Proof: ${file}`),
      ],
      position: [round(position[0]), round(position[1]), round(position[2])],
      size: SIZE.medium,
      date: latestDate(brief.proof),
    });
    edges.push({ from: `brief-${brief.slug}`, to: `cap-${brief.capability}`, kind: "proves" });
  });

  /* ------------------------------------------------------------- gallery */
  /* A filmstrip, not a ring: seven screens in a row, spaced so the panels
     (10.8 world units wide) sit side by side with a small gap, facing the way
     you arrive. */
  SITES.forEach((site, index) => {
    const position: [number, number, number] = [(index - (SITES.length - 1) / 2) * 19, 0, 310];
    nodes.push({
      id: site.id,
      kind: "site",
      district: "gallery",
      label: site.label,
      line: `${site.kind} — ${site.what}`,
      detail: `${site.what}\n\nClicking this opens the page here, in a panel you can scroll.${
        site.framing === "may refuse"
          ? " If it refuses to be framed the panel says so, and the tab link is still the way in."
          : ""
      }`,
      bullets: [
        site.url,
        site.kind,
        ...(site.funnel ? [`Funnel: ${site.funnel.length} steps, plated under the star`] : []),
      ],
      funnel: site.funnel?.map((step) => ({ label: step.step, url: new URL(step.path, site.url).toString() })),
      sections: [
        { title: "What is there", lines: site.built },
        ...(site.funnel
          ? [
              {
                title: "The funnel, in the order it happens",
                lines: [
                  ...site.funnel.map((step, index) => `${index + 1}. ${step.step} — ${step.path}`),
                  ...(site.funnelNote ? [site.funnelNote] : []),
                ],
              },
            ]
          : []),
        { title: "What to look at", lines: site.look },
        ...(site.supply
          ? [
              {
                title: "The supplier view",
                lines: [`Gives you: ${site.supply.gives}`, `Asks for: ${site.supply.wants}`, `Check first: ${site.supply.check}`],
              },
            ]
          : []),
      ],
      position: [round(position[0]), round(30 + position[1]), round(position[2])],
      size: SIZE.large,
      href: site.url,
      /* The site's own pages, the landing page first: the ring you get when you
         open it in the space. Its funnel is the record of where people go, so
         those steps are the pages that exist as stars. */
      pages: [
        { label: "The landing page", href: site.url },
        ...(site.funnel ?? []).map((step) => ({ label: step.step, href: new URL(step.path, site.url).toString() })),
      ].filter((page, index, all) => all.findIndex((entry) => entry.href === page.href) === index),
    });
  });

  /* ------------------------------------------------------- the project space */
  /* A project is not only a plinth: going in to it is a room of its own, with the
     pages standing on a ring. That room had no star of its own, which is exactly
     the gap the ask names — so every project gets one, beside it, opening the space. */
  for (const project of nodes.filter((node) => node.kind === "project")) {
    nodes.push({
      id: `space-${project.id}`,
      kind: "part",
      district: "projects",
      category: "The space inside a project",
      label: `The space inside ${project.label}`,
      parent: project.id,
      line: `The project space — ${project.label}'s pages, standing on a ring`,
      detail: `${project.label}'s own room. Every page it has stands on a ring around it and is read live when the room opens; a page that refuses to be read keeps its place and says so.\n\nThis is the space, not the site: what is inside the project as the Studio knows it.`,
      bullets: [`#atlas/${project.id}`, "Pages on a ring, read when the room opens", "Unreadable pages keep their place and say so"],
      position: [round(project.position[0] + 5), round(project.position[1] + 6), round(project.position[2] - 5)],
      size: SIZE.small * 0.9,
      href: `#atlas/${project.id}`,
    });
    project.parts = [...(project.parts ?? []), { group: "Inside it", label: "The space inside it", note: `#atlas/${project.id}` }];
  }

  for (const node of nodes) {
    node.position = [round(node.position[0] * WORLD_SCALE), round(node.position[1] * WORLD_SCALE), round(node.position[2] * WORLD_SCALE)];
  }
  const districts = DISTRICTS.filter((district) => district.id !== "anything" || apps.length > 0).map((district) => ({
    ...district,
    centre: [round(district.centre[0] * WORLD_SCALE), round(district.centre[1] * WORLD_SCALE), round(district.centre[2] * WORLD_SCALE)] as [number, number, number],
  }));

  return { nodes, edges, districts };
}

/** Case-insensitive, order-independent, and forgiving of a missing word. */
export function searchAtlas(atlas: Atlas, query: string, limit = 12): AtlasNode[] {
  const words = query.toLowerCase().split(/[^a-z0-9.]+/).filter((word) => word.length > 1);
  if (!words.length) return [];
  const scored = atlas.nodes.map((node) => {
    /* Field by field: a hit in the title outranks the summary, and the summary
       outranks a passing mention in the body. "Affiliate" must open the post
       about commission, not the shop that mentions it once in its detail. */
    const fields: [string, number][] = [
      [node.label, 8],
      [node.line, 5],
      [node.bullets.join(" "), 3],
      [node.detail, 1.5],
    ].map(([text, weight]) => [String(text).toLowerCase(), weight as number]);
    let score = 0;
    let matched = 0;
    for (const word of words) {
      const pattern = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      const hit = fields.find(([text]) => pattern.test(text)) ?? fields.find(([text]) => text.includes(word));
      if (!hit) continue;
      score += hit[1];
      matched++;
    }
    return { node, score: matched ? score + matched : 0 };
  });
  /* Ties go to the doors: a project, site or app before a page that merely
     shares its name, so a wall of page-stars cannot crowd the thing itself
     out of the first screenful. */
  const rank = (kind: AtlasNode["kind"]): number =>
    kind === "project" ? 0 : kind === "site" || kind === "app" ? 1 : kind === "room" || kind === "part" ? 2 : kind === "page" ? 7 : 4;
  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || rank(a.node.kind) - rank(b.node.kind))
    .slice(0, limit)
    .map((entry) => entry.node);
}

/** Fly to the thing the query means, if it means anything. */
export function bestMatch(atlas: Atlas, query: string): AtlasNode | null {
  return searchAtlas(atlas, query, 1)[0] ?? null;
}

/** Straight-line distance, used by the HUD to say how far a jump is. */
export const distance = (a: [number, number, number], b: [number, number, number]) =>
  Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));

export const kindColour: Record<NodeKind, string> = {
  component: "#38bdf8",
  project: "#8c5bff",
  app: "#f472b6",
  todo: "#a3e635",
  link: "#94a3b8",
  built: "#c084fc",
  capability: "#ff2bd6",
  step: "#6ee7b7",
  pack: "#ffd166",
  brief: "#7dd3fc",
  site: "#fb923c",
  template: "#22d3ee",
  page: "#fda4af",
  room: "#60a5fa",
  part: "#93c5fd",
};

export const shelfOf = (capabilityId: string) => {
  const capability = CAPABILITIES.find((entry) => entry.id === capabilityId);
  return capability ? categoryInfo(capability.category)?.label ?? capability.category : "unknown";
};

export const CATEGORY_LABELS = CATEGORIES.map((entry) => entry.label);

export function nearestDistrict(atlas: Atlas, point: [number, number, number]): District {
  let best: District = "library";
  let distance = Infinity;
  for (const district of atlas.districts) {
    const d = Math.hypot(point[0] - district.centre[0], point[2] - district.centre[2]);
    if (d < distance) {
      distance = d;
      best = district.id;
    }
  }
  return best;
}

export function nearestNode(atlas: Atlas, point: [number, number, number]) {
  let best: { node: AtlasNode; distance: number } | null = null;
  for (const node of atlas.nodes) {
    const d = Math.hypot(point[0] - node.position[0], point[1] - node.position[1], point[2] - node.position[2]);
    if (!best || d < best.distance) best = { node, distance: d };
  }
  return best;
}

export const compass = (yaw: number) => {
  const degrees = ((((-yaw * 180) / Math.PI) % 360) + 360) % 360;
  const points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return points[Math.round(degrees / 45) % 8]!;
};


/* --------------------------------------------------------------- journeys */

/**
 * A tour is the shortest honest answer to "what is this place": six stops, one
 * per district, each with a sentence you can read while the camera is moving.
 */
export interface TourStop {
  district: District;
  caption: string;
  /** Optional node to end on, so a stop can be more than a district centre. */
  node?: string;
}

export const TOUR: TourStop[] = [
  { district: "library", caption: "The process library: what we can install, each one something that has already shipped." },
  { district: "packs", caption: "Packs: several processes resolved in dependency order and opened as one pull request." },
  { district: "builder", caption: "The steps every build goes through — the reasons, not just the tasks." },
  { district: "projects", caption: "The work itself: the DJ site, the shop, and the Studio that builds both. Open one and its pages hang under it." },
  { district: "content", caption: "The writing, each piece arguing from a number we can show.", node: "brief-checkout-losing-money" },
  /* The tour ends where the building is: the chalkboard, the car, and the sheet.
     They are the three things you can put in front of yourself, so the last stop
     says so rather than leaving them to be found by accident. */
  { district: "gallery", caption: "The building: live sites as panels, the chalkboard with every lane on it, the car parked on your right, and the blueprint — the projects as a drawing." },
];

/** `#atlas/<node id>` opens the space already looking at that node. */
export function hashForNode(id: string): string {
  return `#atlas/${id}`;
}

export function nodeFromHash(hash: string, atlas: Atlas): AtlasNode | null {
  const cleaned = hash.replace(/^#/, "").trim();
  if (!cleaned) return null;
  const id = cleaned.startsWith("atlas/") ? cleaned.slice("atlas/".length) : cleaned;
  return atlas.nodes.find((node) => node.id === id) ?? null;
}

/**
 * Portrait phones have a very narrow horizontal field of view at the desktop
 * vertical FOV, which makes the whole space read as a speck. Widen vertically
 * as the aspect ratio narrows, but stop before the projection turns to jelly.
 */
export function responsiveFov(aspect: number, base = 62, max = 86): number {
  if (!Number.isFinite(aspect) || aspect <= 0) return base;
  if (aspect >= 1.4) return base;
  const horizontal = 2 * Math.atan(Math.tan((base * Math.PI) / 360) * 1.4);
  const fitted = (2 * Math.atan(Math.tan(horizontal / 2) / aspect) * 180) / Math.PI;
  return Math.min(max, Math.max(base, fitted));
}

/* ------------------------------------------------------------------ audit */

export type AuditSeverity = "high" | "medium" | "low";

export interface AuditFinding {
  id: string;
  severity: AuditSeverity;
  title: string;
  detail: string;
  /** The node the finding is about, so the HUD can fly you to it. */
  node?: string;
}

export interface AuditOptions {
  /** Supply `fs.existsSync` outside the browser to check that proofs exist. */
  exists?: (path: string) => boolean;
}

/**
 * What can be checked about the space from the data alone. Deliberately
 * mechanical: every finding is something you can act on, and the audit never
 * invents a score.
 */
export function auditAtlas(atlas: Atlas, options: AuditOptions = {}): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const push = (finding: AuditFinding) => findings.push(finding);

  const ids = new Set<string>();
  for (const node of atlas.nodes) {
    if (ids.has(node.id)) {
      push({ id: `dup-id-${node.id}`, severity: "high", title: "Duplicate node id", detail: `${node.label} shares its id with another node, so a deep link cannot tell them apart.`, node: node.id });
    }
    ids.add(node.id);

    if (node.detail.trim().length < 60) {
      push({ id: `thin-${node.id}`, severity: "low", title: "Thin description", detail: `${node.label} explains itself in ${node.detail.trim().length} characters. A node you cannot understand from the card is a node you will not use.`, node: node.id });
    }
    if (Math.abs(node.position[0]) > 200 || Math.abs(node.position[2]) > 200) {
      push({ id: `bounds-${node.id}`, severity: "high", title: "Outside the space", detail: `${node.label} sits at ${node.position.join(", ")}, beyond the 300-unit flight bound, so you cannot reach it.`, node: node.id });
    }
    if (node.kind === "project" && node.bullets.length < 2) {
      push({ id: `bare-project-${node.id}`, severity: "medium", title: "Project with no evidence", detail: `${node.label} has ${node.bullets.length} bullet${node.bullets.length === 1 ? "" : "s"}. A project in this space is meant to say what is in it.`, node: node.id });
    }
  }

  const labels = new Map<string, string[]>();
  for (const node of atlas.nodes) {
    labels.set(node.label.toLowerCase(), [...(labels.get(node.label.toLowerCase()) ?? []), node.id]);
  }
  for (const [label, owners] of labels) {
    if (owners.length > 1) {
      push({ id: `dup-label-${slugify(label)}`, severity: "medium", title: "Two nodes with the same name", detail: `${owners.length} nodes are called “${label}”, which makes search ambiguous.`, node: owners[1] });
    }
  }

  for (const edge of atlas.edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) {
      push({ id: `dangling-${edge.from}-${edge.to}`, severity: "high", title: "Edge to nowhere", detail: `A ${edge.kind} link points at ${ids.has(edge.from) ? edge.to : edge.from}, which is not in the space.` });
    }
  }

  /* Inventory nobody can reach: a process no pack installs and no post explains. */
  const mentioned = new Set<string>();
  for (const edge of atlas.edges) {
    if (edge.to.startsWith("cap-")) mentioned.add(edge.to);
    if (edge.from.startsWith("cap-")) mentioned.add(edge.from);
  }
  for (const node of atlas.nodes) {
    if (node.kind === "capability" && !mentioned.has(node.id)) {
      push({ id: `orphan-${node.id}`, severity: "low", title: "Process nothing points at", detail: `${node.label} is in the library but no pathway installs it and no post cites it. Either wireit up or say why it stands alone.`.replace("wireit", "wire it"), node: node.id });
    }
  }

  for (const district of atlas.districts) {
    if (!atlas.nodes.some((node) => node.district === district.id)) {
      push({ id: `empty-${district.id}`, severity: "medium", title: "Empty district", detail: `${district.label} has no nodes, so the space has a room with nothing in it.` });
    }
  }

  /* Briefs are the argument layer: weak facts here are weak claims out loud. */
  for (const brief of BRIEFS) {
    if (brief.facts.length < 2) {
      push({ id: `facts-${brief.slug}`, severity: "medium", title: "Thin evidence", detail: `“${brief.title}” rests on ${brief.facts.length} fact${brief.facts.length === 1 ? "" : "s"}. Two is the floor for a post that argues from numbers.`, node: `brief-${brief.slug}` });
    }
    for (const fact of brief.facts) {
      if (fact.evidence.trim().length < 8) {
        push({ id: `evidence-${brief.slug}-${slugify(fact.point).slice(0, 24)}`, severity: "medium", title: "Fact with no source", detail: `In “${brief.title}”: “${fact.point}” has the evidence “${fact.evidence}”. That is not a source.`, node: `brief-${brief.slug}` });
      }
    }
    if (options.exists) {
      for (const proof of brief.proof) {
        if (!options.exists(proof)) {
          push({ id: `proof-${brief.slug}-${slugify(proof)}`, severity: "high", title: "Proof file is missing", detail: `“${brief.title}” cites ${proof}, which is not in the repository.`, node: `brief-${brief.slug}` });
        }
      }
    }
  }

  /* Ordered worst first, then by what it is about, so the list reads. */
  const rank: Record<AuditSeverity, number> = { high: 0, medium: 1, low: 2 };
  return findings.sort((a, b) => rank[a.severity] - rank[b.severity] || a.title.localeCompare(b.title));
}

/* ------------------------------------------------------- the instrument */

/**
 * Every component of the Studio, as data.
 *
 * The Atlas was a map of the work; this is a map of the thing you are looking
 * it through. Each entry is a piece of the interface that is literally on the
 * screen — the header, the tabs, the gate, the cards — with the file that
 * builds it, so "where does that come from?" is one click.
 */
export const STUDIO_COMPONENTS: {
  id: string;
  label: string;
  line: string;
  detail: string;
  bullets: string[];
  file: string;
  /** The tab this part is, when it is a surface rather than a piece of chrome:
   *  then its page ring opens it directly instead of opening the Studio's front. */
  tab?: string;
}[] = [
  {
    id: "header",
    label: "The header",
    line: "Title, ⌘K, Enter the City, Lock — the row that never scrolls away.",
    detail:
      "The top of the Studio: what this is, the way into the two spaces, the palette, and the lock. It is one component on every tab, so the shape of the app is the same wherever you are.",
    bullets: ["studio/src/App.tsx", "One row, three groups", "Holds the door to the Atlas and the City"],
    file: "studio/src/App.tsx",
  },
  {
    id: "tabs",
    label: "The tab row",
    line: "Projects, Packs, Feature library, Builder, Search, Agent, Standards, Pitch sheet, SEO & AEO, Page audit, Universal, AEO & GEO, Anything, Shelf, Deploys, Board, City, Anatomy (3D), Atlas (3D).",
    detail:
      "Every tab in three groups: build, ask and read, look around. The grouping is the point — a long row of names is a row, not a way around. The count is not typed here on purpose: it lives in `App.tsx` and is read from there by the tests.",
    bullets: ["studio/src/App.tsx", "Grouped: build / ask / look", "Every tab is a hash link"],
    file: "studio/src/App.tsx",
  },
  {
    id: "gate",
    label: "The gate",
    line: "The front door: a token, or the two spaces without one.",
    detail:
      "Asked for a GitHub token once, in the tab, and kept in sessionStorage. The Atlas and the City do not need it; the repository tabs ask when you reach them, and only there.",
    bullets: ["studio/src/components/Gate.tsx", "Enter the Atlas → / Walk the City →", "Token in sessionStorage, never a cookie"],
    file: "studio/src/components/Gate.tsx",
  },
  {
    id: "palette",
    label: "The palette",
    line: "⌘K: every project, pack, process, brief and site, one key away.",
    detail:
      "A command palette over everything the space knows. It exists because the tabs are many and the things are hundred-and-fifty: the keyboard has to be faster than the mouse.",
    bullets: ["studio/src/components/Palette.tsx", "⌘K or Ctrl-K", "Search over the whole inventory"],
    file: "studio/src/components/Palette.tsx",
  },
  {
    id: "stars-sheet",
    label: "✷ Stars",
    line: "Every project as a list, with Fly and Go in.",
    detail:
      "The list is the index and the space is the map: Stars names each project, its page count and its address, and flies the camera to it. It exists because a constellation you have to hunt through is a wall.",
    bullets: ["studio/src/components/Atlas.tsx", "Fly moves the camera, Go in opens the room", "#stars is a link straight to it"],
    file: "studio/src/components/Atlas.tsx",
  },
  {
    id: "detail-card",
    label: "The detail card",
    line: "Select anything and it says what it is, in the space, on a board you can read.",
    detail:
      "The card is a surface in the world, not a drawer over it: it hangs beside the node you chose, faces you, and scrolls like a page. The panel in the corner keeps the buttons and your own note.",
    bullets: ["studio/src/components/Atlas.tsx", "studio/src/atlasEngine.ts", "Scroll inside it, wheel to zoom out"],
    file: "studio/src/components/Atlas.tsx",
  },
  {
    id: "project-space",
    label: "A project's own space",
    line: "A room: the front page as its sun, every page a star on a ring, every picture hanging behind it.",
    detail:
      "Open a project and the space becomes that project, in three dimensions: you stand inside it, the front page is the sun you are near, and every other page is a star on the ring around you with its own plate hanging above it. Links are drawn only where one was read off the page itself, and the note under the room says which pages would not answer. The list is still there behind a button, because a room you cannot write down is a room you cannot search.",
    bullets: [
      "studio/src/components/ProjectSpace3D.tsx",
      "studio/src/space3d.ts — the ring, the posters, the framing",
      "The list is studio/src/components/ProjectSpace.tsx",
    ],
    file: "studio/src/components/ProjectSpace3D.tsx",
  },
  {
    id: "the-builder",
    label: "The Builder",
    line: "Parts on the left, the order in the middle, the finished page in a frame on the right.",
    detail:
      "A page assembled from fourteen parts, with five accents and nothing borrowed: the opening, who you are, what you do, the price list, the booking form, opening hours, the pictures, the reviews that link to where they were left, the numbers, the process, the questions, the writing, where you are, and the small print. The preview is a real document in a sandboxed frame with its caption above it — a single self-contained file with no scripts and no requests — and the two things you can take away are that file and a brief that asks for the same page in the same order. Every fact in it is in square brackets, every number is a dash, and the banner at the top says so: a scaffold that fills itself in with plausible copy is a page that lies.",
    bullets: [
      "studio/src/components/Builder.tsx",
      "studio/src/builder.ts — the page as data, and the document it makes",
      "14 parts · 5 accents · 12 sections · no scripts, no requests",
    ],
    file: "studio/src/components/Builder.tsx",
    tab: "builder",
  },
  {
    id: "seo-and-aeo",
    label: "SEO and AEO",
    line: "Every published project against the three readers, worst score first.",
    detail:
      "A search engine needs a page it can index, an answer engine needs one it can quote, and a generative engine needs facts it can check — so the tab runs the shop's own audit engine (imported, never copied) over every published project and sorts them worst-first, with the three groups scored separately. A project with nothing published is not scored at all: there is nothing to crawl, and a zero would be a lie dressed as a mark. The lists underneath say what the audit is for, and every question it cannot answer — rankings, traffic, backlinks, field data, whether the structured data validates — with the place that does answer it.",
    bullets: [
      "studio/src/components/ProjectSeo.tsx",
      "studio/src/projectSeo.ts — worst-first, and the three groups",
      "commerce/src/siteAudit.ts — the rules, imported",
      "npm run audit:self — the same engine, on this Studio's own pages",
    ],
    file: "studio/src/components/ProjectSeo.tsx",
    tab: "seo",
  },
  {
    id: "the-pane",
    label: "The pane beside the tab",
    line: "Four faces — the space, the notes, the lane, the account — on the right of whatever you are doing.",
    detail:
      "The space began as the only thing that could sit beside the work, and the space is the one part of the Studio that needs a mouse, a wheel and a minute. The pane now has four faces: the Atlas at the width of the pane, a scratchpad saved on this device and sent nowhere, the lane read from the same registry the todo page is written from, and the account's projects. Which face it was left on is remembered; a browser that refuses storage is told, not swallowed.",
    bullets: [
      "studio/src/components/StudioPane.tsx",
      "studio/src/panes.ts — four faces, and what is remembered",
      "studio/src/notes.ts — a note that is saved when it settles",
    ],
    file: "studio/src/components/StudioPane.tsx",
  },
  {
    id: "city-bar",
    label: "The City's bar",
    line: "Where you are, a chip per room, and the way back to the Atlas.",
    detail:
      "The City is walked, not flown, so its head is a directory: the room you are standing in, every room with its count, and the two doors out. Click a chip and you are in that room.",
    bullets: ["studio/src/components/City.tsx", "studio/src/city.ts", "Rooms are data: walls, doors, slots"],
    file: "studio/src/components/City.tsx",
  },
  {
    id: "notepad",
    label: "The notepad",
    line: "A scratchpad in the Atlas, kept in this browser, exported as Markdown.",
    detail:
      "Notes belong to the person reading, not to the repository, so they live in local storage with Copy and Download .md. The pinned note on a node is the same idea at a smaller scale.",
    bullets: ["studio/src/components/Atlas.tsx", "atlas:notes:v1", "Across devices: a gist on your own account"],
    file: "studio/src/components/Atlas.tsx",
  },
  {
    id: "fullscreen",
    label: "Full screen",
    line: "The space without the browser's furniture.",
    detail:
      "One button, the Fullscreen API, and an Escape that still works. It matters because a constellation read through two toolbars is a constellation half seen.",
    bullets: ["studio/src/components/Atlas.tsx", "Fullscreen API", "Escape restores"],
    file: "studio/src/components/Atlas.tsx",
  },
  {
    id: "pitch-sheet",
    label: "The pitch sheet",
    line: "A URL in, five faults out, an email, and a list that remembers.",
    detail:
      "The sales instrument: read a public page, name five faults with what each one costs, draft the email and keep the prospect list. The list is the part that makes it a process rather than a demo.",
    bullets: ["studio/src/components/Pitch.tsx", "studio/src/pitch.ts", "Prospects persist between visits"],
    file: "studio/src/components/Pitch.tsx",
    tab: "pitch",
  },
  {
    id: "standards",
    label: "The Standards board",
    line: "The house rules, and which of them the code actually keeps.",
    detail:
      "A board of the decisions this project made — no invented links, honest empty states, a gate that explains itself — each one pointing at where it is enforced.",
    bullets: ["studio/src/components/Standards.tsx", "studio/src/standards.ts", "Rules are checked in tests where they can be"],
    file: "studio/src/components/Standards.tsx",
    tab: "standards",
  },
  {
    id: "anything-tab",
    label: "The Anything tab",
    line: "Every app on anything.com, with its parts, read and never changed.",
    detail:
      "A read-only view of the Anything account through this deployment's key: the projects, what is inside each one, and Copy the scan — which is how the inventory leaves a deployment whose key cannot be read back.",
    bullets: ["studio/src/components/Anything.tsx", "studio/src/anythingClient.ts", "api/anything.ts is the bridge"],
    file: "studio/src/components/Anything.tsx",
    tab: "anything",
  },
  {
    id: "feel-row",
    label: "The feel row",
    line: "Four looks, a speed switch, and a turbo button that latches.",
    detail:
      "Nebula, Observatory, Blueprint and City: the same data, four ways of lighting it. The look is remembered on the device, because a space you have to restyle every visit is a space you stop visiting.",
    bullets: ["studio/src/components/Atlas.tsx", "studio/src/atlasEngine.ts", "atlas:feel:v2"],
    file: "studio/src/atlasEngine.ts",
  },
  {
    id: "site-panels",
    label: "The site panels",
    line: "A live page hanging in the space, in CSS3D, with a link out if it refuses framing.",
    detail:
      "Each site in the gallery is a panel in three dimensions holding a real iframe. Most big sites refuse to be framed; the panel says so and the link is the way in, rather than a blank rectangle with no explanation.",
    bullets: ["studio/src/atlasEngine.ts", "CSS3DRenderer", "api/site ?thumb= for the link card"],
    file: "studio/src/atlasEngine.ts",
  },
  {
    id: "search",
    label: "Search",
    line: "One box over every star, ranking a title match above a passing mention.",
    detail:
      "Search pulses its matches in the world instead of listing them in a column: the answer to \"where is that?\" is a place, so the result is a place.",
    bullets: ["studio/src/components/Atlas.tsx", "studio/src/atlas.ts searchAtlas", "Matches glow in situ"],
    file: "studio/src/atlas.ts",
    tab: "search",
  },

  /* ------------------------------------------------------- the five surfaces */
  /* The Studio's own tabs that had no star. They were the last things you could
     reach in the app and not in the space, which is the wrong way round: the
     space is supposed to hold everything. Each one carries the tab it opens, so
     its ring is a way in rather than a description of a way in. */
  {
    id: "page-audit",
    label: "Page audit",
    line: "One page against three readers: a search engine, an answer engine, a generative engine.",
    detail:
      "The same engine the shop gives away, imported rather than copied, so the verdict here and the verdict at /audit.html cannot drift apart. It reads the page and the three files beside it — robots.txt, sitemap.xml, llms.txt — and every check carries the evidence it found and the one fix that would change it. A check that needed a file it could not read is reported as unchecked, never as a pass.",
    bullets: ["studio/src/components/PageAudit.tsx", "commerce/src/siteAudit.ts (imported, not copied)", "api/site ?raw= for the four reads"],
    file: "studio/src/components/PageAudit.tsx",
    tab: "audit",
  },
  {
    id: "universal",
    label: "Universal",
    line: "One site against the inventory: what it has, what it does not, and the page that proves it.",
    detail:
      "The audit: pick a site, and the Universal says what each function would look like there, whether it is there, and the page that proves either answer. A score without a page is an opinion.",
    bullets: ["studio/src/components/Universal.tsx", "api/site reads the pages", "17 tests on the inventory"],
    file: "studio/src/components/Universal.tsx",
    tab: "universal",
  },
  {
    id: "pitch",
    label: "Pitch sheet",
    line: "A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first.",
    detail:
      "Point it at a stranger's site and it writes the page you would send them: the five faults that matter, what each one costs, the first thing to fix, the package that fits, and the email. Kept in a list you can reopen, because a pitch you cannot find again is a pitch you make twice.",
    bullets: ["studio/src/components/Pitch.tsx", "studio/src/sitecheck.ts", "Saved pitches, with the email"],
    file: "studio/src/components/Pitch.tsx",
    tab: "pitch",
  },
  {
    id: "agent",
    label: "Agent",
    line: "Describe the change; it drafts the files; you read them and open the pull request.",
    detail:
      "The one place the Studio writes rather than reads. A change is described in a sentence, the draft comes back as files you can read line by line, and nothing reaches the repository until you open the pull request yourself.",
    bullets: ["studio/src/components/Draft.tsx", "api/draft", "Review, then pull request"],
    file: "studio/src/components/Draft.tsx",
    tab: "draft",
  },
  {
    id: "search-tab",
    label: "Repository search",
    line: "Look inside every project's files, and at one public page outside them.",
    detail:
      "The other search: the one in the tab reads the files, not the space. Code search over every project on the account, plus a single public page, so a question about what the code does is answered by the code.",
    bullets: ["studio/src/components/Search.tsx", "studio/src/codeSearch.ts", "The in-space search is the same idea, placed"],
    file: "studio/src/components/Search.tsx",
    tab: "search",
  },
];
