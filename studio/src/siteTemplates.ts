/**
 * Business templates: a site for a trade, and everything that site needs.
 *
 * The unit is not a page — it is a business. A plumber and a wedding venue both
 * need a home page, but they do not need the same second page: one needs an
 * emergency call-out price and a postcode list, the other needs a capacity, a
 * date and a deposit. Written as data so the install can be checked by a test,
 * rendered as holograms in the Atlas, and copied into a project without anybody
 * retyping the same eleven sections.
 *
 * Every template names the pack it starts from, the pages it ships, the schema
 * its pages carry, the integrations that make it real, and — the part that is
 * always missing from a theme — **what else it needs before it can trade**.
 */

export type TemplateTrade =
  | "trades"
  | "food"
  | "beauty"
  | "events"
  | "fitness"
  | "professional"
  | "retail";

export interface TemplatePage {
  path: string;
  title: string;
  /** What this page is for, in one line, so nobody ships a page without a job. */
  job: string;
}

export interface SiteTemplate {
  id: string;
  name: string;
  trade: TemplateTrade;
  /** Who it is for, in the words they would use. */
  forWho: string;
  line: string;
  /** The pack in `packs.ts` this starts from. */
  pack: string;
  pages: TemplatePage[];
  /** The schema the pages carry, by page path. */
  schema: { path: string; types: string[] }[];
  /** What the site plugs into to do its job. */
  integrations: string[];
  /** What else it needs before it can trade: the list a theme never gives you. */
  needs: string[];
  /** The keywords the pages are written for. */
  keywords: string[];
  /**
   * What a build like this starts at, as a price a person would quote — not a
   * valuation of the template and not a quote for this business. It is the number
   * a freelancer says out loud before seeing the site: pages, copy structure,
   * schema, one integration. Everything in `needs` and `integrations` is extra,
   * and saying so is the point of having the number at all.
   */
  build: string;
}

export const TEMPLATE_TRADE_LABEL: Record<TemplateTrade, string> = {
  trades: "Trades and call-outs",
  food: "Food and drink",
  beauty: "Beauty and grooming",
  events: "Weddings and events",
  fitness: "Fitness and coaching",
  professional: "Professional services",
  retail: "Retail and makers",
};

