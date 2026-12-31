/**
 * The shelf: what the project needs next, where the products come from, and the
 * accounts the work depends on.
 *
 * This is data, not markup, so three things stay true: every link is https and
 * carries the reason it is worth opening, every task says what it unblocks, and
 * a test can hold both to that. The sourcing links are the same ones written up
 * in `commerce/SUPPLIERS.md` — if they diverge, that is a bug.
 */

export type Effort = "S" | "M" | "L";
export type TodoState = "now" | "next" | "later";
export type TodoWhere = "studio" | "site" | "commerce" | "repo" | "ops";

export interface StudioTodo {
  id: string;
  title: string;
  /** What it unblocks, or what stays broken without it. */
  why: string;
  effort: Effort;
  where: TodoWhere;
  state: TodoState;
}

export interface StudioLink {
  label: string;
  href: string;
  /** Why you would open this, in one line. */
  note: string;
  group: LinkGroup;
  /**
   * Set when the site has stopped answering — dated, with what was seen. The link
   * stays, because the supplier is still a supplier and the address is still the
   * address it will come back on; it is the *claim that it works* that has to go.
   *
   * The live audit reads this: a declared-down link is reported every week and
   * never fails the run, which is the difference between a known outage and a
   * broken promise. Anything without this note that fails still goes red.
   */
  down?: string;
}

export type LinkGroup = "supply" | "market" | "research" | "providers" | "this-project";

/**
 * The links whose site has stopped answering, as declared in `LINKS.down`.
 *
 * Exported so the live audit can tell a known outage from a broken promise: these are
 * printed in every run and fail none of them. A test holds every entry here to a real
 * `LINKS` entry, so the list cannot rot into a place where dead links go to be
 * forgotten — deleting it from the link deletes it from here too.
 */
export const KNOWN_DOWN: { href: string; label: string; why: string }[] = [];

export const LINK_GROUP_LABEL: Record<LinkGroup, string> = {
  supply: "Where stock comes from",
  market: "Where you list it",
  research: "Reading worth doing",
  providers: "Accounts the work depends on",
  "this-project": "This project",
};


export const LINK_GROUP_NOTE: Record<LinkGroup, string> = {
  supply: "Feeds and wholesalers. Check carriage before pricing anything large.",
  market: "Marketplaces — the other direction: you send them products, they do not send you a catalogue.",
  research: "Third-party studies and documentation. Read the method before quoting a number.",
  providers: "What each account is for, and what stays broken until it exists.",
  "this-project": "The live site, the space, the repository and the documents that argue for themselves.",
};

export const LINKS: StudioLink[] = [
  {
    group: "supply",
    label: "Aosom B2B",
    href: "https://www.aosom.co.uk/page/business",
    note: "Wholesale arm of Homcom, Outsunny and Pawhut. Live feed with tiered trade pricing; big items, so check carriage first.",
  },
  {
    group: "supply",
    label: "Dropship For You",
    href: "https://www.dropshipforyou.co.uk/datafeed-downloads/",
    note: "Two documented UK feeds — products and stock — which is what the importer was built against. Their server answers 500 at its root and times out on the feeds, so the importer has nothing to import from until they are back.",
    down: "checked 20 November 2026: the root answers 500, the feed page times out",
  },
  {
    group: "supply",
    label: "BigBuy",
    href: "https://www.bigbuy.eu",
    note: "400k+ SKUs, no minimum order, CSV/XML/API. Descriptions are shared with every other reseller.",
  },
  {
    group: "supply",
    label: "Avasam",
    href: "https://www.avasam.com",
    note: "UK dropship platform over a vetted supplier network; plain packaging, no invoice in the box.",
  },
  {
    group: "supply",
    label: "Something Different",
    href: "https://www.somethingdifferentwholesale.com/uk/",
    note: "Swansea giftware and homeware, trading since 1999. Same-day dispatch before 1pm. The old dropship address (somethingdifferentdropship.co.uk) stopped answering in November 2026 — the trade site is the live door.",
  },
  {
    group: "supply",
    label: "AW Dropship",
    href: "https://www.ancientwisdom.biz",
    note: "Sheffield gifts and home fragrance. Trade prices are login-only, so budgeting starts after approval.",
  },
  {
    group: "supply",
    label: "Costway UK",
    href: "https://www.costway.co.uk/dropship-with-costway",
    note: "Own-brand home and garden with UK warehouses; 10–12% discount by sales level.",
  },
  {
    group: "market",
    label: "The Range Marketplace",
    href: "https://marketplace.therange.co.uk/",
    note: "Application, not a CSV. The one most people mean when they say \"The Range dropship\".",
  },
  {
    group: "market",
    label: "OnBuy",
    href: "https://www.onbuy.com",
    note: "Cheapest UK marketplace to start on; thinner traffic than eBay or Amazon.",
  },
  {
    group: "market",
    label: "eBay UK",
    href: "https://www.ebay.co.uk",
    note: "Fastest route to a first sale; fees eat most of a thin margin.",
  },
  {
    group: "market",
    label: "Amazon UK",
    href: "https://sell.amazon.co.uk",
    note: "Largest audience, highest bar: compliance, brand, and a fee stack that suits volume only.",
  },
  {
    group: "market",
    label: "Wayfair Partners",
    href: "https://partners.wayfair.com",
    note: "Furniture and home only. Worth it if the catalogue goes heavy on one category.",
  },
  {
    group: "research",
    label: "Baymard Institute",
    href: "https://baymard.com/research/checkout-usability",
    note: "The reference work on checkout abandonment. Third-party research — not measured on this site.",
  },
  {
    group: "research",
    label: "Nielsen Norman Group",
    href: "https://www.nngroup.com/articles/",
    note: "Usability research that survives fashion. Good for justifying a design decision.",
  },
  {
    group: "research",
    label: "Shopify product data docs",
    href: "https://shopify.dev/docs/api/admin-graphql",
    note: "The schema a supplier feed ends up in, if the catalogue ever leaves this repo.",
  },
  {
    group: "research",
    label: "Stripe Checkout docs",
    href: "https://docs.stripe.com/payments/checkout",
    note: "The deposit pattern in api/deposit.ts is straight from here.",
  },
  {
    group: "providers",
    label: "GitHub fine-grained tokens",
    href: "https://github.com/settings/personal-access-tokens",
    note: "Where the Studio's key comes from: Contents read, Pull requests read/write, Checks read.",
  },
  {
    group: "providers",
    label: "Anthropic console",
    href: "https://console.anthropic.com/settings/keys",
    note: "ANTHROPIC_API_KEY — without it the Agent tab refuses to draft.",
  },
  {
    group: "providers",
    label: "Resend",
    href: "https://resend.com/api-keys",
    note: "RESEND_API_KEY — enquiry and booking emails. Without it the desk never hears about a booking.",
  },
  {
    group: "providers",
    label: "Stripe dashboard",
    href: "https://dashboard.stripe.com/apikeys",
    note: "STRIPE_SECRET_KEY — the priced booking form takes a deposit through it.",
  },
  {
    group: "providers",
    label: "Vercel KV",
    href: "https://vercel.com/docs/storage/vercel-kv",
    note: "KV_REST_API_URL and KV_REST_API_TOKEN — storage for bookings and sign-ups.",
  },
  {
    group: "providers",
    label: "OpenAI platform",
    href: "https://platform.openai.com/api-keys",
    note: "The site's chat widget. Vercel holds it as OPEN_AI_KEY and api/chat.ts now accepts both spellings, so it works without re-pasting a secret Vercel will not show again.",
  },
  {
    group: "this-project",
    label: "The site",
    href: "https://kaysie.sitebuildup.co.uk",
    note: "The live single-page site: priced enquiry form, booking desk, static pages generated for search.",
  },
  {
    group: "this-project",
    label: "The Studio",
    href: "https://studio-connorbdigital.vercel.app",
    note: "This app in production. Private: Vercel Authentication is on for every URL.",
  },
  {
    group: "this-project",
    label: "The CRM",
    href: "https://crm-navy-nine-69.vercel.app",
    note: "The CRM sub-app in this repository (crm/). Private: Vercel Authentication is on for every URL.",
  },
  {
    group: "this-project",
    label: "The repository",
    href: "https://github.com/connorbdigital/DJKC",
    note: "Everything here, including the documents below.",
  },
  {
    group: "this-project",
    label: "commerce/GAPS.md",
    href: "https://github.com/connorbdigital/DJKC/blob/main/commerce/GAPS.md",
    note: "What a real store has that this one does not, with an effort estimate for each gap.",
  },
  {
    group: "this-project",
    label: "commerce/SUPPLIERS.md",
    href: "https://github.com/connorbdigital/DJKC/blob/main/commerce/SUPPLIERS.md",
    note: "The sourcing write-up these links come from: formats, rough costs, and where each one hurts.",
  },
  {
    group: "this-project",
    label: "commerce/COMMISSION.md",
    href: "https://github.com/connorbdigital/DJKC/blob/main/commerce/COMMISSION.md",
    note: "Three routes to money, with the arithmetic for each.",
  },
];
/* Filled from LINKS once it exists: one place to look for "what is currently down". */
KNOWN_DOWN.push(
  ...LINKS.filter((link) => link.down).map((link) => ({ href: link.href, label: link.label, why: link.down as string })),
);

