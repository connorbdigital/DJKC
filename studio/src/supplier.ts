/**
 * The supplier side of the shop: what a distributor asks before it will supply you,
 * and what the website has to be before the answer is yes.
 *
 * This exists because a supplier's email is not a form to fill in — it is a set of
 * claims about a business, and every claim has a page behind it. "Do you sell on
 * Amazon?" is answered by the site as much as by the reply. "Share the URL of your
 * website" is the moment a distributor looks at whether there is a shop at all.
 *
 * So the email is data here (`AOSO M_EMAIL`, its questions and its conditions), and
 * beside each condition is what it demands of the site, a status an honest person
 * could argue with, and where the fix goes. The reply is drafted from the same
 * data, so the email and the checklist cannot say different things.
 *
 * Nothing here is fetched: this container cannot reach aosom.com, eBay or Amazon,
 * so nothing states a fee, a percentage or a policy that would need reading from
 * their side. Where a rule belongs to them, it says so — "check with them" is the
 * honest entry, and it is a different thing from "we have it".
 */

export type Readiness = "ready" | "check" | "missing";

export const READINESS_LABEL: Record<Readiness, string> = {
  ready: "Ready",
  check: "Needs confirming",
  missing: "Missing",
};

/* ------------------------------------------------------------------ the email */

export interface SupplierQuestion {
  n: number;
  ask: string;
  /** What to answer, in the words to send. */
  answer: string;
  /** What backs the answer on the website, or what has to exist first. */
  evidence: string;
  /** What a person still has to type or decide. */
  todo: string;
}

export const AOSOM_EMAIL = {
  from: "Aosom — trade applications",
  received: "2026-11-20",
  subject: "Your application to resell our products",
  /** The questions, as asked. */
  questions: [
    {
      n: 1,
      ask: "Which channels do you plan to use — your own webshop or specific marketplaces? And can you share the URL of your website or marketplace storefront?",
      answer:
        "Our own webshop, on its own domain, with the catalogue and prices published on it. We do not sell on Amazon. Any marketplace listing would be white-label and under our own name.",
      evidence: "The shop's front page and the delivery page — once they answer on our own domain and name the same business under it. On the current preview address they are public, but they do not yet say who is selling.",
      todo: "The domain, and the two page URLs, go in the reply. The shop currently answers on a preview address, which is the one thing a distributor will notice first.",
    },
    {
      n: 2,
      ask: "Can you accept our standard distribution terms — no Amazon at all, brand use on your own webshop and in physical retail, marketplaces only white-label, and no PPC bidding on our brand names?",
      answer:
        "Yes to all four. We will not list your products on Amazon, we will use your brand name and images only on our own webshop and in person, any marketplace listing will be white-label, and we will not run paid search on your brand names or list on price-comparison services.",
      evidence: "A written policy on the shop — short, dated, public — is worth more than a sentence in an email, and it is the thing to point at if a listing is ever questioned.",
      todo: "Publish the four commitments somewhere the site owns: a line on the About page, or a supplier-policy page. Then the reply links to it.",
    },
    {
      n: 3,
      ask: "How did you first learn about our company?",
      answer: "[The honest answer — a search, a marketplace listing, a recommendation, or a trade show. One sentence is enough, and it is the one question here only you can answer.]",
      evidence: "Nothing on the site: this is a fact about you.",
      todo: "Fill the bracket in. Do not guess at it in the draft — a supplier can tell when the answer is invented, and it is the cheapest question they will ask.",
    },
  ] satisfies SupplierQuestion[],
};

/* ------------------------------------------------------------------ the conditions */

export interface SupplierCondition {
  id: string;
  /** The term as the supplier wrote it. */
  term: string;
  /** What it means in practice. */
  plain: string;
  /** What it demands of the website. */
  site: string;
  readiness: Readiness;
}

