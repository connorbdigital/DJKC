/**
 * The shop, built from a supplier CSV.
 *
 *   npm run site                    # catalogue/products.csv → catalogue/dist
 *   npm run site -- ~/aosom.csv     # any supplier file
 *
 * Produces a homepage, twelve department pages, one page per product, a shop
 * index, a client-side search page, three policy pages, the structured data for
 * all of it, a Merchant feed, products.json, llms.txt, llms-full.txt, a sitemap
 * and robots.txt. Static HTML: the crawler, the answer engine and the phone all
 * get the same finished page.
 */
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { importCsv, IMPORT_CHECKS } from "../../src/importProducts";
import { availability, listPrice, validateProduct, type Product } from "../../src/catalog";
import { format, money } from "../../src/money";
import { googleFeed, openaiFeed, productsJson, sitemap } from "../../src/exportFeed";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, llmsTxt, pageMeta, productJsonLd } from "../../src/seo";
import { buildIndex } from "../../src/search";
import {
  LANES,
  STOCKED_LANES,
  IMPORT_THRESHOLD_MINOR,
  deliveryPromise,
  importChargesFor,
  laneById,
  partnersIn,
  type LaneId,
} from "../../src/lanes";
import {
  countIn,
  deliveryFor,
  deliveryLine,
  departmentFaqs,
  departmentFor,
  descriptionFor,
  groupByDepartment,
  onOffer,
  productFacts,
  relatedProducts,
  savingPercent,
  shopFaqs,
  stockLabel,
  titleFor,
  originOf,
} from "../../src/siteModel";
import { BRAND, DEPARTMENTS, SEARCH_SYNONYMS } from "../site";
import { SELLER, sellerGaps, sellerLines, sellingGuard, type Seller } from "../../src/seller";
import { mergeSeller, parseSellerFile } from "../../src/sellerFile";
import { readFileSync, existsSync } from "node:fs";
import { AUDIT_JS } from "../audit-client";
import { iconSvg } from "../artwork";
import { EDITORIAL } from "../editorial";
import {
  breadcrumbs,
  escapeHtml,
  faqBlock,
  comparisonTable,
  factsTable,
  productCard,
  renderPage,
  sectionHead,
  type NavItem,
} from "../render";

const ART = path.resolve("catalogue/art");
const SOURCE = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve("catalogue/products.csv");
const OUT = path.resolve("catalogue/dist");
/** Generated, imported by api/checkout.js. */
const LIB = path.resolve("lib");
const UPDATED = new Date().toISOString().slice(0, 10);

/* 20 November 2026 in words, for the "checked" line on each guide. Written out
   rather than formatted from the machine's locale so the page reads the same
   everywhere, and so the date a reader sees is the date in the schema. */
const formatDate = (iso: string): string => {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const [year, month, day] = iso.split("-");
  const name = months[Number(month) - 1];
  if (!year || !name || !day) return iso;
  return `${Number(day)} ${name} ${year}`;
};
/* The seller's own facts come from a file, because they are the shop owner's to
   fill in and not a developer's: `npm run seller -- --legal "…" --number …`
   writes seller.json, and this reads it. A missing file means the built-in,
   deliberately incomplete, demonstration seller. */
const SELLER_FILE = new URL("../../seller.json", import.meta.url);
/* The domain the shop answers on. Set SHOP_URL in the deploy and every canonical,
   sitemap entry and feed URL follows it, so moving off vercel.app is one setting. */
const SHOP_URL = (process.env.SHOP_URL ?? BRAND.url).replace(/\/+$/, "");

const sellerSource = existsSync(SELLER_FILE) ? readFileSync(SELLER_FILE, "utf8") : "";
const parsedSeller = sellerSource ? parseSellerFile(sellerSource) : { file: null, error: null };
if (parsedSeller.error) console.warn(`seller.json ignored: ${parsedSeller.error}`);
const merged = mergeSeller(SELLER, parsedSeller.file);
const seller: Seller = merged.seller;
export const SELLER_GAPS = sellerGaps(seller);

const abs = (url: string) => `${SHOP_URL}/${url.replace(/^\/+/, "")}`;

interface Ctx {
  nav: NavItem[];
  products: Product[];
  groups: ReturnType<typeof groupByDepartment>;
}

const navFor = (groups: Ctx["groups"], activeHref?: string): NavItem[] => [
  ...groups
    .filter((group) => group.products.length > 0)
    .map((group) => ({
      label: group.department.label,
      href: `department/${group.department.id}.html`,
      count: group.products.length,
      current: activeHref === `department/${group.department.id}.html`,
    })),
  { label: "All products", href: "shop.html", current: activeHref === "shop.html" },
  { label: "Guides", href: "guides/index.html", current: activeHref === "guides/index.html" },
  { label: "Delivery & returns", href: "pages/delivery-returns.html", current: activeHref === "pages/delivery-returns.html" },
  { label: "Where it ships from", href: "pages/where-it-ships-from.html", current: activeHref === "pages/where-it-ships-from.html" },
  { label: "Supplier commitments", href: "pages/supplier-commitments.html", current: activeHref === "pages/supplier-commitments.html" },
  { label: "Buying from abroad", href: "pages/imports.html", current: activeHref === "pages/imports.html" },
];

/* --------------------------------------------------------------- guides */

/* The pages a shop needs before it needs any more product pages.
   A product page can only answer "what is this and what does it cost"; the
   question that brings somebody to a shop for the first time is the one they
   ask before they know what to buy. Each guide below opens with the answer in
   one self-contained paragraph (so a snippet or an assistant can lift it),
   then earns the right to link to two or three products.

   Everything here is either arithmetic (prices, weights from the supplier
   file) or plainly checkable practical advice. Nothing invents a fact about a
   product that the feed does not contain, and nothing claims a review. */

type Guide = {
  slug: string;
  question: string;
  /** 40–60 words, self-contained, answering the question. */
  answer: string;
  sections: { heading: string; paras: string[] }[];
  table?: { caption: string; head: string[]; rows: string[][] };
  faqs: { q: string; a: string }[];
  productIds: string[];
  related: string[];
  /**
   * The date somebody last checked this page against its sources, ISO. Rendered
   * visibly and sent as `dateModified`, because a page that claims freshness it
   * does not have is worse than one that claims none.
   */
  checked: string;
  /**
   * What the page cites, and who said it. The single intervention with a measured
   * effect on AI citation (up to +40% for a quotation, +33% for a sourced
   * statistic) is a claim attached to a named source; a page that only asserts is
   * a page an engine has no reason to prefer.
   */
  sources: { claim: string; publisher: string; url: string }[];
};

