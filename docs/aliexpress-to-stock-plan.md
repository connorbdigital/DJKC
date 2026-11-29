# From an AliExpress listing to a stocked product

What actually maximises profit over a year, and the steps that get you there.

The short version: **the shelf price is set by the UK market, so profit is bought at the
source, not on the page.** Everything below is that sentence, made operational.

---

## 1. Why price-cutting is the weakest lever you have

The linen basket from the sample export: landed cost £5.30, UK benchmark £26.00, priced at
£22.99 (10% under). It makes £8.32 an order at 43.4% net.

`costLadder()` in `commerce/src/margin.ts` runs the same shelf price against cheaper landed
costs — a bulk price, an agent, a consolidated shipment:

| Landed cost | Profit an order | Margin | Gain | Worth, as extra orders |
| --- | --- | --- | --- | --- |
| £5.30 — one-off retail order from the seller | £8.32 | 43.4% | — | 1.00× |
| £4.60 — the seller's 10+ price | £9.02 | 47.1% | +£0.70 | 1.08× |
| £4.30 — an agent buying at 1688 and blind-shipping | £9.32 | 48.6% | +£1.00 | 1.12× |
| £3.70 — 100+ units in one shipment | £9.92 | 51.8% | +£1.60 | 1.19× |
| £3.30 — a real bulk order | £10.32 | 53.9% | +£2.00 | 1.24× |

Read the last column: **a pound off the cost is worth as much as 12% more orders**, and it
arrives without a single extra customer, ad click or returns risk. Compare that with the same
pound taken off the price, which gives away £1 of profit on every unit and needs 13% more orders
just to stand still (§3d of the sourcing doc).

So the levers, in order of what they are worth per hour of effort:

| Lever | What it does | Why it ranks here |
| --- | --- | --- |
| **1. Landed cost** | £1 off = £1 on, for ever | No extra orders, no extra work, compounds with volume |
| **2. Warehouse** | China-direct 10–20 days → UK stock 2–4 days | The single biggest conversion difference on the page, and the one that makes returns survivable |
| **3. Repeat purchase and basket size** | A £12 basket becomes a £28 order; a second order costs nothing to acquire | The only lever with no ceiling |
| **4. Price** | Set by the market | Almost always the wrong dial, and the one everybody reaches for first |

## 2. The stages, and the number that lets you leave each one

Each stage has a gate. If the gate is not met, the answer is not "try harder" — it is "not this
product", and you spend the next hour on a different listing.

### Stage 0 — Choose a lane, not a catalogue

Three to five departments, and only shapes you can describe in one sentence. Homeware, kitchen
storage and small furnishings work because the UK benchmark is easy to find and the parcel is
light. Plugs, chargers, anything mains-powered and anything a child might swallow do not: the
compliance is yours, forever, and it is not a margin question.

**Gate:** you can name the UK retailer whose shelf price you are measuring against.

### Stage 1 — Find the product

- AliExpress search, then filter to **Choice / UK warehouse / EU warehouse** first. If a UK-
  warehoused version exists, start there — it changes the promise, the returns and the customs
  position in one move.
- Sort by orders, not by price. A listing with 3,000 orders and 4.7 stars is a product that has
  already been tested by 3,000 people's expectations.
- **Reverse-image search** a UK retailer's product photo. That is how you find the actual factory
  listing behind a £26 shelf price — and how you learn whether the UK seller is buying the same
  thing you are looking at.
- Ignore anything with a "was" price, a mystery multipack, or a 20-day dispatch.

**Gate:** you have the item ID, the landed cost to the UK, and a URL for a UK price you believe.

### Stage 2 — Vet the seller before you vet the product

Four questions, in a message, and the answers are the decision:

1. Is this in stock in a UK or EU warehouse, and which one?
2. What is the price for 10, 50 and 200 units, delivered to a UK postcode?
3. Can you ship under my invoice and with no AliExpress paperwork inside the parcel?
4. What is the lead time in November and around Chinese New Year?

Then order one at retail. It is the cheapest research you will ever buy: you get the real lead
time, the real packaging, the real quality, and something to photograph.

