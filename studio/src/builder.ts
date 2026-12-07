/**
 * The builder: a page assembled from parts, and the HTML that comes out of it.
 *
 * Every project on the account is a pile of parts, and the question that follows
 * "what is in it" is "what should it be". Answering that in prose is a brief;
 * answering it in order, with the sections in the sequence you want, is a page —
 * and a page is something you can look at, copy, and hand to Anything as a shape
 * rather than a paragraph.
 *
 * So this module is deliberately two things and no more: the page as data (a name,
 * an accent, an ordered list of blocks) and the page as a document (`renderPage`
 * makes one self-contained HTML file with no network requests at all). The parts
 * are this repository's own — no template, no framework, no borrowed design — and
 * the copy is written as placeholder text in square brackets, because a builder
 * that invents prices, clients and testimonials is a builder that ships lies.
 * The banner at the top of the rendered page says the same thing to whoever opens
 * it, and the brief says it to whoever is asked to finish it.
 *
 * Pure on purpose: no DOM, no `document`, no storage. `renderPage` returns a string
 * and the tests can read it.
 */
import { BRIEF_MAX } from "./anythingAudit";

export type BlockId =
  | "hero"
  | "stats"
  | "services"
  | "prices"
  | "booking"
  | "gallery"
  | "process"
  | "faq"
  | "reviews"
  | "about"
  | "blog"
  | "hours"
  | "contact"
  | "footer";

export type BlockGroup = "story" | "sell" | "book" | "proof" | "house";

export interface BlockInfo {
  id: BlockId;
  label: string;
  /** What it holds, in the words of somebody deciding whether to add it. */
  blurb: string;
  group: BlockGroup;
}

export const BLOCK_GROUP_LABEL: Record<BlockGroup, string> = {
  story: "Telling the story",
  sell: "Selling something",
  book: "Taking a booking",
  proof: "Proving it",
  house: "Housekeeping",
};

/**
 * The parts. Fourteen, because a catalogue of sixty is a catalogue you scroll
 * instead of a page you build.
 */
export const BLOCKS: BlockInfo[] = [
  { id: "hero", label: "The opening", blurb: "One headline, one sentence, one button. The top of the page.", group: "story" },
  { id: "about", label: "Who you are", blurb: "Two paragraphs and a face, or nothing at all.", group: "story" },
  { id: "services", label: "What you do", blurb: "A grid of the things you sell, each with one line.", group: "story" },
  { id: "prices", label: "The price list", blurb: "Three tiers, what each includes, and what it does not.", group: "sell" },
  { id: "booking", label: "The booking form", blurb: "Date, time, name, email — and a sentence saying what happens next.", group: "book" },
  { id: "hours", label: "When you answer", blurb: "Opening hours and the response time you actually keep.", group: "book" },
  { id: "gallery", label: "The pictures", blurb: "A row of work, each with one line about what it was.", group: "proof" },
  { id: "reviews", label: "What people said", blurb: "Only reviews that link to where they were left.", group: "proof" },
  { id: "stats", label: "The numbers", blurb: "Four figures that are true, or four dashes.", group: "proof" },
  { id: "process", label: "How it works", blurb: "Numbered steps with what the customer does at each one.", group: "story" },
  { id: "faq", label: "Questions", blurb: "Six questions answered in the first line.", group: "house" },
  { id: "blog", label: "Writing", blurb: "Three posts, dated, with who wrote them.", group: "house" },
  { id: "contact", label: "Where you are", blurb: "Address, email, phone, and one line about what happens when they send.", group: "house" },
  { id: "footer", label: "The small print", blurb: "Legal name, company number, VAT, and the policy links.", group: "house" },
];

export const BLOCK_IDS: BlockId[] = BLOCKS.map((block) => block.id);

export function blockInfo(id: BlockId): BlockInfo {
  return BLOCKS.find((block) => block.id === id) ?? BLOCKS[0]!;
}

/** Twelve sections is a long page; twenty is a page nobody reads to the end. */
export const PAGE_MAX = 12;

export type AccentId = "ink" | "chalk" | "green" | "red" | "acid";

export interface Accent {
  id: AccentId;
  label: string;
  hex: string;
  /** One line, in the same voice as the wrap shop's swatches. */
  note: string;
}

