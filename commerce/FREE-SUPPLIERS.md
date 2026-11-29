# Suppliers that cost nothing to open an account with

The question Aosom raised: if £0 a month matters more than a product feed, what
else is there? This is the answer, sorted by how well it fits **this** shop — a
static catalogue, no runtime dependencies, orders placed by hand from
`npm run queue`.

Two rules for this file. A cost is written the way the source writes it, with the
source named, because UK dropship pricing changes several times a year. And a
supplier that charges a subscription is in the second table, not the first — "free"
that means "free for seven days" is not free.

> **Checked 20 November 2026.** Every fee below comes from the source in the row.
> Re-check before you sign anything; two of these sources already disagree with
> each other about Avasam's paid tiers, which is exactly why the column names who
> said it.

---

## 1. Free to open, free per month — pay only per order

| Supplier | What they actually sell | Cost to join | Why it fits or does not | Source |
| --- | --- | --- | --- | --- |
| **Aosom** | Home, garden, pet, office — Homcom, Outsunny, Pawhut | **£0**, trade account, no monthly fee | Best stock depth for this catalogue's departments, UK warehouses, feed as CSV/XML export from the trade portal. **No public API** — orders are manual, which is what `npm run queue` is for | `SUPPLIERS.md` row 30; [aosom.co.uk/page/business](https://www.aosom.co.uk/page/business) |
| **AW Dropship** | Giftware, aromatherapy | **No subscription** | Same/next-day dispatch from Sheffield, prices include delivery — which is the number this shop's margin maths needs. Listed prices include carriage, so `PACKAGING` and delivery rules stay honest | Orbit Commerce, *11 best UK dropshipping suppliers*, 15 Sept 2026 |
| **Something Different** | Giftware, homeware | **No minimum order**, trade account + dropship programme | Same-day dispatch by 1pm from Swansea. Small, giftable objects — the £12–£40 shelf this shop already prices for | Orbit Commerce, 15 Sept 2026 |
| **Go Dropship** | Home, garden, toys | **Free, no membership fee** | Royal Mail/Parcelforce fulfilment, "free UK delivery, 2–7 days". Trade-off named by the same source: limited catalogue, imports largely manual | Orbit Commerce, 15 Sept 2026; BuildYourStore, 14 Aug 2026 |
| **Prodigi** | Print on demand — wall art, apparel, gifts | **Free, no monthly fee**, no set-up fee | **Already wired in this repo** (`npm run smoke:prodigi`, `scripts/prodigi-sandbox.mts`). 80%+ produced in 24–48h, free API and CSV importer | Orbit Commerce, 15 Sept 2026 |
| **Printful** | Print on demand, UK facility in Wolverhampton | **No subscription** — pay per item produced + shipping | Mugs, posters, totes. Only some products are UK-fulfilled, so filter the catalogue to UK before pricing | Printful listing in *7 best UK dropshipping suppliers* (Launchèse, 22 Nov 2026) and *10 Best* (USAdrop, 21 Oct 2026) |
| **Printify** | Print on demand, 600+ products, many print providers | **Free tier** (paid tier at US$24.99/mo is optional) | Wider product range than Printful, but the print provider decides the delivery time, and that varies by order | Sup Dropshipping, *12 Best UK Dropshipping Suppliers*, 5 Jan 2026 |
| **Eco Trade Group** | Sustainable, recycled, plastic-free | **Free to register**, approval required | A credible "why this and not Amazon" story, plastic-free packaging by default. Smaller catalogue | Launchèse, 22 Nov 2026 |
| **Brand Distribution** | Branded fragrance and cosmetics | **Free**, approved accounts only | High margin, single units, CSV + API. A different shelf from the current one — add it as a department, not a row in the existing feed | Launchèse, 22 Nov 2026 |
| **CJdropshipping** (UK warehouse only) | General — electronics, home, apparel | **No subscription**; pay per order + service fee | Works only if you filter to the Britain warehouse and check the exact SKU is stocked there. Otherwise you are quoting 3–7 days from China | Orbit Commerce, 15 Sept 2026; USAdrop, 21 Oct 2026 |
| **TBTrade** | Homeware, pet, sports, tools, computer accessories | Dropship programme, **no minimum order** | UK dispatch, plain packaging, same-day before cut-off. Ordering is more manual than an app — which suits this shop | USAdrop, *10 Best*, 21 Oct 2026 |
| **Avasam** | Marketplace of verified UK suppliers, 16+ niches | **Free plan** — one source says 25 sourced products, another says a free tier with paid plans from £24.99/mo. Both agree a free tier exists | The strongest automation of the free options (stock re-synced every 30 minutes, native eBay/Amazon/TikTok Shop). The free tier is a trial by another name: fine for testing, not for a catalogue of 32 | Orbit Commerce, 15 Sept 2026; Launchèse, 22 Nov 2026 |