/**
 * What has been finished, and the proof.
 *
 * The lane is what is left; this is what left it. A todo that is quietly deleted
 * is indistinguishable from one that was forgotten, so every entry carries the
 * thing that proves it — a file, a count, a command whose output is in the repo.
 */
export interface CompletedTodo {
  id: string;
  title: string;
  /** Where the proof is, or the number that proves it. */
  proof: string;
}

export const COMPLETED: CompletedTodo[] = [
  {
    id: "process-pages-head",
    title: "The process pages have no canonical and no schema",
    proof: "Every page in dist/process/ carries rel=canonical, og:url and one TechArticle block: `grep -c 'rel=\"canonical\"' dist/process/*.html` returns 1 for all of them, and the same for application/ld+json. write-process-pages.mts writes both.",
  },
  {
    id: "answers-in-sandbox",
    title: "The AEO and GEO sweep in the Sandbox workflow",
    proof: "The Snapshots workflow runs `npm run answers` on the copies it has just taken, writes docs/ANSWERS.md and docs/SEO-SWEEP.md into the branch it opens, and puts every site's AEO and GEO score in the run summary. The sweep therefore runs on a runner, on real pages, with no network in the Studio.",
  },
];

export const TODOS: StudioTodo[] = [
  {
    id: "shop-stripe-key",
    title: "Put the Stripe key on the shop",
    why: "The checkout is built and prices every basket on the server, but with no STRIPE_SECRET_KEY it answers 503 and takes no card. One test key makes the whole path real; the live key needs the business verified first.",
    effort: "S",
    where: "commerce",
    state: "now",
  },
  {
    id: "shop-legal",
    title: "Fill in who the customer is buying from",
    why: "Checked on 2026-12-02: commerce/ already writes all four pages — privacy, terms of sale, cookies and an accessibility statement — and the terms page now opens with the seller's details. Five of them are deliberately blank: registered company name, company number, registered office, VAT number and returns address. The build refuses to switch selling on while they are empty, so this is the last fact between the shop and a card being taken, and it is not code.",
    effort: "S",
    where: "ops",
    state: "next",
  },
  {
    id: "supplier-account",
    title: "Open one real supplier account",
    why: "SUPPLIERS.md documents ten feeds and the catalogue is invented. One free trade account and one sample order turns the pipeline into a shop.",
    effort: "M",
    where: "ops",
    state: "next",
  },
  {
    id: "band-case-studies",
    title: "Three case studies for SiteBuildup",
    why: "Every quote in the market is compared against proof. The band's site sells nothing yet because there is nothing on it that says what was built and what it did.",
    effort: "M",
    where: "ops",
    state: "next",
  },
  {
    id: "band-google-business",
    title: "Claim the Google Business Profile",
    why: "The strongest free lead source for a local service business, and SiteBuildup has no listing: searching \"web designer Leeds\" cannot find it.",
    effort: "S",
    where: "ops",
    state: "next",
  },
  {
    id: "anthropic-key",
    title: "Give the Studio's Agent a key on preview too",
    why: "ANTHROPIC_API_KEY is set for Production only, so the Agent works on the live Studio and refuses on every preview deployment — which is where a change gets tried first.",
    effort: "S",
    where: "ops",
    state: "now",
  },
  {
    id: "provision-site-keys",
    title: "Provision KV, ADMIN_TOKEN, Resend, Stripe, SITE_URL",
    why: "Every 'real' feature is built and inert without them: storage, the desk, email, deposits, and links in emails.",
    effort: "M",
    where: "ops",
    state: "now",
  },
  {
    id: "price-mismatch",
    title: "Reconcile £795 and £995",
    why: "The hero says 'from £795' and the services list says 'from £995'. Whichever is right, one of them is lying to a customer.",
    effort: "S",
    where: "site",
    state: "next",
  },
  {
    id: "brand-name",
    title: "Replace the demo name with the real one",
    why: "The shop is called Ecommerce because that is what the misspelling meant; when there is a trading name, it goes in commerce/catalogue/site.ts and every page follows.",
    effort: "S",
    where: "site",
    state: "next",
  },
  {
    id: "physical-device",
    title: "Walk the Atlas on a real phone",
    why: "Everything so far is emulated touch in desktop Chromium. It sends the same pointer events; it is not a phone.",
    effort: "S",
    where: "studio",
    state: "next",
  },
  {
    id: "real-photos",
    title: "Replace the placeholder photography",
    why: "The site sells a wedding DJ on invented images. This is the one gap no amount of code closes.",
    effort: "M",
    where: "site",
    state: "later",
  },
  {
    id: "vr-hardware",
    title: "Test the Atlas in a headset",
    why: "The Atlas runs in a headset properly now \u2014 controllers and hand tracking, point-and-trigger flight, thumbstick glide with snap turns, and a readable card in the headset \u2014 but every check so far has been answered by emulators, not hardware. One session in the Quest browser turns \u2018built\u2019 into \u2018works\u2019.",
    effort: "S",
    where: "studio",
    state: "later",
  },
  {
    id: "aliexpress-benchmarks",
    title: "Open AliExpress and price the first ten candidates",
    why: "The importer, the sweep and the benchmark to-do are built and tested, and there is nothing in them. One account, one category export and ten UK prices with a URL each is a day's work — and it is the step that decides whether the idea survives, since two of seven survived the sample.",
    effort: "M",
    where: "ops",
    state: "now",
  },
  {
    id: "aliexpress-sample-order",
    title: "Order one at retail and time it",
    why: "The cheapest research in the whole plan: the real lead time, the real packaging, the real quality and something to photograph. Everything before it is a listing's promise, and everything after it is a fact.",
    effort: "S",
    where: "ops",
    state: "next",
  },
  {
    id: "aliexpress-copy",
    title: "Write the copy and shoot the photos for the first lines",
    why: "The build refuses a catalogue where a line has no original paragraph, and correctly so. The seller's description is keyword soup and the seller's photograph is the seller's — the paragraph and a windowsill shot are what make the page ours.",
    effort: "M",
    where: "site",
    state: "next",
  },
  {
    id: "stock-conversion",
    title: "Move the first proven line to an agent or a 3PL",
    why: "The only lever that adds profit without adding an order: the same shelf price at a lower landed cost. It needs one line selling twenty times a month first, which is why it sits here rather than at the top.",
    effort: "L",
    where: "ops",
    state: "later",
  },
  {
    id: "template-copy",
    title: "Write the copy the template pages ask for",
    why: "The seven template sites are real pages with real navigation, schema and legal wording, and their bodies are briefs: this page is for a price table, this one for the postcodes. The next honest step is a copy pass on one of them — the plumber's price page, written as a plumber would — so the template stops describing the page and starts being one.",
    effort: "M",
    where: "site",
    state: "next",
  },
  {
    id: "sitebuildup-prices",
    title: "Settle one price ladder on sitebuildup.co.uk, and stop the counters reading zero",
    why: "The homepage is fixed: it renders, and it has a title. What is left is the number bug — the services strip says apps from £3,995, /pricing says £6,995, the hero says from £795 and the pricing table starts at the same ladder at £995, and the four homepage counters render as \"0+\" whenever a script has not run. One source for prices, and counters that print the real figure and animate a copy of it.",
    effort: "M",
    where: "site",
    state: "next",
  },
  {
    id: "sitebuildup-proof",
    title: "sitebuildup.co.uk: real case studies, an /llms.txt, and one price ladder",
    why: "Not in this repository — that site is deployed from its own project, so this is a list of three edits made in another checkout. Read on 2026-12-02: three case studies carry stock photographs and invented client names (a banned practice under the DMCC Act 2024, not a style choice); robots.txt welcomes GPTBot and ClaudeBot to a site with no /llms.txt; and the prices disagree with themselves — apps from £3,995 in the services strip and £6,995 on /pricing, the hero from £795 and the ladder starting at £995. Also stale here: this repo already writes sitemap.xml and robots.txt for every site it builds, so the old 'sitemap.xml and robots.txt' todo was about that other checkout.",
    effort: "M",
    where: "ops",
    state: "now",
  },

  {
    id: "template-share-picture",
    title: "A share picture for each of the seven templates",
    why: "The audit run on 2026-11-20 scores the 54 template pages at 66% and the one failure left on every one of them is the same: no `og:image`. A link to a template with no picture is a grey rectangle in every message it is pasted into, which is the opposite of what a template is for. It needs one 1200×630 picture per template — generated or drawn — and one og:image line in `templateSites.ts`. The picture is the work; the tag is a line.",
    effort: "M",
    where: "studio",
    state: "next",
  },
  {
    id: "answers-in-sandbox",
    title: "The AEO and GEO sweep in the Sandbox workflow",
    why: "`npm run answers` writes the ranking, the snapshot and the todos, and `docs/ANSWERS-SNAPSHOT.json` is the comparison. What is missing is the runner: a step in `Sandbox` that runs it after the build and puts the line — 73 pages, so much answer engine, so much generative, the movement since last time — in the summary and the artifact. Then the number in this repository moves in a place a person can watch without opening a terminal.",
    effort: "S",
    where: "studio",
    state: "next",
  },
  {
    id: "search-console",
    title: "Search Console on both sitebuildup addresses",
    why: "The audit can read a page; only Search Console knows which queries it was chosen for, who linked to it and what a real visitor's Core Web Vitals were — the four questions `NOT_VISIBLE` lists. It is free and it is a DNS or HTML-file verification on each domain. Nothing here can do it: it needs the domain's own DNS or the site's own root, and it is the only way to answer \"is it working\" rather than \"is it well-formed\".",
    effort: "S",
    where: "ops",
    state: "next",
  },
  {
    id: "builder-to-anything",
    title: "The builder can hand its page to Anything, but not publish it",
    why: "`renderPage` produces a file and `pageBrief` produces the ask; what is missing is the middle: the bridge has no write for files, only for a prompt, so \"put this page in that project\" is a brief containing the HTML — which is honest but long, and past the 12,000 characters of most pages. Worth doing properly when Anything exposes a file write; until then the download button and the brief are the two real routes, and the tab says so rather than offering a Publish that would fail.",
    effort: "M",
    where: "studio",
    state: "next",
  },
  {
    id: "follow-a-revision",
    title: "Sending a brief is the last thing this side can watch",
    why: "The bridge has four calls and one of them writes: a brief starts a revision, and what comes back is a revision id and a thread. There is no read for a revision's progress in the surface the key has, so \"is it done, and what did it change\" is answered by looking at the project page on anything.com — the Studio can only notice that a project's `updatedAt` moved. Worth doing when Anything exposes a revisions read; until then the honest move is the id, the link, and no invented progress bar. Not a key problem, so not in 'now'.",
    effort: "M",
    where: "studio",
    state: "later",
  },
  {
    id: "atlas-city-instancing",
    title: "The city is still one box per node",
    why: "The stars, their light and the selection ring are batches now — the sky is four draw calls. The city view still builds a box, a plinth, a crown sprite and a per-node canvas façade texture for every node, which is the same problem one district further on, and a different geometry family with a repeating texture rather than a radial gradient. Worth doing when the city is somewhere a person actually stays, and worth doing with a browser open, because a façade is a thing you can only judge by looking at it.",
    effort: "M",
    where: "studio",
    state: "later",
  },
  {
    id: "build-rate-limit",
    title: "A merged commit now waits for the Hobby build quota",
    why: "Checked on 2026-12-02: production is current through PR #122, then three Vercel checks answered `upgradeToPro=build-rate-limit` and PR #123's deploy went with them. The code was fine; the plan ran out of builds for the day. Either merge in batches and accept a lag, or the plan changes — nothing to code either way, which is why it is not in 'now'.",
    effort: "S",
    where: "ops",
    state: "next",
  },

];