const GUIDES: Guide[] = [
  {
    slug: "storing-firewood-indoors",
    question: "How do I store firewood indoors without making a mess?",
    answer:
      "Bring in a week's wood at a time, keep it off the floor with airflow underneath, and give it a tray or a basket so bark and dust fall somewhere you can empty. Wood needs moving air more than it needs to be warm: stacked tight against a wall, indoors, it goes mouldy within a fortnight.",
    sections: [
      {
        heading: "Why airflow beats warmth",
        paras: [
          "Seasoned wood still holds water. The figure that matters is 20%: Ready to Burn, the certification scheme Defra backs, certifies logs at 20% moisture or less, and since 2021 wood sold in volumes under 2m³ in England has had to carry it. Indoors that water has to go somewhere, and it leaves through the end grain and the sides. A stack with air on five sides dries; a stack pressed against a radiator or a wall does not, and the side against the wall is where the mould starts.",
          "That is the whole argument for a rack with slats and a gap under it, rather than a decorative box with a lid. A lid keeps dust off and traps damp in.",
        ],
      },
      {
        heading: "The week's-worth rule",
        paras: [
          "Wood that stays indoors for months dries out too far, burns fast and throws very little heat — and it brings insects in with it. A week's supply, rotated, is the compromise most people settle on: enough to be convenient, short enough that nothing settles in.",
          "In practice that is one basket per burner for a typical evening, so a two-basket rotation is plenty. Keep the rest outside under cover, off the ground, with the bark side up.",
        ],
      },
      {
        heading: "Dealing with the mess, honestly",
        paras: [
          "There is no arrangement of furniture that stops bark falling off logs. What you can do is make the mess collectable: a tray under the rack, a basket with a liner, and a lidded box for kindling so the small pieces are not loose on the hearth.",
          "Wipe the tray weekly rather than sweeping the floor daily. If the floor under the rack is carpet, put something rigid down first — the damp comes through the wood, not around it.",
        ],
      },
    ],
    table: {
      caption: "What to use for what",
      head: ["What", "Why", "Product"],
      rows: [
        ["A week of logs", "Airflow on five sides, off the floor", "Bamboo folding shelf rack"],
        ["Kindling and paper", "Lidded, so small pieces stay put", "Lidded storage box"],
        ["Bark and dust", "Something you can carry out and empty", "Rattan storage basket set"],
      ],
    },
    faqs: [
      {
        q: "How far from a stove should firewood be stored?",
        a: "Far enough that the wood never gets hot to the touch — usually a metre or more from a wood burner, and never in front of a radiator. Warm wood is not dry wood; heat near a stove dries the outside and traps damp inside.",
      },
      {
        q: "Can I store firewood in a garage or shed?",
        a: "Yes, with airflow and a lid, and keep it off a concrete floor: concrete passes damp up into the bottom row. A pallet or a couple of battens underneath is the difference between a dry stack and a wet one.",
      },
      {
        q: "How do I know the wood is ready to burn?",
        a: "Split a piece and test the inside with a moisture meter — under 20% is ready. Without a meter: two pieces knocked together should sound hollow rather than dull, and the end grain should have cracks in it.",
      },
      {
        q: "Is it a problem if mould appears on the logs?",
        a: "Yes — take the stack apart, brush the mould off outside, and find what stopped the air moving. Do not burn mouldy wood indoors, and do not store the next lot in the same spot without changing something.",
      },
    ],
    productIds: ["HG-1001", "HG-6003", "HG-6001"],
    checked: "2026-11-20",
    sources: [
      {
        claim:
          "Defra's Ready to Burn scheme certifies firewood at 20% moisture or less, and since 2021 wood sold in volumes under 2m³ in England must carry that certification.",
        publisher: 'Ready to Burn (Woodsure, backed by Defra)',
        url: 'https://www.readytoburn.org/',
      },
    ],
    related: ["small-garden-without-a-shed", "rented-kitchen-shelves"],
  },
  {
    slug: "rented-kitchen-shelves",
    question: "What actually fits on a rented kitchen shelf?",
    answer:
      "Measure the gap, not the room: shelves are wasted above head height and cramped below the worktop. A freestanding rack that needs no drilling carries 15kg per tier in this catalogue — enough for pans and crockery, not for a microwave — and folds flat when you move out.",
    sections: [
      {
        heading: "The three measurements that matter",
        paras: [
          "Width of the gap, height between the worktop and the wall cupboard, and depth from the wall to the front edge of the worktop. Those three decide everything. A rack that is 5cm too deep stops you reaching the back of the worktop, and one that is 5cm too tall does not go in at all.",
          "Write them down before you buy anything. Kitchens vary by more than the product photographs suggest, and a returned rack is a week without a kitchen.",
        ],
      },
      {
        heading: "What a freestanding rack will and will not hold",
        paras: [
          "Fifteen kilos per tier is a stack of pans or a dinner service. It is not a microwave, a stand mixer, or a full cast-iron set — those want a fixed shelf with brackets into a stud. The honest limit is written on the product page because the supplier publishes it; take it seriously, because a collapsed rack takes the crockery with it.",
          "Load the bottom tier heaviest. A rack with weight at the top leans, and a leaning rack in a rental is an argument with a landlord.",
        ],
      },
      {
        heading: "Living with it, and moving out",
        paras: [
          "Nothing is fixed to the wall, so there is nothing to fill and nothing to repaint. That matters more than convenience: in England there is no statutory right to decorate, fixing a shelf to a wall is an alteration most tenancy agreements want written consent for, and fair wear and tear cannot be deducted from a deposit — a hole in the plaster can. It is the reason a folding rack is the standard answer for rented kitchens and student houses. Folding it flat is also the difference between moving it in a car boot and paying somebody to move it.",
          "Wipe bamboo with a damp cloth rather than soaking it; standing water is what splits it, not use.",
        ],
      },
    ],
    table: {
      caption: "Shelf, by what goes on it",
      head: ["What you are storing", "Tier to use", "Product"],
      rows: [
        ["Pans and serving dishes", "Bottom", "Bamboo folding shelf rack"],
        ["Mugs, glasses, small bowls", "Middle", "Stoneware mug set of four"],
        ["Chopping boards and trays", "Top, leaning", "Oak chopping board"],
      ],
    },
    faqs: [
      {
        q: "Do I need to drill into the wall?",
        a: "Not for a freestanding rack — that is the point of one. Anything that fixes to a wall needs a suitable fixing for the wall type, and in a rental, permission.",
      },
      {
        q: "How much weight is safe per shelf?",
        a: "Follow the supplier's figure, which for this rack is 15kg per tier. Spread it evenly and put the heaviest items at the bottom.",
      },
      {
        q: "Will it fit under a standard wall cupboard?",
        a: "Check the gap between worktop and cupboard, which is commonly 45–50cm but not reliably. The rack's own height is on its product page; measure the gap before ordering.",
      },
      {
        q: "Can it go in a bathroom or a pantry instead?",
        a: "Yes, with a caveat: bamboo and prolonged damp do not get on. A well-ventilated pantry is fine; a steamy bathroom wants a rack that is meant for it.",
      },
    ],
    productIds: ["HG-1001", "HG-2001", "HG-2002", "HG-6003"],
    checked: "2026-11-20",
    sources: [
      {
        claim:
          'In England there is no statutory right to decorate; fixing shelves to a wall is an alteration, and most tenancy agreements require written consent for it. Fair wear and tear cannot be deducted from a deposit.',
        publisher: 'Marks Out Of Tenancy — what renters are allowed to do',
        url: 'https://www.marksoutoftenancy.com/renters-rights/decorating-a-rental-property-what-are-tenants-allowed-to-do',
      },
    ],
    related: ["small-garden-without-a-shed", "storing-firewood-indoors"],
  },
  {
    slug: "housewarming-gifts-under-50",
    question: "What is a good housewarming gift under £50?",
    answer:
      "Buy for the stage they are at, not the room: a first rental wants something that packs flat and needs no fixing, a first owned home wants the good version of something they will use weekly. Under £50 that is a cotton throw, a planter, a mug set or a wall clock — all between £19.50 and £39 here.",
    sections: [
      {
        heading: "Ask one question first",
        paras: [
          "Renting, or bought? It changes the answer completely. In a rental, anything that needs a hole in the wall is a burden dressed as a gift. In a home they own, a mirror or a shelf is welcome because the fixing is not their problem any more.",
          "The second question is whether they have a kitchen that works yet. Mugs and a chopping board sound boring and are the two things people actually go out and buy on the first weekend.",
        ],
      },
      {
        heading: "The four that travel well",
        paras: [
          "A washed cotton throw (£39) is the safest gift in the catalogue: it fits any colour scheme, needs no explanation and gets used within a week. A glazed planter (£24.50) is next, provided you know whether the room gets light.",
          "A stoneware mug set (£28) is the practical one, and a silent wall clock (£32) is the one people do not buy for themselves. All four are under £50 with delivery, which is where most gift budgets actually land.",
          "Buying online also gives the recipient a right a shop does not: under the Consumer Contracts Regulations 2013 they can cancel within 14 days of delivery, for any reason, and send it back within 14 more. Order early rather than on the day — a gift that arrives after the housewarming has used up half of that window.",
        ],
      },
      {
        heading: "What to avoid",
        paras: [
          "Anything alive, unless you know the light. Anything that needs a drill, unless they own the wall. And anything that only works in one room of one particular house — the best gifts under £50 are the ones that survive a move.",
          "If you are spending more than £50, spend it on one thing rather than three: a mirror at £64 reads as a present, a bundle of small items reads as a hamper.",
        ],
      },
    ],
    table: {
      caption: "Under £50, ranked by how hard it is to get wrong",
      head: ["Gift", "Price", "Best for"],
      rows: [
        ["Washed cotton throw", "£39.00", "Any home, any colour scheme"],
        ["Glazed ceramic planter", "£24.50", "A bright windowsill"],
        ["Stoneware mug set of four", "£28.00", "A first kitchen"],
        ["Silent wall clock", "£32.00", "Someone who has everything else"],
        ["Warm night light", "£19.50", "A hallway or a child's room"],
      ],
    },
    faqs: [
      {
        q: "Is £50 enough for a housewarming present?",
        a: "Yes — £25–£40 is the normal range in the UK, and a useful £30 gift is received better than an awkward £60 one.",
      },
      {
        q: "What if I do not know their taste?",
        a: "Buy something neutral and useful: a cotton throw, a plain mug set, a plant pot in a neutral glaze. Avoid pattern and avoid anything that has to match something they already own.",
      },
      {
        q: "Should I have it delivered to them or to me?",
        a: "Direct, with a note, unless you want to hand it over. Check the delivery estimate first — a gift that arrives a week late is a different gift.",
      },
    ],
    productIds: ["HG-5001", "HG-3001", "HG-2001", "HG-1003", "HG-4004"],
    checked: "2026-11-20",
    sources: [
      {
        claim:
          'Under the Consumer Contracts Regulations 2013 an online purchase can be cancelled within 14 days of delivery without a reason, and returned within 14 more.',
        publisher: 'The Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, SI 2013/3134',
        url: 'https://www.legislation.gov.uk/uksi/2013/3134/contents',
      },
    ],
    related: ["rented-kitchen-shelves", "keeping-a-bed-cool"],
  },
  {
    slug: "small-garden-without-a-shed",
    question: "How do I keep a small garden working without a shed?",
    answer:
      "Three things do the work a shed does: somewhere weatherproof for tools, pots that can be moved rather than stored, and a kneeling pad so the jobs that need doing get done. Without storage, the rule is to buy less, in smaller sizes, and to keep nothing you have not used this season.",
    sections: [
      {
        heading: "Storage you do not have to build",
        paras: [
          "A shed is a building; what you actually need is a dry box and somewhere to hang two tools. A lidded storage box on a covered step holds twine, gloves and a trowel, and takes the weather that would otherwise ruin them. Anything larger needs a wall, and a wall in a small garden is usually a fence panel.",
          "Do not store compost, seeds or bulbs in it: they need air and steady temperature, not a sealed box in the sun.",
        ],
      },
      {
        heading: "Pots instead of beds",
        paras: [
          "Containers can be moved out of the wind, turned to follow the light and emptied at the end of the season, which is most of what a small garden needs. Worth knowing what small means: ONS mapping analysis in April 2020 put the median private outdoor space for a house in Great Britain at 188m², and 139.6m² in London — so half of the houses in the country have less ground than a modest back garden looks like it should. The cost is watering: a pot dries out roughly three times faster than a bed, so a ceramic planter with some weight to it is doing you a favour by holding moisture longer than a thin plastic one.",
          "Raise pots on feet or a couple of bricks so water drains rather than pooling under them.",
        ],
      },
      {
        heading: "The jobs that get skipped",
        paras: [
          "Weeding and planting at ground level is what people stop doing first, and then the garden goes. A kneeling pad (£16) is the cheapest thing in this catalogue that changes whether the work happens.",
          "Feed the birds over winter and you get the garden checked daily, which is the most reliable pest surveillance there is. A cedar feeder will outlast a plastic one by several seasons, which matters when there is nowhere to store a spare.",
        ],
      },
    ],
    table: {
      caption: "The shed-less kit",
      head: ["Job", "What does it", "Product"],
      rows: [
        ["Dry storage for tools", "Lidded, movable, weatherproof enough", "Lidded storage box"],
        ["Planting and weeding", "Knees off wet ground", "Garden kneeling pad"],
        ["Growing in containers", "Holds moisture, survives wind", "Glazed ceramic planter"],
        ["Winter interest", "Durable, no storage needed", "Cedar bird feeder"],
      ],
    },
    faqs: [
      {
        q: "Where do I keep a lawnmower without a shed?",
        a: "A small shed-free garden usually means no mower: either a cordless trimmer that hangs on a wall, or a patch of gravel or paving instead of lawn. Storing petrol equipment indoors is a fire risk and a smell.",
      },
      {
        q: "Do pots need to be frost-proof?",
        a: "Glazed and thick-walled pots survive frost far better than thin terracotta. If a pot does crack, it is usually because water sat in the base and expanded.",
      },
      {
        q: "How often should I water containers?",
        a: "Daily in summer for small pots, every two or three days for large ones, and less in rain. Check by weight: a light pot is a dry pot.",
      },
      {
        q: "When should I feed birds?",
        a: "All year, but consistently — birds return to a reliable source. Stop entirely if you cannot keep it going through a cold snap.",
      },
    ],
    productIds: ["HG-6003", "HG-3004", "HG-3001", "HG-3003"],
    checked: "2026-11-20",
    sources: [
      {
        claim:
          'ONS mapping analysis from April 2020 put the median private outdoor space for a house in Great Britain at 188m², and 139.6m² in London.',
        publisher: 'ONS 2020, summarised by The Room Study',
        url: 'https://theroomstudy.com/statistics/great-britain-garden-size',
      },
    ],
    related: ["storing-firewood-indoors", "rented-kitchen-shelves"],
  },
  {
    slug: "keeping-a-bed-cool",
    question: "How do I keep a bed cool enough to sleep in?",
    answer:
      "Change what touches you, not the room: cotton and linen breathe and wick, polyester traps heat. A linen pillowcase pair and a washed cotton layer do more for a hot sleeper than a fan, and cost less to run. Keep the mattress itself protected with something breathable rather than waterproof plastic.",
    sections: [
      {
        heading: "Why the fabric decides it",
        paras: [
          "Cotton and linen are absorbent and dry quickly, which is why they feel cool: they move moisture away from skin instead of holding it against you. Linen is the better of the two in heat and the worse in a cold room — it feels cool to the touch, which is a feature in July and a complaint in January.",
          "Anything with a plastic backing — a waterproof protector, a quilted mattress topper with a membrane — is a barrier. It protects the mattress and it traps heat, and if you wake up damp, that is the first thing to change.",
        ],
      },
      {
        heading: "The cheap changes first",
        paras: [
          "One layer of cotton instead of a duvet, a linen pillowcase, and a mattress protector that lets air through. That is under £100 in this catalogue and it changes a night more than a fan does, because it changes what is against your skin for eight hours.",
          "The room still has a say. The Sleep Charity puts the ideal bedroom at 16–18°C for most adults, and restless sleep above about 24°C. If you cannot move the thermostat, moving what touches you is the lever that is left.",
          "Wash linen at 40°C and skip fabric conditioner: it coats the fibres and undoes most of the reason you bought linen.",
        ],
      },
      {
        heading: "What not to bother with",
        paras: [
          "Cooling pillows with gel inserts stop being cool once your head has warmed them, which is within an hour. Thread-count marketing is largely noise above 200. And a fan pointed at the bed moves air over you, which helps sweat evaporate — useful, but it does not lower the temperature of anything.",
        ],
      },
    ],
    table: {
      caption: "What to change, in order",
      head: ["Change", "Why", "Product"],
      rows: [
        ["Pillowcases", "Against your face all night", "Belgian linen pillowcase pair"],
        ["The top layer", "Breathes, dries quickly", "Washed cotton throw"],
        ["Mattress protection", "Barrier without a membrane", "Cotton mattress protector"],
        ["The air, not the bed", "Helps sweat evaporate", "Rechargeable LED desk lamp"],
      ],
    },
    faqs: [
      {
        q: "Is linen really cooler than cotton?",
        a: "It feels cooler and dries faster, yes. It is also more expensive and wrinkles more. For a hot sleeper it is worth it; for a cold one, cotton is the better choice.",
      },
      {
        q: "Do cooling gel pillows work?",
        a: "For about an hour. They absorb heat until they match your body, then stop helping. A breathable pillowcase does less dramatically but for the whole night.",
      },
      {
        q: "Should I use a lower tog duvet instead?",
        a: "In spring and autumn, yes. In a genuinely hot room the answer is often no duvet at all and a cotton layer you can throw off.",
      },
      {
        q: "Does a mattress protector make you hot?",
        a: "A waterproof membrane-backed one does. A quilted cotton one protects the mattress and still lets air through, which is usually the compromise people want.",
      },
    ],
    productIds: ["HG-5002", "HG-5001", "HG-5004"],
    checked: "2026-11-20",
    sources: [
      {
        claim:
          'The Sleep Charity puts the ideal bedroom temperature for most adults at 16–18°C, and notes that a room above about 24°C disturbs sleep.',
        publisher: 'The Sleep Charity',
        url: 'https://thesleepcharity.org.uk/',
      },
    ],
    related: ["housewarming-gifts-under-50", "storing-firewood-indoors"],
  },
];

const guideBySlug = new Map(GUIDES.map((guide) => [guide.slug, guide]));

const organisation = () => ({
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: BRAND.name,
  legalName: BRAND.legalName,
  url: SHOP_URL,
  description: BRAND.description,
  email: BRAND.email,
  telephone: BRAND.phone,
  logo: { "@type": "ImageObject", url: abs("assets/icon-512.png") },
  image: abs("assets/og.png"),
  currenciesAccepted: "GBP",
  paymentAccepted: "Visa, Mastercard, American Express, Apple Pay, PayPal",
  areaServed: { "@type": "Country", name: "United Kingdom" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: BRAND.email,
    telephone: BRAND.phone,
    availableLanguage: "English",
  },
});

const webSite = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: BRAND.name,
  url: SHOP_URL,
  inLanguage: "en-GB",
  publisher: { "@type": "Organization", name: BRAND.name, url: SHOP_URL },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SHOP_URL}/search.html?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

const itemList = (products: Product[], name: string) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: products.length,
  itemListElement: products.map((product, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: abs(`product/${product.slug}.html`),
    name: product.title,
  })),
});

const faqSchema = (faqs: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});

const offerSchema = (product: Product) => {
  const variant = product.variants.find((entry) => availability(entry) !== "OutOfStock") ?? product.variants[0]!;
  return productJsonLd(
    { ...product, images: product.images.map((image) => ({ url: abs(image.url), alt: image.alt })) },
    variant,
    {
      url: abs(`product/${product.slug}.html`),
      siteName: BRAND.name,
      shipping: {
        rate: (deliveryFor(listPrice(product)!).minor / 100).toFixed(2),
        minDays: BRAND.delivery.standardDays[0],
        maxDays: BRAND.delivery.standardDays[1],
      },
      priceValidUntil: `${new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10)}`,
      specs: product.specs,
    }
  );
};