export const SITE_TEMPLATES: SiteTemplate[] = [
  {
    id: "emergency-plumber",
    name: "Emergency plumber",
    trade: "trades",
    forWho: "A gas-safe plumber or heating engineer who wants the 11pm call, not the brochure",
    line: "One phone number, a postcode list, and a call-out price that is on the page before anyone rings it.",
    pack: "bookings-desk",
    pages: [
      { path: "/", title: "Emergency plumber in {town}", job: "The number, the call-out price, the postcodes covered, and what happens next" },
      { path: "/prices", title: "What a call-out costs", job: "A price table by job type, with the parts and the labour separated" },
      { path: "/areas", title: "Where we cover", job: "One page per town, because 'near me' is a search, not a paragraph" },
      { path: "/boiler-repair", title: "Boiler repair", job: "The one job worth a page of its own: fault codes, timescales, guarantee" },
      { path: "/faq", title: "Questions", job: "Gas Safe number, insurance, whether the call-out is deducted from the repair" },
      { path: "/contact", title: "Book a visit", job: "A form that collects the postcode and the fault before anyone drives" },
    ],
    schema: [
      { path: "/", types: ["LocalBusiness", "Plumber", "FAQPage"] },
      { path: "/prices", types: ["Service", "Offer", "PriceSpecification"] },
      { path: "/areas", types: ["BreadcrumbList", "LocalBusiness"] },
      { path: "/boiler-repair", types: ["Service"] },
    ],
    integrations: ["An enquiry form that texts the phone", "A booking desk with a cut-off time", "Stripe for the call-out deposit"],
    needs: [
      "Gas Safe registration number on every page — it is the licence, not a badge",
      "Public liability insurance figure, and who underwrites it",
      "A service-area list written by postcode district, not by county",
      "An out-of-hours answer: a voicemail that says when you will ring back",
      "The four legal pages, and a complaints route that is not the contact form",
    ],
    keywords: ["emergency plumber {town}", "boiler repair {town}", "plumber call-out price", "gas safe engineer {town}"],
    build: "£795",
  },
  {
    id: "neighbourhood-cafe",
    name: "Neighbourhood café",
    trade: "food",
    forWho: "A café with one site, a menu that changes, and no app budget",
    line: "The menu, the hours, the map, and a table booking that does not need a table plan.",
    pack: "new-site",
    pages: [
      { path: "/", title: "{name} — coffee and lunch in {town}", job: "Today's hours, the menu, and where to find it" },
      { path: "/menu", title: "Menu", job: "What is on, what it costs, and what is vegan without a symbol decoder" },
      { path: "/visit", title: "Find us", job: "A map, parking, step-free access and the nearest bus stop" },
      { path: "/private-hire", title: "Hire the room", job: "Capacity, the minimum spend, and what is included" },
      { path: "/about", title: "About", job: "Who runs it and where the coffee comes from — the only page a chain cannot copy" },
    ],
    schema: [
      { path: "/", types: ["Restaurant", "CafeOrCoffeeShop", "OpeningHoursSpecification"] },
      { path: "/menu", types: ["Menu", "MenuSection", "MenuItem"] },
      { path: "/private-hire", types: ["Event", "Offer"] },
    ],
    integrations: ["Google Business hours as the single source", "A table enquiry that lands in email", "Instagram as the daily special board"],
    needs: [
      "Food hygiene rating, with the date it was inspected",
      "Allergen information for every item, in writing, not 'ask a member of staff'",
      "Alcohol licence number if it sells wine, and the hours attached to it",
      "A menu that can be changed without a developer — this is the page that rots first",
      "The four legal pages, plus a privacy notice for the booking form",
    ],
    keywords: ["cafe {town}", "brunch {town}", "best coffee {town}", "cafe with wifi {town}"],
    build: "£595",
  },
  {
    id: "hair-and-beauty",
    name: "Hair and beauty salon",
    trade: "beauty",
    forWho: "A salon with two to six chairs that books by phone and loses the diary every week",
    line: "A price list by stylist, a diary that takes its own bookings, and a cancellation policy people read.",
    pack: "bookings-desk",
    pages: [
      { path: "/", title: "Hair salon in {town}", job: "The look, the prices at a glance, and a book button that works at 10pm" },
      { path: "/prices", title: "Price list", job: "By service and by stylist level, with the deposit and the cancellation rule" },
      { path: "/team", title: "The team", job: "Who does what, with the one line that makes someone pick a person" },
      { path: "/gallery", title: "Work", job: "Twelve real heads, with the service named under each" },
      { path: "/booking", title: "Book", job: "A diary with real availability, a deposit, and a confirmation that arrives" },
    ],
    schema: [
      { path: "/", types: ["HairSalon", "LocalBusiness"] },
      { path: "/prices", types: ["Service", "Offer", "PriceSpecification"] },
      { path: "/booking", types: ["ReservationAction"] },
    ],
    integrations: ["A diary with availability and deposits (Stripe)", "SMS reminders, or the no-shows come back", "Reviews pulled in by hand, never live"],
    needs: [
      "A cancellation and no-show policy that is on the booking page, not in the small print",
      "Patch-test policy for colour, with a date recorded per client",
      "Deposit terms — how much, and when it is kept",
      "Insurance and qualifications for anything more than a cut and blow-dry",
      "Photography you own: a salon's own gallery is the whole marketing",
    ],
    keywords: ["hair salon {town}", "balayage {town}", "haircut prices {town}", "salon open sunday {town}"],
    build: "£695",
  },
  {
    id: "wedding-venue",
    name: "Wedding venue",
    trade: "events",
    forWho: "A barn, a hall or a hotel that sells dates, not hours",
    line: "Capacity, dates, a gallery that shows the room empty and full, and an enquiry that asks the date first.",
    pack: "bookings-desk",
    pages: [
      { path: "/", title: "Wedding venue in {county}", job: "The room, the capacity, the dates that are free, and one enquiry button" },
      { path: "/pricing", title: "What a wedding costs here", job: "Three packages with real numbers, and what is not included" },
      { path: "/dates", title: "Available dates", job: "A calendar of what is gone and what is left — the page that closes the deal" },
      { path: "/gallery", title: "The venue", job: "The room empty, the room full, the ceremony, the evening" },
      { path: "/venue-wedding-dj", title: "Suppliers we work with", job: "The caterer, the DJ, the florist — with names, because that is the confidence" },
      { path: "/enquire", title: "Check a date", job: "A form that asks the date, the guest count and the budget before it asks the name" },
    ],
    schema: [
      { path: "/", types: ["EventVenue", "LocalBusiness"] },
      { path: "/pricing", types: ["Offer", "PriceSpecification"] },
      { path: "/dates", types: ["Event"] },
      { path: "/enquire", types: ["ReserveAction"] },
    ],
    integrations: ["A deposit through Stripe to hold a date", "A calendar feed so a booked date disappears", "Enquiry alerts to a phone, not an inbox nobody opens"],
    needs: [
      "Capacity in writing, seated and standing, and the number the fire officer agreed",
      "Premises licence, and the hour the music has to stop",
      "Marquee, parking and accessibility facts — the three questions every couple asks",
      "Supplier terms: who is allowed in, and what the corkage is",
      "A cancellation ladder, because a wedding moves more often than anyone admits",
    ],
    keywords: ["wedding venue {county}", "barn wedding {town}", "wedding venue prices {county}", "wedding venue availability 2027"],
    build: "£995",
  },
  {
    id: "personal-trainer",
    name: "Personal trainer",
    trade: "fitness",
    forWho: "One coach, or a two-coach studio, selling blocks of sessions rather than a gym membership",
    line: "A before-and-after that is not a lie, a price per block, and a first session that is free for a reason.",
    pack: "bookings-desk",
    pages: [
      { path: "/", title: "Personal trainer in {town}", job: "Who it is for, the first session, and the price of a block" },
      { path: "/prices", title: "Prices", job: "Per session, per block, and what a block includes beyond the hour" },
      { path: "/results", title: "Results", job: "Real clients, with the time taken and what they actually did" },
      { path: "/online-coaching", title: "Online coaching", job: "The version for people who will not come to a gym" },
      { path: "/book", title: "Book a first session", job: "A diary for a free consult, and a health questionnaire before it" },
    ],
    schema: [
      { path: "/", types: ["HealthAndBeautyBusiness", "LocalBusiness"] },
      { path: "/prices", types: ["Service", "Offer"] },
      { path: "/results", types: ["Review"] },
    ],
    integrations: ["A diary for consults", "Stripe for block payments", "A health questionnaire that stores answers lawfully"],
    needs: [
      "Insurance and a REPs/CIMSPA-style registration, named",
      "A PAR-Q or equivalent, and a rule about who you will not train",
      "Photo consent for every before-and-after, in writing",
      "A refund policy for unused sessions — this is where the chargebacks come from",
      "The four legal pages, and a privacy notice for health data, which is special category",
    ],
    keywords: ["personal trainer {town}", "pt prices {town}", "online personal trainer uk", "personal trainer for beginners {town}"],
    build: "£595",
  },
  {
    id: "small-maker",
    name: "Small maker",
    trade: "retail",
    forWho: "Someone who makes a thing — candles, ceramics, prints — and sells at markets",
    line: "A shop with twenty products, a story, and a postage price that is honest about the second item.",
    pack: "product-store",
    pages: [
      { path: "/", title: "{name} — made in {town}", job: "What it is, the three best sellers, and where it is made" },
      { path: "/shop", title: "Shop", job: "Every product, with the size, the material and the postage" },
      { path: "/product/{slug}", title: "Product", job: "One product, in stock or pre-order, with the delivery date on the page" },
      { path: "/making", title: "How it is made", job: "The process, in photographs, because it is the reason to pay twice the price" },
      { path: "/stockists", title: "Where to find us", job: "Markets and shops, with dates, which is what the local search wants" },
      { path: "/shipping-returns", title: "Postage and returns", job: "What it costs, how long, and what happens if it breaks" },
    ],
    schema: [
      { path: "/", types: ["Store", "LocalBusiness"] },
      { path: "/shop", types: ["ItemList"] },
      { path: "/product/{slug}", types: ["Product", "Offer"] },
      { path: "/making", types: ["AboutPage"] },
    ],
    integrations: ["Stripe checkout with postage bands", "A Merchant Center feed for the shopping results", "A stock count that is true or says made-to-order"],
    needs: [
      "Distance selling rules: 14 days to cancel, and who pays the return postage",
      "A UK return address, even if it is a kitchen table",
      "Product safety for candles and anything a child could reach (GPSR from December 2026)",
      "Postage costs per weight band, not guessed at checkout",
      "The four legal pages, and a VAT decision recorded even if it is 'not yet'",
    ],
    keywords: ["handmade candles uk", "{town} makers market", "ceramic mug made in {county}", "soy candle gift uk"],
    build: "£695",
  },
  {
    id: "accountant",
    name: "Accountant or bookkeeper",
    trade: "professional",
    forWho: "A small practice that wants the limited company that has just outgrown its spreadsheet",
    line: "Fixed monthly fees, a deadline calendar, and a first call that is genuinely free.",
    pack: "new-site",
    pages: [
      { path: "/", title: "Accountant in {town}", job: "Who you serve, the fixed fee, and what the first call covers" },
      { path: "/prices", title: "Fees", job: "Three monthly packages with real numbers and what is excluded" },
      { path: "/services", title: "What we do", job: "Accounts, payroll, VAT, self-assessment — one paragraph each, no jargon" },
      { path: "/deadlines", title: "Key dates", job: "The UK filing calendar, which is the page people bookmark" },
      { path: "/switching", title: "Switching accountants", job: "What we need from the old one, and how long it takes" },
      { path: "/contact", title: "Book a call", job: "A diary, a 20-minute slot, and a question about turnover" },
    ],
    schema: [
      { path: "/", types: ["AccountingService", "ProfessionalService"] },
      { path: "/prices", types: ["Service", "Offer"] },
      { path: "/deadlines", types: ["FAQPage"] },
    ],
    integrations: ["A diary for consultations", "A secure document upload (not email)", "Reviews, gathered by hand"],
    needs: [
      "Professional body membership and the number, plus the AML supervision reference",
      "Professional indemnity insurance",
      "A written engagement letter template — the first thing a client will test",
      "Client money handling: who is the agent, and where the records are",
      "The four legal pages, and a privacy notice that names the lawful basis",
    ],
    keywords: ["accountant {town}", "bookkeeper {town}", "self assessment accountant uk", "limited company accounts fixed fee"],
    build: "£795",
  },
];

/** Every template, grouped by trade, in the order a person would browse them. */
export function templatesByTrade(): { trade: TemplateTrade; label: string; templates: SiteTemplate[] }[] {
  return (Object.keys(TEMPLATE_TRADE_LABEL) as TemplateTrade[])
    .map((trade) => ({
      trade,
      label: TEMPLATE_TRADE_LABEL[trade],
      templates: SITE_TEMPLATES.filter((template) => template.trade === trade),
    }))
    .filter((group) => group.templates.length > 0);
}

/** The whole template as the sections a panel reads: pages, schema, plumbing, and what is missing. */
export function templateSections(template: SiteTemplate): { title: string; lines: string[] }[] {
  return [
    { title: `Pages · ${template.pages.length}`, lines: template.pages.map((page) => `${page.title} (${page.path}) — ${page.job}`) },
    { title: "Schema", lines: template.schema.map((entry) => `${entry.path}: ${entry.types.join(", ")}`) },
    { title: "Plugs into", lines: template.integrations },
    { title: "What else it needs", lines: template.needs },
    { title: "Written for", lines: template.keywords },
  ];
}
