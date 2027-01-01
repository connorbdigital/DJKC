/**
 * Every area SiteBuildUp serves, in one list.
 *
 * The site is London-based and remote-first: the same fixed prices, the same
 * process, delivered over video and async tools — so an "area" page is never
 * a claim about a local office or local clients (there are none to claim, and
 * check-proof would rightly stop invented ones). What differs by area is the
 * truthful local context a buyer recognises: which sectors dominate there,
 * and for international work, how the time zones line up.
 *
 * This file feeds three things, so they cannot disagree: the /locations
 * index, each /locations/[slug] page, the sitemap + llms.txt page list
 * (via siteRoutes.ts), and the footer areas row.
 */

export type AreaKind = "city" | "nation" | "country";

export interface ServiceArea {
  slug: string;
  name: string;
  kind: AreaKind;
  /** The country the area sits in, for grouping and schema. */
  country: string;
  /** One or two honest sentences about the local business landscape. */
  localLine: string;
  /** Sectors a buyer here will recognise as their own. */
  industries: string[];
  /**
   * How delivery fits the local working day. UK areas share our time zone;
   * international areas get the overlap stated plainly instead of a promise
   * of round-the-clock cover we do not staff.
   */
  deliveryNote: string;
}

const UK_DELIVERY =
  "Same time zone, same working day. Discovery, design reviews and launch all happen over video calls inside normal UK hours — nothing is handed over in a time zone you have to wake up to find.";

