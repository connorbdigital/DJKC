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

*Sources, all read 20 November 2026:* Launchèse, *7 best UK dropshipping suppliers
for 2026* (22 Nov 2026) · Orbit Commerce, *11 best UK dropshipping suppliers with
fast UK shipping* (15 Sept 2026) · Sup Dropshipping, *The 12 Best UK Dropshipping
Suppliers in 2026* (5 Jan 2026) · USAdrop, *10 Best Dropshipping Suppliers in the
UK for 2026* (21 Oct 2026) · BuildYourStore, *Best Dropshipping Suppliers UK*
(14 Aug 2026). Cross-checked against `SUPPLIERS.md` and `RESEARCH.md` §5, which
were written from the suppliers' own pages rather than from listicles.
