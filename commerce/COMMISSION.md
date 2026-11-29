# How the money actually comes in

Three routes, three different words for "commission", and only one of them is
what most people mean by dropshipping. They are not interchangeable, and the
arithmetic differs enough that picking the wrong one quietly loses money.

| Route | What you do | What you get | Where the money is thin |
| --- | --- | --- | --- |
| **Resell** | Take the supplier's product file, set your own retail price, keep the difference | Margin — retail minus trade, minus carriage, fees, returns | Commodity homeware margins are single-digit percent unless you add something |
| **List on a marketplace** | Send products to The Range, eBay, OnBuy, Amazon; they bring the shopper, you fulfil | Revenue minus a commission of roughly 5–20% | You do not own the customer, and the commission is charged on delivery too |
| **Refer** | Write pages that send shoppers to a retailer with your affiliate link | A commission of roughly 5–10% of the sale | You have to build the traffic first; a click that buys nothing earns nothing |

Fees and rates below were checked in November 2026 and move. Every figure is
linked so you can check it again before you price anything.

---

## 1. Reselling: the margin, worked out honestly

The demo product in this repo is a bamboo shelf at **£49.99**. Take plausible
trade numbers for a UK homeware dropshipper and follow the £49.99 to the bottom.

| Line | Amount | Why |
| --- | --- | --- |
| Retail price (VAT inclusive) | £49.99 | What the shopper pays |
| Less VAT at 20% | −£8.33 | You collect this for HMRC; it was never yours |
| **Net revenue** | **£41.66** | |
| Trade cost of the goods | −£32.00 | A typical trade price is 60–70% of a supplier's RRP |
| Carriage to the customer | −£4.50 | "Free delivery" is free to the shopper, not to you |
| Card / wallet fees (≈1.5% + 20p) | −£0.95 | Charged on the gross £49.99, VAT included — the card processor does not care what you owe HMRC |
| Returns provision (4% of orders, ~£12 each all-in) | −£0.50 | Resealed goods, return postage, the occasional write-off |
| **Left over** | **£3.71** | **8.9% of net revenue, 7.4% of the retail price** |

That £3.71 has to pay for advertising, the site, and your time. At a £0.60
cost-per-click and a 3% conversion rate, one sale costs about £20 in ads — which
is **five times the entire margin**. That is the trap: the maths works only if
traffic is free (search, social, a list) or the margin is much fatter.

Two ways to make the number bigger:

- **Sell something with a real markup.** Measured across 221 real dropshipping
  products, the median markup is about **4×** cost, and home goods average around
  **5×** ([productlair](https://productlair.com/blog/how-to-price-dropshipping-products)).
  A £32 trade item priced at 4× is £128, not £49.99. The supplier's RRP is a
  suggestion aimed at a big retailer's cost base, not yours.
- **Sell a range, not a product.** Bundles, a set, a gift box, your own
  photography and copy. The margin comes from the shopping experience, because it
  cannot come from the goods.

Published UK benchmarks put dropshipping **net** margins at roughly **5–15%**, with
gross margins of 15–30% before ads
([sellerbookkeeping](https://sellerbookkeeping.uk/ecommerce-profit-calculator/),
[thesecondincome](https://thesecondincome.uk/articles/dropshipping-uk-guide.html)).
If a supplier's "commission" sounds like 30%, that is usually a markup you are
expected to apply, not a rebate you receive.

**VAT, before you do any of this.** The UK registration threshold is **£90,000**
of turnover in a rolling 12 months. Below it you are not charging VAT — which
means your prices are 20% cheaper than a registered competitor's, and you cannot
reclaim the VAT on your costs. Above it, every price in the example above
changes. Model both before choosing a price.

---

## 1a. Where the retail price comes from: the UK market, not the cost

There are two ways to set the price of a resold line, and only one of them is a decision.

**Cost-plus** takes what you paid and adds a percentage. It is fast, it is what most
dropshipping calculators do, and it cannot tell you whether anybody will pay it. A £4.10
basket that lands at £5.30 becomes £10.60 at 100% mark-up and looks healthy — until the same
basket is £7.99 on three UK sites and yours is the fourth.

**Market-first** takes what the same product actually sells for in the UK, undercuts it a
little, and then asks whether the cost leaves a margin at that price. If it does not, the
line is refused rather than listed at a loss. The shop does this in code:

```
npm run import:aliexpress -- examples/aliexpress-export-sample.csv
```

Retail is the cheapest UK benchmark less 10%, rounded down to `.99` and never above the
benchmark; the margin is then proved with the same `marginFor` cost model as every other
product (VAT, Stripe, fulfilment, returns provision); anything under 20% net is refused with
the price it would have needed. Both numbers are settings: `UNDERCUT_BPS` and
`MIN_MARGIN_BPS`.

Two things follow, and both are useful:

- The **commission you can charge** is set by the market gap, not by your taste. Where the
  gap is thin (a heavy cast-iron trivet that costs £13 to land and sells for £12.99 in the
  UK), there is no commission to take at any price and the honest answer is "not this one".
- The **warehouse you ship from is a column** — `Origin` = `UK`, `EU`, `US` or `CN`. It
  changes the delivery promise on the page, and it changes the maths: China-direct means
  10–20 days, a customs position to explain and 60-day buyer protection to sit inside;
  UK-warehoused means the ordinary 2–4 day promise and a higher landed cost. Same product,
  two businesses.

The refusal list is the feature. A shop that lists everything it can import is a shop that
finds out about its own losses one order at a time.

---

## 2. Marketplaces: commission, and who owns the customer

You keep your own stock (or your supplier's), list on someone else's shop, and
pay a percentage. Useful when you have products and no traffic; expensive when
you have both.

| Where | Commission | Fixed costs | Notes |
| --- | --- | --- | --- |
| [The Range Marketplace](https://marketplace.therange.co.uk/) | **11–15%** of the total including delivery: 11% toys and pets, 13% furniture, home and lighting, 14% garden, 15% cooking, dining and clothing | None — no monthly fee, no listing fee | "No sale, no fee". Commission may not be returned when an order is refunded; 90 days' notice of fee changes. Service standards: 98% despatched on time, under 1% cancelled for stock, late delivery penalty 10–30% of order value ([detail](https://e-tailize.com/integrations/selling-on-the-range/), [guide](https://www.plusranger.co.uk/blog/selling-on-the-range-marketplace/)) |
| [eBay UK](https://www.ebay.co.uk) business seller | **11.9%** home, furniture and DIY up to £500 (7.9% above), **10.9%** garden and patio, toys, baby, health and beauty | 30p per order (40p over £10) + 0.35% regulatory fee, all plus VAT | Fees are on the total including postage ([rates](https://getprivy.co.uk/articles/ebay-fees-uk)) |
| [Amazon UK](https://sell.amazon.co.uk) | **8–15%** referral by category | £25/month pro account (excl. VAT), plus fulfilment if you use FBA | Largest demand, most competition, and you are a guest in someone's shop |
| [OnBuy](https://www.onbuy.com) | Quoted as **5–9%** by its own marketing; a 2026 review reports a **15% standard** with category exceptions | From £19–25/month, waived in some months under £500 of sales | Conflicting published numbers — get the current fee schedule in writing before pricing ([one source](https://marqetir.com/marketplaces/onbuy), [another](https://www.livebusinessblog.co.uk/why-is-onbuy-so-cheap/)) |

Marketplace commission is charged on the **total including delivery**, so "free
delivery" costs you twice: once in postage and once in commission on the postage
you did not charge. Work the percentage into the list price, not out of the
margin afterwards.

---

## 3. Referring: affiliate commission, which is the word most people actually mean

Here you do not hold stock, take payment or handle returns. You write the pages,
send the click, and get paid a percentage when it converts. It is the only one of
the three where **you** are the one being paid a commission.

| Programme | Rate | Cookie | Paid | Catch |
| --- | --- | --- | --- | --- |
| [Aosom UK affiliate](https://www.aosom.co.uk/page/business) (via Awin) | **6–10%** by category: 8% garden and outdoor, 8% home, 8% pet, 7% DIY, 7% health and beauty, 10% toys, 10% sports | 30 days | Monthly, through Awin | About £150 average order value; £25 bonus at 50 sales, £50 at 100 ([rates](https://commission.academy/blog/best-garden-shed-affiliate-programs/), [Awin listing](https://ui.awin.com/merchant-profile/17151)) |
| The Range | Affiliate programme runs through the usual networks; rates vary by network and season | Network default | Network cycle | Check the current rate in the network, not on a blog |
| BigBuy, Avasam, Syncee, Spocket | Referral programmes for signing up other sellers, not for selling products | — | — | Small, one-off, and not a business |

Realistic affiliate arithmetic: a 30-day cookie, a 3% conversion rate and an £80
average order means **100 clicks ≈ 3 sales ≈ £19.20** at 8%. EPC (earnings per
click) for Aosom UK is quoted around **£0.39**, which is why affiliate income is
a content business: the money is in the pages that rank, not in the links.

**Why this matters for this repository.** The catalogue builder already produces
the two things an affiliate site needs: crawlable pages with real product facts,
and a validated Merchant feed. A "shop" with no checkout, honest about it, is a
legitimate affiliate asset — and it is the cheapest way to find out which
products people actually want before you buy stock or take on a feed.

---

---

## 4. The four routes people actually ask about

Alibaba, AliExpress, Amazon and eBay get used as if they were the same thing.
They are four different businesses:

| You are… | The route | What you are paid |
| --- | --- | --- |
| Buying at trade price and shipping it yourself | **Alibaba** — a factory directory, not a programme | No commission at all. Your margin, after freight, duty and VAT at import |
| Sending a shopper to a marketplace with your link | **AliExpress Portals / Amazon Associates / eBay Partner Network** | A percentage of the order, capped per sale, on a cookie that expires |
| Selling on someone else's marketplace | **Amazon / eBay / The Range as a seller** | The sale price minus a referral fee of roughly 11–15% |

### The rates, in one table (checked November 2026)

| Programme | Route | Rate | Cookie | Per-sale cap |
| --- | --- | --- | --- | --- |
| Amazon UK Associates | refer | 2.5–5% | 1 day | none |
| AliExpress Portals | refer | 1.8–5.4% | 3 days | US$50 per sale, converted at 0.79 — the cap is the programme's, the conversion is ours |
| eBay Partner Network | refer | 1–4% | 1 day | US$100 per transaction at the bottom of the published US$100–550 range, converted at 0.79 |
| Aosom UK affiliate (via Awin) | refer | 6–10% | 30 days | none |
| Alibaba (sourcing, not affiliate) | resell | margin, not commission | n/a | none |
| eBay UK (as a seller) | marketplace | 10.9–11.9% | n/a | none |
| Amazon UK (as a seller) | marketplace | 15% | n/a | none |
| The Range Marketplace | marketplace | 11–14% | n/a | none |

Every figure above lives in [`src/affiliate.ts`](src/affiliate.ts) as a typed
object with its source URL, the date it was checked, the gates that must be
passed before it pays, and the catch the marketing page leaves out. The doc is
generated from the same objects the tests assert against, so the two cannot
drift:

```bash
cd commerce
npx tsx -e "import('./src/affiliate.ts').then(m => console.log(m.routeTable()))"
```

### Alibaba: no commission, which is the point and the problem

Alibaba is a directory of factories. You do not "earn a commission"; you agree a
trade price, usually with a minimum order quantity per colour or size, and then
pay freight, duty and 20% import VAT before the goods reach a UK shelf. The
trade price is **not** the landed cost, and for a single-unit order the landed
cost is usually higher than the retail price on Amazon. It is the right route
for a short own-brand range bought in hundreds, and the wrong route for a shop
that sells thirty-two different things.

### AliExpress: 1.8–5.4% in the UK, 3-day cookie, US$50 cap

The headline rates quoted by affiliate blogs (9% on home and garden, up to 50%
on "hot products") are not the UK rates. UK traffic is paid at the bottom of the
range, the cookie is three days, and the commission is **capped at US$50 per
sale** — about £39. On a £900 sofa the cap turns 5.4% into 4.3%; on a £2,000
order it turns it into 2%. Payout is monthly, after roughly 60 days of
validation, with a minimum threshold.

The other cost is time: AliExpress delivery is measured in weeks, so return
rates are higher, and returns are deducted from commission. The honest use is
accessories and small goods under about £40, where the cap never bites.

### Amazon UK Associates: 3–4.5% on home, 24-hour cookie, and an API gate

Amazon pays a fixed rate by category — around 4% for home, kitchen, garden and
DIY, less for electronics, more for fashion and luxury beauty. The cookie lasts
**24 hours**, the shortest of the three. The Product Advertising API, which is
the only sustainable way to keep prices and stock accurate across thousands of
products, requires **three qualifying sales in 180 days** before it will answer
you at all. Until then you are hand-building links, which is exactly the work the
catalogue pipeline in this repo exists to avoid.

### eBay Partner Network: 1–4%, 24-hour cookie, US$100–550 per-transaction cap

eBay pays less per sale than Amazon and caps each transaction (about £79 at the
bottom of the published US$100–550 range). A separate, invite-only **Ambassador**
programme pays a flat 7.5% on selected categories to approved creators; it is not
available to a new account and should not be planned around. eBay is a good
second link on a page, and a poor primary business for considered purchases.

### What this means for a shop like this one

A £49.99 sale earns:

- **£4.00** as an Aosom affiliate at 8% on a 30-day cookie, with no stock;
- **£3.71** net as a reseller, after VAT, trade cost, carriage, card fees and a
  returns provision — and you carry the stock and the returns.

Referral wins at this price, by 28p, with none of the risk. The same comparison at
a £180 garden furniture basket, where a referral is capped and the resale margin
is 3.4×, reverses. That is the whole decision, and it is why `routeFor()` in
`src/affiliate.ts` keys on basket size and markup rather than on the commission
percentage alone.

```ts
import { compareRoute, programmeById, routeFor } from "./src/affiliate";

compareRoute(programmeById("aosom-affiliate"), {
  retail: money(4999), trade: money(3200), carriage: money(450), category: "home",
});
// { referred: 399, resold: 371, winner: "refer", difference: 28 }

routeFor({ averageOrder: money(4999), markupMultiple: 3.2, hasFreeTraffic: true });
// { route: "refer", because: "Under a £60 basket … referral carries no stock risk." }
```

---

## Which one to pick

| Your situation | Route | Why |
| --- | --- | --- |
| No audience, no stock, £200 to spend | Affiliate pages first, on a narrow niche | No cash risk, and it tells you what sells |
| A niche audience already (a club, a following, a local trade) | Resell a short range | You can charge for curation instead of competing on price |
| Products, no traffic | Marketplace, starting with the lowest commission in your category | Someone else's shoppers, commission you can see |
| Products and traffic | Your own shop, marketplace as a second channel | Keep the margin where you earned it |
| A supplier offering "30% commission" and no paperwork | Walk away | Real trade terms are on a price list, not a promise |

## The traps worth naming

- **"Dropshipping academies"** that sell courses and a "done-for-you store" for a
  monthly fee. The fee is their business; your shop is the product.
- **Commission that only pays on your own recruits.** That is a pyramid with an
  ecommerce vocabulary.
- **Cashback and coupon sites** as your only traffic: they take the commission
  you were counting on, and the customer was going to buy anyway.
- **Free returns with a 15% commission platform.** Two costs on one order, and
  the commission may not come back when the order does.
- **A supplier's RRP.** It is set for a retailer with different costs. Price from
  your own numbers.

## A 30-day way to start, with the files in this repo

1. **Week 1 — accounts.** Apply to Aosom B2B (or Avasam if you want a directory
   first), a Stripe account, and one marketplace where your category's commission
   is lowest. Nothing is live yet.
2. **Week 2 — download, don't retype.**
   ```bash
   cd commerce
   npm run feed -- --url "<the feed URL from your supplier portal>" --name supplier
   npm run site -- feeds/supplier-<date>.csv
   ```
   Read the issues list. Every "no GTIN", "no image" and "repaired" line is a
   product that would have failed silently later.
3. **Week 3 — price and rewrite.** Put your own numbers in, apply the margin
   arithmetic above, and rewrite the first paragraph of every description. The
   supplier's copy is on fifty other shops.
4. **Week 4 — decide, with evidence.** Publish the catalogue, submit the Merchant
   feed, and watch which pages get clicks. Only then decide whether to take the
   marketplace commission, buy stock, or stay affiliate.

Nothing in this repository takes a payment. `GAPS.md` says what has to be built
before it can, and in what order.