export const SERVICE_AREAS: ServiceArea[] = [
  {
    slug: "london",
    name: "London",
    kind: "city",
    country: "England",
    localLine:
      "From City finance and West End retail to independent businesses in every borough, London concentrates more buyers, investors and talent than anywhere else in the UK — and more competition for their attention. A fast, credible website is table stakes here; the question is whether yours says something specific.",
    industries: ["Financial & professional services", "Retail & hospitality", "Tech startups", "Legal & property"],
    deliveryNote:
      "We are based in London (71–75 Shelton Street, WC2H). In-person meetings in central London can be arranged around a booked call; everything else runs over video, exactly as it does for clients anywhere else.",
  },
  {
    slug: "birmingham",
    name: "Birmingham",
    kind: "city",
    country: "England",
    localLine:
      "Engineering and manufacturing heritage, a logistics hub at the motorway crossroads of England, and a growing professional-services centre around Colmore Row. Birmingham businesses sell to the whole country — their websites have to work nationally, not just locally.",
    industries: ["Manufacturing & engineering", "Logistics & distribution", "Professional services", "Jewellery & retail"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "manchester",
    name: "Manchester",
    kind: "city",
    country: "England",
    localLine:
      "Media and tech clusters around MediaCity and the Northern Quarter, two universities feeding talent, and a retail and hospitality scene that punches far above its size. Digital-first buyers are the norm here — your site is compared against the best, not the average.",
    industries: ["Media & creative", "Tech & startups", "Retail & hospitality", "Education"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "leeds",
    name: "Leeds",
    kind: "city",
    country: "England",
    localLine:
      "One of the largest legal and financial services centres outside London, a major healthcare economy, and a digital sector that keeps winning work from the capital. Leeds firms tend to be established and competitive — websites here need to look like the business behind them.",
    industries: ["Legal & financial services", "Healthcare", "Digital & tech", "Retail & leisure"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "glasgow",
    name: "Glasgow",
    kind: "city",
    country: "Scotland",
    localLine:
      "Scotland's largest city: universities, a growing games and tech scene, finance in the International Financial Services District, and hospitality and culture that draw visitors year-round. Glasgow businesses often sell Scotland to the world — the site has to carry that weight.",
    industries: ["Tech & gaming", "Finance", "Tourism & hospitality", "Education"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "edinburgh",
    name: "Edinburgh",
    kind: "city",
    country: "Scotland",
    localLine:
      "Finance and FinTech around George Street, world-class universities, festivals that fill the city every August, and independent retail in the Old Town and Stockbridge. Edinburgh buyers are discerning and design-aware; a template site shows immediately.",
    industries: ["Finance & FinTech", "Tourism & festivals", "Universities & research", "Independent retail"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "cardiff",
    name: "Cardiff",
    kind: "city",
    country: "Wales",
    localLine:
      "Wales' capital: government, BBC and media production, two universities, and a city-centre retail and hospitality economy. Cardiff businesses increasingly serve Welsh and English customers alike, often in both languages.",
    industries: ["Media & broadcasting", "Government & legal", "Education", "Retail & hospitality"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "belfast",
    name: "Belfast",
    kind: "city",
    country: "Northern Ireland",
    localLine:
      "A tech and creative hub with a strong university base, growing financial services, and a tourism economy built on the Titanic Quarter and the Giant's Causeway trail. Belfast firms compete for work across Ireland and Great Britain at once.",
    industries: ["Tech & creative industries", "Finance", "Tourism", "Education"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "bristol",
    name: "Bristol",
    kind: "city",
    country: "England",
    localLine:
      "Aerospace and engineering around Filton, a dense tech and creative startup scene, and independent retail and hospitality that define whole neighbourhoods. Bristol buyers are switched-on and allergic to fluff — specifics and published prices land well here.",
    industries: ["Aerospace & engineering", "Tech startups", "Creative industries", "Independent retail"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "liverpool",
    name: "Liverpool",
    kind: "city",
    country: "England",
    localLine:
      "A maritime and logistics city reinventing itself around culture, universities and digital — the Baltic Triangle's creative cluster sits minutes from the docks that built the place. Liverpool businesses sell identity as much as product; design carries real weight.",
    industries: ["Logistics & maritime", "Creative & culture", "Universities", "Retail & hospitality"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "sheffield",
    name: "Sheffield",
    kind: "city",
    country: "England",
    localLine:
      "Advanced manufacturing and the materials sector that grew out of the steel era, two universities, and a cost base that lets South Yorkshire businesses undercut southern competitors — if their website makes that value obvious at a glance.",
    industries: ["Advanced manufacturing", "Tech & digital", "Education", "Professional services"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "newcastle",
    name: "Newcastle upon Tyne",
    kind: "city",
    country: "England",
    localLine:
      "Two universities, a growing tech sector around the Ouseburn and Hoults Yard, and retail and hospitality anchored by the city centre and Quayside. North East businesses often win work nationally on value — a sharp site stops the London price premium being an excuse.",
    industries: ["Tech & startups", "Education", "Retail & hospitality", "Professional services"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "york",
    name: "York",
    kind: "city",
    country: "England",
    localLine:
      "A heritage city whose visitor economy runs twelve months a year, plus food and drink producers, independent shops in the Shambles quarter, and professional services serving the whole York–Leeds corridor. In York the website is frequently the first shopfront a customer meets.",
    industries: ["Tourism & heritage", "Food & drink", "Independent retail", "Professional services"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "brighton",
    name: "Brighton",
    kind: "city",
    country: "England",
    localLine:
      "One of the UK's densest clusters of digital agencies, startups and independents, wrapped around a tourism and hospitality economy on the seafront. Brighton buyers include the people who build websites for a living — craft and honesty get judged hard here.",
    industries: ["Digital & creative", "Tourism & hospitality", "Independent retail", "Coaching & wellbeing"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "oxford",
    name: "Oxford",
    kind: "city",
    country: "England",
    localLine:
      "The university, Oxford University Press, a biotech and life-sciences cluster along the corridor to Cambridge, and professional services serving all of it. Oxford audiences read closely and check claims — published prices and plain language suit them.",
    industries: ["Education & publishing", "Biotech & life sciences", "Professional services", "Tourism"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "cambridge",
    name: "Cambridge",
    kind: "city",
    country: "England",
    localLine:
      "The 'Silicon Fen' technology cluster, a world-leading biotech sector spun out of the university, and professional services around them. Cambridge businesses often sell deep expertise to narrow audiences — the website's job is to make specialist knowledge legible fast.",
    industries: ["Technology cluster", "Biotech & research", "Education", "Professional services"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "england",
    name: "England",
    kind: "nation",
    country: "England",
    localLine:
      "From London's financial weight to regional manufacturing, university cities and coastal towns, England is one market with very different local economies inside it. We work with businesses in all of them on the same published terms: fixed prices, quoted before work starts.",
    industries: ["Professional services", "Retail & hospitality", "Manufacturing", "Tech & startups"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "scotland",
    name: "Scotland",
    kind: "nation",
    country: "Scotland",
    localLine:
      "Finance and tech in Edinburgh and Glasgow, energy and engineering in Aberdeen, food, drink and tourism from the Highlands to the Borders. Scottish businesses selling to the world need websites that carry Scottish credibility without quarrelling with a UK-wide (or worldwide) audience.",
    industries: ["Finance & tech", "Energy & engineering", "Tourism, food & drink", "Education"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "wales",
    name: "Wales",
    kind: "nation",
    country: "Wales",
    localLine:
      "Cardiff's government and media economy, the South Wales valleys' manufacturing and logistics, university cities in Swansea and Bangor, and tourism along both coasts. Welsh businesses frequently serve customers in both English and Welsh — we build for whichever audience you name.",
    industries: ["Government & media", "Manufacturing & logistics", "Tourism", "Education"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "northern-ireland",
    name: "Northern Ireland",
    kind: "nation",
    country: "Northern Ireland",
    localLine:
      "Belfast's tech and creative sector, Derry, the north-west's manufacturing, and a tourism economy from the Causeway Coast to the Fermanagh lakes. Northern Ireland businesses trade across both the UK and Ireland — straightforward sites with clear pricing travel well in both directions.",
    industries: ["Tech & creative", "Manufacturing", "Tourism", "Professional services"],
    deliveryNote: UK_DELIVERY,
  },
  {
    slug: "united-states",
    name: "United States",
    kind: "country",
    country: "United States",
    localLine:
      "The largest English-speaking market online, and the most competitive: US buyers expect a site to load fast, explain the offer in seconds, and show a price before anyone asks. We build to that bar at UK fixed prices — published in GBP, agreed before work starts, no hourly meter running.",
    industries: ["SaaS & tech", "E-commerce", "Professional services", "Local services"],
    deliveryNote:
      "We schedule calls around your time zone: UK afternoons overlap US East Coast mornings, and we plan design reviews so nothing important waits overnight more than once. Async updates (recorded walkthroughs, shared boards) carry the rest between calls.",
  },
  {
    slug: "canada",
    name: "Canada",
    kind: "country",
    country: "Canada",
    localLine:
      "Toronto's finance and tech hub, Vancouver's film and startup scene, and independent businesses in between that sell across a continent. Canadian buyers shop cross-border by default — a clear, fast, honestly-priced site is the difference between a shortlist and a scroll-past.",
    industries: ["Finance & tech", "E-commerce", "Professional services", "Creative industries"],
    deliveryNote:
      "Same arrangement as our US work: calls scheduled into the overlap between UK hours and yours, recorded walkthroughs for everything else, and fixed GBP pricing agreed before we start.",
  },
  {
    slug: "australia",
    name: "Australia",
    kind: "country",
    country: "Australia",
    localLine:
      "Sydney and Melbourne professional services, Brisbane and Perth independents, and a strong small-business culture that buys online first. Distance is no barrier to a website project — brief, design, build and launch all run remotely, with the time-zone gap turned into an overnight working rhythm.",
    industries: ["Professional services", "Retail & e-commerce", "Trades & local services", "Hospitality"],
    deliveryNote:
      "Your morning is our evening, and we use it: sign-off requests land in your inbox before your day starts, and our replies are waiting when you do. Live calls are booked into the evening-UK / morning-Australia overlap.",
  },
  {
    slug: "new-zealand",
    name: "New Zealand",
    kind: "country",
    country: "New Zealand",
    localLine:
      "Auckland's tech and finance sector, Wellington's government and creative economy, and exporters — wine, food, tourism — selling to the world from a long way away. For NZ businesses a website is often the entire shopfront abroad, which makes getting it right worth the thirteen thousand miles.",
    industries: ["Tech & finance", "Tourism & export", "Professional services", "Independent retail"],
    deliveryNote:
      "New Zealand is roughly half a day ahead of the UK, which works in your favour: feedback you send in your evening is actioned by our morning. Live calls sit in the overlap at the edges of both working days.",
  },
  {
    slug: "ireland",
    name: "Ireland",
    kind: "country",
    country: "Ireland",
    localLine:
      "Dublin's tech and finance headquarters economy, Cork and Galway's universities and pharma base, and independent businesses trading across the Irish Sea daily. Same time zone, same language, neighbouring markets — Irish and UK audiences are often one audience with two accents.",
    industries: ["Tech & pharma", "Finance", "Tourism & hospitality", "Independent retail"],
    deliveryNote:
      "Ireland shares our time zone and working hours exactly. Calls, reviews and launch days all happen inside a normal shared working day — there is no scheduling puzzle to solve.",
  },
  {
    slug: "united-arab-emirates",
    name: "United Arab Emirates",
    kind: "country",
    country: "United Arab Emirates",
    localLine:
      "Dubai and Abu Dhabi concentrate finance, real estate, hospitality and trading companies serving the wider Gulf and beyond. It is one of the most website-driven business cultures in the world — if the site doesn't answer in seconds, the enquiry goes to the next firm down the road.",
    industries: ["Finance & trading", "Real estate", "Hospitality & tourism", "Professional services"],
    deliveryNote:
      "The UAE runs three to four hours ahead of the UK, which gives us a long shared afternoon: your morning design reviews pair with our midday, and launch days run inside one working day on both ends.",
  },
];

/** The area a slug belongs to, or null — the router 404s on null. */
export function areaBySlug(slug: string): ServiceArea | null {
  return SERVICE_AREAS.find((area) => area.slug === slug) ?? null;
}

/** Areas grouped for the index page and footer: UK cities, UK nations, international. */
export const AREA_GROUPS: { title: string; areas: ServiceArea[] }[] = [
  {
    title: "Cities across the UK",
    areas: SERVICE_AREAS.filter((area) => area.kind === "city"),
  },
  {
    title: "Nations & regions of the UK",
    areas: SERVICE_AREAS.filter((area) => area.kind === "nation"),
  },
  {
    title: "International",
    areas: SERVICE_AREAS.filter((area) => area.kind === "country"),
  },
];

/** Short links for the footer: the largest cities first, then every area. */
export const FOOTER_AREAS: ServiceArea[] = [
  "london",
  "manchester",
  "leeds",
  "birmingham",
  "glasgow",
  "edinburgh",
  "cardiff",
  "belfast",
  "bristol",
  "liverpool",
]
  .map((slug) => areaBySlug(slug))
  .filter((area): area is ServiceArea => Boolean(area));
