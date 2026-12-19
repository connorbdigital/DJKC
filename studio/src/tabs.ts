/**
 * The Studio's tabs, as a list — and the one function that turns a hash into one.
 *
 * This lived inside `App.tsx`, which was fine until something else needed to know
 * what the Studio contains: the Atlas of the Studio lists every tab as a place, and
 * a second copy of the list would drift from the first within a week. One list,
 * two readers.
 */

export type Tab =
  | "index"
  | "bench"
  | "projects"
  | "packs"
  | "features"
  | "builder"
  | "search"
  | "draft"
  | "standards"
  | "pitch"
  | "audit"
  | "seo"
  | "universal"
  | "webmail"
  | "resources"
  | "deploys"
  | "anything"
  | "atlas"
  | "city"
  | "anatomy"
  | "answers"
  | "board"
  | "supplier"
  | "payments"
  | "where"
  | "places"
  | "data"
  | "history"
  | "templates"
  | "showcase";

/** `#tab=shelf` opens that tab, and `#atlas/<node>` has to open the space.
 *  A link you cannot share is a link you have to describe instead. */
export function tabFromHash(hash: string): Tab {
  const wanted = hash.replace(/^#/, "");
  /* `#atlas/<node>` opens the space; `#city` and `#stars` are shouted in words. */
  if (wanted.startsWith("atlas/")) return "atlas";
  const named = (wanted.startsWith("tab=") ? wanted.slice(4) : wanted).split("&")[0]!;
  if (named === "stars") return "atlas";
  if (named === "city") return "city";
  if (named === "entrance") return "city";
  return TABS.some((entry) => entry.id === named) ? (named as Tab) : "projects";
}

/** Three groups: a list of tabs in a row is a row, not a way around. */
export type Group = "build" | "ask" | "look";

export const GROUPS: { id: Group; label: string }[] = [
  { id: "build", label: "Build" },
  { id: "ask", label: "Ask and read" },
  { id: "look", label: "Look around" },
];

export const TABS: { id: Tab; label: string; blurb: string; group: Group; glyph: string }[] = [
  {
    id: "index",
    label: "Index",
    group: "look",
    glyph: "≡",
    blurb:
      "One page with everything in the Studio: every tab as a link, every document, and plain explanations of the Atlas and of the Studio itself.",
  },
  {
    id: "bench",
    label: "Workbench",
    group: "build",
    glyph: "⚒",
    blurb:
      "One project at a time: what is failing on its pages, worst first, and the file in this repository that writes each one — with the work order you can copy or open as an issue.",
  },
  { id: "projects", label: "Projects", group: "build", glyph: "▦", blurb: "Everything on the account, newest first, with its history." },
  { id: "packs", label: "Packs", group: "build", glyph: "▤", blurb: "Whole setups — a working site in one pull request, dependencies included." },
  { id: "features", label: "Feature library", group: "build", glyph: "◈", blurb: "What already ships, ready to copy into another project." },
  {
    id: "builder",
    label: "Builder",
    group: "build",
    glyph: "▣",
    blurb: "Assemble a page out of parts, see it whole, and take it away as HTML or as a brief.",
  },
  { id: "search", label: "Search", group: "ask", glyph: "⌕", blurb: "Look inside every project, and at one public page outside them." },
  { id: "draft", label: "Agent", group: "ask", glyph: "✎", blurb: "Describe the change; the agent drafts files; you review and open the pull request." },
  {
    id: "standards",
    label: "Standards",
    group: "build",
    glyph: "✓",
    blurb: "Everything a website should have, scored against the shop and the band — with the gaps named and the two best examples of each line.",
  },
  {
    id: "pitch",
    label: "Pitch sheet",
    group: "ask",
    glyph: "◫",
    blurb: "A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first, and the package that fits — kept in a list you can reopen, with the email to send and a link to the site.",
  },
  {
    id: "seo",
    label: "SEO & AEO",
    group: "ask",
    glyph: "◎",
    blurb: "Every published project against the three readers: what a search engine indexes, what an answer engine quotes, what a model can check.",
  },
  {
    id: "audit",
    label: "Page audit",
    group: "ask",
    glyph: "◎",
    blurb:
      "One address in: the page and the three files beside it, judged for a search engine, an answer engine and a generative engine — with the evidence and the fix.",
  },
  {
    id: "universal",
    label: "Universal",
    group: "ask",
    glyph: "⊞",
    blurb:
      "What every site should have, worked out from the sites the Studio has actually read — and an audit of one site against it: what it has, what it does not, and the page that proves each one.",
  },
  {
    id: "anything",
    label: "Anything",
    group: "ask",
    glyph: "✧",
    blurb: "The projects you built on anything.com, read with this deployment's key — listed, never changed.",
  },
  {
    id: "webmail",
    label: "Webmail",
    group: "look",
    glyph: "✉",
    blurb:
      "Your mail lives at Zoho, not here — but the records that make it work, the order to add them in, and a read-back of what the domain actually publishes are all here, because that is the part that goes wrong.",
  },
  {
    id: "resources",
    label: "Shelf",
    group: "look",
    glyph: "☰",
    blurb: "The todo, the sourcing links, and every key the two deployed projects read.",
  },
  {
    id: "deploys",
    label: "Deploys",
    group: "look",
    glyph: "◇",
    blurb:
      "What is serving, and from which commit: the three projects this repository deploys, read from Vercel — with a build in flight and a failed build reported separately from the commit that is live.",
  },
  {
    id: "city",
    label: "City",
    group: "look",
    glyph: "▣",
    blurb:
      "Walk the building: a corridor with a room for every district. Stand in the Projects room and open one, and its own room holds every page and the links between them. Everything in the Atlas, at the scale of a person.",
  },
  {
    id: "anatomy",
    label: "Anatomy (3D)",
    group: "look",
    glyph: "◱",
    blurb:
      "A page as the parts it is made of, standing in the room: the header as a band, the sidebar beside the content, the hero above it. Read from the HTML, not photographed, so you can turn it and see the proportions.",
  },
  {
    id: "answers",
    label: "AEO & GEO",
    group: "ask",
    glyph: "“",
    blurb:
      "The two engines that quote: what an answer engine can lift from a page, and whether a generative engine can check its facts. Works on pasted or saved HTML, with no key and no network.",
  },
  {
    id: "places",
    label: "Places",
    group: "look",
    glyph: "⌗",
    blurb:
      "The Atlas of the Studio: every tab as a room in a plan, with what is inside it and a link that goes there — the Chalkboard is a room with a board in it.",
  },
  {
    id: "templates",
    label: "Templates",
    group: "build",
    glyph: "▦",
    blurb:
      "The seven business templates as cards: the picture of each demo, the pages it ships, the schema those pages carry, and what the business still needs before it can trade — with every page the Studio has written underneath.",
  },
  {
    id: "showcase",
    label: "The work",
    group: "look",
    glyph: "◫",
    blurb:
      "Every property with the picture we took of it: the band, the shop, the Studio, the CRM — and the sites worth looking at kept on the same wall.",
  },
  {
    id: "history",
    label: "History",
    group: "look",
    glyph: "≡",
    blurb:
      "Every commit in the window, grouped by month, with the incidents pinned to the commit that caused them. Read from git, so the mistakes are still on the rail.",
  },
  {
    id: "data",
    label: "Data",
    group: "look",
    glyph: "▩",
    blurb:
      "What is public, what is private and what is secret, each with the file that enforces it — and the incidents that put the guards there. The repository is public: this is what that costs, and what it must never cost again.",
  },
  {
    id: "where",
    label: "Where each is",
    group: "build",
    glyph: "◈",
    blurb:
      "Every property against the same six stages — brief, built, published, measured, answerable, earning — with what proves each one, what needs doing next, and a hologram of what is actually inside it.",
  },
  {
    id: "payments",
    label: "Money",
    group: "build",
    glyph: "◉",
    blurb:
      "The ways SiteBuildup can be paid: a deposit, an invoice, a monthly care plan, a card reader — what each is for, what it needs, and what is already in the code.",
  },
  {
    id: "supplier",
    label: "Supplier",
    group: "ask",
    glyph: "⌸",
    blurb:
      "A distributor's email, and the website it is really asking about: the three answers to send, the four commitments in plain words, and the checklist the shop has to pass.",
  },
  {
    id: "board",
    label: "Board",
    group: "look",
    glyph: "▨",
    blurb:
      "The todo lane on a chalkboard: drag a note between Now, Next and Later, pick up the chalk, and leave the registry itself untouched.",
  },
  {
    id: "atlas",
    label: "Atlas (3D)",
    group: "look",
    glyph: "✷",
    blurb: "Fly through every project, process, pathway and blog post at once. Works with the keyboard, and in a headset where one is attached.",
  },
];

