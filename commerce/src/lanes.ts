/**
 * The lanes.
 *
 * A shop that sells from more than one country is really selling four different
 * promises, and the only honest way to present them is to name the difference:
 * where the parcel leaves from, how long it takes, whether it crosses a customs
 * border on the way, and who is the importer of record when it does.
 *
 * Everything on `/where-it-ships-from.html` is rendered from this file, and the
 * product page's delivery line reads the same lane — so the page, the products
 * and the structured data cannot disagree about a delivery window.
 *
 * The `verified` field is the important one. A partner is `own-site` only when
 * the fact came off the partner's own page, with the URL kept beside it. Anything
 * we read in a listicle is `not re-checked`, and the page says so in those words.
 */

export type LaneId = "uk" | "eu" | "us" | "cn";

export interface Lane {
  id: LaneId;
  /** What the shopper is looking at, in plain words. */
  label: string;
  /** Where the parcel physically starts. */
  shipsFrom: string;
  /** Working days, inclusive. The number the delivery promise is built from. */
  days: [number, number];
  /** Who puts the label on it. */
  dispatchedBy: string;
  /** The customs position, stated rather than discovered at the door. */
  customs: string;
  /** Where a return goes, and who pays. */
  returnsTo: string;
  /** The thing this lane cannot promise, said out loud. */
  cannotPromise: string;
}

/**
 * The consignment-value threshold that decides who pays what, in pence:
 * £135. Set by HMRC for goods sold into the UK; it applies to the whole
 * consignment, not to each item in it.
 */
export const IMPORT_THRESHOLD_MINOR = 13_500;

export const LANES: Lane[] = [
  {
    id: "uk",
    label: "UK stock — dispatched from a UK warehouse",
    shipsFrom: "A warehouse in England",
    days: [2, 4],
    dispatchedBy: "The supplier, under our label; we take the order, the money and the return",
    customs: "None. The goods are already in the UK and UK VAT is in the price shown.",
    returnsTo: "A UK address, prepaid label in the box",
    cannotPromise: "Nothing beyond the stock number on the product page. If it says out of stock, it is out of stock.",
  },
  {
    id: "eu",
    label: "EU stock — dispatched from Spain or the Netherlands",
    shipsFrom: "A warehouse in the EU",
    days: [4, 7],
    dispatchedBy: "The supplier, under our label",
    customs:
      "A border. Since Brexit this is an import into the UK: VAT is charged at checkout, and duty can apply on a consignment worth more than £135.",
    returnsTo: "The EU warehouse, which makes a return slower and dearer than a UK one",
    cannotPromise: "A return in under a week, or a duty-free parcel at any value.",
  },
  {
    id: "us",
    label: "US stock — dispatched from the United States",
    shipsFrom: "A warehouse in the United States",
    days: [5, 9],
    dispatchedBy: "The supplier, under our label",
    customs:
      "A border and an ocean. Import VAT at 20% plus duty at the commodity rate, plus the carrier's handling fee, can be billed to the recipient unless we have paid it in advance.",
    returnsTo: "The US warehouse — usually uneconomic for anything under £100",
    cannotPromise: "A return, a repair, or a delivery date that survives a customs query.",
  },
  {
    id: "cn",
    label: "Chinese stock — dispatched from a Chinese warehouse",
    shipsFrom: "A warehouse in China",
    days: [10, 20],
    dispatchedBy: "The seller, usually under their own packaging",
    customs:
      "Under £135 the marketplace or seller is the deemed supplier and collects UK VAT at checkout. Above £135 the parcel is an import: 20% VAT, duty at the commodity rate, and a handling fee, charged before delivery.",
    returnsTo: "China, at the customer's cost, unless the seller agrees otherwise",
    cannotPromise:
      "A conforming product without a technical file, a 14-day return the customer can afford, or a parcel that arrives in our packaging.",
  },
];

export const laneById = (id: LaneId): Lane => {
  const lane = LANES.find((entry) => entry.id === id);
  if (!lane) throw new Error(`unknown lane: ${id}`);
  return lane;
};