export interface EnvKey {
  key: string;
  project: "studio" | "djkc";
  what: string;
  /** What a visitor sees when it is missing. */
  without: string;
}

/** The keys the two deployed projects read, and the honest consequence of a gap. */
export const ENV_KEYS: EnvKey[] = [
  { key: "ANTHROPIC_API_KEY", project: "studio", what: "Agent drafting", without: "the Agent tab refuses" },
  { key: "ANYTHING_API_KEY", project: "studio", what: "The /api/anything proxy: list your anything.com projects", without: "the Anything tab says it is not connected" },
  { key: "ATLAS_STORE_TOKEN", project: "studio", what: "Atlas projects outside one browser", without: "they stay in this browser, and the Atlas says so" },
  { key: "VERCEL_TOKEN", project: "studio", what: "The Deploys tab: is production live, and from which commit", without: "the tab names the variable instead of guessing" },
  { key: "STUDIO_MODEL", project: "studio", what: "Optional model override", without: "claude-sonnet-4-5 is used" },
  { key: "GITHUB_TOKEN", project: "studio", what: "The /api/github proxy: browse without pasting a token", without: "the gate asks for one, as before" },
  { key: "KV_REST_API_URL", project: "djkc", what: "Storage, address", without: "bookings and sign-ups fail" },
  { key: "KV_REST_API_TOKEN", project: "djkc", what: "Storage, token", without: "bookings and sign-ups fail" },
  { key: "ADMIN_TOKEN", project: "djkc", what: "The booking desk", without: "the desk stays locked" },
  { key: "BOOKINGS_TOKEN", project: "djkc", what: "Booking export", without: "exports refused" },
  { key: "SUBSCRIBERS_TOKEN", project: "djkc", what: "Mailing-list export", without: "exports refused" },
  { key: "RESEND_API_KEY", project: "djkc", what: "Enquiry and booking email", without: "nobody is told" },
  { key: "NOTIFY_EMAIL", project: "djkc", what: "Where the alerts go", without: "no recipient" },
  { key: "NOTIFY_FROM", project: "djkc", what: "Verified sender", without: "provider rejects the mail" },
  { key: "STRIPE_SECRET_KEY", project: "djkc", what: "Deposits at booking", without: "no money moves" },
  { key: "STRIPE_DEPOSIT_PERCENT", project: "djkc", what: "Deposit percentage", without: "defaults to 50" },
  { key: "SITE_URL", project: "djkc", what: "Absolute links in email", without: "relative links, wrong share URL" },
  { key: "OPEN_AI_KEY", project: "djkc", what: "The chat widget (also read as OPENAI_API_KEY)", without: "'AI unavailable'" },
];

export const EFFORT_LABEL: Record<Effort, string> = {
  S: "small — a day",
  M: "medium — about a week",
  L: "large — a month or more",
};

export const STATE_LABEL: Record<TodoState, string> = {
  now: "Now",
  next: "Next",
  later: "Later",
};

export const STATE_NOTE: Record<TodoState, string> = {
  now: "Costs money or blocks everything else.",
  next: "Cheap, useful, and unblocks the next round.",
  later: "Worth doing, but nothing depends on it yet.",
};

/**
 * What has already landed, so it is not re-litigated in a later conversation.
 *
 * The rule for this whole file: anything done or suggested in a working session
 * lands here in the same session, and anything that is still to do lands in
 * TODOS above. `npm run todos` writes `docs/TODO.md` from both, which is the
 * only place a person should read them.
 */
export interface LandedItem {
  /** The pull request that did it, or the commit when there was no PR. */
  ref: string;
  title: string;
  /** What it changed, in one line. */
  what: string;
  date: string;
}