export const ACCENTS: Accent[] = [
  { id: "ink", label: "Ink", hex: "#8b5cf6", note: "Violet on near-black. The Studio's own colour, for when nothing else is asked for." },
  { id: "chalk", label: "Chalk", hex: "#e5e7eb", note: "White on charcoal: quiet, legible, impossible to get wrong." },
  { id: "green", label: "Racing green", hex: "#1f7a4d", note: "Deep and old-fashioned. Suits anything with a price on it." },
  { id: "red", label: "Candy red", hex: "#e11d48", note: "Loud, and only right once. Use it on one button, not on the page." },
  { id: "acid", label: "Acid yellow", hex: "#d7f24a", note: "Reads best on dark and never on white. For a shop with a sense of humour." },
];

export function accentInfo(id: AccentId): Accent {
  return ACCENTS.find((accent) => accent.id === id) ?? ACCENTS[0]!;
}

export interface Page {
  name: string;
  accent: AccentId;
  blocks: BlockId[];
}

export const DEFAULT_PAGE: Page = {
  name: "A page for this project",
  accent: "ink",
  blocks: ["hero", "services", "prices", "booking", "contact", "footer"],
};

export const PAGE_MAX_NAME = 70;

/* ------------------------------------------------------------------ editing */

const asPage = (page: Page): Page => ({
  name: page.name.slice(0, PAGE_MAX_NAME),
  accent: accentInfo(page.accent).id,
  blocks: page.blocks.filter((id) => BLOCK_IDS.includes(id)).slice(0, PAGE_MAX),
});

export function setName(page: Page, name: string): Page {
  return asPage({ ...page, name });
}

export function setAccent(page: Page, accent: AccentId): Page {
  return asPage({ ...page, accent });
}

/**
 * Adds a block at the end.
 *
 * The same block twice is allowed on purpose — two price lists is a real page for
 * a business with two kinds of customer — but only up to the ceiling, and the
 * function says whether it added anything so the button can tell the difference
 * between "done" and "no more room".
 */
export function addBlock(page: Page, id: BlockId): { page: Page; added: boolean } {
  if (!BLOCK_IDS.includes(id) || page.blocks.length >= PAGE_MAX) return { page: asPage(page), added: false };
  return { page: asPage({ ...page, blocks: [...page.blocks, id] }), added: true };
}

export function removeBlock(page: Page, index: number): Page {
  return asPage({ ...page, blocks: page.blocks.filter((_, at) => at !== index) });
}

/** Moves a block one place in the order. A move off either end is no move at all. */
export function moveBlock(page: Page, index: number, by: number): Page {
  const to = index + by;
  if (index < 0 || index >= page.blocks.length || to < 0 || to >= page.blocks.length) return asPage(page);
  const blocks = [...page.blocks];
  const [held] = blocks.splice(index, 1);
  blocks.splice(to, 0, held!);
  return asPage({ ...page, blocks });
}

export function describePage(page: Page): string {
  if (!page.blocks.length) return "No sections yet — the page is a name and a colour.";
  const names = page.blocks.map((id) => blockInfo(id).label.toLowerCase());
  return `${page.blocks.length} section${page.blocks.length === 1 ? "" : "s"}: ${names.join(" · ")}.`;
}

/* ------------------------------------------------------------------ storage */

export const PAGE_KEY = "studio-builder-page";

export function readPage(storage: Pick<Storage, "getItem"> | null | undefined): Page {
  if (!storage) return { ...DEFAULT_PAGE };
  try {
    const held = storage.getItem(PAGE_KEY);
    if (!held) return { ...DEFAULT_PAGE };
    const parsed = JSON.parse(held) as Partial<Page>;
    return asPage({
      name: typeof parsed.name === "string" ? parsed.name : DEFAULT_PAGE.name,
      accent: (parsed.accent as AccentId) ?? DEFAULT_PAGE.accent,
      blocks: Array.isArray(parsed.blocks) ? (parsed.blocks as BlockId[]) : DEFAULT_PAGE.blocks,
    });
  } catch {
    return { ...DEFAULT_PAGE };
  }
}

export function writePage(storage: Pick<Storage, "setItem"> | null | undefined, page: Page): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PAGE_KEY, JSON.stringify(asPage(page)));
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------- markup */

/** Text that came from a person is text, never markup. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const section = (id: BlockId, title: string, body: string, label?: string): string =>
  `<section class="blk blk-${id}"${label ? ` aria-label="${escapeHtml(label)}"` : ""}>\n  <h2>${escapeHtml(title)}</h2>\n${body}\n</section>`;

/**
 * Each block is a small amount of honest scaffolding.
 *
 * Square brackets are the point: a placeholder that looks like a placeholder is
 * one somebody replaces, and every one of them is also named in the brief. None
 * of them is a number, a client, a review or a date, because those are exactly
 * the things that must never be invented.
 */