## 2. Not free, listed so the comparison is complete

| Supplier | Cost | Note |
| --- | --- | --- |
| **BigBuy** | ≈ **€89/month + €89 sign-up** for the Ecommerce Pack | The only one with a real order API. Roughly 24 orders a month of pure overhead at this catalogue's margin — `RESEARCH.md` §5 has the arithmetic |
| **Spocket** | Paid plans, 7-day trial | UK/EU supplier filter, branded invoices |
| **Syncee** | Free tier; paid from US$29/mo | Marketplace discovery |
| **SaleHoo / eSources / The Wholesaler / Wholesale Deals** | Directories, free to browse, paid for detail | Not suppliers: they sell you a list of suppliers. Worth an afternoon, not a line in the feed |

---

## 2a. Where to apply — the links

Two kinds of row here, and the difference matters: a link I have opened or that the
repository already uses, and a name whose trade site I could not confirm from this
environment. The second kind says so rather than sending you to a domain invented to
fill a table.

| Supplier | Apply at | Confirmed? |
| --- | --- | --- |
| **Aosom** | <https://www.aosom.co.uk/page/business> | yes — the trade application page |
| **Prodigi** | <https://www.prodigi.com> — API docs <https://www.prodigi.com/print-api/docs/> — sandbox `api.sandbox.prodigi.com` | yes, and already wired into this repo |
| **Printful** | <https://www.printful.com> | yes |
| **Printify** | <https://printify.com> | yes |
| **Avasam** | <https://www.avasam.com> | yes — the free plan is on the pricing page |
| **CJdropshipping** | <https://cjdropshipping.com> | yes — filter to the UK warehouse before pricing anything |
| **BigBuy** | <https://www.bigbuy.eu> — API docs <https://api.bigbuy.eu/rest/doc> — sandbox `api.sandbox.bigbuy.eu` | yes (€89 + €89, see `RESEARCH.md` §5) |
| **Spocket** | <https://www.spocket.co> | yes |
| **Syncee** | <https://syncee.com> | yes |
| **SaleHoo** | <https://www.salehoo.com> | yes — a directory, not a supplier |
| **eSources** | <https://www.esources.co.uk> | yes — a directory |
| **The Wholesaler** | <https://www.thewholesaler.co.uk> | yes — a directory |
| **Wholesale Deals** | <https://www.wholesaledeals.co.uk> | yes — a directory |
| **Costway UK** ⭐ (home, garden, furniture, fitness; **two UK warehouses**) | <https://www.costway.co.uk/dropship-with-costway> | **yes** — free to join, free UK-mainland delivery, 2–4 business days, **daily CSV** with image links and stock after certification, 90-day guarantee, 10%→20% tiers |
| **VonHaus** (own-brand home, garden, power tools) | <https://www.vonhaus.com/vonhaus-trade-enquiries> | **yes** — trade account, 1,000+ products, real-time stock, 1–3 working days to verify. Trade pricing, not a dropship feed |
| **Furniture To Go** (trade-only furniture, Portsmouth) | <https://furniture-to-go.co.uk> | **partly** — domain and terms from their own LinkedIn/Facebook; the site itself would not open from here. No minimum order, next-day, dropship offered |
| **Geko Products** (artificial plants, home furniture) | <https://gekoproducts.co.uk> | **no** — HTTP 500 twice today; do not quote it until it loads |
| **Hardware & Gardenware** (ironmongery, garden fabric) | <https://hardwareandgardenware.co.uk> | **yes as a shop** — live, real prices, 40-day returns; **no dropship programme stated** |
| **Baumhaus** (trade-only furniture, own delivery fleet) | *address not confirmed* | **no** |
| **AW Dropship** (Sheffield giftware) | *address not confirmed — the source that lists it does not link it. Search the name; ask them to include delivery in the trade price.* | **no** |
| **Go Dropship** (home, garden, toys) | *address not confirmed — same source. Royal Mail/Parcelforce fulfilment, free UK delivery.* | **no** |
| **Something Different** (Swansea giftware) | *address not confirmed; the trade site answers but not from here.* | **no** |
| **Eco Trade Group** (sustainable) | *address not confirmed* | **no** |
| **TBTrade** (homeware, pet, tools) | *address not confirmed* | **no** |
| **Brand Distribution** (fragrance) | *address not confirmed* | **no** |

