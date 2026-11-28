# Being found: what the shop does now, and what only a supplier can fix

Search engines and answer engines read this shop differently from the artist site
(that one has its own record in `docs/seo-aeo-geo-2026-11-20.md`). A catalogue is
machine-readable in a way a portfolio is not — price, availability, delivery
window, return policy — so the work divides cleanly: the markup and the words are
mine, the photography and the barcodes are a supplier's.

This file used to list five gaps. Four of them are closed. It now says what was
done, how it is tested, and what is honestly left.

## What the build emits

| Thing | Where | Why it matters |
| --- | --- | --- |
| `Product` + `Offer` JSON-LD with price, currency, availability, condition, seller | `src/seo.ts` → every product page | what a shopping agent reads first |
| `OfferShippingDetails` — rate, handling time, transit time, GB only | same | an agent answers "how much and how long" without asking |
| `hasMerchantReturnPolicy` — 14 days, by mail, stated | same | Google requires it for return annotations |
| `gtin13` / `mpn`, **GTIN only when its check digit proves it is real** | `src/gtin.ts` → `src/seo.ts`, `src/catalog.ts`, `src/exportFeed.ts` | an invented barcode attaches the listing to somebody else's product |
| `identifier_exists` on every feed row | `src/exportFeed.ts` | Google reads silence as "forgot", not as "none" |
| `BreadcrumbList`, `CollectionPage` + `ItemList`, `FAQPage`, `WebSite` + `SearchAction`, `OnlineStore` | `src/seo.ts` / `build-site.mts` | hierarchy, categories, question markup |
| Per-product `og:image` at 600×600, site card at 1200×630, both PNG and absolute | `catalogue/render.ts` | an unfurler cannot resolve a relative path and will not render an SVG |
| PNG icons at 180/192/512 plus `apple-touch-icon` | `build-site.mts`, `scripts/make-art.mts` | iOS ignores SVG icons; the manifest needs raster |
| `robots.txt` welcoming GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot | `build-site.mts` | most AI crawlers do not run JavaScript, so static HTML plus this *is* the AEO story |
| `llms.txt` + `llms-full.txt`, now naming the guides | `build-site.mts` | a quotable summary in one fetch |
| `sitemap.xml` where only the guides carry `lastmod`; out-of-stock products `noindex` | `build-site.mts` | a date every page shares is the build clock, and a crawler learns to ignore it |
| Merchant feed with per-row rejection *and warning* reasons | `src/exportFeed.ts` | the feed says what it could not export |
| **A named source in the sentence, plus a `Sources` list and `Article.citation`** | `catalogue/scripts/build-site.mts` → the five guides | the one on-page change with a measured citation lift: a quotation is worth up to +40%, a sourced statistic +33%, an inline attribution +28% |
| **A visible "Checked <date>" line, and the same date as `dateModified`** | same | freshness, said honestly: only the guides claim a date, and a test compares the visible date to the schema |
| **`openai-feed.csv`** — the Agentic Commerce Protocol shape | `src/exportFeed.ts` → `dist/openai-feed.csv` | ChatGPT does not read a Merchant Center feed: `79.99 GBP`, `in_stock`, GTIN-or-MPN, three policy URLs, `is_eligible_checkout=false` because there is no ACP checkout here |
| **`/.well-known/ucp`** — the Universal Commerce Protocol profile | `build-site.mts` → `dist/.well-known/ucp` (+ `.json`) | version `2026-04-08`, catalog and cart capabilities, and a `status` block that says the cart half is waiting on the payment provider |
| **A cookie-less AI referrer counter** | `src/referrer.ts`, `api/referrer.ts`, `catalogue/render.ts` | one POST from the browser when the referrer is an assistant, a counter in KV, `GET /api/referrer` for the week. No cookie, no path, no address |
| **Which assistant sent the order** | `lib/pricing.js` metadata → `src/orderFromSession.ts` → `order.referrer` | visits are the vanity number; orders from an answer engine are the one that decides whether this is worth doing |

## The four that were fixed, and how each is guarded

### 1. Images were SVG. Now they are PNG.

Merchant Center accepts JPEG, PNG, WebP and GIF; **SVG is not on the list**, so
all 32 feed rows were rejectable on `image_link` alone. The same SVG was
`og:image`, so every share showed no picture.

Now: `npm run art` renders `catalogue/art/*.png` — 32 placeholders at 600×600, a
1200×630 social card, and three icon sizes — and the build *copies* them. The
renderer (`@resvg/resvg-js`) is a dev dependency used by that one script, not by
the build, because rasterising text depends on installed fonts and a shop that
looks different on every machine is not a shop you can check.