const run = async () => {
  const csv = await readFile(SOURCE, "utf8");
  const imported = importCsv(csv, { defaultBrand: BRAND.name, currency: "GBP", returnDays: BRAND.returns.days });
  const rows = imported.stats.rows;

  await rm(OUT, { recursive: true, force: true });
  for (const dir of ["assets", "product", "department", "pages", "guides", ".well-known"]) await mkdir(path.join(OUT, dir), { recursive: true });

  /* The checkout prices a basket on the server, from a copy of this catalogue that
     is generated here. One file in, two doors out: the shop and the payment
     session cannot disagree about what a mug costs, because they cannot disagree
     about the file. */
  const checkoutCatalogue = imported.products.map((product) => {
    const price = listPrice(product);
    const variant = product.variants[0];
    return {
      /* The id the shop's own buttons carry, so the basket and the checkout use
         one name for a product; the SKU travels alongside for the paperwork. */
      id: product.id,
      sku: variant?.sku ?? product.id,
      name: product.title,
      slug: product.slug,
      priceMinor: price?.amount ?? 0,
      available: variant ? availability(variant) !== "OutOfStock" : false,
      image: `assets/${product.slug}.png`,
      /* Which warehouse it ships from decides which parcel it joins, and the
         £135 consignment rule is per parcel — so the checkout cannot price
         delivery or the border without it. */
      origin: product.attributes?.origin ?? "uk",
    };
  });
  await mkdir(path.join(LIB), { recursive: true });
  await writeFile(
    path.join(LIB, "catalogue.js"),
    `/* GENERATED by catalogue/scripts/build-site.mts from catalogue/products.csv — do not edit.\n` +
      `   The checkout prices every basket from this list; if a price is wrong here, it is wrong in the CSV. */\n` +
      `export const CATALOGUE = ${JSON.stringify(checkoutCatalogue, null, 2)};\n`,
    "utf8"
  );

  /* Images: a CSV cannot supply photography, so the build ships an honest
     placeholder. The art is rendered to PNG by `npm run art` and committed,
     because Merchant Center rejects SVG image_link and no social card will
     unfurl one — a raster file is not optional here. A missing file is fatal
     and says what to do about it, since the alternative is a catalogue with
     broken images that still builds. */
  const products = imported.products.map((product) => ({
    ...product,
    images: [{ url: `assets/${product.slug}.png`, alt: `${product.title} — placeholder illustration, not a photograph of the product` }],
  }));
  const artFiles = [
    ...products.map((product) => `${product.slug}.png`),
    "og.png",
    "icon-180.png",
    "icon-192.png",
    "icon-512.png",
  ];
  for (const file of artFiles) {
    try {
      await copyFile(path.join(ART, file), path.join(OUT, "assets", file));
    } catch {
      throw new Error(
        `missing catalogue/art/${file} — the art is committed, not rendered by the build. Run \`npm run art\` and commit catalogue/art/.`
      );
    }
  }

  const groups = groupByDepartment(products);
  const ctx: Ctx = { nav: navFor(groups), products, groups };
  const deals = onOffer(products);
  const cheap = [...products].filter((product) => (listPrice(product)?.amount ?? 0) <= 2500).slice(0, 4);
  const fresh = products.slice(0, 4);
  const faqs = shopFaqs();
  const validation = products.flatMap((product) => validateProduct(product).map((issue) => `${product.slug}: ${issue.field}`));

  /**
   * The two promises a shop makes before anybody buys anything, both computed
   * from what is actually in the catalogue rather than written by hand: which
   * parcels a basket becomes, and who the customer is buying from.
   */
  const parcelSection = (catalogue: Product[]): string[] => {
    const counts = new Map<LaneId, number>();
    for (const product of catalogue) {
      const lane = originOf(product);
      counts.set(lane, (counts.get(lane) ?? 0) + 1);
    }
    const foreign = [...counts.entries()].filter(([lane]) => lane !== "uk");
    const threshold = format(money(IMPORT_THRESHOLD_MINOR, "GBP"));
    const today = foreign.length
      ? `${foreign
          .map(([lane, count]) => `${count} line${count === 1 ? "" : "s"} ship from ${laneById(lane).shipsFrom.toLowerCase()}`)
          .join(", ")}; those are the ones a basket can turn into an import.`
      : `All ${catalogue.length} lines in this shop ship from UK warehouses today, so nothing in a basket can cross the threshold. That is a fact about this catalogue, not a promise about the next one — the rule below is what happens when a line arrives from elsewhere.`;
    return [
      `HMRC's ${threshold} limit applies to the whole consignment, not to each item in it. Two £90 things from the same warehouse are one £180 parcel, and a parcel over ${threshold} that crosses a border is an import: VAT, duty and a carrier's handling fee are collected before delivery unless they are paid in advance.`,
      today,
      "The basket is grouped by warehouse before you pay, and the checkout answers for each parcel separately. If a consignment from abroad reaches the threshold, this shop refuses the card and quotes the charge rather than letting a carrier ask you for money at the door — and says what would bring it under: remove a line, or ask for the duty to be paid up front and shown as a line at checkout.",
      "Splitting an order into two parcels is possible and is not free: it is two customs entries and two handling fees. The shop says so rather than selling it as a trick.",
    ];
  };

  const sellerSection = (): string[] => {
    const gaps = sellerGaps(seller);
    const lines = sellerLines(seller).map((line) => `${line.label}: ${line.value}.`);
    if (!gaps.length) {
      return [
        ...lines,
        "Nothing is missing from that list: who you are buying from, where a return goes and who answers the phone are all published on this page.",
      ];
    }
    return [
      ...lines,
      `This build is a demonstration and cannot take an order. ${gaps.length} of the facts above are deliberately not set — ${gaps
        .map((gap) => gap.label.toLowerCase())
        .join(", ")} — because this build uses the demonstration seller. The build refuses to switch selling on until every one of them is filled in, which is why no card can be charged here.`,
    ];
  };

  /* "Renders" and "sells" are two different builds. Switching the second one on
     with a gap in the seller details is the mistake this stops. */
  const selling = (process.env.SELLING ?? "").trim().toLowerCase() === "on";
  const guard = sellingGuard(seller, selling);
  if (!guard.ok) throw new Error(`${guard.headline} ${guard.detail}`);

  const pagesWritten: { url: string; priority: string; lastmod?: string }[] = [];

  /* ---------------------------------------------------------------- home */
  const heroArt = [products[0], deals[0] ?? products[1], products[2]]
    .filter((product): product is Product => Boolean(product))
    .map((product) => `<img src="${product.images[0]!.url}" alt="${escapeHtml(product.images[0]!.alt)}" width="600" height="600" decoding="async">`)
    .join("");

  const homeBody = `
<section class="hero">
  <div class="wrap">
    <div>
      <h1>Homeware that answers the question before you ask it.</h1>
      <p class="lede">${escapeHtml(BRAND.description)}</p>
      <div class="hero-cta">
        <a class="btn" href="shop.html">Shop all ${products.length} products</a>
        <a class="btn secondary" href="department/home.html">Start with homeware</a>
      </div>
      <p class="hero-note">Free delivery over £40 · 30 days to change your mind · prices include VAT</p>
    </div>
    <div class="hero-art">${heroArt}</div>
  </div>
</section>

<div class="trust"><div class="wrap"><ul>
  ${BRAND.trust.map((line) => `<li><span class="tick" aria-hidden="true">✓</span>${escapeHtml(line)}</li>`).join("\n  ")}
</ul></div></div>

<section class="band" aria-labelledby="depts-heading">
  <div class="wrap">
    ${sectionHead("Shop by department", "Everything we sell, split the way you would actually look for it. The shelves still filling up say so on the tile.", {
      label: "All products",
      href: "shop.html",
    }).replace('id="', 'id="depts-')}
    <div class="depts">
      ${groups
        .map(
          (group) => `<a class="dept${group.products.length ? "" : " soon"}" href="department/${group.department.id}.html">
        <span class="name">${escapeHtml(group.department.label)}</span>
        <span class="count">${
          group.products.length ? `${group.products.length} products` : "Opening soon"
        }</span>
      </a>`
        )
        .join("\n      ")}
    </div>
  </div>
</section>

${
  deals.length
    ? `<section class="band" aria-labelledby="deals-heading">
  <div class="wrap">
    ${sectionHead("On offer this week", "Real reductions against a price the catalogue used to charge — no countdown timer.", {
      label: "All products",
      href: "shop.html",
    })}
    <div class="grid-products">
      ${deals.slice(0, 4).map((product) => productCard(product, { href: `product/${product.slug}.html` })).join("\n      ")}
    </div>
  </div>
</section>`
    : ""
}

<section class="band" aria-labelledby="cheap-heading">
  <div class="wrap">
    ${sectionHead("Under £25", "The add-ons that make an order worth the delivery box.")}
    ${sectionHead("Before you buy", "Five questions this shop gets asked, answered properly — measurements and limits, not adjectives.", { label: "All guides", href: "guides/index.html" })}
    <ul style="columns:2;gap:2rem;max-width:52rem">
      ${GUIDES.map((guide) => `<li style="margin-bottom:.5rem"><a href="guides/${guide.slug}.html">${escapeHtml(guide.question)}</a></li>`).join("\n      ")}
    </ul>
    <div class="grid-products">
      ${cheap.map((product) => productCard(product, { href: `product/${product.slug}.html` })).join("\n      ")}
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <div class="promises">
      <h2>What every order gets</h2>
      <p style="color:#e6d8cd;margin:.2rem 0 0">No account, no subscription, no clever countdown timer. Four things, done properly.</p>
      <div class="grid">
        <div>
          <h3>2–3 working days</h3>
          <p>Dispatched from UK warehouses. £3.95, or free once the basket passes £40. Order before 2pm and it leaves today.</p>
        </div>
        <div>
          <h3>30 days, label in the box</h3>
          <p>Free returns on anything you change your mind about. Refund back to the card within three working days of the parcel landing.</p>
        </div>
        <div>
          <h3>The answer, on the page</h3>
          <p>Material, size, care, stock and delivery sit in a table you can skim on a phone — before you add anything to the basket.</p>
        </div>
      </div>
      <p class="more">Prices include VAT. No payment provider is connected in this demonstration build — <a href="pages/about.html">how this shop is put together</a>.</p>
    </div>
  </div>
</section>

${faqBlock(faqs)}

<section class="band" aria-labelledby="signup-heading">
  <div class="wrap">
    <h2 id="signup-heading">One email when something useful arrives</h2>
    <p style="max-width:38rem">New stock, price drops and the occasional guide. No daily nagging, and one click to leave.</p>
    <form class="signup" data-demo-form>
      <label class="visually-hidden" for="email">Email address</label>
      <input id="email" type="email" name="email" placeholder="you@example.com" autocomplete="email">
      <button class="btn" type="submit">Join the list</button>
    </form>
    <p class="notice" data-demo-note hidden>This is a demonstration build: the form is not connected to a list. The mailing-list endpoint it would use is in the repository.</p>
  </div>
</section>`;

  await writeFile(
    path.join(OUT, "index.html"),
    renderPage({
      title: titleFor({}),
      description: descriptionFor({}),
      canonical: `${SHOP_URL}/`,
      body: homeBody,
      nav: ctx.nav,
      jsonLd: [organisation(), webSite(), itemList(deals.length ? deals : products, "On offer"), faqSchema(faqs)],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: `${SHOP_URL}/`, priority: "1.0" });

  /* --------------------------------------------------------- departments */
  for (const group of groups) {
    const department = group.department;
    const stocked = group.products.length > 0;
    /* An empty shelf gets a page too: it ranks for the category term, it explains
       itself, and it means no tile on the home page is a link to nowhere. */
    const departmentFaqList = stocked ? departmentFaqs(group) : [];
    const siblings = groups.filter((entry) => entry.department.id !== department.id && entry.products.length > 0).slice(0, 4);
    const fillers = stocked ? [] : groups.flatMap((entry) => entry.products).slice(0, 4);
    const body = `
${breadcrumbs([{ label: "Home", href: "../index.html" }, { label: department.label }])}
<div class="wrap" style="padding-top:1rem">
  <h1>${escapeHtml(department.label)}</h1>
  <p style="max-width:44rem;color:var(--ink-2)">${escapeHtml(department.why)}</p>
  <p style="font-size:.88rem;color:var(--muted)">Sections: ${department.sections.map((section) => escapeHtml(section)).join(" · ")}</p>
</div>
<section class="band" style="padding-top:.6rem">
  <div class="wrap">
    ${
      stocked
        ? `<div class="grid-products">
      ${group.products.map((product) => productCard(product, { href: `../product/${product.slug}.html`, imageBase: "../" })).join("\n      ")}
    </div>`
        : `<div class="notice" style="max-width:44rem">This shelf opens soon. The supplier file has nothing on it yet, so there is nothing to sell you — and a page that pretends otherwise is the sort of thing this shop exists to avoid. The sections it will carry are listed above.</div>`
    }
  </div>
</section>
${stocked ? faqBlock(departmentFaqList, `${department.label}: the short answers`) : ""}
<section class="band">
  <div class="wrap">
    ${sectionHead(stocked ? "Keep looking" : "While this shelf fills up", "Departments with stock on the shelf today.")}
    <div class="depts">
      ${(stocked ? siblings : siblings.slice(0, 3))
        .map(
          (entry) => `<a class="dept" href="${entry.department.id}.html"><span class="name">${escapeHtml(entry.department.label)}</span><span class="count">${
            entry.products.length
          } products</span></a>`
        )
        .join("\n      ")}
    </div>
    ${
      stocked
        ? ""
        : `<div class="grid-products" style="margin-top:1.4rem">${fillers
            .map((product) => productCard(product, { href: `../product/${product.slug}.html`, imageBase: "../" }))
            .join("")}</div>`
    }
  </div>
</section>`;

    await writeFile(
      path.join(OUT, "department", `${department.id}.html`),
      renderPage({
        depth: 1,
        activeDept: department.id,
        title: titleFor({ department: department.label, purpose: "free delivery over £40" }),
        description: descriptionFor({ department: group }),
        /* An empty shelf is a real page, but it is not a page worth ranking:
           noindex until the supplier file fills it, then it joins the sitemap. */
        ...(stocked ? {} : { robots: "noindex,follow" }),
        canonical: `${SHOP_URL}/department/${department.id}.html`,
        body,
        nav: navFor(groups, `department/${department.id}.html`),
        jsonLd: [
          organisation(),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${department.label} — ${BRAND.name}`,
            url: abs(`department/${department.id}.html`),
            description: descriptionFor({ department: group }),
            isPartOf: { "@type": "WebSite", name: BRAND.name, url: SHOP_URL },
            mainEntity: { "@type": "ItemList", numberOfItems: group.products.length },
          },
          itemList(group.products, `${department.label} products`),
          breadcrumbJsonLd([
            { name: "Home", url: `${SHOP_URL}/` },
            { name: department.label, url: abs(`department/${department.id}.html`) },
          ]),
          ...(departmentFaqList.length ? [faqSchema(departmentFaqList)] : []),
        ],
        updated: UPDATED,
      }),
      "utf8"
    );
    if (stocked) pagesWritten.push({ url: abs(`department/${department.id}.html`), priority: "0.8" });
  }

  /* ------------------------------------------------------------ products */
  for (const product of products) {
    const variant = product.variants.find((entry) => availability(entry) !== "OutOfStock") ?? product.variants[0]!;
    const price = listPrice(product)!;
    const stock = stockLabel(variant);
    const saving = savingPercent(product);
    const department = departmentFor(product.category);
    const related = relatedProducts(product, products, 4);
    const meta = pageMeta(product, format(price));
    const delivery = deliveryFor(price);
    /* The supplier paragraph is a paragraph. The copy that makes a product page
       worth reading — what it is like to live with, what it is not for, the
       measurement that decides it — is written per SKU in catalogue/editorial.ts.
       A product with no entry still renders; the build reports it and a test
       fails, because a page of feed text is the thin page that gets a shop
       ignored. */
    const editorial = EDITORIAL[product.id] ?? EDITORIAL[product.variants[0]?.sku ?? ""];

    const body = `
${breadcrumbs([
  { label: "Home", href: "../index.html" },
  { label: department.label, href: `../department/${department.id}.html` },
  { label: product.title },
])}
<div class="wrap">
  <div class="product-page">
    <div class="gallery">
      <img src="../${product.images[0]!.url}" alt="${escapeHtml(product.images[0]!.alt)}" width="600" height="600" fetchpriority="high" decoding="async">
    </div>
    <div>
      <p style="font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:.3rem">${escapeHtml(
        product.brand
      )} · ${escapeHtml(department.label)}</p>
      <h1 style="font-size:clamp(1.6rem,3.4vw,2.3rem)">${escapeHtml(product.title)}</h1>
      <div class="buybox">
        <div class="price-row" style="margin:0 0 .2rem">
          <span class="price">${format(price)}</span>
          ${variant.compareAt ? `<span class="was">${format(variant.compareAt)}</span><span class="tag" style="position:static">Save ${saving}%</span>` : ""}
        </div>
        <p style="font-size:.8rem;color:var(--muted);margin:.1rem 0 .5rem">Including VAT. ${escapeHtml(delivery.label)}${
          delivery.free ? "" : ` — free over ${format(money(BRAND.delivery.freeOver, "GBP"))}`
        }.</p>
        <p class="stock-line"><span class="stock-${stock.tone}">${escapeHtml(stock.text)}</span></p>
        <div class="buynow">
          ${
            stock.tone === "out"
              ? `<button class="btn" type="button" disabled aria-describedby="out-note">Out of stock</button>
          <a class="icon-btn" href="mailto:${BRAND.email}?subject=${encodeURIComponent(
            `Email me when ${product.title} is back`
          )}">Email me when it is back</a>`
              : `<div class="qty">
            <button type="button" aria-label="Decrease quantity" data-qty-down>−</button>
            <input type="number" value="1" min="1" max="10" aria-label="Quantity" data-qty>
            <button type="button" aria-label="Increase quantity" data-qty-up>+</button>
          </div>
          <button class="btn" type="button" data-add="${escapeHtml(product.id)}" data-title="${escapeHtml(product.title)}" data-price="${format(
            price
          )}" data-image="../${product.images[0]!.url}">Add to basket</button>`
          }
        </div>
        ${
          stock.tone === "out"
            ? `<p class="notice" id="out-note">Nothing to add to the basket: the supplier file says zero stock, and the last thing this shop should do is take an order it cannot fill. The price stays on the page so you can compare it when it returns.</p>`
            : ""
        }
        <p class="notice">Card payment through Stripe. Delivery is worked out in the basket before you pay, and the demonstration catalogue notice above still applies.</p>
        <div class="accordion">
          <details open>
            <summary>Delivery</summary>
            <div class="inner"><p>${escapeHtml(deliveryLine(product))}. ${escapeHtml(
              originOf(product) === "uk"
                ? `Orders placed before ${BRAND.delivery.cutOff} are dispatched the same working day. Next-day delivery is ${format(
                    money(BRAND.delivery.express, "GBP")
                  )} where the carrier allows it.`
                : /* A border and an ocean do not have a 2pm cut-off. Saying so here is the
                     difference between a slow delivery and a broken promise. */
                  `This line is bought from a supplier abroad, so the window above starts when they dispatch it — not when you order. Next-day delivery is not available on it, and nothing here can hurry a customs entry.`
            )}</p></div>
          </details>
          <details>
            <summary>Returns</summary>
            <div class="inner"><p>${escapeHtml(product.returnPolicy.summary)} The label is in the box; refunds go back to the card you paid with within three working days of the parcel arriving.</p></div>
          </details>
          <details>
            <summary>Care and materials</summary>
            <div class="inner"><p>${escapeHtml(
              Object.entries(product.specs ?? {})
                .map(([label, value]) => `${label}: ${value}`)
                .join(". ") || "The supplier does not list materials for this line."
            )}</p></div>
          </details>
        </div>
      </div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:2rem;padding-bottom:1rem" class="product-page">
    <div>
      <h2>About this ${escapeHtml(product.title.toLowerCase())}</h2>
      <p>${escapeHtml(product.description)}</p>
      ${
        editorial
          ? `<h2>Living with it</h2>
      <p>${escapeHtml(editorial.living)}</p>
      <h2>The honest bit</h2>
      <p>${escapeHtml(editorial.notFor)}</p>
      <h2>Before you order</h2>
      <p>${escapeHtml(editorial.tip)}</p>`
          : ""
      }
      <h2 style="font-size:1.2rem">Key facts</h2>
      ${factsTable(productFacts(product))}
    </div>
    <div>
      <h2 style="font-size:1.2rem">What the shop can promise</h2>
      <ul>
        <li>${escapeHtml(stock.text)} — the number comes from the supplier file, not a guess.</li>
        <li>${escapeHtml(deliveryLine(product))}.</li>
        <li>${product.returnPolicy.days} days to change your mind, with the label in the box.</li>
        <li>Price includes VAT, and there is no surcharge at the last step.</li>
      </ul>
      <p class="notice">${escapeHtml(BRAND.notice)}</p>
    </div>
  </div>
</div>
<section class="band">
  <div class="wrap">
    ${sectionHead("Goes with this", "Same department first, then anything else in stock.")}
    <div class="grid-products">
      ${related.map((entry) => productCard(entry, { href: `${entry.slug}.html`, imageBase: "../" })).join("\n      ")}
    </div>
  </div>
</section>`;

    await writeFile(
      path.join(OUT, "product", `${product.slug}.html`),
      renderPage({
        depth: 1,
        title: meta.title,
        description: meta.description,
        canonical: abs(`product/${product.slug}.html`),
        body,
        nav: navFor(groups),
        image: {
          url: abs(product.images[0]!.url),
          alt: `${product.title} — placeholder illustration`,
          width: 600,
          height: 600,
        },
        jsonLd: [
          organisation(),
          offerSchema(product),
          breadcrumbJsonLd([
            { name: "Home", url: `${SHOP_URL}/` },
            { name: department.label, url: abs(`department/${department.id}.html`) },
            { name: product.title, url: abs(`product/${product.slug}.html`) },
          ]),
        ],
        updated: UPDATED,
      }),
      "utf8"
    );
    pagesWritten.push({ url: abs(`product/${product.slug}.html`), priority: "0.9" });
  }

  /* ---------------------------------------------------------- shop index */
  const shopBody = `
${breadcrumbs([{ label: "Home", href: "index.html" }, { label: "All products" }])}
<div class="wrap" style="padding-top:1rem">
  <h1>All ${products.length} products</h1>
  <p style="max-width:44rem;color:var(--ink-2)">Every line in the catalogue, grouped by department. Prices include VAT, delivery is free over £40, and anything out of stock says so.</p>
  <nav aria-label="Jump to a department" style="display:flex;flex-wrap:wrap;gap:.4rem;margin:1rem 0 0">
    ${groups
      .filter((group) => group.products.length > 0)
      .map(
        (group) =>
          `<a class="icon-btn" href="#d-${group.department.id}">${escapeHtml(group.department.label)} <span style="color:var(--muted);font-weight:500">${group.products.length}</span></a>`
      )
      .join("\n    ")}
  </nav>
</div>
${groups
  .filter((group) => group.products.length > 0)
  .map(
    (group) => `<section class="band" aria-labelledby="d-${group.department.id}">
  <div class="wrap">
    ${sectionHead(group.department.label, group.department.blurb, {
      label: `See all ${group.products.length} in ${group.department.label}`,
      href: `department/${group.department.id}.html`,
    }).replace("<h2>", `<h2 id="d-${group.department.id}">`)}
    <div class="grid-products">
      ${group.products.map((product) => productCard(product, { href: `product/${product.slug}.html` })).join("\n      ")}
    </div>
  </div>
</section>`
  )
  .join("\n")}`;

  await writeFile(
    path.join(OUT, "shop.html"),
    renderPage({
      title: titleFor({ department: `All ${products.length} products`, purpose: "prices in pounds" }),
      description: `Every product in the ${BRAND.name} catalogue — ${products.length} lines across ${
        groups.filter((group) => group.products.length).length
      } departments, prices in pounds including VAT, free delivery over £40.`.slice(0, 155),
      canonical: `${SHOP_URL}/shop.html`,
      body: shopBody,
      nav: navFor(groups, "shop.html"),
      jsonLd: [organisation(), itemList(products, "All products")],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: `${SHOP_URL}/shop.html`, priority: "0.8" });

  /* -------------------------------------------------------------- search */
  const searchBody = `
<div class="wrap" style="padding-top:1.4rem">
  <h1 data-search-heading>Search the shop</h1>
  <p style="color:var(--muted);max-width:40rem">Type a word — “oak”, “garden”, “storage” — and the page filters the catalogue as you type. No query leaves your browser.</p>
  <form class="search" action="search.html" method="get" role="search" style="max-width:34rem;margin-bottom:1.4rem">
    <label class="visually-hidden" for="q2">Search products</label>
    <input id="q2" type="search" name="q" placeholder="Search the catalogue" data-search-input>
    <button type="submit">Search</button>
  </form>
  <div class="grid-products" data-search-results><p class="empty">Loading the catalogue…</p></div>
</div>`;

  await writeFile(
    path.join(OUT, "search.html"),
    renderPage({
      title: `Search — ${BRAND.name}`,
      description: "Search the catalogue by product, brand or department.",
      canonical: `${SHOP_URL}/search.html`,
      robots: "noindex,follow",
      body: searchBody,
      nav: navFor(groups),
      jsonLd: [organisation()],
      updated: UPDATED,
    }),
    "utf8"
  );

  /* --------------------------------------------------------------- audit */
  /* The checker the shop gives away. It is the same engine that reads this build
     (`src/siteAudit.ts`), pointed at somebody else's page through `/api/audit`, so
     what it says about them is exactly what it would say about us. */
  const auditBody = `
<div class="wrap" style="padding-top:1.4rem;max-width:52rem">
  <h1>Check any page for SEO, AEO and GEO</h1>
  <p style="color:var(--muted);max-width:42rem">Paste an address. It fetches the page and the three files beside it — <code>robots.txt</code>, <code>sitemap.xml</code>, <code>llms.txt</code> — and reports what each of the three readers gets. Nothing is stored, and nothing needs an account.</p>

  <form class="audit-form" data-audit-form novalidate>
    <label class="visually-hidden" for="audit-url">Page address</label>
    <input id="audit-url" type="url" name="url" inputmode="url" autocomplete="url" placeholder="https://example.co.uk/a-page" required>
    <button class="btn" type="submit">Check the page</button>
  </form>
  <p class="notice" data-audit-status role="status" aria-live="polite"></p>
  <div data-audit-out></div>

  <h2 style="margin-top:2.2rem">What the three letters mean</h2>
  <p><strong>SEO</strong> — being found by a search engine. Title, description, one clear heading, a canonical address, a sitemap, and a robots.txt that does not lock the door.</p>
  <p><strong>AEO</strong> — being chosen as the answer. Question-shaped headings, an answer in the first paragraph, a visible date, a named author, and a link to the source of every number you state.</p>
  <p><strong>GEO</strong> — being named by a generative engine. The text has to be in the HTML rather than assembled by JavaScript, the AI crawlers have to be let in, and the business has to be a described entity with links that confirm it is really you.</p>

  <h2>What it cannot tell you</h2>
  <p>Whether anyone searches for what you sell. How much traffic you get, where you rank, or who links to you — none of that is visible from outside, so none of it is guessed at here. A check that needed <code>robots.txt</code> and could not read it is reported as <em>could not be checked</em>, which is not the same as a pass.</p>
  <p>It reads one page. Do the home page, a product page and a service page: they fail in different ways.</p>

  <h2>Why a shop is giving this away</h2>
  <p>Because this shop is the demonstration. The pages you are on, the Google and OpenAI feeds, the <a href="llms.txt">facts file for assistants</a> and the <code>/.well-known</code> profile were built to be read by all three of those readers, and this is the same engine checking its own work. If a rule here is wrong, it is wrong about us first.</p>
</div>
<script>${AUDIT_JS}</script>`;

  await writeFile(
    path.join(OUT, "audit.html"),
    renderPage({
      title: `Check a page for SEO, AEO and GEO — ${BRAND.name}`,
      description:
        "Paste any address: see what a search engine, an answer engine and a generative engine each get from it — titles, markup, robots.txt and sources.",
      canonical: `${SHOP_URL}/audit.html`,
      body: auditBody,
      nav: navFor(groups),
      jsonLd: [
        organisation(),
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is the difference between SEO, AEO and GEO?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "SEO is being found by a search engine: titles, headings, canonical addresses, sitemaps and crawlable HTML. AEO is being chosen as the answer: question-shaped headings, an answer in the first paragraph, a visible date, a named author and cited sources. GEO is being named by a generative engine: server-rendered text, AI crawlers allowed in robots.txt, and a described business entity.",
              },
            },
            {
              "@type": "Question",
              name: "Does this checker store the pages it reads?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. The page is fetched, judged and discarded in one request. Nothing is written to a database and no account is needed.",
              },
            },
            {
              "@type": "Question",
              name: "Can it tell me how much traffic a site gets?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "No. Traffic, rankings and backlinks are not visible from outside a site, so this checker does not guess at them. It reports only what the served bytes say, and marks anything it could not read as unchecked rather than passed.",
              },
            },
          ],
        },
      ],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: `${SHOP_URL}/audit.html`, priority: "0.6" });

  /* -------------------------------------------------------------- pages */
  const policyBody = (title: string, lede: string, sections: { heading: string; body: string[] }[]) => `
${breadcrumbs([{ label: "Home", href: "../index.html" }, { label: title }])}
<div class="wrap" style="padding-top:1rem;max-width:52rem">
  <h1>${escapeHtml(title)}</h1>
  <p style="color:var(--ink-2)">${escapeHtml(lede)}</p>
  ${sections
    .map(
      (section) => `<h2 style="font-size:1.25rem;margin-top:1.6rem">${escapeHtml(section.heading)}</h2>${section.body
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join("")}`
    )
    .join("\n  ")}
  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>`;

  /* ---------------------------------------------------------------- legal */

  /* Four pages the shop cannot legally run without, written from what this code
     actually does rather than from a template: the basket is localStorage, there
     is no account, no cookie is set by these pages, and the payment is Stripe's.

     The temptation with legal copy is to say "we may share your data with trusted
     partners" and mean nothing by it. Every sentence here names a real thing —
     the key in the browser, the field on the payment page, the statutory right —
     so that if the shop ever changes, the page it contradicts is obvious. */

  const legalPages: { slug: string; title: string; description: string; lede: string; sections: { heading: string; body: string[] }[] }[] = [
    /* The page a distributor asks for and almost never gets: what this shop will
       and will not do with a supplier's brand, in the shop's own words, dated. It
       is deliberately narrower than a marketing page — each commitment is one a
       customer or a supplier could check against a listing, and the ones this shop
       cannot promise are named as not promised rather than quietly dropped. */
    {
      slug: "supplier-commitments",
      title: "Supplier commitments",
      description: `How ${BRAND.name} uses a supplier's brand, name and photographs: the four commitments, in plain words, dated.`,
      lede: "Four commitments about how this shop uses a supplier's brand, name and photographs — written down because a sentence in an email is worth less than a page a listing can be pointed at.",
      sections: [
        {
          heading: "Who this applies to",
          body: [
            `This page applies to every product ${BRAND.name} sells that is made or supplied by somebody else, whether it was bought for stock or shipped directly from the supplier. It is the shop's commitment, not the supplier's, and it does not replace their terms — where the two differ, the supplier's terms win and this page is wrong and should be corrected.`,
            `It was last reviewed on ${UPDATED}. It is dated because a commitment without a date is an opinion.`,
          ],
        },
        {
          heading: "1. Not on Amazon",
          body: [
            "This shop does not list supplier products on Amazon, and does not authorise anybody else to list them on Amazon on its behalf.",
            "If a listing that looks like this shop's appears there, it is not this shop's, and the finder is asked to report it to the address below so it can be disputed.",
          ],
        },
        {
          heading: "2. The brand belongs on our own site and in person",
          body: [
            "A supplier's name, logo and photographs are used on this shop's own pages, in its own product listings, and in physical retail where the shop is selling in person. They are not used to decorate anything unrelated to that supplier's products.",
            "Product photographs are the supplier's. Where this shop has taken its own, it says so on the product page.",
          ],
        },
        {
          heading: "3. Marketplaces are white-label",
          body: [
            "Where this shop sells through a third-party marketplace, the listing is presented under this shop's own name. The supplier's brand is not used to win the listing, and their photographs are not the listing's only picture.",
            "No marketplace listing is created for a product whose terms forbid it, whatever the commercial temptation — the terms are the constraint, and this page is where that is recorded.",
          ],
        },
        {
          heading: "4. No paid search on someone else's name",
          body: [
            "This shop does not bid on a supplier's brand names in any paid search system, and does not buy placements on price-comparison services that use those names to sell the click.",
            "Ordinary editorial mentions are not paid search: writing about a product, linking to it, and being found for it are what a shop is for. What is ruled out is paying to appear in front of somebody who typed the supplier's name looking for the supplier.",
          ],
        },
        {
          heading: "What this page does not promise",
          body: [
            "It does not promise exclusivity, a price, a delivery time, or that a product will stay in stock — those are commercial matters settled with the supplier in writing.",
            "It does not claim a trade account that does not exist yet. Where the shop is supplied directly and where it buys through a wholesaler is a fact about each product, and saying otherwise here would be the kind of claim this page exists to avoid.",
          ],
        },
        {
          heading: "How to check, or complain",
          body: [
            `Write to ${BRAND.email} with the page or listing you are looking at. A complaint about a brand being used wrongly is answered within two working days, with what was found — including when what was found is that this page was not followed.`,
          ],
        },
      ],
    },
    {
      slug: "privacy",
      title: "Privacy notice",
      description: `What ${BRAND.name} collects, why, how long it keeps it, and how to have it deleted.`,
      lede: "This shop collects as little as it can and says exactly what that is. If a sentence here does not match what the site does, the sentence is wrong and the site is the truth.",
      sections: [
        {
          heading: "What is collected, and where it lives",
          body: [
            `A basket is kept in your own browser under the key "hearth-grain-basket". It never reaches a server: close the tab and it is still there, clear your site data and it is gone. There is no account, no login and no profile.`,
            "Your name, delivery address and email are typed on Stripe's payment page, not on this site. They go to Stripe, who process the payment, and to the shop only as part of the order when selling is switched on.",
            "Page views are counted, not people. One number per page per day is added to when a page loads — no cookie, no identifier, no address and no browser details kept — and the search box is counted as a page, never with what was typed into it. A reader whose browser asks not to be tracked is not counted at all. That is why there is no consent banner: there is nothing here to consent to.",
            `Email sent to ${BRAND.email} is kept in the inbox it arrives in for as long as the question takes to answer, and then as long as tax law requires on a sale.`,
          ],
        },
        {
          heading: "What is not collected",
          body: [
            "No analytics, no advertising pixels, no session recording, no heat maps, no fingerprinting. The pages set no cookie of their own and make no request to a third party except the fonts and images served from this domain.",
            "No special-category data, no date of birth, no payment card details: card numbers are entered on Stripe's page and never touch this server, which is why the shop can say it has never seen one.",
          ],
        },
        {
          heading: "Your rights",
          body: [
            "Under the UK GDPR you can ask for a copy of what is held about you, ask for it to be corrected, or ask for it to be deleted. Write to " +
              BRAND.email +
              " and the answer will say what was found, or that nothing was.",
            "If you are not satisfied with the answer you can complain to the Information Commissioner's Office — the ICO, at ico.org.uk. A complaint to them costs nothing and does not need a solicitor.",
          ],
        },
        {
          heading: "Who else is involved",
          body: [
            "Stripe processes payments and is the only processor this shop needs. Their privacy notice explains what they keep and for how long; the shop cannot see a card number and does not store one.",
            "The site is hosted on Vercel, which keeps standard server logs (address, time, page) for security and to run the service. Those logs are the host's, not a marketing list, and are not used to build a profile of you.",
          ],
        },
      ],
    },
    {
      slug: "terms",
      title: "Terms of sale",
      description: `The terms that apply when you buy from ${BRAND.name}: price, delivery, cancellation, returns and liability.`,
      lede: "Plain terms, in the order they matter: who you are buying from, what you pay, when it arrives, and what happens if you change your mind or something is wrong.",
      sections: [
        {
          heading: "Who you are buying from",
          body: sellerSection(),
        },
        {
          heading: "Price and payment",
          body: [
            `Every price on this site includes VAT at 20%. The price shown on the product page is the price in the basket, and the basket is the price at checkout — if those three ever disagree the shop has a fault and the lowest of them is what you pay.`,
            `Standard delivery is ${format(money(BRAND.delivery.standard, "GBP"))} and free on orders over ${format(money(BRAND.delivery.freeOver, "GBP"))}; it is added in the basket before you pay, never afterwards.`,
            "Payment is taken by Stripe at the moment the order is placed. The shop never sees or stores card details.",
          ],
        },
        {
          heading: "Delivery",
          body: [
            `Orders placed before ${BRAND.delivery.cutOff} on a working day are dispatched the same day; anything later goes the next working day. Standard delivery takes ${BRAND.delivery.standardDays[0]}–${BRAND.delivery.standardDays[1]} working days from dispatch.`,
            "Dispatch times are the shop's promise; the carrier's transit time is theirs. If a parcel is late, write to " +
              BRAND.email +
              " and the shop will chase it rather than asking you to.",
          ],
        },
        {
          heading: "Changing your mind",
          body: [
            `You have 14 days from delivery to cancel for any reason, under the Consumer Contracts Regulations 2013. Tell the shop in writing — an email is enough — and send the item back within 14 days of telling them.`,
            `Returns are free for ${BRAND.returns.days} days and the label is in the box. Refunds are paid within 14 days of the goods arriving back, to the card used.`,
            "Two honest exceptions: perishable goods, and anything cut or personalised to your order, cannot be returned unless it is faulty. Nothing on this site is personalised today.",
          ],
        },
        {
          heading: "If something is wrong",
          body: [
            "Goods must be as described, of satisfactory quality and fit for purpose under the Consumer Rights Act 2015. If they are not, the shop will repair, replace or refund — your choice, and the law's.",
            "Report a fault to " +
              BRAND.email +
              " with the order reference and a photograph. A fault reported within 30 days is treated as having been there from the start.",
          ],
        },
        {
          heading: "Liability, and what these terms do not change",
          body: [
            "Nothing here limits liability for death or personal injury caused by negligence, for fraud, or for anything else the law does not allow to be limited. Those rights exist whatever this page says.",
            "Beyond that, liability is limited to the price of the goods in the order concerned. The shop is not liable for loss that was not foreseeable when the order was placed.",
            "These terms are governed by the law of England and Wales, and the courts of England and Wales have jurisdiction.",
          ],
        },
      ],
    },
    {
      slug: "cookies",
      title: "Cookies",
      description: "Which cookies this shop sets (none of its own), what it keeps in your browser instead, and how to remove it.",
      lede: "This shop sets no cookies of its own — not one. What it keeps instead is a basket in your browser's local storage, which is not a cookie and is not sent anywhere.",
      sections: [
        {
          heading: "What is stored, and under what name",
          body: [
            `Local storage, key "hearth-grain-basket": the products in your basket and how many. Readable only by this site, never sent to a server, no expiry — it stays until you clear it.`,
            "No preference cookies, no session cookie, no consent cookie, no analytics cookie, no advertising cookie. The page counter in the privacy notice sends one number and sets nothing on your device — the same sentence it has always made, now with the counting named.",
            "There is nothing here to consent to, which is why there is no banner asking for consent it would not use.",
          ],
        },
        {
          heading: "Third parties",
          body: [
            "When you press pay, you are on Stripe's page and Stripe's cookies apply — they use them to process the payment and to detect fraud. Their cookie notice explains them; this page cannot.",
            "Embedded video, maps, chat widgets and social buttons all set cookies. This shop has none of them, deliberately: each one would be a reason to need a banner.",
          ],
        },
        {
          heading: "How to remove it",
          body: [
            "Clear the site's data in your browser (Settings → Privacy → Cookies and site data → this site). The basket disappears with it, which is the whole of what is stored.",
            "Private or incognito windows keep the basket until the window closes and then drop it.",
          ],
        },
      ],
    },
    {
      slug: "accessibility",
      title: "Accessibility",
      description: `How ${BRAND.name} is built for keyboard, screen reader and zoom, what has been tested, and what has not.`,
      lede: "An honest statement: what has been done, what has been checked, and what nobody has checked yet. The last list is the short one that matters.",
      sections: [
        {
          heading: "What the pages do",
          body: [
            "Every page has one h1, labelled form fields, a skip link to the main content, a visible focus ring on every control, and touch targets of at least 44px on a phone.",
            "Colour contrast is at least 4.5:1 for body text and 3:1 for large text and interface borders. Nothing on the shop depends on colour alone: a sold-out product says so in words as well as in grey.",
            "The basket is a native <dialog>, so the keyboard, Escape and focus handling are the browser's rather than a script's. The site works with JavaScript disabled for reading — the basket is the one thing that needs it, and the basket says so.",
            "Text reflows at 320px wide and to 200% zoom without horizontal scrolling, and the pages honour prefers-reduced-motion by turning off the transitions.",
          ],
        },
        {
          heading: "What has been checked",
          body: [
            "Automated checks run in the build: heading order, image alt text, form labels, and a link check that follows every internal link on the 404 page. The basket, the search and the keyboard path are covered by tests in this repository.",
          ],
        },
        {
          heading: "What has not been checked, yet",
          body: [
            "No screen reader has been used with this shop — not VoiceOver, not NVDA, not TalkBack. That is the largest gap and it is stated here rather than glossed over.",
            "No manual audit against WCAG 2.2 AA has been done, and nothing has been run on a real iPhone or Android device, only in a desktop browser at phone widths.",
            `If something is hard to use, write to ${BRAND.email} with the page and what happened. Accessibility faults are treated as bugs, not as feature requests.`,
          ],
        },
        {
          heading: "If the shop cannot be used",
          body: [
            `Order by email instead: ${BRAND.email}, with the product names and a delivery address. The same prices, the same returns, the same 14-day right to cancel — the page is a convenience, not a condition of buying.`,
          ],
        },
      ],
    },
  ];

  for (const page of legalPages) {
    await writeFile(
      path.join(OUT, "pages", `${page.slug}.html`),
      renderPage({
        depth: 1,
        title: `${page.title} — ${BRAND.name}`,
        description: page.description,
        canonical: `${SHOP_URL}/pages/${page.slug}.html`,
        body: policyBody(page.title, page.lede, page.sections),
        nav: navFor(groups),
        jsonLd: [organisation()],
        updated: UPDATED,
      }),
      "utf8"
    );
    pagesWritten.push({ url: abs(`pages/${page.slug}.html`), priority: "0.3" });
  }

  /* Where Stripe sends the customer back to. It has to exist, it has to be a real
     page, and it must not claim to know the order: the function that could tell
     it does not exist yet, and a page that invents a confirmation is worse than
     an honest one. */
  const orderBody = `
<div class="wrap" style="padding-top:1rem;max-width:44rem">
  <h1>Thank you — your payment went through</h1>
  <p style="color:var(--ink-2)">Stripe has taken the payment and emailed the receipt, which is the proof of purchase to keep.</p>
  <h2 style="font-size:1.2rem;margin-top:1.5rem">What happens now</h2>
  <ul style="color:var(--ink-2);line-height:1.6">
    <li>Orders placed before ${escapeHtml(BRAND.delivery.cutOff)} on a working day are dispatched the same day.</li>
    <li>Standard delivery is ${escapeHtml(format(money(BRAND.delivery.standard, "GBP")))} and takes ${BRAND.delivery.standardDays[0]}–${BRAND.delivery.standardDays[1]} working days; it is free over ${escapeHtml(format(money(BRAND.delivery.freeOver, "GBP")))}.</li>
    <li>Returns are free for ${BRAND.returns.days} days, with the label in the box.</li>
  </ul>
  <h2 style="font-size:1.2rem;margin-top:1.5rem">What is not automatic yet</h2>
  <p style="color:var(--ink-2)">This demonstration shop does not send its own order email or update stock: both are on the list in
  <code>docs/not-yet-done-2026-11-20.md</code>. Stripe's receipt is the confirmation; the order itself is in the Stripe dashboard.</p>
  <p><a class="btn" href="../shop.html">Back to the shop</a> · <a href="contact.html">Something wrong? Tell us</a></p>
  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>`;



  for (const guide of GUIDES) {
    const featured = guide.productIds
      .map((id) => products.find((product) => product.id === id))
      .filter((product): product is Product => Boolean(product));
    const relatedGuides = guide.related
      .map((slug) => guideBySlug.get(slug))
      .filter((entry): entry is Guide => Boolean(entry));

    const body = `
${breadcrumbs([
  { label: "Home", href: "../index.html" },
  { label: "Guides", href: "../guides/index.html" },
  { label: guide.question },
])}
<div class="wrap" style="padding-top:1rem;max-width:52rem">
  <p style="font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:.3rem">Advice, not a sales page</p>
  <h1>${escapeHtml(guide.question)}</h1>
  <p style="font-size:1.08rem;color:var(--ink-2)">${escapeHtml(guide.answer)}</p>
  <p style="font-size:.8rem;color:var(--muted);margin:.4rem 0 1.2rem">Checked ${escapeHtml(formatDate(guide.checked))} · ${guide.sources.length === 1 ? "one source" : `${guide.sources.length} sources`}, named at the bottom of the page</p>
  ${guide.sections
    .map(
      (section) =>
        `<h2 style="font-size:1.25rem;margin-top:1.8rem">${escapeHtml(section.heading)}</h2>${section.paras
          .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
          .join("")}`,
    )
    .join("\n  ")}
  ${
    guide.table
      ? `<h2 style="font-size:1.25rem;margin-top:1.8rem">${escapeHtml(guide.table.caption)}</h2>
  ${comparisonTable({
    caption: guide.table.caption,
    head: guide.table.head,
    rows: guide.table.rows,
  })}`
      : ""
  }
  <h2 style="font-size:1.25rem;margin-top:1.8rem">Where these numbers come from</h2>
  <p style="color:var(--ink-2)">Every claim above that is not about our own products is attributed here, and named in the sentence that makes it — so somebody who stops reading at the third paragraph has still seen who said it.</p>
  <ol style="font-size:.92rem;line-height:1.6;padding-left:1.2rem">
    ${guide.sources
      .map(
        (source) =>
          `<li style="margin-bottom:.5rem">${escapeHtml(source.claim)}<br><a href="${escapeHtml(source.url)}" rel="noopener">${escapeHtml(source.publisher)}</a></li>`,
      )
      .join("\n    ")}
  </ol>
  <h2 style="font-size:1.25rem;margin-top:1.8rem">Questions people ask after reading this</h2>
  <div class="accordion">
    ${guide.faqs
      .map(
        (faq) =>
          `<details><summary>${escapeHtml(faq.q)}</summary><div class="inner"><p>${escapeHtml(faq.a)}</p></div></details>`,
      )
      .join("\n    ")}
  </div>
  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>
<section class="band">
  <div class="wrap">
    ${sectionHead("What this looks like in practice", "Chosen because they answer the question, not because they are on offer.")}
    <div class="grid-products">
      ${featured.map((product) => productCard(product, { href: `../product/${product.slug}.html`, imageBase: "../" })).join("\n      ")}
    </div>
  </div>
</section>
${
  relatedGuides.length
    ? `<section class="band"><div class="wrap">
  ${sectionHead("Also worth knowing", "Two more questions this shop gets asked.")}
  <ul>
    ${relatedGuides
      .map((entry) => `<li><a href="${entry.slug}.html">${escapeHtml(entry.question)}</a></li>`)
      .join("\n    ")}
  </ul>
</div></section>`
    : ""
}`;

    await writeFile(
      path.join(OUT, "guides", `${guide.slug}.html`),
      renderPage({
        depth: 1,
        title: `${guide.question} — ${BRAND.name}`,
        description: guide.answer.slice(0, 155),
        canonical: abs(`guides/${guide.slug}.html`),
        body,
        nav: navFor(groups),
        jsonLd: [
          organisation(),
          faqJsonLd(guide.faqs.map((faq) => ({ question: faq.q, answer: faq.a }))),
          articleJsonLd({
            headline: guide.question,
            description: guide.answer,
            url: abs(`guides/${guide.slug}.html`),
            datePublished: guide.checked,
            dateModified: guide.checked,
            authorName: BRAND.name,
            authorUrl: SHOP_URL,
            citations: guide.sources.map((source) => source.url),
          }),
          breadcrumbJsonLd([
            { name: "Home", url: `${SHOP_URL}/` },
            { name: "Guides", url: abs("guides/index.html") },
            { name: guide.question, url: abs(`guides/${guide.slug}.html`) },
          ]),
          ...(featured.length ? [itemList(featured, guide.question)] : []),
        ],
        updated: UPDATED,
      }),
      "utf8"
    );
    pagesWritten.push({ url: abs(`guides/${guide.slug}.html`), priority: "0.6", lastmod: guide.checked });
  }

  /* The hub: one page that lists every guide, so the spokes have a parent. */
  const guidesIndexBody = `
${breadcrumbs([{ label: "Home", href: "../index.html" }, { label: "Guides" }])}
<div class="wrap" style="padding-top:1rem;max-width:52rem">
  <h1>Guides</h1>
  <p style="font-size:1.05rem;color:var(--ink-2)">The questions that come before the question of what to buy. Five answers, written from what these products actually do — measurements from the supplier file, prices from the catalogue, and the limits said out loud.</p>
  ${GUIDES.map(
    (guide) => `<h2 style="font-size:1.15rem;margin-top:1.6rem"><a href="${guide.slug}.html">${escapeHtml(guide.question)}</a></h2>
  <p>${escapeHtml(guide.answer.split(".")[0])}.</p>`
  ).join("\n  ")}
  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>`;

  await writeFile(
    path.join(OUT, "guides", "index.html"),
    renderPage({
      depth: 1,
      title: `Guides — ${BRAND.name}`,
      description: "Practical answers to the questions people ask before they buy: storing firewood, rented kitchens, gifts under £50, small gardens, hot bedrooms.",
      canonical: abs("guides/index.html"),
      body: guidesIndexBody,
      nav: navFor(groups),
      jsonLd: [
        organisation(),
        breadcrumbJsonLd([
          { name: "Home", url: `${SHOP_URL}/` },
          { name: "Guides", url: abs("guides/index.html") },
        ]),
      ],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("guides/index.html"), priority: "0.6" });


  await writeFile(
    path.join(OUT, "pages", "order-complete.html"),
    renderPage({
      depth: 1,
      title: titleFor({ department: "Order complete" }),
      description: "Your payment went through. What happens next, and what this demonstration shop does not do yet.",
      canonical: `${SHOP_URL}/pages/order-complete.html`,
      body: orderBody,
      nav: navFor(groups, "pages/order-complete.html"),
      jsonLd: [organisation()],
      updated: UPDATED,
      robots: "noindex,follow",
    }),
    "utf8"
  );

  await writeFile(
    path.join(OUT, "pages", "delivery-returns.html"),
    renderPage({
      depth: 1,
      title: titleFor({ department: "Delivery & returns" }),
      description: `Delivery is ${format(money(BRAND.delivery.standard, "GBP"))} and free over ${format(
        money(BRAND.delivery.freeOver, "GBP")
      )}; returns are free for ${BRAND.returns.days} days.`,
      canonical: `${SHOP_URL}/pages/delivery-returns.html`,
      body: policyBody("Delivery & returns", "The costs are on this page and on the product page, before you pay — not at the last step of a checkout.", [
        {
          heading: "Delivery",
          body: [
            `Standard delivery is ${format(money(BRAND.delivery.standard, "GBP"))} and free on orders over ${format(
              money(BRAND.delivery.freeOver, "GBP")
            )}. Orders placed before ${BRAND.delivery.cutOff} on a working day are dispatched the same day.`,
            `Standard delivery takes ${BRAND.delivery.standardDays[0]}–${BRAND.delivery.standardDays[1]} working days. Next-day is ${format(
              money(BRAND.delivery.express, "GBP")
            )} where the item's size and the carrier allow it.`,
            "Everything is dispatched from UK warehouses. If a line is out of stock, the product page says so rather than taking an order it cannot fill.",
          ],
        },
        {
          heading: "Returns",
          body: [
            BRAND.returns.summary,
            "The label is in the box. Refunds go back to the card you paid with, usually within three working days of the parcel reaching the warehouse.",
            "Faulty goods are collected and replaced at our cost. If something arrives damaged, send a photograph and the order number — no form-filling.",
          ],
        },
        {
          heading: "A basket is a parcel, not a list of items",
          body: parcelSection(imported.products),
        },
        {
          heading: "If the price looks wrong",
          body: [
            "Prices come from a supplier file and are checked at build time. If a price is obviously wrong when you order, we will tell you before taking payment rather than shipping something and invoicing the difference.",
          ],
        },
      ]),
      nav: navFor(groups, "pages/delivery-returns.html"),
      jsonLd: [organisation()],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("pages/delivery-returns.html"), priority: "0.5" });

  /* Where it ships from.

     A shop that buys from more than one country is selling four different
     promises, and the difference is not a footnote — it is customs, a delivery
     window and a returns address. So the page names them, keeps the unconfirmed
     partners visibly unconfirmed, and says what this shop does *not* do. */
  const laneSection = (id: LaneId) => {
    const lane = laneById(id);
    const stocked = STOCKED_LANES.includes(id);
    const quote = importChargesFor(id, IMPORT_THRESHOLD_MINOR);
    return `<h2 style="font-size:1.3rem;margin-top:2rem">${escapeHtml(lane.label)}</h2>
  <p style="color:var(--ink-2)">${escapeHtml(
    stocked
      ? "This is where every line currently in the shop comes from."
      : "Not stocked today. This lane is here because a supplier in it is a real option, and a customer deserves to see the difference before the shop sells them anything from it."
  )}</p>
  ${factsTable([
    { label: "Leaves from", value: lane.shipsFrom },
    { label: "Delivery", value: `${deliveryPromise(id)} once dispatched` },
    { label: "Dispatched by", value: lane.dispatchedBy },
    { label: "Customs", value: lane.customs },
    { label: "If it goes wrong", value: lane.returnsTo },
    { label: "What this lane cannot promise", value: lane.cannotPromise },
    { label: "At the £135 threshold", value: quote.headline },
  ])}`;
  };

  const partnerTable = (id: LaneId) => {
    const rows = partnersIn(id);
    if (!rows.length) return "";
    return `<table class="facts">
    <caption>Warehouses and agents in the ${escapeHtml(id.toUpperCase())} lane</caption>
    <thead><tr><th scope="col">Who</th><th scope="col">What they hold</th><th scope="col">Where</th><th scope="col">What we would use them for</th><th scope="col">Source</th></tr></thead>
    <tbody>
      ${rows
        .map(
          (partner) => `<tr>
        <td><a href="${escapeHtml(partner.url)}" rel="noopener noreferrer">${escapeHtml(partner.name)}</a></td>
        <td>${escapeHtml(partner.holds)}</td>
        <td>${escapeHtml(partner.where)}</td>
        <td>${escapeHtml(partner.use)}</td>
        <td>${escapeHtml(partner.verified === "own-site" ? "their own page" : "not re-checked")}</td>
      </tr>`
        )
        .join("\n      ")}
    </tbody>
  </table>`;
  };

  const whereItShipsBody = `
${breadcrumbs([{ label: "Home", href: "../index.html" }, { label: "Where it ships from" }])}
<div class="wrap" style="padding-top:1rem;max-width:58rem">
  <h1>Where it ships from</h1>
  <p class="lede" style="color:var(--ink-2)">
    Every line in this shop leaves a warehouse in a named country, and there are only four
    countries a parcel can leave from that change what happens to it: the UK, the EU, the US
    and China. They differ in four ways that matter — how long it takes, whether it crosses a
    customs border, whether duty is owed on arrival, and where a return goes. This page is the
    whole of that difference, written down before anybody buys.
  </p>
  <p>
    Right now every product in the shop is UK stock. The other lanes are listed because
    suppliers in them are real options we are working through, and because a shop that hides
    them until the day it uses them is a shop that will surprise somebody at the door.
  </p>

  ${LANES.map((lane) => laneSection(lane.id)).join("\n  ")}

  <h2 style="font-size:1.3rem;margin-top:2.5rem">Why £135 is the number that matters</h2>
  <p>
    £${(IMPORT_THRESHOLD_MINOR / 100).toFixed(0)} is the consignment value at which a parcel
    arriving from outside the UK stops being a simple sale and becomes an import. Below it, the
    marketplace or the seller has to charge UK VAT at the point of sale and there is no duty, so
    the price on the page is the price. At or above it, import VAT of 20% and duty at the
    commodity rate (0–12%) become payable, and the carrier adds a handling fee of roughly
    £8–£12 — collected before the parcel is released.
  </p>
  <p>
    That is a bad surprise to give somebody, and it is why this shop prices the whole consignment
    rather than each item: one £90 chair is under the threshold, two of them in one order are
    over it. Where a line could cross a border, the product page says so before the basket, not
    after.
  </p>
  <p>
    It is also a moving number. The duty relief on consignments under £135 is being removed by
    October 2028 (HMRC, 13 July 2026), which makes buying from further away slightly worse every
    year and buying from a UK warehouse slightly better. This shop is built for the direction of
    travel.
  </p>

  <h2 style="font-size:1.3rem;margin-top:2.5rem">The warehouses and agents, by lane</h2>
  <p style="color:var(--ink-2)">
    Only the entries marked <em>their own page</em> were read off the partner's own site for
    this build, with the URL beside them. Everything marked <em>not re-checked</em> came from
    our supplier notes and has not been re-confirmed — and it says so, because a list that
    cannot tell the difference between checked and remembered is wrong within a month.
  </p>
  ${LANES.map(
    (lane) => `<h3 style="font-size:1.05rem;margin-top:1.6rem">${escapeHtml(lane.id.toUpperCase())}</h3>
  ${partnerTable(lane.id)}`
  ).join("\n  ")}

  <h2 style="font-size:1.3rem;margin-top:2.5rem">What this shop will not do</h2>
  <ul>
    <li><strong>Sell a Chinese parcel as UK stock.</strong> If a line ships from China, the product page says China, the delivery window says ten to twenty working days, and the import charges are stated before payment.</li>
    <li><strong>Buy retail to fill an order.</strong> Ordering from a marketplace after a customer buys is banned on eBay and Amazon, and it puts somebody else's invoice in the box. We buy trade, or we do not buy.</li>
    <li><strong>Promise a date customs can overrule.</strong> The windows above are dispatch-to-door on a good week. A customs query adds days nobody controls, and pretending otherwise is how shops end up apologising for something they could have said on the product page.</li>
    <li><strong>List a lane we have no partner in.</strong> A lane appears here when there is a supplier, a feed and a returns address — not when there is a plan.</li>
  </ul>

  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>`;

  await writeFile(
    path.join(OUT, "pages", "where-it-ships-from.html"),
    renderPage({
      depth: 1,
      title: `Where it ships from — ${BRAND.name}`,
      description:
        "Every line in this shop ships from a named country. The UK, EU, US and Chinese lanes, what each means for delivery, duty and returns, and the warehouses behind them.",
      canonical: `${SHOP_URL}/pages/where-it-ships-from.html`,
      body: whereItShipsBody,
      nav: navFor(groups, "pages/where-it-ships-from.html"),
      jsonLd: [
        organisation(),
        breadcrumbJsonLd([
          { name: "Home", url: `${SHOP_URL}/` },
          { name: "Where it ships from", url: abs("pages/where-it-ships-from.html") },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: LANES.map((lane) => ({
            "@type": "Question",
            name: `Where does the ${lane.id.toUpperCase()} lane ship from, and how long does it take?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${lane.shipsFrom}. ${deliveryPromise(lane.id)} once dispatched. ${lane.customs} ${lane.cannotPromise}`,
            },
          })),
        },
      ],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("pages/where-it-ships-from.html"), priority: "0.5" });

  /* The pre-contract facts for a line that crosses a border.
   *
   * A UK distance seller has to answer five questions before money changes
   * hands — who it is, what is included, when it arrives, who pays the postage,
   * and how to cancel. Where the parcel comes from outside the UK there is a
   * sixth: who the importer is, and who pays the border. This is the page a
   * customer reads before paying, and every sentence on it is computed from
   * something the shop already knows: the lanes, the seller, the return terms. */
  const stockedLaneWords = [...new Set(imported.products.map((product) => originOf(product)))].map((lane) => laneById(lane));
  const importPage = policyBody(
    "Buying from abroad",
    "If a line ships from outside the UK, six things have to be true before you pay. This page is all six, and it is written from what the shop actually does rather than from a template.",
    [
      {
        heading: "Who you are buying from, and who imports it",
        body: [
          ...sellerSection(),
          stockedLaneWords.every((lane) => lane.id === "uk")
            ? "Every line in the shop is UK stock today, so there is no import for you to worry about. The rule below is what happens the day a line arrives from elsewhere, and the product page will say so on that day."
            : `Where a line ships from outside the UK, the importer of record is the seller above: that is the name on the customs entry, and the name a carrier will ask for if a parcel is queried.`,
        ],
      },
      {
        heading: "What the price includes",
        body: [
          `Every price on the product page includes VAT at 20%. Delivery is ${format(
            money(BRAND.delivery.standard, "GBP")
          )} and free over ${format(money(BRAND.delivery.freeOver, "GBP"))}, added in the basket before you pay.`,
          `A parcel from abroad worth less than ${format(money(IMPORT_THRESHOLD_MINOR, "GBP"))} is a simple sale: UK VAT is charged at the point of sale and there is no duty. At or over that figure — on the whole consignment, not per item — the parcel is an import, and import VAT, duty and a handling fee are collected before delivery unless they are paid in advance. The delivery page sets out the arithmetic; this page states the fact, which is that nothing on the product page hides it.`,
          `If a price is wrong at the moment you order, the shop tells you before taking payment rather than shipping and invoicing the difference.`,
        ],
      },
      {
        heading: "When it arrives",
        body: [
          `From a UK warehouse: ${BRAND.delivery.standardDays[0]}–${BRAND.delivery.standardDays[1]} working days, dispatched the same day if ordered before ${BRAND.delivery.cutOff}.`,
          ...stockedLaneWords
            .filter((lane) => lane.id !== "uk")
            .map((lane) => `From ${lane.shipsFrom.toLowerCase()}: ${deliveryPromise(lane.id)} once dispatched, and a customs query adds days nobody controls.`),
          "A basket with lines from more than one warehouse is more than one parcel, and the slowest one decides when the order is complete — which is why the basket is grouped by warehouse rather than totalled as one thing.",
        ],
      },
      {
        heading: "Who pays the postage",
        body: [
          `Outward: ${format(money(BRAND.delivery.standard, "GBP"))}, or free over ${format(money(BRAND.delivery.freeOver, "GBP"))}.`,
          BRAND.returns.free
            ? `Back to us: free. A label is in the box and the return is free for ${BRAND.returns.days} days, including on a change of mind — the statutory minimum is 14, and this is longer on purpose.`
            : `Back to us: a label is in the box for ${BRAND.returns.days} days; carriage is charged at cost and never marked up.`,
          "On an imported line the parcel has to travel back across the border. The shop pays that carriage on anything faulty or not as described, and says so plainly: a right of return that costs the customer a courier is not the right the law gives them.",
          "Duty and import VAT already paid are not refunded to the shop by HMRC on a return, which is why the estimate is quoted before you buy rather than discovered afterwards.",
        ],
      },
      {
        heading: "If you change your mind",
        body: [
          "You have 14 days from delivery to cancel for any reason under the Consumer Contracts Regulations 2013, and 14 days after that to send it back. An email is enough — no form, no reason required.",
          "Refunds go to the card you paid with, within 14 days of the goods arriving back. The outbound delivery cost is refunded with it; the return carriage is not, unless the item was faulty.",
          "Two honest exceptions: perishable goods, and anything cut or personalised to order. Nothing on this site is personalised today.",
        ],
      },
      {
        heading: "If something is wrong",
        body: [
          "Goods must be as described, of satisfactory quality and fit for purpose under the Consumer Rights Act 2015: repair, replace or refund, your choice and the law's.",
          `Report it to ${BRAND.email} with the order reference and a photograph. A fault reported within 30 days is treated as having been there from the start, and a faulty import is collected at the shop's cost wherever it came from.`,
        ],
      },
      {
        heading: "If you are not happy with the answer",
        body: [
          `Write to ${BRAND.email} first: a person answers, and the aim is to fix the thing rather than the complaint.`,
          "If that does not settle it, the Citizens Advice consumer service can advise you and will tell you which redress scheme applies. This shop is not a member of an alternative dispute resolution scheme, which is stated here rather than left for you to discover — membership is voluntary for a trader of this size, and pretending otherwise would be worse than the gap.",
        ],
      },
    ]
  );

  await writeFile(
    path.join(OUT, "pages", "imports.html"),
    renderPage({
      depth: 1,
      title: `Buying from abroad — ${BRAND.name}`,
      description:
        "Who imports a parcel from outside the UK, what the price includes, when it arrives, who pays the postage and how to cancel — the six facts a customer is owed before paying.",
      canonical: `${SHOP_URL}/pages/imports.html`,
      body: importPage,
      nav: navFor(groups, "pages/imports.html"),
      jsonLd: [
        organisation(),
        breadcrumbJsonLd([
          { name: "Home", url: `${SHOP_URL}/` },
          { name: "Buying from abroad", url: abs("pages/imports.html") },
        ]),
        faqJsonLd([
          {
            question: "Who is the importer if my parcel comes from outside the UK?",
            answer: `The seller. ${seller.tradingName} is the importer of record on the customs entry, and the name a carrier will ask for if the parcel is queried.`,
          },
          {
            question: "Do I pay duty or import VAT on delivery?",
            answer: `Only if the consignment is worth ${format(money(IMPORT_THRESHOLD_MINOR, "GBP"))} or more. Below that the price on the page is the price; at or above it, import VAT, duty and handling are collected before delivery unless they are paid in advance.`,
          },
          {
            question: "Who pays the postage if I send something back?",
            answer: BRAND.returns.free
              ? `The shop does, for ${BRAND.returns.days} days, and the label is in the box. On a faulty item the shop also pays the return carriage across a border.`
              : `Carriage is charged at cost for ${BRAND.returns.days} days; on a faulty item the shop pays it.`,
          },
        ]),
      ],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("pages/imports.html"), priority: "0.6" });

  await writeFile(
    path.join(OUT, "pages", "about.html"),
    renderPage({
      depth: 1,
      title: titleFor({ department: "Why this shop exists" }),
      description: `How ${BRAND.name} is built: supplier feeds, static pages, real structured data, and the list of things it deliberately does not do yet.`,
      canonical: `${SHOP_URL}/pages/about.html`,
      body: policyBody(
        "Why this shop exists",
        `${BRAND.name} is a build, not a brand: a demonstration of a small shop that does the boring things properly.`,
        [
          {
            heading: "What is real",
            body: [
              "The catalogue, the pricing arithmetic, the structured data, the Merchant feed, the sitemap, the accessibility and performance budgets and the tests are real code, in the repository this page was built from.",
              "Every page is static HTML. Nothing important needs JavaScript: the search page filters a JSON file in your browser, and the basket is kept in local storage on your device.",
            ],
          },
          {
            heading: "What is not real",
            body: [
              BRAND.notice,
              "There is no payment provider connected, no order record, no reviews and no stock reservation. GAPS.md lists all of it in the order it should be built.",
            ],
          },
          {
            heading: "If something goes wrong",
            body: [
              `Email ${BRAND.email} and a person answers. The policy pages say what happens on a late parcel, a damaged item and a change of mind, and the returns window is ${BRAND.returns.days} days rather than the statutory minimum dressed up as generosity.`,
            ],
          },
          {
            heading: "The build",
            body: [
              "A supplier CSV is imported with per-row reporting, validated against a catalogue model, and built into pages with Product, Offer, ReturnPolicy, Breadcrumb, CollectionPage, ItemList, FAQPage, WebSite and OnlineStore structured data.",
              "The same run writes llms.txt and llms-full.txt for answer engines, a Google Merchant feed, products.json for apps, and a sitemap for crawlers.",
            ],
          },
        ]
      ),
      nav: navFor(groups),
      jsonLd: [organisation(), { ...webSite() }],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("pages/about.html"), priority: "0.4" });

  await writeFile(
    path.join(OUT, "pages", "contact.html"),
    renderPage({
      depth: 1,
      title: titleFor({ department: "Contact" }),
      description: `How to reach ${BRAND.name}: email, phone and what happens next.`,
      canonical: `${SHOP_URL}/pages/contact.html`,
      body: policyBody("Contact", "A person reads this, not a ticket robot. Expect a reply the same working day.", [
        {
          heading: "The fastest routes",
          body: [
            `Email ${BRAND.email} for orders, returns and anything about a product. Include the order number if you have one.`,
            `Phone ${BRAND.phone}, Monday to Friday, 9am–5pm UK time.`,
          ],
        },
        {
          heading: "Press and trade",
          body: [`Trade and wholesale enquiries go to the same address with "trade" in the subject line — they are answered by a person who can quote prices.`],
        },
      ]) + `
<h2>Write to us</h2>
<p>Prefer to write it here? The form opens your email app with your message already written out. Nothing is stored by this page, and nothing is sent until you press send in your own email app.</p>
<form data-contact-form method="get" action="contact.html" novalidate>
  <div class="notice" data-contact-errors role="alert" tabindex="-1" hidden></div>
  <p>
    <label for="cf-name">Your name <span aria-hidden="true">(optional)</span></label>
    <input id="cf-name" name="name" type="text" autocomplete="name">
  </p>
  <p>
    <label for="cf-email">Your email</label>
    <input id="cf-email" name="email" type="email" autocomplete="email" required aria-describedby="cf-email-error">
    <span class="field-error" id="cf-email-error" hidden></span>
  </p>
  <p>
    <label for="cf-message">What do you need?</label>
    <textarea id="cf-message" name="message" rows="6" required aria-describedby="cf-message-error"></textarea>
    <span class="field-error" id="cf-message-error" hidden></span>
  </p>
  <p><button class="btn" type="submit">Write the email</button></p>
  <p data-contact-status role="status"></p>
</form>
<script>
(function () {
  var form = document.querySelector("[data-contact-form]");
  if (!form) return;
  var name = document.getElementById("cf-name");
  var email = document.getElementById("cf-email");
  var message = document.getElementById("cf-message");
  var box = form.querySelector("[data-contact-errors]");
  var status = form.querySelector("[data-contact-status]");
  function setError(input, errorId, text) {
    var span = document.getElementById(errorId);
    if (text) {
      input.setAttribute("aria-invalid", "true");
      span.textContent = text;
      span.hidden = false;
      return true;
    }
    input.removeAttribute("aria-invalid");
    span.textContent = "";
    span.hidden = true;
    return false;
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var problems = [];
    var emailBad = setError(email, "cf-email-error", /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.value.trim()) ? "" : "Enter your email address, in the form name@example.co.uk");
    if (emailBad) problems.push({ id: "cf-email", text: "Enter your email address" });
    var messageBad = setError(message, "cf-message-error", message.value.trim().length >= 10 ? "" : "Tell us a little more — at least a sentence about what you need");
    if (messageBad) problems.push({ id: "cf-message", text: "Tell us what you need" });
    if (problems.length) {
      box.hidden = false;
      box.innerHTML = "<strong>There is a problem</strong><ul>" + problems.map(function (problem) {
        return '<li><a href="#' + problem.id + '">' + problem.text + "</a></li>";
      }).join("") + "</ul>";
      box.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function (click) {
          click.preventDefault();
          document.getElementById(link.getAttribute("href").slice(1)).focus();
        });
      });
      box.focus();
      return;
    }
    box.hidden = true;
    var who = name.value.trim();
    var subject = "Enquiry from the website" + (who ? " - " + who : "");
    var body = message.value.trim() + "\\n" + "\\n" + "Reply to: " + email.value.trim() + (who ? "\\n" + "Name: " + who : "");
    status.textContent = "Opening your email app with the message written out. Press send there — nothing was stored on this page.";
    window.location.href = "mailto:${BRAND.email}?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });
})();
</script>
`,

      nav: navFor(groups),
      jsonLd: [organisation()],
      updated: UPDATED,
    }),
    "utf8"
  );
  pagesWritten.push({ url: abs("pages/contact.html"), priority: "0.4" });

  /* --------------------------------------------------------- data files */
  const feedProducts = products.map((product) => ({
    ...product,
    images: product.images.map((image) => ({ url: abs(image.url), alt: image.alt })),
  }));

  const feed = googleFeed(feedProducts, {
    linkBase: SHOP_URL,
    shipping: `GB::Standard delivery:${(BRAND.delivery.standard / 100).toFixed(2)} GBP`,
  });
  await writeFile(path.join(OUT, "google-feed.csv"), feed.csv, "utf8");

  /* The same catalogue, in the shape ChatGPT's Agentic Commerce Protocol wants.
     Separate file on purpose: Merchant Center rejects unknown columns, and the
     two feeds disagree about how to spell a price and an availability. */
  const acp = openaiFeed(feedProducts, {
    linkBase: SHOP_URL,
    sellerName: BRAND.name,
    policies: {
      privacy: abs("pages/privacy.html"),
      terms: abs("pages/terms.html"),
      returns: abs("pages/delivery-returns.html"),
    },
    checkout: false,
  });
  await writeFile(path.join(OUT, "openai-feed.csv"), acp.csv, "utf8");

  /* /.well-known/ucp — the profile Google's Universal Commerce Protocol looks for.
     Nothing here is a claim we cannot honour: the version is the one the cart
     capability needs, the endpoints are ones this deployment really serves, and
     the note says out loud which half depends on the payment provider. */
  const ucp = {
    ucp: { version: "2026-04-08" },
    merchant: {
      name: BRAND.name,
      url: SHOP_URL,
      country: "GB",
      currency: "GBP",
      terms: abs("pages/terms.html"),
      privacy: abs("pages/privacy.html"),
      returns: abs("pages/delivery-returns.html"),
    },
    services: [
      {
        id: "dev.ucp.shopping",
        transport: "https",
        base_url: SHOP_URL,
        capabilities: [
          {
            name: "dev.ucp.shopping.catalog",
            version: "2026-04-08",
            method: "GET",
            endpoint: abs("products.json"),
            format: "application/json",
            description: "Every product with price, availability, identifiers and images.",
          },
          {
            name: "dev.ucp.shopping.cart",
            version: "2026-04-08",
            method: "POST",
            endpoint: abs("api/checkout"),
            format: "application/json",
            request: { items: [{ id: "HG-1001", qty: 1 }] },
            response: { url: "https://checkout.stripe.com/…" },
            description:
              "Prices the basket on the server from the same catalogue as the shop and returns a hosted checkout URL.",
          },
        ],
      },
    ],
    /* Said plainly, because a profile that implies a working checkout and then
       503s is worse than a profile that says which half is waiting. */
    status: {
      catalog: "live",
      cart: (process.env.STRIPE_SECRET_KEY ?? "").trim() ? "live" : "awaiting payment provider",
    },
    updated: UPDATED,
  };
  for (const name of ["ucp", "ucp.json"]) {
    await writeFile(path.join(OUT, ".well-known", name), `${JSON.stringify(ucp, null, 2)}\n`, "utf8");
  }

  await writeFile(
    path.join(OUT, "products.json"),
    productsJson(
      feedProducts.map((product) => ({ ...product, images: [{ url: product.images[0]!.url.replace(`${SHOP_URL}/`, ""), alt: product.images[0]!.alt }] })),
      SHOP_URL
    ),
    "utf8"
  );

  /* ------------------------------------------------------ the shop as an app */

  /* An installable shop is a manifest and an icon: no service worker, no offline
     promise the basket could not keep, just a name, a colour and a start page so a
     phone can put it on a home screen instead of a bookmark. */
  await writeFile(path.join(OUT, "assets", "icon.svg"), iconSvg(BRAND.name), "utf8");
  await writeFile(
    path.join(OUT, "manifest.webmanifest"),
    JSON.stringify(
      {
        name: BRAND.name,
        short_name: "Hearth & Grain",
        description: BRAND.description,
        start_url: "/index.html",
        scope: "/",
        display: "standalone",
        background_color: "#fdfaf6",
        theme_color: "#e8607f",
        lang: "en-GB",
        icons: [
          { src: "/assets/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/assets/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/assets/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        ],
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  /* A 404 is a page, not a server default. On a static host every miss lands here,
     and a visitor who mistyped a product has one useful question: what else is
     there? So the page carries the search box and the departments, and says plainly
     that it is a 404 rather than pretending the URL was right. */
  const notFoundBody = `
<div class="wrap" style="padding-top:1rem;max-width:44rem">
  <p class="muted small">404 — page not found</p>
  <h1>That page is not here</h1>
  <p style="color:var(--ink-2)">The address may have a typo in it, or the product may have been renamed. Nothing is broken: the shop is right behind this page.</p>
  <form class="search" action="search.html" method="get" role="search" style="margin:1rem 0">
    <label class="visually-hidden" for="q404">Search products</label>
    <input id="q404" type="search" name="q" placeholder="Search ${products.length} products — try “oak” or “planter”">
    <button type="submit">Search</button>
  </form>
  <h2 style="font-size:1.2rem;margin-top:1.5rem">Departments</h2>
  <ul style="color:var(--ink-2);line-height:1.7">
    ${groups.map((group) => `<li><a href="department/${group.department.id}.html">${escapeHtml(group.department.label)}</a></li>`).join("\n    ")}
  </ul>
  <p style="margin-top:1.5rem"><a class="btn" href="index.html">Back to the shop</a> · <a href="pages/contact.html">Tell us what you were looking for</a></p>
  <p class="notice">${escapeHtml(BRAND.notice)}</p>
</div>`;
  await writeFile(
    path.join(OUT, "404.html"),
    renderPage({
      depth: 0,
      title: `Page not found — ${BRAND.name}`,
      description: "That page is not here. Search the shop, or browse the departments.",
      canonical: `${SHOP_URL}/404.html`,
      body: notFoundBody,
      nav: navFor(groups),
      jsonLd: [organisation()],
      updated: UPDATED,
      robots: "noindex,follow",
    }),
    "utf8"
  );

  /* The search box runs in the browser, so the index ships with the pages: the
     same tokeniser and synonyms the framework's own search uses, without a server. */
  await writeFile(
    path.join(OUT, "search-index.json"),
    JSON.stringify(
      buildIndex(products, SEARCH_SYNONYMS).map((doc) => ({ id: doc.id, slug: doc.slug, title: doc.title, tokens: doc.tokens })),
      null,
      2
    ) + "\n",
    "utf8"
  );

  await writeFile(
    path.join(OUT, "llms.txt"),
    llmsTxt({
      name: BRAND.name,
      url: SHOP_URL,
      summary: `${products.length} homeware, garden and kitchen products from a UK shop. Prices in pounds including VAT. Free delivery over £40, 30-day returns.`,
      currency: "GBP",
      facts: [
        `Standard delivery ${format(money(BRAND.delivery.standard, "GBP"))}, free over ${format(money(BRAND.delivery.freeOver, "GBP"))}`,
        `Returns: ${BRAND.returns.summary}`,
        `Departments: ${groups.map((group) => group.department.label).join(", ")}`,
        `Opening soon, with no stock yet: ${groups
          .filter((group) => !group.products.length)
          .map((group) => group.department.label)
          .join(", ")}`,
        `Product data: ${SHOP_URL}/products.json · departments and products: ${SHOP_URL}/shop.html`,
        `Buying questions, answered: ${SHOP_URL}/guides/index.html — storing firewood, rented kitchens, gifts under £50, small gardens, hot bedrooms`,
        `Where each line ships from, and what duty applies: ${SHOP_URL}/pages/where-it-ships-from.html — UK 2–4 working days, EU 4–7, US 5–9, China 10–20; £${(IMPORT_THRESHOLD_MINOR / 100).toFixed(0)} is the consignment value at which duty starts`,
        "Search runs in the browser; every product page is static HTML with Product, Offer, ReturnPolicy and shipping markup",
        "All prices include UK VAT at 20%",
        "No account is needed to browse, and no payment provider is connected in this build",
      ],
      products: products.map((product) => ({
        title: product.title,
        url: abs(`product/${product.slug}.html`),
        price: format(listPrice(product)!),
      })),
      policies: {
        returns: `${BRAND.returns.days} days, free, label in the box`,
        delivery: `free over ${format(money(BRAND.delivery.freeOver, "GBP"))}, otherwise ${format(
          money(BRAND.delivery.standard, "GBP")
        )}`,
        contact: BRAND.email,
      },
    }),
    "utf8"
  );

  /* The long version: everything an answer engine would otherwise have to guess. */
  const fullLines: string[] = [
    `# ${BRAND.name} — full catalogue`,
    "",
    `> ${BRAND.description}`,
    "",
    `Updated ${UPDATED}. Prices in GBP including 20% VAT. ${BRAND.notice}`,
    "",
    "## Policies",
    `- Delivery: ${format(money(BRAND.delivery.standard, "GBP"))} standard, free over ${format(money(BRAND.delivery.freeOver, "GBP"))}; ${BRAND.delivery.standardDays[0]}–${BRAND.delivery.standardDays[1]} working days; next day ${format(money(BRAND.delivery.express, "GBP"))}.`,
    `- Returns: ${BRAND.returns.summary}`,
    `- Contact: ${BRAND.email} · ${BRAND.phone}`,
    "",
  ];
  for (const group of groups.filter((entry) => entry.products.length > 0)) {
    fullLines.push(`## ${group.department.label}`, "", group.department.blurb, "");
    for (const product of group.products) {
      const variant = product.variants[0]!;
      fullLines.push(
        `### ${product.title}`,
        `- Price: ${format(listPrice(product)!)} including VAT${variant.compareAt ? ` (was ${format(variant.compareAt)})` : ""}`,
        `- Stock: ${stockLabel(variant).text}`,
        `- ID: ${product.id}${variant.sku !== product.id ? ` · SKU ${variant.sku}` : ""}${
          variant.gtin ? ` · GTIN ${variant.gtin}` : ""
        }${variant.mpn && variant.mpn !== variant.sku ? ` · MPN ${variant.mpn}` : ""}`,
        `- Delivery: ${deliveryLine(product)}`,
        `- Returns: ${product.returnPolicy.days} days, free`,
        ...Object.entries(product.specs ?? {}).map(([label, value]) => `- ${label}: ${value}`),
        `- Page: ${abs(`product/${product.slug}.html`)}`,
        "",
        product.description,
        "",
        ...(EDITORIAL[product.id]
          ? [`**Living with it.** ${EDITORIAL[product.id]!.living}`, "", `**Not for.** ${EDITORIAL[product.id]!.notFor}`, ""]
          : []),
        ...(EDITORIAL[product.id] ? [`**Before you order.** ${EDITORIAL[product.id]!.tip}`, ""] : []),
      );
    }
  }
  fullLines.push("## Departments", "");
  for (const group of groups) {
    fullLines.push(
      `- ${group.department.label} (${group.products.length} products)${group.products.length ? `: ${abs(`department/${group.department.id}.html`)}` : " — coming soon"}`
    );
  }
  fullLines.push("", "## The catalogue as data", `- ${abs("products.json")}`, `- ${abs("google-feed.csv")}`, "");
  await writeFile(path.join(OUT, "llms-full.txt"), fullLines.join("\n"), "utf8");

  await writeFile(
    path.join(OUT, "sitemap.xml"),
    /* No site-wide date. Only the guides claim one, because only the guides have
       been checked against their sources on a day somebody can point at. A
       sitemap that dates every page to the last deploy teaches a crawler to
       ignore the field, and a page that claims freshness it does not have is
       worse than one that claims none. */
    sitemap(
      [...pagesWritten]
        .sort((a, b) => Number(b.priority) - Number(a.priority))
        .map((entry) => ({ url: entry.url, lastmod: entry.lastmod }))
    ),
    "utf8"
  );

  await writeFile(
    path.join(OUT, "robots.txt"),
    `# ${BRAND.name} — static catalogue. Everything here is meant to be read.
User-agent: *
Allow: /
# The endpoints are POST-only, a redirect or a JSON report: nothing to index.
Disallow: /api/

# Answer engines and AI crawlers: welcome, the facts are in /llms.txt
User-agent: GPTBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: CCBot
Allow: /

Sitemap: ${SHOP_URL}/sitemap.xml
# Facts for assistants: ${SHOP_URL}/llms.txt
`,
    "utf8"
  );

  /* ------------------------------------------------------------- report */
  console.log(`source        ${path.relative(process.cwd(), SOURCE)}`);
  console.log(`brand         ${BRAND.name} — ${SHOP_URL}`);
  console.log(`seller        ${SELLER_GAPS.length === 0 ? "all facts published — a card could be taken" : `${SELLER_GAPS.length} facts missing: ${SELLER_GAPS.map((gap) => gap.label.toLowerCase()).join(", ")}`}` + (merged.changed.length ? ` (seller.json set ${merged.changed.length})` : ""));
  console.log(`profile       ${imported.profile.label} (${imported.profile.id})`);
  console.log(`rows          ${rows} read, ${imported.stats.imported} imported, ${imported.stats.skipped} skipped, ${imported.stats.repaired} repaired`);
  const byProblem = new Map<string, number>();
  for (const issue of imported.issues) byProblem.set(`${issue.action}: ${issue.problem}`, (byProblem.get(`${issue.action}: ${issue.problem}`) ?? 0) + 1);
  for (const [problem, count] of [...byProblem].sort((a, b) => b[1] - a[1])) console.log(`  ${String(count).padStart(3)} × ${problem}`);
  console.log(`departments   ${groups.map((group) => `${group.department.id} ${group.products.length}`).join(", ")}`);
  console.log(`pages         home + ${groups.length} departments (${groups.filter((group) => !group.products.length).length} opening soon) + ${products.length} products + shop + search + ${legalPages.length} policy pages`);
  console.log(`schema        Product, Offer, ReturnPolicy, Breadcrumb, CollectionPage, ItemList, FAQPage, OnlineStore, WebSite+SearchAction`);
  console.log(`data          products.json, search-index.json, google-feed.csv (${feed.rows.length} rows, ${feed.rejected.length} rejected, ${feed.warnings.length} warned), openai-feed.csv (${acp.rows.length} rows, ${acp.rejected.length} rejected), .well-known/ucp, llms.txt, llms-full.txt, sitemap.xml, robots.txt`);
  console.log(`validation    ${validation.length === 0 ? "0 issues" : `${validation.length} issues: ${validation.slice(0, 4).join("; ")}`}`);
  console.log(`images        ${artFiles.length} raster placeholders copied from catalogue/art/`);
  const unwritten = products.filter((product) => !EDITORIAL[product.id]);
  console.log(
    `editorial     ${products.length - unwritten.length} of ${products.length} products have original copy${
      unwritten.length ? ` — missing: ${unwritten.slice(0, 4).map((product) => product.id).join(", ")}` : ""
    }`
  );
  console.log(`checks        ${IMPORT_CHECKS.length} supplier checks still apply to this file`);
  console.log(`output        ${path.relative(process.cwd(), OUT)}`);
};

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : error);
  process.exit(1);
});