const BLOCK_HTML: Record<BlockId, (page: Page) => string> = {
  hero: (page) =>
    section(
      "hero",
      page.name || "[the headline]",
      `  <p>[One sentence saying what you do, for whom, and where.]</p>\n  <p><a class="cta" href="#contact">[The one thing you want them to do]</a></p>`,
      "The opening"
    ),
  about: () =>
    section(
      "about",
      "Who you are",
      `  <p>[Two paragraphs, in the first person, naming the person who does the work.]</p>\n  <p>[Where you are, and how long you have been doing it.]</p>`,
      "About"
    ),
  services: () =>
    section(
      "services",
      "What you do",
      `  <ul class="grid">\n    <li><strong>[Service one]</strong><span>[One line about it.]</span></li>\n    <li><strong>[Service two]</strong><span>[One line about it.]</span></li>\n    <li><strong>[Service three]</strong><span>[One line about it.]</span></li>\n  </ul>`,
      "Services"
    ),
  prices: () =>
    section(
      "prices",
      "Prices",
      `  <p class="note">Every price on this page comes from one table. If it is written twice, it will disagree with itself.</p>\n  <ul class="grid three">\n    <li><strong>[Tier]</strong><span class="price">[£0]</span><span>[What is included.]</span><span class="note">[What is not.]</span></li>\n    <li><strong>[Tier]</strong><span class="price">[£0]</span><span>[What is included.]</span><span class="note">[What is not.]</span></li>\n    <li><strong>[Tier]</strong><span class="price">[£0]</span><span>[What is included.]</span><span class="note">[What is not.]</span></li>\n  </ul>\n  <p class="note">[VAT: included, or added at checkout — said here, not only in the terms.]</p>`,
      "Prices"
    ),
  booking: () =>
    section(
      "booking",
      "Book it",
      `  <form class="form" action="#" method="post">\n    <label>Name <input name="name" autocomplete="name" required></label>\n    <label>Email <input name="email" type="email" autocomplete="email" required></label>\n    <label>Date <input name="date" type="date" required></label>\n    <label>Anything we should know <textarea name="notes" rows="3"></textarea></label>\n    <button type="submit">[Send it]</button>\n  </form>\n  <p class="note">[What happens next, and how soon — a promise, not a hope.]</p>`,
      "Booking"
    ),
  hours: () =>
    section(
      "hours",
      "When you answer",
      `  <dl class="pair"><dt>[Monday to Friday]</dt><dd>[09:00–17:00]</dd><dt>[Saturday]</dt><dd>[By appointment]</dd><dt>[Sunday]</dt><dd>[Closed]</dd></dl>\n  <p class="note">[Reply within one working day — the time you actually keep.]</p>`,
      "Opening hours"
    ),
  gallery: () =>
    section(
      "gallery",
      "The work",
      `  <ul class="grid">\n    <li><figure><div class="shot"><span>[photo]</span></div><figcaption>[What it was, in one line.]</figcaption></figure></li>\n    <li><figure><div class="shot"><span>[photo]</span></div><figcaption>[What it was, in one line.]</figcaption></figure></li>\n    <li><figure><div class="shot"><span>[photo]</span></div><figcaption>[What it was, in one line.]</figcaption></figure></li>\n  </ul>`,
      "Gallery"
    ),
  reviews: () =>
    section(
      "reviews",
      "What people said",
      `  <blockquote><p>[The review, word for word.]</p><footer><a href="[link to where it was left]">[Name, on the platform]</a></footer></blockquote>\n  <p class="note">No link, no review. An invented one is not a grey area — it is unlawful under the DMCC Act 2024.</p>`,
      "Reviews"
    ),
  stats: () =>
    section(
      "stats",
      "The numbers",
      `  <ul class="stats">\n    <li><strong>—</strong><span>[what this counts]</span></li>\n    <li><strong>—</strong><span>[what this counts]</span></li>\n    <li><strong>—</strong><span>[what this counts]</span></li>\n    <li><strong>—</strong><span>[what this counts]</span></li>\n  </ul>\n  <p class="note">A dash means the number is not known yet. It is better than a figure nobody measured, and it is what the page shows until somebody does.</p>`,
      "Numbers"
    ),
  process: () =>
    section(
      "process",
      "How it works",
      `  <ol class="steps">\n    <li><strong>[The first step]</strong> [What you do, and what the customer does at this point.]</li>\n    <li><strong>[The second step]</strong> [Same again.]</li>\n    <li><strong>[The third step]</strong> [When it is finished, and what they get.]</li>\n  </ol>`,
      "Process"
    ),
  faq: () =>
    section(
      "faq",
      "Questions",
      `  <dl class="qa">\n    <dt>[The question people actually ask]</dt><dd>[The answer, in the first line.]</dd>\n    <dt>[The awkward one]</dt><dd>[Answered anyway.]</dd>\n    <dt>[The one about price]</dt><dd>[The real answer, with the real number.]</dd>\n  </dl>`,
      "Questions"
    ),
  blog: () =>
    section(
      "blog",
      "Writing",
      `  <ul class="grid">\n    <li><a href="#">[The title of the post]</a><span class="note">[Date] · [who wrote it]</span></li>\n    <li><a href="#">[The title of the post]</a><span class="note">[Date] · [who wrote it]</span></li>\n    <li><a href="#">[The title of the post]</a><span class="note">[Date] · [who wrote it]</span></li>\n  </ul>`,
      "Writing"
    ),
  contact: () =>
    section(
      "contact",
      "Where you are",
      `  <dl class="pair"><dt>Email</dt><dd>[one address, used everywhere]</dd><dt>Phone</dt><dd>[one number, that is answered]</dd><dt>Address</dt><dd>[the postal address]</dd></dl>\n  <p class="note">[What happens when they send, and how long it takes.]</p>`,
      "Contact"
    ),
  footer: () =>
    `<footer class="blk blk-footer" aria-label="The small print">\n  <p>[Trading name], [legal name], company [number], VAT [number].</p>\n  <p><a href="#">Privacy</a> · <a href="#">Terms</a> · <a href="#">Cookies</a> · <a href="#">Complaints</a></p>\n  <p class="note">Written into the page, not left to a template.</p>\n</footer>`,
};