Guarded by: `shopStatic.test.ts` reads the PNG signature of every file and fails
if a `<img>`, an `og:image` or a feed row points at `.svg`. It also fails when a
product's art is missing, with the command to run.

**What this is not:** real photography. A placeholder cannot be indexed as the
product, and no amount of PNG makes it one. The supplier feed replaces these —
`npm run feed`, then `npm run art` is not needed because a feed brings image URLs.

### 2. Barcodes are now either real or absent — never invented

The demonstration catalogue carried twelve EANs, and every one of them failed its
GS1 check digit. Two of the twelve were also the *same* invented prefix, so they
claimed to be products the shop does not make.

Now `src/gtin.ts` computes the check digit at all four lengths (8, 12, 13, 14) and
`isValidGtin()` is the only way a GTIN reaches the feed, the schema or the page. A
GTIN that fails is published as *no* GTIN, with `identifier_exists: yes` supported
by the brand and MPN we do assign, and a feed warning that says which digit was
wrong. The invented EANs are gone from `products.csv`.

Guarded by: `gtin.test.ts` (known-good GS1 values, one-digit mutations, the
message for each kind of failure) and five tests across `catalog`, `exportFeed`
and `shopStatic`.

**What is still missing:** real GTINs. A feed supplies them; until then the MPN is
the identifier and Shopping will show the product un-matched against other shops.
That is the honest state, not a bug.

### 3. Product copy is now ours, per product, and says what it is not for

The supplier paragraph is a paragraph. `catalogue/editorial.ts` adds three
sections to all 32 product pages:

- **Living with it** — what the size, weight and material mean in a room.
- **The honest bit** — what the product is *not* for. This is the part that makes
  the rest quotable: "It is not a bookcase. 15kg per shelf is a stack of pans."
- **Before you order** — the measurement or habit that decides whether it works.

Every line was written against the specs in the CSV and claims nothing they do not
support: no warranty, no award, no rating, no review, no certification. Where a
limit is an inference from the material (untreated cedar outdoors, board in a damp
loft) it is phrased as an inference.

Guarded by: `editorial.test.ts` — every SKU covered and no orphans, every section
20–95 words and a complete sentence, no claim words (`guarantee`, `warranty`,
`award-winning`, `rated`, `tested by`, `certified`), no duplicated paragraph
anywhere, and spot checks that quoted measurements exist in the catalogue.

### 4. There are pages for the question, not just the product

Five guides under `guides/`, each answering before it sells: storing firewood
indoors, shelving a rented kitchen, gifts under £50, a small garden with no shed, a
bed that is too hot. Answer-first (40–60 words), a comparison table with a real
`<caption>`, four FAQs marked up as `FAQPage`, links to the products they
recommend, and links between siblings.

Guarded by: `shopStatic.test.ts` asserts the answer length, that **every FAQ
question in the markup appears in the visible text**, at least two product links
and one sibling link, and that the hub is reachable from the home page, the nav,
the sitemap and `llms.txt`.

## What is honestly left

| Left | Why, and who |
| --- | --- |
| **Real photography** | Needs the supplier's image licence. Placeholders are labelled as placeholders, which is the correct thing to publish and not the thing that sells. |
| **Real GTINs** | Same feed. |
| **Reviews, and therefore stars** | Needs deliveries. `aggregateRating` is implemented and unused; faking it is the one shortcut that ends a Merchant Center account. |
| **A domain, Search Console, Merchant Center** | A domain, then verify. `BRAND.url` is one constant. |
| **Measurement** | The site now counts one thing, server-side and without a cookie: which assistant sent a visit, and which assistant sent an order. That is the whole scoreboard. Anything more (sessions, funnels, scroll depth) is a tag manager and a consent banner, and it is not worth either until there are orders to count. |
| **A named person** | The about page describes a build. E-E-A-T wants a name, a face and an address, and those are not mine to invent. |

## Order of work now

0. **Nothing in this file is waiting on me.** The five technical items from
   `NEXT-PROMPT.md` — cited numbers, visible freshness, the OpenAI feed, the
   referrer counter and the UCP profile — are built and tested. What is left needs
   a supplier, a card and a domain.
1. **Supplier feed** (`npm run feed`) — photography, GTINs and stock in one step.
2. **Domain, then Search Console and Merchant Center** — the feed's rejection
   reasons are the only honest to-do list after this file.
3. **Reviews after delivery**, once there are deliveries.
4. **One new guide a month**, because a cluster is a habit rather than an event.

Nothing in the first two needs a decision from me.