export const LANDED: LandedItem[] = [
  {
    ref: "branch",
    title: "The room shows the parts, and the two engines are measured across every page we build",
    what: "**The plate in the room became the page.** `/api/site?plate=` now answers with the page's parts as well as its picture (`stackOf(anatomyOf(html))`), and `ProjectSpace3D` hangs the stack where the poster hung: header as the band it is, sidebar standing beside the content, hero above it — turning with the room so it reads as a page and not a wall of edges. The picture stays behind it for a page whose markup could not be read, and the frame stays for the highlight, so nothing that worked stopped working. **All four of the AEO and GEO directions, not one of them.** `answerSweep.ts` runs the bench over every built page and ranks them worst first; `npm run answers` writes `public/answers.json` for the tab, `docs/ANSWERS-SNAPSHOT.json` as the run to compare against next time, and `docs/ANSWERS.md` as todos. `answerRewrite.ts` writes the replacement first paragraph from the page's own facts — a price only if the page states one, a date only if it names one, and a square bracket wherever the page is silent — with the facts it used and the gaps still to write, because a draft that hides its gaps is a draft somebody publishes by mistake. `answerTodos.ts` hands every failure to the same emitter the site audit uses (ids prefixed `aeo:` and `geo:`, blocking checks as `now`, deduplicated across runs), so the two lanes cannot disagree. And the sweep carries a diff against the last snapshot, in the words the site audit already uses. **What it found, on its first run:** 73 built pages, **10% average for an answer engine and 8% for a generative one**, every page failing — no contact facts on any of them (73), no external source on any (73), question headings with no answer under 66 of them, and the answer never before the pitch on 58. The Studio's own front page scores **0% on both**. That is not a bug in the reading: the pages this repository builds genuinely have nothing for a model to quote, and now the todo page says so 188 times with the fix beside each.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The page as parts in three dimensions, a bench for the two engines that quote, and a chalkboard",
    what: "**The plate stops being a picture.** `src/pageAnatomy.ts` reads a page instead of photographing it: the landmarks in the markup (`header`, `nav`, `main`, `aside`, `footer`, `form`, `section`, and the `div id=\"header\"` that does the same job a thousand times a day), the headings inside them, the repeated children that make a card grid, and the block that carries the `h1` — which is the hero whoever wrapped it. What comes out is a stack of boxes sized by the page's own content, and `PageAnatomy3D` extrudes it with three.js: header as a thin band, navigation as a strip, hero as the slab under it, sidebar standing beside the content, form and footer at the bottom. Drag to turn, wheel to come closer, hover to name a block; a page with no landmarks still gets one honest body block rather than an empty room. It works on pasted HTML, on a saved file, and on the builder's own page — no key, no network. **A bench for the two engines that quote.** `src/aeoGeo.ts` scores AEO and GEO apart, because they fail differently: answer engines want a question, an answer and the answer before the pitch (question-shaped headings, a definition, passages short enough to lift), while generative engines want checkable facts (a price with a currency, a date, an address, a unit, somebody accountable, a source). Every finding carries the sentence it rests on, and the report carries the passages worth quoting, the passages that cannot be lifted and why (a pronoun at the start needs the sentence before it), every fact with where it was found, and the questions the page answers with their word counts. Undecidable is never a pass. The tab also lists, as data, the six directions it could go in — ranked passes over every built page, a rewrite of the opening paragraph from the page's own facts, the findings handed to `auditTodos.ts`, snapshots over time, and the honest ceiling that asking ChatGPT and Perplexity directly needs keys and egress and therefore belongs in the Sandbox workflow. **And a chalkboard.** `src/board.ts` derives notes from the registry and `Chalkboard` lays them out as Now / Next / Later, drag to move, double click for the whole note, a chalk pen that draws on the board in five colours. It is a **view**: moving a note changes the board, not `resources.ts`, so `docs/TODO.md` still says what it said — the board says so in its own words rather than pretending. Chalk strokes are simplified to the points that turn a corner before they are saved, because a minute of scribbling is thousands of pointer events. 62 tests: 17 on the anatomy and its stack, 23 on the two engines and the facts, 22 on the board, the chalk and the saved layout.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "A site's plate is our picture of it, not a stranger's",
    what: "`SITE_SHOTS` asked thum.io for a render of every gallery site unconditionally, so a picture we had taken in CI and committed to `public/shots/` was still drawn from somebody else's server — stale when the service was slow, blank when it was down, and never the picture the build shipped with. The project list had always preferred our own shot; the site list now does too, through the same `shotFor`. One test holds it: every site with a local file must use that file, not a URL.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The audit reads the whole site, remembers what it found, and turns it into work",
    what: "The page rubric answered 'is this page well formed'. It could not answer 'is this site a set of pages that make sense together, and is it better than it was in October' — so the audit grew the three things it was missing. **The whole site.** `src/siteWide.ts` takes the pages a sitemap lists and judges them as a set: a sitemap that exists and lists them, robots.txt pointing at it, the named AI crawlers, an `llms.txt`, duplicate titles and descriptions, canonical conflicts, a page in the sitemap that says `noindex`, orphans and link depth beyond three clicks, pages thinner than 300 words, JSON-LD that does not parse, images without `alt` or dimensions or `loading=lazy`, freshness and staleness past a year, hreflang, and — the one a spreadsheet is normally kept for — **a keyword map read off the titles**, because a phrase two pages both claim is a phrase neither wins. The keyphrase reader drops filler before it forms phrases, so 'wedding DJ in Leeds' and 'wedding DJ Leeds' are the same claim rather than two. **Over time.** `src/auditDiff.ts` compares two snapshots and says what broke, what was fixed, what appeared and what vanished, per check and per page, with a sentence that is the same every time for the same pair of snapshots; `docs/AUDIT-SNAPSHOT.json` is the committed baseline and `npm run audit:self -- --write` moves it. That is the only honest answer to 'is it working', and it is now a diff rather than a memory. **As work.** `src/auditTodos.ts` turns every failure into a registry-shaped todo with a stable id (`seo:<project>:<check>`), sorted so the checks that block the others are `now` and the rest after, deduplicated so seventy pages missing the same tag is one job and a second run updates rather than duplicates — the todo lane stops being a place findings never reach. **And a place to run it.** `.github/workflows/sandbox.yml` is a manual Sandbox job: build, self-audit, an optional live audit of any URL with `--site` (eight pages, four at a time), the findings as Markdown, a snapshot to compare next time, chromium screenshots of eight routes (`scripts/sandbox-shots.mts`), one step summary and one downloadable artifact. It is the machine this container is not: egress to any host and a real browser. `scripts/audit-url.mts` is the same engine from a terminal, and `npm run typecheck:scripts` now checks the scripts nobody imports. **The dial turned on this build:** auditing 73 pages against the sitemap's own host rather than a placeholder removed a failure the harness had invented, and the average moved from **62% to 66%** with nothing painted over — the og:image and JSON-LD gaps are still real failures and still on this page. 41 new tests: 24 on the site checks and the keyword map, 15 on the diff, and the todo emitter's rules.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "An audit pointed at itself: SEO and AEO per project, and the templates' own head fixed",
    what: "The Studio could audit one pasted URL. It could not answer the question people actually have — **which of my projects is worse than the others, and why** — and nothing had ever pointed the checker at the Studio's own output. Both are true now. `src/projectSeo.ts` takes the projects from Anything, decides which have a published https address worth auditing at all (an unpublished project gets a sentence, never a 0% — there is nothing to crawl, and a zero would be a lie dressed as a mark), sorts them **worst first** so the list is a work queue rather than a leaderboard, rolls the three groups up separately, and says in `NOT_VISIBLE` what no page's HTML can tell you: rankings, traffic, backlinks, field data, whether the structured data validates — each with the place that does answer it. The tab runs the shop's engine (`commerce/src/siteAudit.ts`, imported, never copied) through this deployment's proxy, three at a time, and every project's failures can be copied as a brief using the engine's own `fix` lines rather than a paraphrase. **And the dial turned on the templates:** `npm run audit:self` audits every built page from disk — no server, no key — and on its first run it found 73 pages averaging **55%**, every one of them failing. The cause was mechanical: the template generator wrote no canonical and no `og:url`, so all 54 pages competed with their own trailing-slash versions. `templateUrl()` builds an absolute address from a stated origin (overridable with `TEMPLATE_ORIGIN`), and the head now carries canonical, `og:url`, `og:site_name`, a twitter card and `theme-color`: the same build audits at **62%** with the canonical failure gone from every template page. What is still failing is real and named rather than papered over — no share picture per template, and no schema on the non-home pages — and both are on the todo page. Analytics: Vercel Web Analytics and Speed Insights are switched on by one guarded script in `index.html` that only runs on a `vercel.app` host, so a laptop loads neither; the tab says plainly that no key here can read a visitor count.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The page, the room and the pane: the text off the picture, a door on every star, and a builder",
    what: "**The words came off the picture.** A project's room — `ProjectSpace3D` — drew its card *over* the stage, so the pages you went in to look at were partly behind a paragraph about them. The stage and the card are now two columns, and below 1000px the card sits **above** the stage rather than on top of it; the card kept every button and gained a proper close in its own corner. **A star is a door.** A single click on any node with pages or parts opens its room — not only projects and apps, but sites and templates that have pages too — and a **double click** opens it deliberately, on any star, using the same picking (including the thumb-width fallback), with panels keeping their own double clicks. A node with nothing inside keeps the panel, because an empty room is a worse answer than a description. **The pane has four faces.** `src/panes.ts` (space · notes · work · anything) decides what is beside the tab, remembers the choice, and says whether it is beside or above at this width; the space is still the first face and still the same `Atlas` with `docked`. The Notes face is `src/notes.ts` — a debounced scratchpad, saved on this device, with an honest \"this browser would not keep it\" instead of a silent loss — and the Work face reads the same `TODOS` registry `docs/TODO.md` is written from, so the pane and the page cannot disagree. **And the builder.** `src/builder.ts` is a page as data (a name, one of five accents, an ordered list of fourteen parts) and `renderPage` turns it into **one self-contained HTML file**: no scripts, no fonts, no images, no requests, so it opens from disk or drops into a project as it is. The copy in it is square brackets and dashes on purpose — a placeholder that looks like a placeholder is one somebody replaces, and a scaffold that invents a client, a price or a review is a page that lies; the banner at the top of the document says exactly that. `pageBrief` asks for the same page, in the same order, as work. The tab is three columns — choose, arrange, look — and the look is the real document in a **sandboxed frame with its caption above the frame**, which is the same rule as the room: never cover the thing being judged. 36 tests: 24 on the builder (order kept, the twelve-section ceiling, escaping a page name that is an attack, no scripts or requests, the accent that is not used, the brief's prohibitions, a hand-edited page cleaned up on read) and 12 on the pane and the pad.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The empty \"New project\"s are put aside, and the brief knows which project it is for",
    what: "Anything names a new project **\"New project\"** and leaves it that way until somebody renames it, so an account with a dozen false starts reads as a dozen projects — and every one of them was also a sun in the sky and a plinth in the city with nothing on it. `src/anythingProjects.ts` is the rule, and it is deliberately narrow: it matches the shapes Anything generates (\"New project\", \"Untitled\", \"Untitled (2)\", \"Project 3\", \"copy of New project\") and **not** a bare word somebody typed, because \"project\" or \"app\" on its own is what a person writes and hiding a real project is the worse error. A placeholder that turns out to have parts in it is shown like anything else, so the rule reads the contents where it has them; anything it is unsure about is shown. Nothing is deleted: the bridge refuses delete by design, and the tab now says so in its own words rather than leaving the absence unexplained. The count is always printed (**\"4 untitled projects are put aside\"**), the button beside it brings them back, and the Atlas and the City apply the same rule so the sky, the corridor and the list cannot disagree about what the account is made of. The build-time scan is filtered the same way before a single sun is drawn. **The connection** got three fixes rather than a paragraph: a 429, a 5xx or a dropped connection is retried with a growing, jittered wait while a 401 or a 404 is believed on the first answer (retrying a refused key only makes the message later); responses are held for **30 seconds**, because the tab and the Atlas ask the same question moments apart, and a failed request is forgotten immediately rather than remembered; and project details now open **four at a time** instead of forty, which is how a refresh becomes a rate limit. Refresh is a real request — a refresh that shows a cache is a lie. **The brief** was one fixed audit for sitebuildup.co.uk, which is the right brief for exactly one project and a wrong one for every other; `src/briefFor.ts` writes one from the project's own inventory — every part by name (as many as fit inside the bridge's 12,000 characters, with an honest count of the rest), the shelves it has nothing on from the library's own categories, one h1 per part, one source for every repeated price or phone number, no invented client or review, and acceptance checks it can run on its own files. A project with no parts is refused with the reason, because a brief that asks for an empty project to be improved is how a rebuild gets invented. 25 tests: 9 on the names, 8 on the client (retry, cache, four at a time, order kept, one failure not taking the others down), 8 on the brief (the parts it names, the shelves it calls empty and the ones it does not, the ceiling, the refusal).",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "Both at once: the space docked beside whatever tab you are on",
    what: "The space took the whole screen, which is right when you are flying and wrong when you are working — the question \"what is in this project\" is asked of a list and answered by a room, and leaving one to look at the other makes both slower. There is now a **✥ Space beside** button in the Studio's header: the space opens as a pane on the right, the tab you were on stays readable on the left, and the choice is remembered. It is **the same component and the same engine** with one new prop (`docked`), which changes only its box — a second space that could drift from the first is the thing this repository refuses. The Atlas's own tab explains where the space went rather than drawing a second one, and its leave button says \"Close the space\" while docked. Below 900px the layout stacks instead of squeezing two panes into slivers, and the sentence under the tab says so rather than pretending it is side by side. No keyboard shortcut on purpose: `S` flies backwards in the space, and a key that means two things in one window does the wrong one. `src/splitView.ts` holds the rules — the floor on the pane's width, the 44% share, the words, what is remembered, and storage that refuses — with 7 tests that need no browser.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "A car in the space you can recolour, walk round and drive",
    what: "The wrap shop sells one thing — a car in a colour the customer chose — and a catalogue of swatches is not that. So the space now carries the thing: `src/atlasCar.ts` builds a low, wide two-seater from geometry (a side profile extruded across its width, four wheels, glass, lamps, a splitter, a spoiler and a plinth), with **one paint material** shared by every body panel, so a swatch is one colour change and instant; glass, rubber, chrome and lamps keep their own materials, because a car whose tyres turn orange is a toy. Eight wraps on the card, each with a name, a hex and one line of the shop's pitch. `src/atlasDrive.ts` is the driving, as pure arithmetic: throttle and brake are different inputs, lifting off is drag, steering scales with speed so a parked car cannot pirouette, reversing steers the other way, a two-second tab-switch is clamped to one frame, and the edge of the room slides the car along it rather than stopping it dead or letting it leave the disc. The camera chases from behind, reusing the yaw and pitch the rest of the space measures with; **Esc gets out**; the car is parked by `freeSpot()`, which walks the rim and picks the bearing whose nearest star is furthest, because a fixed coordinate puts a car inside a district the moment the districts move. **A statement worth making:** it is not a Ferrari and it is not a model file. Shipping somebody else's car geometry is the automotive version of a stock photograph with an invented client's name on it — the thing `docs/RULES.md` refuses — so this is a generic sports car, generated, and the panel says so. 16 tests on the driving and 8 on the car (repaint touches the panels and only the panels, four wheels, the shape is longer than it is tall, disposal).",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "A moving torus field: one draw call of rings between the districts",
    what: "The room was a dark disc of stars with nothing in between, so distance read as emptiness. `src/atlasTorusField.ts` puts **48 rings** in the space, orbiting between 34 and 96 units out, drifting 26 up and down, each tumbling at its own rate and spread by a golden-ratio step so they never bunch into a spiral. The whole field is **one `InstancedMesh`** — one draw call — additive and without depth writes, because a solid ring at thirty metres becomes a wall between you and a district. Every pose is a pure function of (index, time), which is what makes the motion testable: the tests assert it moves, that no two rings do the same thing, that it stays inside its own volume for an hour of simulated time, and that it is the same answer twice. Toggle in the toolbar; on by default. 11 tests.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The counters no longer need a script, and now a test says so",
    what: "The DJ KC pack had one finding with its own missing piece written into the fix: the numbers start at their value and animate a copy, and what would keep it that way was a test that renders the component **before any effect runs**. `tests/counters.test.tsx` does exactly that with `renderToStaticMarkup` — no effects, no `requestAnimationFrame`, no `IntersectionObserver` — and asserts every figure and label is in the markup a crawler receives. The numbers come from `STATS`, not typed into the test, because a hard-coded 120 is a second copy of the fact that will one day disagree with the first; and one test fails if a stat ever prints `0` again. The pack's finding has moved to its resolved list, with the test named.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "Full screen, then the menu goes too: H for the space alone",
    what: "Full screen filled the display and then put a menu bar over a third of it, which is not full screen. There is now a **Hide menu** button and the **H** key: one class on the shell (`is-focus`) takes away every piece of furniture at once, because every HUD block is a `.atlas-hud` — the head, the search, the filters, the map, the detail panel, the notes, the sheets. The way back is a small dim float in the corner that is **deliberately not a HUD block**, or hiding the menu would hide the control that returns it and the only exit would be a reload; it carries the key's name so the shortcut is learned by using the button. **Escape** also brings the menu back, from anywhere including a field, and the choice is remembered between visits. `F` was left alone because it already means \"fly to the selected node\" — a shortcut that does two things is one nobody trusts. The rules live in `src/atlasFocus.ts` (which key, when a field owns a letter, what is remembered, what the person is told) with 10 tests that need no browser; the component is the wiring, and the phone case — where there is no H — is the float, thumb-sized and clear of the safe-area edges.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The sky's light is two batches too: four draw calls, whatever the number of stars",
    what: "The instancing of the sun bodies left the light behind: two `Sprite`s per node, so the sky was two draws plus two per star, and at the size the space is built for (the shop's catalogue as product nodes) the sprites were the thing that would slide. New `src/atlasBloomField.ts` draws every corona and every wide glow as a **billboarded instanced quad** — the same trick as a sprite, because a sprite is a camera-facing quad: the vertex shader places it at the instance's position in view space and offsets it by its size (three declares `instanceMatrix` itself, so re-declaring it would be a shader that will not compile), and the fragment multiplies the texture's alpha by the instance's opacity, with `colorspace_fragment` included because a sprite went through the renderer's conversion and a raw shader does not. Two layers, hence two batches, and with `atlasSunField`'s two the sky is **4 draw calls** where it was four per node. Three things preserved rather than tidied: the two different bases a light is built at (0.6 / 0.24) and faded with (0.34 / 0.14), because the code this replaces was inconsistent and the first look is the one people have seen; `depthTest` off and the layers ordered as the sprites were, so light lands over the star; and a star that has never been faded keeps its built brightness when a look changes. One thing **fixed**: the theme's glow multiplier is now re-multiplied onto already-faded stars, which the sprite materials never did. The halo is one ring moved between stars instead of a torus per node drawing nothing, the halo texture is built **once** instead of twice per node (342 canvases of 256² before), and the per-frame turn-and-pulse loop skips instanced stars so it cannot scale the label hanging above one. 9 tests pin the batches, the two sizes, the built-versus-faded opacities, the glow re-multiply, hiding, separate geometries per layer, and the shader.",
    date: "2026-11-20",
  },
  {
    ref: "branch",
    title: "The sky is two draw calls: every sun and site is one instance",
    what: "`src/atlasSunField.ts` keeps one sphere geometry per detail level and draws every body as an instance of it — position, size, colour, noise seed, fade and heat are per-instance attributes — so the space is **2 draws** where it was one per star (and 4 per node counting the two bloom sprites, which are the next job). The shader moved into that module and is now the **only** sun shader: `bodyFragmentSource(true)` binds the per-instance attributes, `bodyFragmentSource(false)` binds the uniforms a lone planet — the landing heart, the world's beacons — still uses, and both splice the same `BODY` text, so the instanced sky and the planets beside it cannot drift into two different suns. The per-node material's baked-in `uHot` is gone (the shader mixes it from the colour, so a tint cannot leave a stale hot colour behind). Sites are bodies too, at their old 1.05 radius, with the ring left on their own group. Picking went with it: `nodeAt` raycasts the batches, turns `instanceId` back into a node by id, and keeps the screen-space fallback and the owner walk for the brief's cards, the city's blocks and the gallery's screens. A filtered district hides its bodies by scaling them to nothing, because an instance cannot have `visible`; heat is written only when it changes rather than for every star every frame; and `clearNodes` disposes one batch instead of hundreds of spheres. Honest limits, stated in the module: the two bloom sprites and the city's façades are still per node, and a star no longer spins its own mesh — the churn already moves with `uTime`, which is what was visible. 12 tests pin the matrices, the radius, the instance→node mapping, the attribute writes, the look uniforms, the disposal and the two shader bindings; the space itself could not be screenshotted here (no browser in this environment), so the picture is checked by CI's shots job.",
    date: "2026-11-20",
  },
  {
    ref: "#136",
    title: "Preview protection stays on; one job gets a secret, and only to our own hosts",
    what: "The decision, written down and enforced: `src/previewProtection.ts` sends Vercel's `x-vercel-protection-bypass` header **only** to hosts this repository owns — the two Vercel aliases, this account's preview aliases and the sitebuildup domains — and sends nothing at all when `VERCEL_AUTOMATION_BYPASS_SECRET` is absent, so the old behaviour (report the login wall, file no picture) is the fallback rather than a regression. `shoot-homepages.mts` uses it and logs presence, never the value; `.github/workflows/shots.yml` passes the secret through. The login-wall test moved into the same module and now also catches a wall that renders on our own host by title. 7 tests. Recorded in the Studio's own site pack, which now says the secret is the only missing piece.",
    date: "2026-11-20",
  },
  {
    ref: "#135",
    title: "A category off AliExpress, in the nine columns the importer already reads",
    what: "`commerce/src/aliexpressApi.ts` signs `aliexpress.affiliate.product.query` (parameters sorted, HMAC-SHA256, upper-cased hex, **GMT+8 timestamp** because a UTC one is refused as a bad signature for eight hours a day), pages through the answer, and writes the loose CSV the importer accepts. `npm run pull:aliexpress -- --keywords=… --shipping=2.50`. Three things it refuses to invent: **freight** (`--shipping` is required — a blank makes every margin look better than it is), **the UK price** (left empty on purpose, because the importer turns it into a to-do line), and **the warehouse** (carried through only when the listing states one). A refusal on page nine keeps the eight good pages. 26 tests, including a fixed signature vector in both sha256 and md5, the error-code hints (15 = signature, 11 = daily cap) and the CSV header the importer recognises — proved end to end against the real importer.",
    date: "2026-11-20",
  },
  {
    ref: "#134",
    title: "Atlas projects that follow you between machines, without losing the browser copy",
    what: "New `api/atlas-projects.ts` (KV, one small document, `ATLAS_STORE_TOKEN` required for both reading and writing, constant-time comparison, 2 MB and 200-project caps) and `src/atlasProjectStore.ts` (the rules, with `fetch` injected so every branch is tested). The four decisions: the browser copy is written **first and unconditionally**, so a KV that is down is an inconvenience rather than a loss; no token means no cloud call at all and a sentence naming `ATLAS_STORE_TOKEN`; a mismatch is **shown, not merged** — the browser copy is displayed because it is the one the person can see, the cloud copy is untouched until they save; and an empty KV is `nothing saved yet`, never `you have no projects`. The Atlas shows where its projects are kept under the list. 24 tests.",
    date: "2026-11-20",
  },
  {
    ref: "#133",
    title: "Step by step: eleven steps, each with a check that takes ten seconds",
    what: "`docs/step-by-step-2026-11-20.md` — the do-it order rather than the wish list. Stripe test key → webhook → KV → Resend email → the Studio's keys (including the new `VERCEL_TOKEN`) → seller details and `SELLING=on` → the shop's name and a phone that rings → installing the WordPress bridge (zip, dry run, import, the second run that must say 0 created) → the three sitebuildup edits in another checkout → the two decisions (preview protection, build quota) → AliExpress prices → the last three. Every step names the dashboard path, the exact variable, a verification (`/api/readiness`, `/api/hit`, the Deploys tab, the plugin's second import), what failure looks like, and a one-a-day plan. Indexed in `docs/README.md`.",
    date: "2026-11-20",
  },
  {
    ref: "#132",
    title: "WordPress code: a shop bridge that reads the catalogue and writes nothing back",
    what: "New `wordpress/djk-shop-bridge/`, a real plugin: imports `products.json` into WooCommerce matched on SKU (dry run on every screen load, import behind a ticked box and a nonce, never deletes, touches only the fields the feed owns), counts page views with no cookie and DNT/GPC honoured through `admin-ajax`, and renders `[djk_catalogue]` with prices read from the feed. Three REST routes, each with a permission callback; the write route is `manage_options` plus `confirm: true`. 20 root tests hold it to the things WordPress plugins actually get wrong — a real PHP parser parses all eight files, every `echo` is escaped, every superglobal is unslashed and sanitised, no cookie or `REMOTE_ADDR` near the counter, `wp_safe_remote_get` never the bare one — and 5 commerce tests check the other direction: that the `products.json` this repo generates still has every field the plugin reads, prices the money rule accepts, and the four availability words it can translate. New capability `wordpress-bridge` on the Store shelf.",
    date: "2026-11-20",
  },
  {
    ref: "#131",
    title: "Deploys: is production live, and from which commit",
    what: "New tab, new endpoint, new shelf entry. `api/deploys.ts` makes one cached read of Vercel's v6/deployments (30s, GET only, token never returned or echoed, 8s timeout) and `src/deploys.ts` turns it into a sentence per project — tested without a key. The three distinctions the page exists for: a preview that passed is not production; a build in flight does not replace the commit serving (\"live from abc123, building def456\"); a failed production build does not mean the site is down, because Vercel keeps the last good one — so the sentence stays \"live from <commit>\" and the failure is named apart. Missing token says so and names VERCEL_TOKEN instead of showing an empty list. 25 tests.",
    date: "2026-11-20",
  },
  {
    ref: "#130",
    title: "May the Studio write to Anything? Yes — one prompt, and here is the list",
    what: "The bridge's header claimed two reads were all it forwarded, which stopped being true when the prompt endpoint was added; a todo asked for the decision in writing. `BRIDGE_SURFACE` is now the whole contract in four rows — `/me`, `/projects`, one project, and `POST …/generate` — with `BRIDGE_REFUSES` naming what the API can do and this bridge cannot: rename, duplicate, delete, publish, settings, and reading deployments, logs, secrets or databases. `anythingSurface.test.ts` reads `api/anything.ts` and fails on any method outside GET/POST, any path written in place instead of built from a constant, or a fifth row sneaking into the table. Rule 8 in `docs/RULES.md`.",
    date: "2026-11-20",
  },
  {
    ref: "#129",
    title: "The page a customer is owed before paying for a parcel from abroad",
    what: "New `/pages/imports.html`, generated: who the seller is and who the importer of record is (with the blank registered details said out loud), what the price includes, when each lane arrives, who pays the postage out and back, the 14-day cancellation right, what happens when something is faulty, and where a complaint goes — including the admission that this shop is in no ADR scheme. Every sentence comes from the lanes, the seller record and the return terms, so it cannot drift from them; an FAQPage block carries the three questions a buyer asks, and the page is in the nav, the footer, the sitemap and the delivery page.",
    date: "2026-11-20",
  },
  {
    ref: "#128",
    title: "A count with no identifier: what the shop actually knows",
    what: "The shop now counts page views without identifying anyone: new `src/visits.ts` turns a path into one key per page per day (query strings dropped, because on a shop a query is a search term), drops the obvious crawlers, and `api/hit.ts` answers 204 to a beacon whatever happens. `COUNT_JS` is the beacon itself — no cookie, no storage, no fingerprint, and a reader whose browser says Do Not Track or Global Privacy Control is not counted. The privacy page says it in one paragraph and the cookies page keeps the sentence it has always made, now naming the count. Nine unit tests, five endpoint tests and a test on the built pages.",
    date: "2026-11-20",
  },
  {
    ref: "#127",
    title: "Twenty a minute means twenty a minute, on every instance",
    what: "The chat limit was a counter in one warm instance: two instances were two allowances and a cold start was a fresh one — a speed bump on the one endpoint that spends money per request, not a limit. `createSharedLimiter` now counts in KV or Upstash when a store is configured (INCR plus PEXPIRE, a fixed window a second too generous rather than a script that must be right), keeps the memory limiter as the floor when it is not, fails open and says it did if the store goes down, and the response says which kind of limit it was. Five tests with an in-memory Redis, including the window rolling over.",
    date: "2026-11-20",
  },
  {
    ref: "#126",
    title: "The links behind a script, and two to-dos that were already built",
    what: "A project's space now reads a page whose navigation is drawn in JavaScript: `decideLinks` answers from the HTML when the HTML has links, from the page's own sitemap when it is an app shell, and says which on the panel — so an empty shell stops looking like a one-page site. Auditing the list itself: the order webhook already writes the order to KV, mails the confirmation and hands the lines to a supplier, with 39 tests — so 'Email the order' and 'Write an order down' were stale, and are recorded as landed rather than left to be done twice.",
    date: "2026-11-20",
  },
  {
    ref: "#125",
    title: "Who you are buying from, and what a basket weighs at the border",
    what: "The delivery page now carries the parcel rule in the checkout's own words — HMRC's £135 is per consignment, the basket is grouped by warehouse, and a crossing parcel is refused rather than left for a carrier to collect — with today's lane mix counted from the catalogue (all 32 lines are UK stock, and the page says so rather than implying the rule cannot matter). The terms page opens with who the customer is buying from: new `src/seller.ts` holds the six facts a UK distance seller must publish, prints the ones that exist, says out loud which are deliberately not set, and refuses the build when selling is switched on with a gap.",
    date: "2026-11-20",
  },
  {
    ref: "#123",
    title: "Production is current again: the deploy cap reset and every merge is live",
    what: "The daily deployment cap that pinned production to the PR 78 build has reset: the shop is promoted through PR #121 and the DJ KC site is live on PR #122, both built from main (read off the Vercel account, not assumed). The todo that said production was stuck is gone. What replaced it is smaller and real — the Hobby plan's build quota, which is now what a merged commit waits for.",
    date: "2026-11-20",
  },
  {
    ref: "#122",
    title: "A missing key now says its own name",
    what: "New `src/envKeys.ts` declares the variable, the endpoint and what a visitor loses without it, and every refusal now answers with the names that are missing and the sentence that fixes them — never a value. A test reads api/*.ts and fails if an endpoint grows a variable nobody declared, so the table cannot go stale. Wired into chat, bookings, the blocked-date list and the subscriber export.",
    date: "2026-11-20",
  },
  {
    ref: "#121",
    title: "A basket is a parcel: the £135 rule, per consignment, at checkout",
    what: "New `lib/parcels.js` groups a priced basket by the warehouse each line ships from and applies HMRC's £135 limit to the consignment rather than the product — so two £90 lines from one warehouse are one £180 parcel that is an import. The checkout prices the basket, then asks what parcels it is: a crossing consignment is refused with the estimate, the reason and the way out, and every other answer carries the parcels beside the price. The generated catalogue now records each product's origin, because the rule needs it; eight tests cover the arithmetic, and the delivery promise's own wording is left as its own todo.",
    date: "2026-11-20",
  },
  {
    ref: "#120",
    title: "A lane you can work in: tick it, copy the changelog line, draft it",
    what: "The Atlas's Work panel now orders the lane by what is due and then by size, holds the darkest thing at the top, lets you tick a row out of this browser's lane — copying the exact LANDED line as it goes — and hands any row's brief straight to the Agent tab. It says plainly that a tick is not a merge, and puts every ticked row back with one button.",
    date: "2026-11-20",
  },
  {
    ref: "#119",
    title: "The numbers in the Atlas are counted, or they are not printed",
    what: "The hand-written figures — 498 tests, 93 tests, 32 products, 64 pages, 50 pages, 34 todos, a duplicated Studio URL — are gone. The panels now count what the registries hold, the Studio's own address lives in one place, and three tests read src/atlas.ts and fail if a count is typed into it again. Test totals are absent on purpose: CI is where a test count is true.",
    date: "2026-11-20",
  },
  {
    ref: "#118",
    title: "The estate, published: atlas.json, llms.txt, llms-full.txt, sitemap.xml",
    what: "The Studio now hands machines the same thing it hands a person — atlas.json (every node, edge, district, page, template and site), llms.txt with the pages worth opening, llms-full.txt with each page expanded, a sitemap of all 30 addresses with lastmod from git, and robots.txt that points at it. The facts printed in both files are measured at build time — nodes, pages, templates, sites, todos — rather than typed from memory, and five tests fail if the estate says anything the space does not say.",
    date: "2026-11-20",
  },
  {
    ref: "#117",
    title: "The pictures out of the HTML, the price on the confirmation, and seven rules as tests",
    what: "DJKC stops inlining its photographs (780 KB page → 420 KB, images cacheable and indexable), quotes the price back on the confirmation, and derives the wedding card's price from the tier; seven rules are now enforced by tests across both packages, including a text view of every room.",
    date: "2026-11-20",
  },
  {
    ref: "#116",
    title: "A menu for nineteen pages, rooms as arithmetic, and the rules written down",
    what: "DJKC gets a Pages menu generated from one registry that the static pages are also written from, with a test that fails if a second list reappears; counters print their number instead of counting to it; the Studio gets rooms as pure layouts with overlap tests; docs/RULES.md lists twelve enforced rules and five that should exist.",
    date: "2026-11-20",
  },
  {
    ref: "#115",
    title: "A note on every site, and what starting again would look like",
    what: "Each site pack carries a note — what the property is meant to be, said plainly — and the order it would be rebuilt in; the Studio and the Atlas get a design document for a rebuild from a registry, with rooms computed rather than placed and one renderer instead of two.",
    date: "2026-11-20",
  },
  {
    ref: "#114",
    title: "The re-audit, the DJ site's audit, and a menu holding every page",
    what: "sitebuildup.co.uk looked at again — the homepage is fixed, the counters say 0+, the prices still disagree; DJKC audited for the first time — nineteen pages and no menu, counters that read as negatives, base64 images; and a Pages menu in the side HUD with every page in it.",
    date: "2026-11-20",
  },
  {
    ref: "#113",
    title: "A pack per live site, an audit of each, and the library as a tree",
    what: "Four site packs with what each property has, what to keep current and what is wrong today — including six findings read off sitebuildup.co.uk; a Tree view of the library in the space; /process/index.html and index.txt.",
    date: "2026-11-20",
  },
  {
    ref: "#112",
    title: "The pages district: every page, readable",
    what: "Twenty-two pages the build writes — one per process and the seven template sites — as stars in a district of their own; selecting one opens it over the space at the size of the window, with the address, a tab link and a note when the page is not built yet.",
    date: "2026-11-20",
  },
  {
    ref: "#110",
    title: "Sixteen homepage screenshots, taken by a browser in CI",
    what: "Five public sites, the shop, the artist site and all seven template demos, shot at 1200×800 and committed — the job serves public/ itself for the demos, empties the folder first, and refuses to photograph a login wall.",
    date: "2026-11-20",
  },
  {
    ref: "#103",
    title: "Parts as things, seven template sites, and screenshots we take ourselves",
    what: "Coins, calendar grids, blades and crates standing around an opened node with a shape glyph in the panel; the seven templates written out as real pages by npm run pages:templates; a Playwright shot job and a weekly workflow that opens a PR with the new pictures.",
    date: "2026-11-20",
  },
  {
    ref: "#102",
    title: "Homepage screenshots, templates beside the projects, Anything parts",
    what: "SITE_SHOTS and a plate per homepage in the space; templates moved into the projects district; an Anything app's modules arrive as parts like a project's do.",
    date: "2026-11-20",
  },
  {
    ref: "#101",
    title: "Project parts, seven business templates, and holograms",
    what: "Every project's parts grouped in the panel and hung as holograms inside it; SITE_TEMPLATES with pages, schema, plumbing and what else the business needs; a hologram layer in the engine.",
    date: "2026-11-20",
  },
  {
    ref: "#100",
    title: "The lane, a route between two nodes, and the clock",
    what: "Todos stand in a lane ordered by what blocks first; routeBetween() finds the shortest chain of edges; every process, brief and project is dated from git, so 'what changed' has an answer.",
    date: "2026-11-20",
  },
  {
    ref: "#100",
    title: "Projects carry facts and grouped parts",
    what: "Each project lists the numbers worth quoting with the day they were measured, and its pages are sorted into groups instead of one flat list.",
    date: "2026-11-20",
  },
  {
    ref: "#98",
    title: "A bulk pull comes back as work, not failures",
    what: "A benchmark file keyed by SKU, a to-do of every unpriced row, and 5,000 rows priced in two seconds.",
    date: "2026-11-20",
  },
  {
    ref: "#97",
    title: "Profit is bought at the source, not on the page",
    what: "costLadder(), the four levers ranked, and seven stages each with the number that lets you leave it.",
    date: "2026-11-20",
  },
  {
    ref: "#96",
    title: "The undercut is priced off a sweep",
    what: "sweepUndercut/sweepFile/upliftNeeded, --sweep, and the finding that 5% and 7.5% land on the same rung.",
    date: "2026-11-20",
  },
  {
    ref: "#95",
    title: "Warehouse per product, AliExpress priced from the UK market",
    what: "Origin column → lane-aware delivery promise; retail = UK benchmark - undercut, proved with marginFor, refused with the numbers.",
    date: "2026-11-20",
  },
  {
    ref: "#94",
    title: "What actually happens when you order from AliExpress after the sale",
    what: "Section 3b: the parcel, the five duties that stay yours, and the arithmetic on a 24.99 order.",
    date: "2026-11-20",
  },
  {
    ref: "#93",
    title: "Where it ships from",
    what: "The lanes page: four shipping lanes, their windows, customs position and the warehouses behind each.",
    date: "2026-11-20",
  },
];