const STYLE = (accent: Accent) => `:root {
  --accent: ${accent.hex};
  --ink: #f4f1f8;
  --dim: #b4a9c6;
  --bg: #0a0713;
  --card: #140e22;
  --line: #ffffff1f;
}
* { box-sizing: border-box; }
html { color-scheme: dark; }
body {
  margin: 0;
  background: radial-gradient(120% 80% at 10% 0%, #1a0f2e 0%, var(--bg) 60%), var(--bg);
  color: var(--ink);
  font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  padding: 0 clamp(1rem, 4vw, 3rem) 3rem;
}
header.scaffold, .scaffold {
  margin: 0 calc(-1 * clamp(1rem, 4vw, 3rem)) 1.6rem;
  padding: .5rem clamp(1rem, 4vw, 3rem);
  background: #2a1b06;
  color: #ffe9b8;
  font-size: .8rem;
  border-bottom: 1px solid #ffffff1a;
  position: sticky;
  top: 0;
  z-index: 2;
}
.blk { max-width: 62rem; margin: 0 auto; padding: 2.2rem 0; border-top: 1px solid var(--line); }
.blk:first-of-type { border-top: 0; }
h1 { font-size: clamp(1.9rem, 5vw, 3rem); line-height: 1.1; margin: 2rem auto .6rem; max-width: 62rem; letter-spacing: -.02em; }
h2 { font-size: clamp(1.15rem, 2.4vw, 1.5rem); margin: 0 0 .8rem; letter-spacing: -.01em; }
p { margin: 0 0 .8rem; color: var(--dim); max-width: 44rem; }
.blk-hero p { font-size: 1.05rem; }
.cta, button {
  display: inline-block;
  margin-top: .5rem;
  padding: .62rem 1.1rem;
  border-radius: 999px;
  border: 1px solid #ffffff2e;
  background: var(--accent);
  color: #0a0713;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
a { color: var(--accent); }
.grid { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: .8rem; margin: 0; padding: 0; }
.grid li { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: .9rem 1rem; display: grid; gap: .3rem; }
.grid.three li { border-top: 2px solid var(--accent); }
.price { font-size: 1.5rem; font-weight: 700; letter-spacing: -.02em; }
.note { font-size: .82rem; color: var(--dim); opacity: .9; }
.form { display: grid; gap: .7rem; max-width: 32rem; }
.form label { display: grid; gap: .25rem; font-size: .85rem; color: var(--dim); }
input, textarea {
  font: inherit; padding: .55rem .7rem; border-radius: 10px;
  border: 1px solid var(--line); background: var(--card); color: var(--ink);
}
.pair, .qa { display: grid; grid-template-columns: max-content 1fr; gap: .45rem 1.2rem; margin: 0 0 .8rem; max-width: 44rem; }
.pair dt, .qa dt { font-weight: 600; color: var(--ink); }
.pair dd, .qa dd { margin: 0; color: var(--dim); }
.qa { grid-template-columns: 1fr; }
.qa dd { margin-bottom: .6rem; }
.stats { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr)); gap: .8rem; margin: 0; padding: 0; }
.stats li { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: .9rem; display: grid; gap: .2rem; }
.stats strong { font-size: 1.9rem; color: var(--accent); letter-spacing: -.02em; }
.steps { max-width: 44rem; padding-left: 1.2rem; color: var(--dim); display: grid; gap: .7rem; }
.steps strong { color: var(--ink); }
figure { margin: 0; }
.shot { aspect-ratio: 4 / 3; border-radius: 10px; border: 1px dashed var(--line); display: grid; place-items: center; color: var(--dim); font-size: .8rem; }
blockquote { margin: 0; max-width: 44rem; border-left: 2px solid var(--accent); padding-left: 1rem; }
blockquote p { color: var(--ink); font-size: 1.05rem; }
.blk-footer { font-size: .82rem; }
.blk-footer p { max-width: none; }`;