export const AOSOM_CONDITIONS: SupplierCondition[] = [
  {
    id: "no-amazon",
    term: "Resale is permitted online and offline, with the strict exception of Amazon.",
    plain: "You may sell anywhere except Amazon. Not as a second account, not as a friend's listing, not as a test.",
    site: "No Amazon links, badges or “also available on” rows — and no Amazon store link on any page. The check is on the site as well as the reply because a distributor's first look is the site.",
    readiness: "check",
  },
  {
    id: "brand-on-own-shop",
    term: "You may use our brand name, logos and images in physical retail and on your own independent webshop.",
    plain: "The brand is allowed where the shop is yours. That permission is exactly as wide as the shop you own.",
    site: "An independent webshop on its own domain — not a marketplace storefront, not a hosted catalogue page. Brand logos and product images on the product pages, credited as the supplier's.",
    readiness: "missing",
  },
  {
    id: "white-label",
    term: "Sales on third-party marketplaces are permitted only under a white-label arrangement.",
    plain: "If you list on eBay or anywhere else, the listing is presented as yours: your name, your branding, no supplier branding in the title, the images or the packaging.",
    site: "The shop's own name and identity, used consistently, so a white-label listing has something to be. Terms that say who the seller is.",
    readiness: "check",
  },
  {
    id: "no-ppc",
    term: "PPC advertising on our brand names is prohibited — Google Ads and any price-comparison service.",
    plain: "No paid search on the brand, and no listing the products on comparison sites. Organic search for the brand is not what this is about.",
    site: "A short written policy on the site, so the commitment is documented rather than remembered — and so the search account and the feed can be checked against it.",
    readiness: "check",
  },
];

/* ------------------------------------------------------------------ the shop itself */

export interface StoreRequirement {
  id: string;
  title: string;
  /** Why a distributor, a customer or the law wants it. */
  why: string;
  /** What to put there. */
  what: string;
  readiness: Readiness;
  where: "site" | "legal" | "ops";
}

/**
 * What the website needs before the reply is convincing.
 *
 * Ordered by what a distributor checks first: is there a shop, is it a business,
 * can I reach a person, do the terms exist, and can the products actually be listed
 * with the facts a buyer needs. The legal ones are marked because a UK shop selling
 * to consumers has statutory duties that no supplier should have to ask about.
 */
export const STORE_REQUIREMENTS: StoreRequirement[] = [
  {
    id: "own-domain",
    title: "Its own domain, and https",
    why: "“Share the URL of your website” is the first question. A preview address is not a shop's name, and a distributor will treat it as an unfinished project.",
    what: "A domain bought for the shop, pointed at the deployment, with the canonical host set on every page so preview URLs never compete with it.",
    readiness: "missing",
    where: "ops",
  },
  {
    id: "identity",
    title: "Who the business is, in text",
    why: "A trade account is opened against a legal entity: name, number, address, VAT status. A site with none of that is a site nobody can invoice.",
    what: "Company name, company number, registered address and VAT number in the footer and on the About page, in text rather than an image.",
    readiness: "missing",
    where: "legal",
  },
  {
    id: "contact",
    title: "A phone number and an email, not just a form",
    why: "The first thing a supplier does with a new account is try to reach it. A form is not a way to reach anybody.",
    what: "A contact page with an email address, a phone number and the hours somebody answers, written as text so a crawler and a person both find it.",
    readiness: "check",
    where: "site",
  },
  {
    id: "delivery-policy",
    title: "Delivery: how long, how much, from where",
    why: "Suppliers drop-ship or ship in bulk, and the promise on the shop has to match what they can actually do on a Monday.",
    what: "A delivery page naming the dispatch cut-off, the carriers, the estimated days and the cost — the same figures the supplier gave you.",
    readiness: "check",
    where: "site",
  },
  {
    id: "returns-policy",
    title: "Returns and cancellation",
    why: "UK consumer law gives 14 days to cancel, and the buyer pays return postage unless the terms say otherwise. A shop selling to the public without that page is not trading lawfully.",
    what: "Returns, refunds and the 14-day cancellation right, on a page of its own, in the terms and linked from every product page. Built and linked; the live deploy is the part not checked from here.",
    readiness: "check",
    where: "legal",
  },
  {
    id: "terms-privacy-cookies",
    title: "Terms, privacy and cookies",
    why: "Every trade account asks, and the ICO asks sooner. It is also where the white-label promise belongs, in writing.",
    what: "Terms of sale, a privacy notice naming what is collected and why, and a cookie notice that matches the cookies actually set.",
    readiness: "check",
    where: "legal",
  },
  {
    id: "product-facts",
    title: "Every product with price, stock and delivery",
    why: "This is the same reading as the AEO and GEO bench: a model can only quote a price it can find, in text, with a currency, on a page that says when it ships.",
    what: "Product pages generated from the supplier's feed — title, brand, SKU, price, availability, delivery estimate, dimensions and weight — with Product structured data and a canonical address each. The build writes 32 of them from the CSV with price, stock and delivery in text.",
    readiness: "check",
    where: "site",
  },
  {
    id: "brand-presentation",
    title: "The supplier's brand, used properly",
    why: "The permission is specific: logos and images on your own shop and in person. Used anywhere else it is a breach, and used badly it is the supplier's brand on your page.",
    what: "Product images and brand marks on the shop as the supplier supplied them, credited, never re-badged, and a note in the terms that the brands belong to their owners.",
    readiness: "check",
    where: "site",
  },
  {
    id: "policy-page",
    title: "The four commitments, written down",
    why: "Answering an email is a promise to one person. A dated page is a promise the site can be held to — and it is the strongest thing to link to when a distributor is deciding.",
    what: "A short supplier-policy page: no Amazon, brand use only on this shop and in person, marketplaces white-label only, no paid search on brand names and no price-comparison listings. Written and built — /pages/supplier-commitments.html, dated, linked from every page — so this is now a deploy check rather than a page to write.",
    readiness: "check",
    where: "site",
  },
  {
    id: "answerable",
    title: "The facts an answer engine can quote",
    why: "Increasingly the first look at a shop is a model's summary, not a person's. A shop whose delivery and returns exist only in an image or a chat widget is a shop that gets skipped.",
    what: "The AEO & GEO bench run on the shop, with the product, delivery and returns facts in text, FAQ markup for the six questions buyers ask, and an llms.txt. The build emits the markup, the FAQ and llms.txt; nobody has swept the live shop yet, so this stays open until a snapshot exists.",
    readiness: "check",
    where: "site",
  },
];