/** "2–4 working days", or one number when the window is a single day. */
export function deliveryPromise(id: LaneId): string {
  const [min, max] = laneById(id).days;
  return min === max ? `${min} working day${min === 1 ? "" : "s"}` : `${min}–${max} working days`;
}

export interface ImportCharge {
  applies: boolean;
  /** One sentence, for a product page. */
  headline: string;
  /** The longer version, for the page that explains it. */
  detail: string;
}

/**
 * What a customer may be charged at the border, for a consignment of a given
 * value in pence. UK stock never crosses a border; everything else might.
 */
export function importChargesFor(id: LaneId, consignmentMinor: number): ImportCharge {
  const lane = laneById(id);
  if (id === "uk") {
    return {
      applies: false,
      headline: "No import charges — the goods are already in the UK.",
      detail: "UK VAT is included in the price shown at checkout. Nothing is collected on delivery.",
    };
  }

  if (consignmentMinor < IMPORT_THRESHOLD_MINOR) {
    return {
      applies: false,
      headline: "Under £135, so no duty — and UK VAT is charged at checkout.",
      detail: `A consignment of ${lane.shipsFrom.toLowerCase()} reaching the UK worth less than £135 has no duty to pay, and the seller or marketplace must charge UK VAT at the point of sale. The customer pays what the page says and nothing at the door.`,
    };
  }

  return {
    applies: true,
    headline: "Over £135, so this is an import — VAT, duty and a handling fee may be due before delivery.",
    detail: `A consignment from ${lane.shipsFrom.toLowerCase()} worth £135 or more is imported. Import VAT is 20%, duty is charged at the commodity rate (0–12%), and the carrier adds a handling fee of roughly £8–£12. Unless we have paid it in advance, the carrier collects it from the customer before releasing the parcel — which is exactly the surprise this shop exists to avoid.`,
  };
}

export type Verification = "own-site" | "not re-checked";

export interface Partner {
  region: LaneId;
  name: string;
  /** What they actually hold, in their words where possible. */
  holds: string;
  where: string;
  /** What we would use them for. */
  use: string;
  verified: Verification;
  url: string;
}

/**
 * The warehouses and agents a shop like this can actually work with, by lane.
 *
 * Only the entries marked `own-site` were read off the partner's own pages for
 * this repository; the rest are carried over from `FREE-SUPPLIERS.md` and are
 * labelled as unconfirmed, because a list that cannot tell the difference is a
 * list that will be wrong by next month (Puckator is still closing).
 */