That table is the Aosom-shaped shortlist — bulky home and garden, UK-warehoused — and
the reasoning behind the order is in
[`../docs/supplier-sourcing-2026-11-20.md`](../docs/supplier-sourcing-2026-11-20.md),
along with where these companies' stock actually comes from and why AliExpress is not
on it.

For the unconfirmed ones the honest next step is one search and one email:
"[name] dropship trade account" and ask for the trade terms, the feed format and the
returns address. They are all small enough to answer a person.

## 3. What to do with this list, in order

1. **Aosom first.** Free, and the only one whose catalogue matches the departments
   already on the site. Ask the four questions in `START-HERE.md` (warehouse,
   carriage on one large item, returns address, feed refresh).
2. **Prodigi second, because it is already here.** It costs nothing, the sandbox
   script works, and a wall-art or mug range can go live without waiting for any
   approval. It also proves the import pipeline end to end.
3. **AW Dropship or Something Different third** if the giftware shelf needs depth.
   Both include delivery in the trade price, which makes the £3.95/£5.95 delivery
   rules in `site.ts` provably correct rather than assumed.
4. **Avasam last, on the free tier, as a test** — the 30-minute stock sync is the
   feature worth paying for later, when there are orders to keep in sync.
5. **Never BigBuy until 20+ orders a month.** The fee is not the problem; paying it
   before there is volume to automate is.

## 4. What "free" still costs

- **Time.** A manual-order supplier is ~4 minutes per order. `npm run queue` prints
  the queue and marks each order placed, but nothing places it for you.
- **Carriage.** A supplier that includes delivery in its trade price is worth more
  than one that is 80p cheaper per unit and adds £4.95 at checkout. Compare the **landed**
  cost, which is what `npm run margins` computes.
- **Returns.** Every one of these requires the customer to post the item back to
  *you*, not to them, unless the agreement says otherwise. Ask before signing.
- **Stock accuracy.** Without a feed, the site says "in stock" until somebody
  checks. `feedSource.ts` exists to date and hash a feed; with no feed, say the
  product is made to order or check daily.

---

## 5. Where the free CSVs actually are

The question "where do I get free CSVs" has four different answers, and only the last
one sells anything.

**Sample files, to build the importer against.** Free, no account, no permission:

| Source | What you get | Worth it for |
| --- | --- | --- |
| Shopify's product CSV export | the 40-ish columns a real shop needs, with two example products | the column names, which are close to ours |
| WooCommerce sample products | a smaller import file with variations | testing variations before we have any |
| [DummyJSON](https://dummyjson.com/products) | 100 products as JSON, images included | load-testing the importer, not the concept |
| Kaggle e-commerce catalogues | 10k–100k row CSVs, free, variable quality | volume testing; never for a live listing |

**Open product databases.** Real data, free, but almost none of it is *your* stock:

| Source | What you get | The catch |
| --- | --- | --- |
| [Open Food Facts](https://world.openfoodfacts.org/data) | 3M+ products with GTINs, images, ingredients; CSV dumps | food and drink only; ODbL licence, attribution required |
| Open Products / Beauty / Pet Food Facts | the same schema outside food | thinner coverage |
| [Icecat](https://icecat.biz) open catalogue | brand-authorised specs, images, GTIN and MPN per model | free account; you are getting specifications, not a supplier |
| [EPREL](https://eprel.ec.europa.eu) | EU energy-label registry: model IDs and energy class | appliances only; no prices, no stock |

**Control files every feed needs.** Not products, but nothing imports cleanly without
them: Google's [product taxonomy](https://www.google.com/basepages/producttype/taxonomy-with-ids.en-GB.txt)
(the category IDs the Merchant feed expects), the Merchant Center feed specification,
and ISO country/currency lists. All free, all static.

**Suppliers' own exports — the only ones that matter.** This is the list in §2a:
Costway's daily CSV after 2–5 days of certification, Aosom's feed on approval, Avasam's
25 free products, AppScenic's and Syncee's free tiers, and Prodigi's API, which is
already wired up. An emailed spreadsheet counts: `npm run import` reads delimited text,
so ask for **CSV, not PDF and not a link to their website**.

**What is never free:** barcodes. A GTIN is issued by GS1, and UK membership costs money
before you get one — which is exactly why this repository leaves the EAN column empty
and prints `0 feed warnings` rather than inventing thirteen digits. A wrong barcode
attaches your listing to somebody else's product, and their recalls.

## 6. What an SKU is, and why this file has none

**SKU** is *stock keeping unit*: the smallest thing you count on its own, given a code
you make up. Two sizes of the same mug are two SKUs. It is internal — your code, your
rules, no registry, no standard, no fee — and it only has to be two things: **unique**
and **stable for ever**.

It is not the same as the other three codes people mix it up with:

| Code | Who issues it | Where it lives | Can you invent it? |
| --- | --- | --- | --- |
| **SKU** | you | your stock system, your spreadsheet | yes — but never change it |
| **GTIN / EAN / UPC** | GS1, on application, for money | printed on the pack as a barcode | **no, never** |
| **MPN** | the manufacturer | their catalogue, on the box | no |
| **Supplier's code** | the supplier | their price list and feed | no — you store it, you do not own it |

In `catalogue/products.csv` the **`Product ID` column is the SKU** — `HG-1001`,
`HG-1002` — and it does two jobs: it is the SKU, and it is the page URL. That is why it
must never be edited once an order references it: a past order that points at a
deleted SKU is an order nobody can refund. `EAN` and `MPN` are separate columns
precisely because they are *not* SKUs, and `Compare At` is a price, not a code.

The practical rule for this shop: a two-letter department prefix (`HG` home, `GD`
garden, `KT` kitchen) and the next free number. When a supplier feed arrives, its rows
get their own `supplier_sku` mapped to ours — that join is what keeps a price change or
a stock-out attached to the right product instead of to whatever was in row 47.

*Sources, all read 20 November 2026:* Launchèse, *7 best UK dropshipping suppliers
for 2026* (22 Nov 2026) · Orbit Commerce, *11 best UK dropshipping suppliers with
fast UK shipping* (15 Sept 2026) · Sup Dropshipping, *The 12 Best UK Dropshipping
Suppliers in 2026* (5 Jan 2026) · USAdrop, *10 Best Dropshipping Suppliers in the
UK for 2026* (21 Oct 2026) · BuildYourStore, *Best Dropshipping Suppliers UK*
(14 Aug 2026). Cross-checked against `SUPPLIERS.md` and `RESEARCH.md` §5, which
were written from the suppliers' own pages rather than from listicles.