**Gate:** it arrived, it is what the photos promised, and you have a landed cost you trust.

### Stage 3 — Price it, then let the refusal decide

```bash
cd commerce
npm run import:aliexpress -- my-export.csv --sweep
```

**Gate:** 20% net or better, and a price within about £2 of the UK benchmark. If the sweep says
the line needs £28 against a £13 market, the product is wrong — heavy, bulky, or already sold at
cost by someone with a container. Move on.

### Stage 4 — Publish properly, or do not publish

A paragraph in `catalogue/editorial.ts`, a photograph you own, the correct `Origin`, and the four
pre-contract facts from §3b. This is the part that separates a shop from a spreadsheet, and it is
the part most AliExpress shops skip — which is exactly why the ones that do it stand out.

**Gate:** the product page would survive a chargeback and a Google Quality Rater.

### Stage 5 — Test for 30 days, with a kill number decided in advance

Decide before launch what "working" means: say **1 order per 100 product-page visits within 30
days**. Under that, the product is not the problem — the traffic is, or the price is, and you
learn which from the sweep and the search terms.

**Gate:** the kill number, hit or missed. Missed twice on two products in the same category means
the category is the problem, not the products.

### Stage 6 — Convert the winner to stock

This is where the money actually changes, and almost nobody does it. Once a line sells 20+ a
month, you have three ways to buy it, and each one costs less than the last:

| How you buy it | Landed cost | Promise you can make | When to switch |
| --- | --- | --- | --- |
| Order at retail after the sale | £5.30 | 10–20 days, customs note | Day one, to test |
| Agent (CJdropshipping and similar) blind-ships from UK stock | ~£4.30 | 2–4 days, your invoice | After 20 orders a month |
| Bulk to a UK 3PL, 100+ units | ~£3.30 | 2–4 days, next-day possible | After 100 orders a month, or one good bundle launch |

At £8.32 an order the basket earns £166 a month at 20 orders. At £4.30 landed and 40 orders a
month — the volume a 2–4 day promise tends to bring — it earns £373. Same product, same shelf
price, 2.2× the money, and the only thing that changed was where the box was sitting.

**Gate:** the stock turn. If a month's stock does not sell in two months, you have bought a
warehouse problem, not a business.

### Stage 7 — Own the customer

Everything after the first sale is margin nobody else can take: an insert card, a review request,
a bundle that turns a £12 basket into a £28 order, an email list of people who bought homeware
from you once. A second order from the same customer is the only order in the business that costs
nothing to acquire.

**Gate:** the share of revenue from repeat customers, measured monthly. This is the number that
decides whether you have a shop or a stream of one-off parcels.

## 3. What long-term profit rejects, plainly

- **Deep undercuts.** 20% under keeps 54% of the profit and needs 84% more orders (§3d). You are
  buying volume with money you do not have yet.
- **Spraying fifty SKUs.** Editorial copy, photographs and a UK price per line are the real cost.
  Ten properly published lines beat fifty rows in a CSV, and they are the ones that rank.
- **Mains-powered and children's goods from China-direct.** Conformity is not a margin problem,
  it is a liability you carry for the life of the product.
- **One supplier, one warehouse, one country.** The Chinese New Year shutdown and the
  November–December peak are on a calendar. A catalogue with no UK stock has six bad weeks a
  year, every year.
- **Pricing from cost.** It produces a shop that is either too dear to sell or too cheap to live,
  and it cannot tell you which until the returns arrive.

## 4. This week, in order

1. Pick three products from AliExpress search, filtered to UK-warehoused where possible.
2. Find a UK price for each — Argos, Dunelm, The Range, John Lewis, Wayfair — and write the URL
   down next to it.
3. Put them in a nine-column spreadsheet (`docs/aliexpress-import-runbook.md`).
4. `npm run import:aliexpress -- my.csv --sweep`. Expect at least one refusal; that is the file
   working.
5. Order one of whatever survives, at retail, and time how long it takes to arrive.
6. Write the paragraph while you wait for it. That is the product.
