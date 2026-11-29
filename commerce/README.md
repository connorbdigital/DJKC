# KC Commerce

A storefront framework built around the failures the market leaders still have — not around their features.

The research below is desk research done in November 2026, from published benchmarks and the studies they cite. Where a number comes from a vendor's own survey, it says so. Nothing here is a projection of what a shop "could" gain; the numbers are what the industry already measures, and the framework is simply the set of decisions that beat them.

```
commerce/
├── src/money.ts      integer minor units, VAT-inclusive prices, one formatter
├── src/catalog.ts    product/variant model + the completeness validator agents read
├── src/search.ts     typo-tolerant index that never dead-ends
├── src/cart.ts       deterministic pricing: discounts, delivery, stock truth
├── src/checkout.ts   guest-first flow as a spec, plus an audit that fails loudly
├── src/seo.ts        Product/Offer/ReturnPolicy JSON-LD, breadcrumbs, FAQ, llms.txt
├── src/budget.ts     performance and accessibility budgets that fail a build
├── src/csv.ts        supplier CSV in, CSV out: quotes, BOMs, ragged rows, odd headers
├── src/importProducts.ts  four supplier column maps, price/stock coercion, per-row issues
├── src/exportFeed.ts Google Merchant feed, OpenAI ACP feed, products.json, sitemap
├── src/referrer.ts   which assistant a visit came from, and the cookie-less counter
├── src/feedSource.ts feed URL checks, redaction, "what arrived in this file"
├── src/siteModel.ts  delivery promises, stock labels, key facts, related items, titles, FAQs
├── src/lanes.ts      the four shipping lanes — UK, EU, US, China — with their windows, customs and partners
├── src/affiliate.ts  affiliate and marketplace rates as data: payout with caps, the route decision
└── src/fixtures.ts   two example products: one complete, one deliberately thin

catalogue/
├── site.ts               the brand, the delivery promises and twelve departments with aliases
├── render.ts             the CSS, the basket JavaScript and every page component
├── products.csv          32 demo products across eight departments, twelve spec columns
├── editorial.ts          original copy per SKU: living with it, what it is not for, before you order
├── artwork.ts            the placeholder art, described once as SVG
├── art/                  the committed PNGs: 32 products, a social card, three icons (npm run art)
├── scripts/build-site.mts  the whole shop: pages, schema, feed, llms.txt, sitemap, robots
└── dist/                 generated: 62 HTML pages, 36 PNGs, two feeds, JSON, .well-known/ucp, llms.txt

api/                      checkout, Stripe webhook, readiness, referrer counter — the only server-side code
feeds/                    downloaded supplier files (git-ignored) + a redacted manifest
scripts/fetch-feed.mts    npm run feed — fetch, date, hash and describe a supplier feed
scripts/prodigi-catalogue.mts  npm run catalogue:prodigi — Prodigi's product list → importable rows
src/orderEmail.ts          the confirmation email, composed as a pure function
src/orderEmailSender.ts    posts it through Resend, or says why it did not
scripts/prodigi-sandbox.mts    npm run smoke:prodigi — quote, order and re-read one sandbox order
COMMISSION.md             margin, marketplace commission and affiliate rates, worked out
SUPPLIERS.md              where the CSVs come from, with links
FREE-SUPPLIERS.md         the ones with no monthly fee, what each costs, and why Aosom still comes first
GAPS.md                   what a real store has that this does not
FULFILMENT.md             a paid basket to a parcel: the state machine, the supplier contract, what to build
SEO-AEO.md                what the build emits, the four gaps closed this pass, and what is honestly left
RESEARCH.md               five suppliers in depth, Stripe at catalogue scale, the BigBuy verdict
GETTING-SET-UP.md         the clicks: Stripe, KV, Prodigi sandbox, BigBuy, Aosom, and what £3.71 means
START-HERE.md             plain English: what this is, the four words, and the only two suppliers' links that matter
brand/                    the SiteBuildUp icon, in every size the web asks for, and where each one goes
RUNBOOK.md                the seven steps that need your accounts, in order, with what to paste and how to check
LINKS.md                  every URL in one place: the live shop, each step, the audit's pages, the law
brand/README.md           the SiteBuildUp icon in every size the web asks for, and where each one goes
SITEBUILDUP-AUDIT-2026-11-20.md  sitebuildup.co.uk audited: trust, SEO, AEO, GEO, and what traffic can honestly be said
AWIN.md                   earning commission with no Stripe, no stock: joining, links, disclosure, counting
AWIN-APPROVAL.md          what Awin and each advertiser need to approve the site, against what it has
AUDIT-2026-11-20.md       the whole shop audited after six rounds: what is live, what is tested, what blocks
GEO-AEO-2026-11-20.md     what the 2026 research says actually earns citations, and what this shop can have
NEXT-PROMPT.md            the handover prompt: state, the next five, and the rules
```