export const PARTNERS: Partner[] = [
  {
    region: "uk",
    name: "Aosom (MH Star UK Ltd)",
    holds: "Its own brands — HOMCOM, Outsunny, PawHut, Vinsetto — in its own warehouses",
    where: "5 UK warehouses, over 1 million sq ft; registered office Northampton",
    use: "Own-brand home, garden, pet and office ranges, with a live product feed",
    verified: "own-site",
    url: "https://www.aosom.co.uk/page/business",
  },
  {
    region: "uk",
    name: "Costway UK",
    holds: "Home, garden, furniture, fitness and toys",
    where: "Two UK warehouses, Ipswich",
    use: "A daily CSV of 3,000+ products with stock and image links, free to join",
    verified: "own-site",
    url: "https://www.costway.co.uk/dropship-with-costway",
  },
  {
    region: "uk",
    name: "Prodigi",
    holds: "Print-on-demand: wall art, mugs, textiles, made to order",
    where: "UK and EU print partners, dispatched locally",
    use: "Art and gift ranges with no stock and no minimum order — the pipeline already exists here",
    verified: "own-site",
    url: "https://www.prodigi.com/",
  },
  {
    region: "eu",
    name: "Aosom EU",
    holds: "The same own-brand catalogue as the UK operation",
    where: "Subsidiaries and warehouses in Germany, France, Spain, Italy and Portugal",
    use: "A wider range than the UK warehouse carries, at the cost of a border crossing",
    verified: "own-site",
    url: "https://aosomb2b.com/",
  },
  {
    region: "eu",
    name: "BigBuy",
    holds: "A catalogue of other brands, held in one warehouse",
    where: "Valencia, Spain",
    use: "Breadth for categories the UK suppliers do not cover; a paid monthly plan",
    verified: "not re-checked",
    url: "https://www.bigbuy.eu/",
  },
  {
    region: "eu",
    name: "vidaXL",
    holds: "Home, garden and furniture, own-brand and third-party",
    where: "Netherlands and other EU warehouses",
    use: "Bulky garden lines with EU stock; a border crossing on every order",
    verified: "not re-checked",
    url: "https://www.vidaxl.co.uk/",
  },
  {
    region: "us",
    name: "Aosom US",
    holds: "The same own-brand catalogue",
    where: "United States — company based in Wilsonville, Oregon",
    use: "Only worth it for a US customer; a UK customer pays an ocean and a customs entry",
    verified: "own-site",
    url: "https://www.aosom.com/page/about-us-home",
  },
  {
    region: "us",
    name: "ShipBob / ShipMonk",
    holds: "Not stock — space. A 3PL for stock we own",
    where: "Warehouses across the United States",
    use: "If a US range ever justifies holding pallets rather than dropshipping them",
    verified: "not re-checked",
    url: "https://www.shipbob.com/",
  },
  {
    region: "cn",
    name: "CJdropshipping",
    holds: "Other people's stock, plus its own warehouses",
    where: "Warehouses in China, the UK, the EU and the US",
    use: "An agent that will buy, inspect, re-pack under our label and ship from UK stock — the layer that keeps us the seller of record",
    verified: "not re-checked",
    url: "https://cjdropshipping.com/",
  },
  {
    region: "cn",
    name: "Alibaba / 1688",
    holds: "Factories and trading companies, at trade terms",
    where: "China, shipped by sea or air",
    use: "Where a pallet is actually bought: MOQ, commodity code, test reports, invoice in our name",
    verified: "not re-checked",
    url: "https://www.alibaba.com/",
  },
  {
    region: "cn",
    name: "AliExpress",
    holds: "Retail storefronts, mostly trading companies reselling",
    where: "China, with a small and changing slice of UK-warehoused stock",
    use: "Finding a product and buying a sample. Not fulfilment: a retail drop is banned on both eBay and Amazon, and it breaks every promise on this site",
    verified: "not re-checked",
    url: "https://www.aliexpress.com/",
  },
];

/**
 * Turn whatever a supplier file calls a country into a lane.
 *
 * Supplier CSVs say "UK", "United Kingdom", "GB", "England", "Ships from: CN",
 * "ES warehouse" — and a shop that only recognises one spelling will silently
 * file a Chinese parcel as British stock, which is the single most expensive
 * mistake this file exists to prevent.
 */
const LANE_WORDS: { id: LaneId; words: RegExp }[] = [
  { id: "uk", words: /\b(uk|u\.k\.|gb|united kingdom|england|scotland|wales|britain|british)\b/i },
  { id: "eu", words: /\b(eu|e\.u\.|europe|spain|es|germany|de|france|fr|italy|it|netherlands|nl|poland|pl|portugal|pt)\b/i },
  { id: "us", words: /\b(us|u\.s\.|usa|united states|america|american)\b/i },
  { id: "cn", words: /\b(cn|china|chinese|shenzhen|guangzhou|ningbo|zhejiang|hong kong)\b/i },
];

export function laneFrom(value: string): LaneId | null {
  const text = String(value ?? "").trim();
  if (!text) return null;
  for (const lane of LANE_WORDS) if (lane.words.test(text)) return lane.id;
  return null;
}

/** "Ships from a UK warehouse" — the phrase a product page can print. */
export function originLabel(id: LaneId): string {
  const lane = laneById(id);
  return id === "uk" ? "A UK warehouse" : `A warehouse in ${lane.shipsFrom.replace(/^A warehouse in /, "")}`;
}

/** The lanes this shop actually stocks today. Everything else is a plan, not a page. */
export const STOCKED_LANES: LaneId[] = ["uk"];

export const partnersIn = (region: LaneId) => PARTNERS.filter((partner) => partner.region === region);