/**
 * The page, as one file.
 *
 * No `<script>`, no font, no image, no request: the document is the whole
 * document, so it can be opened from disk, dropped into a project, or sent to an
 * agent without a build step in between. The scaffold banner is not stylable away
 * by accident — it is the first thing in the body, and it says what is in square
 * brackets.
 */
export function renderPage(page: Page): string {
  const clean = asPage(page);
  const accent = accentInfo(clean.accent);
  const name = escapeHtml(clean.name || "Untitled page");
  const body = clean.blocks.map((id) => BLOCK_HTML[id](clean)).join("\n\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${escapeHtml(describePage(clean))}">
<style>
${STYLE(accent)}
</style>
</head>
<body>
<header class="scaffold">Scaffold from the Studio — every square bracket is a fact to fill in, and nothing here was invented.</header>
<h1>${name}</h1>

${body || "<p class=\"note\">No sections yet. Add one in the Studio.</p>"}
</body>
</html>`;
}

/**
 * The brief: the same page, asked for as work.
 *
 * It carries the order, the accent's rule, and the two prohibitions that matter —
 * nothing invented, and no second copy of a price — because those are the two
 * things a page built from a scaffold gets wrong first.
 */
export function pageBrief(page: Page): string {
  const clean = asPage(page);
  const accent = accentInfo(clean.accent);
  const names = clean.blocks.map((id, index) => `${index + 1}. ${blockInfo(id).label} — ${blockInfo(id).blurb}`);
  const prompt = [
    `Build one page called "${clean.name || "Untitled page"}" with these sections, in this order, and do not add a section that is not listed:`,
    ...names,
    "",
    `Accent colour: ${accent.label} (${accent.hex}). ${accent.note}`,
    "Use it on buttons, links, one border per card and nothing else. One typeface, two weights. No second palette.",
    "",
    "Fill every square bracket with something true from the project's own config, and delete the bracket with it. If a fact is not in the project, leave the space out and say which one in your reply — do not invent a price, a client, a review, a date or a metric.",
    "",
    "Every repeated fact — price, phone, email, address, hours — lives in one config module and is rendered from it. A price typed into two places is two prices.",
    "",
    "Accessibility and structure: one h1 (the page name), one h2 per section in the order above, real form labels on the booking form, and enough contrast in the accent for text on the page background.",
    "",
    `Acceptance before you stop: the page has exactly ${clean.blocks.length} section${clean.blocks.length === 1 ? "" : "s"} in the order above; grepping the source for "[" returns no placeholder; each price appears in one module; the page returns 200 and renders without JavaScript; no two sections share an h2.`,
  ].join("\n");
  return prompt.slice(0, BRIEF_MAX);
}

/* --------------------------------------------------- from one of your projects */

/**
 * Which part of a project becomes which section of a page.
 *
 * Anything gives a project's parts as names — "Booking", "Prices", "Gallery",
 * "Contact" — and a name is what a section is. These are the words those names
 * use; the mapping is deliberately a table rather than a guess at what a part
 * does, so the same project always produces the same page and a name nobody
 * recognises is reported instead of being swallowed.
 */
const SECTION_WORDS: { id: BlockId; words: string[] }[] = [
  { id: "booking", words: ["book", "booking", "appointment", "enquire", "enquiry", "reserve", "quote", "reservation"] },
  { id: "prices", words: ["price", "prices", "pricing", "cost", "costs", "package", "packages", "plan", "plans", "tier", "tiers", "rate", "rates"] },
  { id: "services", words: ["service", "services", "offering", "offerings", "what we do", "treatments", "menu", "products", "shop"] },
  { id: "about", words: ["about", "story", "team", "who we are", "bio", "us"] },
  { id: "gallery", words: ["gallery", "portfolio", "work", "photos", "photography", "showreel", "projects", "case"] },
  { id: "reviews", words: ["review", "reviews", "testimonial", "testimonials", "feedback", "ratings"] },
  { id: "faq", words: ["faq", "faqs", "question", "questions", "help"] },
  { id: "blog", words: ["blog", "news", "post", "posts", "article", "articles", "journal", "insights"] },
  { id: "contact", words: ["contact", "find us", "location", "where", "map", "visit"] },
  { id: "hours", words: ["hours", "opening", "availability", "timetable", "schedule", "times"] },
  { id: "process", words: ["process", "how it works", "steps", "step", "journey", "timeline"] },
  { id: "stats", words: ["stat", "stats", "numbers", "results", "metrics", "impact"] },
  { id: "footer", words: ["terms", "privacy", "cookie", "cookies", "legal", "policy", "policies", "footer", "small print"] },
  { id: "hero", words: ["home", "homepage", "index", "landing", "hero", "start", "welcome"] },
];

/**
 * The section a part's name points at, or null when it points nowhere.
 *
 * Matching is per **word**, never per substring: "bookings-page" is a booking, and
 * "Notebooking" is not — one letter of difference and a rule that searches for
 * "book" anywhere gets both wrong. A word counts when it is the mapped word, starts
 * with it ("bookings" → booking), or the mapped word starts with it ("price" for
 * "prices"), and the stem has to be at least four letters so "us" does not match
 * everything that contains it.
 */
export function sectionForPart(name: string): BlockId | null {
  const words = name
    .toLowerCase()
    .replace(/[._/\\-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const related = (token: string, word: string): boolean => {
    if (token === word) return true;
    const stem = word.length <= token.length ? word : token;
    if (stem.length < 4) return false;
    return token.startsWith(word) || word.startsWith(token);
  };
  for (const token of words) {
    for (const entry of SECTION_WORDS) {
      if (entry.words.some((word) => related(token, word))) return entry.id;
    }
  }
  /* A two-word label ("how it works", "small print") is matched as a whole too. */
  const said = ` ${words.join(" ")} `;
  for (const entry of SECTION_WORDS) {
    if (entry.words.some((word) => word.includes(" ") && said.includes(` ${word} `))) return entry.id;
  }
  return null;
}

/**
 * A page seeded from one of your projects.
 *
 * The order is the project's own order, because that is the order its owner put
 * its pages in. The opening goes first (a hero halfway down a page is a page with
 * two openings), the small print goes last, and a part whose name points at no
 * section is counted and named rather than quietly dropped — that count is the
 * honest answer to "did you use everything from my project".
 */
export function pageFromProject(project: { name: string; modules: string[] }): {
  page: Page;
  mapped: number;
  unmapped: string[];
} {
  const found: BlockId[] = [];
  const unmapped: string[] = [];
  for (const name of project.modules) {
    const section = sectionForPart(name);
    if (!section) {
      unmapped.push(name.trim());
      continue;
    }
    if (!found.includes(section) && found.length < PAGE_MAX) found.push(section);
  }

  const ordered = [
    ...(found.includes("hero") ? (["hero"] as BlockId[]) : []),
    ...found.filter((id) => id !== "hero" && id !== "footer"),
    ...(found.includes("footer") ? (["footer"] as BlockId[]) : []),
  ];
  const blocks = ordered.length ? ordered : [...DEFAULT_PAGE.blocks];
  return {
    page: asPage({ name: project.name, accent: DEFAULT_PAGE.accent, blocks }),
    mapped: ordered.length,
    unmapped,
  };
}