/* ------------------------------------------------------------------ the channels */

export interface SalesChannel {
  id: string;
  label: string;
  /** What it is, and what it costs you in work. */
  what: string;
  /** What it demands before it will take a listing. */
  needs: string[];
  /** What this supplier's terms say about selling there. */
  supplier: "allowed" | "white-label" | "prohibited";
}

export const SALES_CHANNELS: SalesChannel[] = [
  {
    id: "own",
    label: "Your own webshop",
    what: "The only channel with no third party between you and the buyer, and the only one where the supplier's brand is unambiguously allowed.",
    needs: [
      "A domain, and https on every page",
      "Legal identity, contact, delivery, returns, terms",
      "Product pages with price, stock and delivery in text",
      "Payment and order confirmation that a buyer can trust",
    ],
    supplier: "allowed",
  },
  {
    id: "ebay",
    label: "eBay",
    what: "A business seller account: the listing is your shop's window, and the buyer is eBay's until the sale completes.",
    needs: [
      "A business account with verified identity and bank details",
      "Item specifics filled in — brand, MPN, size, colour — or the listing is buried",
      "A returns policy and a handling time you can actually meet",
      "White-label presentation: your name and branding, no supplier branding in the title",
    ],
    supplier: "white-label",
  },
  {
    id: "amazon",
    label: "Amazon",
    what: "The one this supplier forbids outright. Selling there — even under another name — is a breach, not a grey area.",
    needs: [
      "Not applicable: prohibited by the terms above",
      "If you ever want it, the supplier has to change the terms in writing first",
    ],
    supplier: "prohibited",
  },
  {
    id: "aosom",
    label: "Aosom (supplier)",
    what: "Not a sales channel of yours: their own store competes with you, and their terms are what keep that competition civil.",
    needs: [
      "Their terms accepted in writing",
      "Their feed, their SKUs, their images",
      "Their brand names off your paid search and off comparison sites",
    ],
    supplier: "allowed",
  },
];

/* ------------------------------------------------------------------ readiness */