export function todosByState(state: TodoState): StudioTodo[] {
  return TODOS.filter((todo) => todo.state === state);
}

/**
 * `docs/TODO.md`, generated from this file so the page and the Studio cannot drift.
 *
 * `npm run todos` writes it and a test asserts it is current, for the same reason
 * `PROCESSES.md` is generated: a second list of the same work is wrong within a week.
 */
export function todoMarkdown(): string {
  const states: TodoState[] = ["now", "next", "later"];
  const note = (state: TodoState) => {
    const text = STATE_NOTE[state];
    return `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
  };
  const todoBlock = states
    .map((state) => {
      const rows = todosByState(state)
        .map((todo) => `- [ ] **${todo.title}** · ${todo.effort} · ${todo.where}\n      ${todo.why}`)
        .join("\n");
      return `## ${STATE_LABEL[state]} — ${note(state)}\n\n${rows}`;
    })
    .join("\n\n");

  const landedBlock = [...LANDED]
    .sort((a, b) => (a.date === b.date ? b.ref.localeCompare(a.ref, "en", { numeric: true }) : b.date.localeCompare(a.date)))
    .map((item) => `- **${item.title}** — ${item.ref}, ${item.date}\n      ${item.what}`)
    .join("\n");

  return `# The todo

Generated from \`studio/src/resources.ts\` — the same data the Studio's Shelf tab and the
Atlas's shelf district read. **Do not edit this file by hand**: \`cd studio && npm run todos\`.

> **The rule.** Anything done or suggested in a working session lands on this page in the same
> session: done ones under *Landed*, everything else in *Now*, *Next* or *Later*. If a
> conversation produced work — or an idea worth keeping — that is not here, this page is wrong
> and the next session will not know about it.

${TODOS.length} open, ${LANDED.length} landed, ${COMPLETED.length} finished and proved.

---

## Landed

${landedBlock}

${todoBlock}

## Finished, with the proof

${COMPLETED.map((todo) => `- **${todo.title}**\n      ${todo.proof}`).join("\n")}

## Options, waiting on a decision

- **The Atlas**, six of them: [\`docs/atlas-options-2026-11-20.md\`](./atlas-options-2026-11-20.md).
- **The shop's first line**: [\`docs/aliexpress-to-stock-plan.md\`](./aliexpress-to-stock-plan.md) §4,
  six steps for this week.
`;
}

export function linksByGroup(group: LinkGroup): StudioLink[] {
  return LINKS.filter((link) => link.group === group);
}

/** Everything on the shelf as Markdown, for pasting into a brief or an issue. */
export function shelfAsMarkdown(): string {
  const states: TodoState[] = ["now", "next", "later"];
  const todoText = states
    .map((state) => {
      const rows = todosByState(state).map(
        (todo) => `- [ ] **${todo.title}** (${todo.effort}, ${todo.where}) — ${todo.why}`
      );
      return `### ${STATE_LABEL[state]} — ${STATE_NOTE[state]}\n\n${rows.join("\n")}`;
    })
    .join("\n\n");
  const groups = (Object.keys(LINK_GROUP_LABEL) as LinkGroup[])
    .map((group) => {
      const rows = linksByGroup(group).map(
        (link) => `- [${link.label}](${link.href}) — ${link.note}${link.down ? ` **Down:** ${link.down}.` : ""}`,
      );
      return `### ${LINK_GROUP_LABEL[group]}\n\n${LINK_GROUP_NOTE[group]}\n\n${rows.join("\n")}`;
    })
    .join("\n\n");
  return `## The shelf\n\n${todoText}\n\n## Links\n\n${groups}`;
}