TypeScript throughout, no runtime dependencies and no React: `npm test` runs **442 tests** in 36 files, `npm run typecheck` is clean, and the only build-time dependency outside Node is the SVG rasteriser `npm run art` uses to turn the placeholder art into the committed PNGs.

**What is still missing** is [`GAPS.md`](GAPS.md): every row compared against what Amazon, Argos, Wayfair and a default Shopify theme do — payments, order records, returns, reviews, facets, tax, analytics — with the five things to build next and four things not to build at all.

**Sourcing and the catalogue:** [`SUPPLIERS.md`](SUPPLIERS.md) lists the supplier feeds worth having (Aosom, BigBuy, Avasam, Matterhorn and the rest), what each sends you, and what it costs. `npm run site` builds a working store from any of those files (default: `catalogue/products.csv`):

```bash
cd commerce
npm run feed -- --url "<the URL from your supplier portal>" --name supplier
npm run site -- feeds/supplier-2026-11-20.csv
npm run serve:catalogue          # http://localhost:4300
```

**Prodigi sells prints, not files.** Their API has no CSV, so the catalogue comes from
`GET /v4.0/products` and is turned into rows here:

```bash
npm run catalogue:prodigi                                    # needs PRODIGI_API_KEY
npm run catalogue:prodigi -- --from prodigi-products.json     # or from a saved response
```

It writes `catalogue/prodigi-catalogue.csv` with the same 20 columns as
`catalogue/products.csv`, prices at 2.2× rounded up to `.99`, refuses variants under a
£6.00 margin, and leaves EAN blank and stock at "Made to order" because Prodigi
publishes no barcodes and prints after you sell. Every variant it declines is printed
with its SKU and the arithmetic. The reasoning, and what the fixture in the docs is,
are in [`../docs/prodigi-catalogue-2026-11-20.md`](../docs/prodigi-catalogue-2026-11-20.md).

`npm run feed` refuses plain HTTP and an account hidden in the URL, dates the file,
records a SHA-256 and a redacted URL in `feeds/manifest.json`, and tells you which
supplier profile it recognises. Credentials come from `FEED_AUTH_HEADER`,
`FEED_USER`/`FEED_PASS` or the environment — never from a committed file.

The demo images are generated placeholders; the products are invented. The importer, the feed exporter and the pages are not.

**The receipt.** A paid Stripe session is recorded as an order and a confirmation
email is composed and sent from the webhook — after the order is stored, so a mail
outage can never change what Stripe is told. It needs two variables and says so when
they are absent:

| Variable | What it does | Without it |
| --- | --- | --- |
| `RESEND_API_KEY` | the provider (the same one the DJ site's booking alerts use) | the order records `not-configured`; Stripe's own receipt is all the customer gets |
| `ORDER_EMAIL_FROM` | a **verified** sender address, e.g. `Hearth & Grain <orders@yourdomain>` | same |
| `ORDER_EMAIL_BCC`, `ORDER_SUPPORT_EMAIL`, `STORE_NAME`, `SHOP_URL`, `STORE_ADDRESS` | a copy to the desk, the reply-to, and the footer of the email | the email still sends, with a shorter footer and no reply-to |

The letter states the 14-day cancellation right and invents nothing: no delivery date
before a carrier has agreed one, no tracking number before there is one.

**What `npm run site` produces** — one command, no framework, no build server:

| Output | Why it exists |
| --- | --- |
| `index.html`, `shop.html`, `search.html` | A home page that answers before it sells, the full grid, and a client-side search that reads `products.json` |
| `department/<id>.html` × 12 | The full taxonomy — home, kitchen, garden, lighting, bedding, storage, pets, DIY, toys, electricals, beauty, office — including the four shelves that are honest about being empty |
| `product/<slug>.html` × 32 | Price, delivery cost before the click, stock from the file, key facts, delivery/returns/care accordions, related products |
| `pages/{delivery-returns,about,contact}.html` | The policies an affiliate network or a payments provider asks for, written to be read |
| `pages/where-it-ships-from.html` | The four lanes: where a parcel leaves from, how long it takes, whether it is an import, who pays the duty, and which warehouses are behind each one — checked from their own pages or labelled unconfirmed |
| `products.json`, `google-feed.csv`, `openai-feed.csv` | The catalogue as data: for the search box, for Merchant Center, and in the Agentic Commerce Protocol shape ChatGPT takes — same products, different spelling of price and availability |
| `.well-known/ucp` | The UCP profile: version `2026-04-08`, catalog and cart capabilities, and a `status` block that says which half is live |
| `llms.txt`, `llms-full.txt` | The shop's facts in the shape answer engines ask for, with a canonical URL per line |
| `sitemap.xml`, `robots.txt` | `robots.txt` explicitly allows GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and CCBot — being absent from an answer is a choice, not an accident |
| `assets/*.png` × 36 | Raster placeholders — 32 product cards, a 1200×630 social card, icons at 180/192/512 — labelled as placeholders in the alt text, and PNG because Merchant Center rejects SVG `image_link` and no social card will unfurl one |
| `guides/*.html` × 6 | Five answer-first guides and a hub: firewood indoors, rented kitchen shelves, gifts under £50, a garden with no shed, a bed that is too hot — each citing the regulation or the organisation it got its numbers from, each saying when it was checked |

Schema.org emitted: `OnlineStore`, `WebSite` with `SearchAction`, `ItemList`, `CollectionPage`, `Product` with `Offer`, `MerchantReturnPolicy`, `OfferShippingDetails` (the real £3.95, not a zero), `BreadcrumbList` and `FAQPage`.

**The money, in code:** [`src/affiliate.ts`](src/affiliate.ts) holds Amazon UK Associates, AliExpress Portals, eBay Partner Network, the Aosom/Awin programme and the marketplace seller fees as typed objects — rate by category, cookie length, per-sale cap, the gates that must be passed, and the catch. `payout()` applies the cap; `compareRoute()` puts the affiliate commission and the resale net on the same £49.99 sale; `routeFor()` makes the decision from basket size, markup and whether the traffic is yours. [`COMMISSION.md`](COMMISSION.md) renders the same numbers, including why Alibaba is not a commission route at all.

---

## 1. Who the leaders are

| Rank | Store | Monthly visits (Jul 2026) | What it is | How it wins |
| --- | --- | --- | --- | --- |
| 1 | Amazon | ~2.4B | Marketplace | Logistics and trust: Prime, returns, reviews, "buy now" |
| 2 | Temu | ~1.25B | Marketplace | Price and discovery feed; reach half of Amazon's traffic in four years |
| 3 | AliExpress | ~620M | Marketplace | Long-tail supply |
| 4 | Walmart | ~506M | Omnichannel retail | Pickup and delivery; the fastest-growing top-10 retailer |
| 5 | eBay | ~500M | Marketplace | Resale and auctions |
| 8 | Shein | ~320M | Fashion | Trend velocity |

Amazon holds roughly 38% of US online retail by revenue; the top ten take about 60% of a $1.2tn market. None of that is reachable by a new shop — and none of it is where a new shop should compete.

## 2. What they are still getting wrong

These are industry-wide measurements, which means they apply to the leaders too. A new shop that simply does not have these faults starts ahead of a bigger one that does.

| Failure | What the data says | Why it persists |
| --- | --- | --- |
| **Checkout friction** | Cart abandonment averages **70.2%** across 50 studies (Baymard, updated Sep 2025). Top preventable reasons: unexpected costs ~40–48%, forced account ~18–26%, checkout too long ~17–21%, distrust of card entry ~19%, missing preferred payment ~22%. Mobile abandonment ~80% against ~66% on desktop. | Checkouts grow features (gift message, loyalty, insurance) faster than they lose them. The average US checkout shows **23.5 form elements** where ~12 is achievable. |
| **Mobile speed** | Google/Deloitte: **every 0.1s** of load improvement lifts retail conversion ~**8%**. Shopify: each **100ms** of LCP improvement correlates with ~**3.5%** more conversions; 1.5s LCP stores convert ~30% higher than 2.5s LCP stores. Only ~**39%** of ecommerce sites pass all three Core Web Vitals. | Product images and third-party app embeds. Product images are the LCP element on ~78–84% of product pages. |
| **Search dead-ends** | Shoppers who search convert several times better, and **~80%** abandon after a poor search; **~70%** of on-site searches fail on synonyms or typos; only ~**34%** of sites offer useful autocomplete. | Search is treated as a text input, not a revenue surface. |
| **Invisible to AI shopping** | Only ~**11%** of Shopify stores have complete Product structured data; products with complete schema are several times more likely to be picked by agents. Required: name, offers.price, priceCurrency, canonical availability URL, brand, GTIN/MPN, return policy. | Themes emit partial markup; nobody validates it. |
| **Inaccessible checkout** | **94%** of audited European ecommerce journeys fail WCAG checks; **84%** of checkout pages mislabel fields so screen readers cannot name them. 4,605+ ADA digital lawsuits in the US in 2025 (+12% YoY), with retail the largest target. Overlays do not fix it. | Accessibility is tested last, if at all. |
| **Returns as a cliff edge** | Online returns ~**19.3%** of sales (2025); **77%** of shoppers who had a good return experience would buy again, **71–89%** of those with a bad one would not. UK merchants convert returns into exchanges at **5.8%** versus **17.1%** in the US — a portal-design gap, not a customer-preference one. | Returns are owned by operations, not by the product team. |

The honest summary: the leaders win on catalogue, price and logistics. They are beatable on **the last two metres** — the page, the search box, the checkout, the markup.

## 3. The framework

Five rules, each enforced by code rather than promised in a document.

### Rule 1 — Guest checkout, ≤12 form elements, total before payment

`checkout.ts` builds the flow and audits any configuration against it. `auditFlow()` fails on an account wall, a total that first appears at payment, more than 12 elements, no express wallet, manual address entry, or pre-ticked marketing consent (which is not valid consent under UK GDPR).

The default flow is 7 elements: email, name, address lookup, postcode, optional phone, card, terms. That is below the Baymard budget, not at it.

### Rule 2 — Money as integers, VAT inside the price

`money.ts` refuses decimals outright. `times(£19.99, 3)` is `5997`, never `59.970000000000006`. `vatIncluded()` splits the tax out of the shelf price because UK prices are quoted gross. `format()` is the only place the shopper sees a symbol; `toDecimalString()` is the only thing schema.org sees.

### Rule 3 — A catalogue that can be read by a machine

`catalog.ts` models what agents and Merchant Centre actually consume. `validateProduct()` returns a named issue **and the commercial reason** for each gap: missing GTIN/MPN (ambiguous product, demoted), thin description (cannot answer a conversational query), fake compare-at price (pricing-standards problem), returns under 14 days (unenforceable in the UK), a rating with no reviews (fabrication).

`seo.ts` turns a valid product into JSON-LD with `Offer`, canonical `https://schema.org/InStock`-style availability, `price` as a decimal **string**, `priceCurrency`, `AggregateRating` only when reviews exist, `OfferShippingDetails`, and `MerchantReturnPolicy`. It also generates breadcrumbs, `FAQPage`, and an `llms.txt` that states prices and policies plainly.

### Rule 4 — Search that cannot dead-end

`search.ts` is a small in-memory index: stop-word removal, prefix matching, one-edit tolerance (`hodie` finds `hoodie`), explicit synonyms (`jumper` → `Hoodies`), bestseller weighting only where a real match exists, and a fallback — nearest category, else best sellers — so a miss is a detour rather than a wall. It also returns the correction to show ("Showing results for…").

### Rule 5 — Budgets and accessibility checks that fail the build

`budget.ts` holds the numbers as data with the reason attached — LCP ≤2.0s, INP ≤200ms, CLS ≤0.05, ≤120kB JS, ≤200kB largest image, ≤40 requests, contrast ≥4.5:1, tap targets ≥24px — and reports unmeasured metrics as **unproven**, not as passing. `auditMarkup()` catches the failures that block a screen reader: unnamed buttons, unlabelled inputs, visual-only validation, missing alt text, sub-24px targets, each tagged with the WCAG criterion.

### The checker in the footer

`/audit.html` is a page you can paste any address into, and `GET /api/audit?url=…` is
what answers it. Both run the same engine, `src/siteAudit.ts`, which reads one page and
the three files beside it — `robots.txt`, `sitemap.xml`, `llms.txt` — and judges it for
three different readers: a search engine (SEO), an answer engine (AEO) and a generative
engine (GEO). Every check carries the evidence it found and the fix that would change
the verdict; anything that could not be read is reported as **could not be checked**,
never as a pass.

The endpoint fetches somebody else's website, so it refuses anything that is not the
public internet — loopback, the RFC1918 ranges, the cloud metadata service, non-standard
ports, and any redirect that lands in those — and caps the response and the clock. That
refusal is the part with the tests: `src/auditEndpoint.test.ts` is mostly a list of
addresses it must not fetch.

It is pointed at this build first. `/audit.html?url=` the shop's own pages, and the
findings are real: the guides pass because they cite a source and carry a date, the
product pages fail because their questions are written but not marked up.

## 4. The scorecard

| Measure | Industry baseline | What this framework ships | Source of the baseline |
| --- | --- | --- | --- |
| Checkout form elements | 23.5 average | 7 | Baymard |
| Forced account creation | ~18–26% of abandoners cite it | impossible to configure without a failing audit | Baymard |
| Cart abandonment | 70.2% average | targeted at the preventable causes only — no claim that browsing abandoners convert | Baymard |
| LCP budget | 39% of sites pass CWV | 2.0s budget, 200kB image ceiling | Google/Deloitte, Shopify |
| Product schema completeness | ~11% of Shopify stores | validation blocks an incomplete product | AI-shopping audits |
| Search | ~70% fail on synonym/typo | typo-tolerant, synonym-aware, never empty | eConsultancy, Forrester summaries |
| WCAG 2.2 AA checkout | 94% of journeys fail | automated audit + markup rules | Contentsquare Foundation |
| Returns | 19.3% of online sales | policy in schema, exchange-first flow modelled | NRF/Happy Returns |

## 5. Using it

The modules are pure functions over plain data, so they drop into any stack:

```ts
import { buildIndex, search, priceCart, addToCart, emptyCart, productJsonLd, defaultCheckout, auditFlow } from "./src";

const index = buildIndex(products, [{ term: "jumper", means: ["Hoodies"] }]);
const results = search(index, "hodie", ["Hoodies", "Bags"]);   // never empty

const cart = addToCart(emptyCart(), "HOOD-CHR-S", 1);
const priced = priceCart(cart, { products, shipping, discounts, vatRate: 20 });
// → total includes delivery; taxIncluded is the VAT inside it; issues name stock problems

const ld = productJsonLd(product, variant, { url, siteName: "Northline" });
const flow = defaultCheckout();
if (auditFlow(flow).length) throw new Error("checkout regressed");
```

Render pages statically (or server-side) so the markup and the JSON-LD exist before JavaScript does; hydrate search and the basket afterwards. Run `checkBudgets()` and `auditMarkup()` in CI on every pull request.

## 6. What it deliberately does not do

- **No payment integration.** It prices an order and defines the checkout; Stripe or another PSP still collects the card. PCI scope stays where it belongs.
- **No hosting or rendering opinion.** Static-first is the recommendation, not a dependency.
- **No accounts, PIM or ERP sync.** A framework that pretends to be a platform becomes one badly.
- **No dark patterns.** Countdown timers, fake scarcity and pre-ticked consent are excluded by design, and consent is checked in code.
- **No claims it cannot keep.** The numbers in this README are other people's research, cited below.

## 7. Sources

- Baymard Institute, cart abandonment and checkout usability — https://baymard.com/lists/cart-abandonment-rate
- Google/Deloitte, "Milliseconds Make Millions" — https://www.deloitte.com/ie/en/services/consulting/research/milliseconds-make-millions.html
- Shopify, Core Web Vitals and conversion — https://performance.shopify.com/
- Contentsquare Foundation, ecommerce accessibility snapshot — https://contentsquare.com/press/ecommerce-accessibility-snapshot/
- UsableNet, ADA digital accessibility lawsuits — https://blog.usablenet.com/
- NRF & Happy Returns, 2025 Retail Returns Landscape — https://nrf.com/research/2025-retail-returns-landscape
- Narvar, State of Post-Purchase 2025 — https://corp.narvar.com/
- Loop, 2025 State of Ecommerce Returns — https://www.loopreturns.com/
- schema.org Product / Offer / MerchantReturnPolicy — https://schema.org/Product
- Semrush traffic analytics, via top-100 ecommerce rankings (Jul 2026) — https://www.semrush.com/analytics/traffic/
- eConsultancy / Forrester site-search summaries — https://econsultancy.com/