export interface SupplierReadiness {
  ready: number;
  check: number;
  missing: number;
  total: number;
  /** What the reply can honestly claim today. */
  line: string;
  /** The things that would make the strongest first impression, in order. */
  first: StoreRequirement[];
}

export function readinessOf(requirements: StoreRequirement[] = STORE_REQUIREMENTS): SupplierReadiness {
  const ready = requirements.filter((entry) => entry.readiness === "ready").length;
  const check = requirements.filter((entry) => entry.readiness === "check").length;
  const missing = requirements.filter((entry) => entry.readiness === "missing").length;
  const first = requirements.filter((entry) => entry.readiness !== "ready").sort((a, b) => weight(a.readiness) - weight(b.readiness)).slice(0, 4);
  return {
    ready,
    check,
    missing,
    total: requirements.length,
    line:
      ready === requirements.length
        ? "Everything a distributor asks for is on the site."
        : `${ready} of ${requirements.length} in place · ${check} to confirm · ${missing} missing. Nothing here is a reason to delay the reply; two of them are a reason to fix the site this week.`,
    first,
  };
}

const weight = (readiness: Readiness): number => (readiness === "missing" ? 0 : readiness === "check" ? 1 : 2);

/* ------------------------------------------------------------------ the reply */

/**
 * The reply, drafted from the same data as the checklist.
 *
 * It says what is true today and marks the one thing only the shop's owner can
 * answer, rather than inventing a referral source to make the email look finished.
 */
export function replyDraft(): string {
  const [channels, terms, referral] = AOSOM_EMAIL.questions;
  return [
    "Hello,",
    "",
    "Thank you for coming back to me — and for setting the terms out so clearly. Answers below, in your order.",
    "",
    `1. Sales channels and store identity`,
    `${channels!.answer}`,
    "Our webshop: [https://your-shop-domain/] — [it is on its own domain, and the catalogue, delivery and returns pages are public].",
    "",
    "2. Distribution and branding conditions",
    `${terms!.answer}`,
    "To make that checkable rather than a promise: [https://your-shop-domain/pages/supplier-commitments.html] sets out the four commitments and the date they were adopted.",
    "",
    "3. Referral source",
    `${referral!.answer}`,
    "",
    "If it would help, I am happy to send the product list we would start with, the delivery promise we intend to make, and the business details you need for a trade account.",
    "",
    "Kind regards,",
    "[Name]",
    "[Business name · company number · VAT number]",
    "[Phone · email]",
  ].join("\n");
}

/** The checklist as Markdown, for the doc a person works from. */
export function supplierAsMarkdown(): string {
  const readiness = readinessOf();
  const lines = [
    "# Aosom — what the application needs, and what the shop needs to pass it",
    "",
    `Received ${AOSOM_EMAIL.received} from ${AOSOM_EMAIL.from}.`,
    "",
    readiness.line,
    "",
    "## The three questions, answered",
    "",
  ];
  for (const question of AOSOM_EMAIL.questions) {
    lines.push(`### ${question.n}. ${question.ask}`, "", `**Answer:** ${question.answer}`, "", `**What backs it:** ${question.evidence}`, "", `**Still to do:** ${question.todo}`, "");
  }
  lines.push("## The four conditions, and what each demands of the site", "");
  for (const condition of AOSOM_CONDITIONS) {
    lines.push(`### ${condition.term}`, "", `${condition.plain}`, "", `**On the site:** ${condition.site}`, "", `**Status:** ${READINESS_LABEL[condition.readiness]}`, "");
  }
  lines.push("## What the website needs", "");
  for (const requirement of STORE_REQUIREMENTS) {
    lines.push(`### ${requirement.title} — ${READINESS_LABEL[requirement.readiness]}`, "", requirement.why, "", `**What to put there:** ${requirement.what}`, "");
  }
  lines.push("## Channels", "");
  for (const channel of SALES_CHANNELS) {
    lines.push(`### ${channel.label} — ${channel.supplier}`, "", channel.what, "");
    for (const need of channel.needs) lines.push(`- ${need}`);
    lines.push("");
  }
  lines.push("## The reply", "", "```", replyDraft(), "```", "");
  return lines.join("\n").trimEnd();
}
