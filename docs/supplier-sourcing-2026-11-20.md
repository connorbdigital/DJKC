# Where dropshippers get their suppliers, and whether AliExpress belongs here

*20 November 2026. Every supplier fact below was read off the supplier's own page today
(or says plainly that it was not). The AliExpress section cites its sources by name
because the numbers are the argument.*

You asked three things: where the dropshippers on those lists get their stock, whether
AliExpress products could go on this shop, and for more suppliers like Aosom. Short
answers first:

1. **They buy from wholesalers and brands, not from a magic supplier list.** "Dropship"
   is a *fulfilment* agreement — who posts the parcel — not a source of goods.
2. **AliExpress is possible and I would not do it on this shop**, for reasons that are
   legal before they are aesthetic (§3).
3. **Three to apply for next, all Aosom-shaped**: Costway UK (free, daily CSV, two UK
   warehouses), Furniture To Go (trade-only furniture, no minimum order), VonHaus
   (trade account, own-brand home and garden). Detail in §2.

---

## 1. Where the stock actually comes from

There is no dropshipping warehouse in the sky. Every product on every one of those
lists was made by someone and is sitting in a building owned by someone. What varies is
how many companies stand between the factory and your customer.

```
factory ──▶ brand / importer ──▶ wholesaler or distributor ──▶ dropship seller ──▶ you ──▶ customer
   (China,        (owns the           (holds the pallets,        (agrees to post        (your shop)
    UK, EU)        design, the         sells singles on)          single units to
                   brand, the                                     your customer)
                   compliance)
```

The four kinds of supplier you will meet, and how to tell them apart:

| Kind | Who they are | Examples on our list | What it means for you |
| --- | --- | --- | --- |
| **Wholesaler with a dropship arm** | Holds real stock in a UK warehouse; dropship is a side door for small retailers | Pound Wholesale, Something Different | Best delivery times and returns. Trade prices, application required |
| **Brand direct** | Makes or owns the product, sells trade, ships it | **Aosom**, **Costway**, VonHaus (Domu Brands), Prodigi, Printful | Own-brand means no *identical-photo* price war — but see §1a: your supplier is also your competitor |
| **Aggregator / marketplace** | Holds no stock; connects you to hundreds of the above | Avasam, Syncee, Spocket, AppScenic | One login, 200k products, and a monthly fee. Two margins in the chain |
| **Sourcing agent** | Buys from Chinese factories and ships for you | CJdropshipping, Saleyee, EPROLO | Cheapest unit cost, longest delivery, and *you* are the importer |

**The tell is the return address.** A wholesaler takes the parcel back to their own unit
in Ipswich or Sheffield. An agent's "returns" mean a dispute with a factory. Ask before
you list anything: *where does a return go, and who pays the postage?*

**Where the catalogue comes from** matters as much as where the stock does. In order of
usefulness to this shop:

1. **An API** — live price and stock, per variant. Prodigi, BigBuy.
2. **A dated CSV/feed** — re-downloadable, so stock is a number rather than a memory.
   Costway posts one daily; Aosom's trade portal has live feeds; Avasam syncs stock every
   30 minutes.
3. **A trade portal you log into and order from** — fine for fulfilment, useless for
   listing 3,000 products by hand.
4. **A spreadsheet someone emails you** — how most small UK wholesalers still work.

This repository's `npm run feed` → `npm run site` pipeline takes 2 and 4. It cannot do
3, and it should not pretend to.

---

## 1a. Aosom specifically: it is the brand, not a warehouse that resells

Asked directly, so answered from Aosom's own pages rather than from the listicles.

**It does not buy from a wholesaler. It is the importer.** The group is headquartered in
**Ningbo, Zhejiang, China**, with subsidiaries in Hunan and Shenzhen and nine overseas
subsidiaries (US, Canada, UK, Germany, France, Italy, Spain — plus Ireland, Portugal and
Poland for selling). Its own B2B site describes the model as "independent site + overseas
warehouse" built on "high-quality domestic manufacturing and supply chains" — *domestic*
there meaning Chinese. In plain terms:

```
Chinese factories ──▶ Aosom's own brands ──▶ Aosom's own overseas warehouses ──▶ you ──▶ customer
   (to their design        (HOMCOM, Outsunny,        (5 in the UK, 30+ worldwide,
    and compliance)         PawHut, Vinsetto…)       700,000+ m², self-operated)
```

The brands are theirs, not licensed: **HOMCOM** (home and living), **Outsunny** (garden
and outdoor), **PawHut** (pet), **Vinsetto** (home office), **Kleankin** (bathroom),
**Durhand** (tools), **ZONEKIZ**, **Aiyaplay**, **Sportnow** — nine or ten depending on
which country's site you read, which is itself a hint that the range is assembled, not
manufactured, by Aosom.

**And yes, the warehouses are its own.** Aosom's UK business page says *"we have 5
warehouses in the UK with over 1 million sq ft warehouse space"*, and the group's B2B
page claims *"more than 30 self-operated overseas warehouses, covering over 700,000
square metres"*. That is why a 3–4 day delivery is possible on a garden bench, and why the
stock number in their feed means something: the pallet is already in Northampton.

| The UK legal entity | |
| --- | --- |
| Trading as | Aosom (aosom.co.uk) since 2012 |
| Company | **MH Star UK Ltd**, Companies House **07361121**, incorporated 31 Aug 2010, status active |
| VAT | GB 103973325 |
| Registered office | 1 Northampton Cross Logistics Park, Northampton NN4 9FH (moved from Perivale, Greenford, in November 2025) |
| Catalogue | 8,000+ express-delivery products, live product feed with stock and price, tiered trade discounts — "the more you spend, the higher the discount" |

**What that means for this shop, in four sentences.** You are not the importer of record,
so the £135 consignment problem, the import VAT and the UKCA/CE duty in §3 below belong
to MH Star, not to you — which is the whole reason this is a better answer than
AliExpress. You are selling *their* brand at *their* trade price, so the only margin lever
is the volume tier, not your pricing. They sell the same SKUs themselves on Amazon, eBay,
B&Q and The Range, so **your supplier is also your competitor on the identical product** —
ask for their resale-price policy in the first email, and ask whether they enforce it.
And because the stock is real and theirs, ask where a return goes and who pays the
postage; that answer, not the discount, is what decides whether the arrangement works.

**One thing to check yourself.** Two third-party aggregators give contradictory 2024
figures for MH Star UK Ltd (one shows shareholders' funds of about £10m, another a
negative net worth). Do not trust either summary: the filed accounts are free at
<https://find-and-update.company-information.service.gov.uk/company/07361121>. A supplier
holding your customers' orders should be a supplier whose accounts you have actually
opened.

---

## 2. More suppliers like Aosom — the shortlist

Aosom's shape is specific: **own-brand bulky home, garden and pet goods, held in its own
UK warehouses, at trade prices, with a live feed** (§1a explains why that is a different
kind of animal from a wholesaler). That combination is rare because bulky goods are expensive to store
and post, so most of the market avoids them. These are the ones that match.

| Supplier | What it is | What you get | Apply at | Confirmed today |
| --- | --- | --- | --- | --- |
| **Costway UK** ⭐ | Home, garden, furniture, fitness, toys. **Two UK warehouses**, Ipswich | **Free to join**, no fee; free UK-mainland delivery; 2–4 business days; **daily CSV with image links, descriptions and stock** after certification; 90-day quality guarantee; tiered trade discount 10% at under £2,000 of sales rising to 20% at £30,000+ | <https://www.costway.co.uk/dropship-with-costway> | **Yes** — read it off their page: 3,000+ products, certification in 2–5 business days |
| **Furniture To Go** | Trade-only flat-pack furniture, Portsmouth, 2,000+ lines | No minimum order, next-day delivery, dropship to your customer | <https://furniture-to-go.co.uk> | **Partly** — the domain and terms come from their own LinkedIn and Facebook pages; I could not open the site from here |
| **VonHaus** (Domu Brands) | Own-brand home, garden, power tools, storage, Manchester | Trade account with exclusive pricing, 1,000+ products, real-time stock visibility, bulk-order support; verification takes 1–3 working days | <https://www.vonhaus.com/vonhaus-trade-enquiries> | **Yes** — trade programme page |
| **Geko Products** | Artificial plants, home furniture — the list's pick for home & garden beside Aosom | Not stated by them: the site returned a server error twice today | <https://gekoproducts.co.uk> | **No** — do not quote it until it loads |
| **Baumhaus** | Trade-only furniture, Oxfordshire, runs its own delivery firm for fragile goods | Named-day delivery, one-man up to 80 kg, two-man room-of-choice, order integration | *address not confirmed from here* | **No** |
| **Hardware & Gardenware** | Live UK shop (Astburys) — ironmongery, weed-control fabric, frost fleece | Real products, real prices, 40-day returns; **no dropship programme stated on the page** | <https://hardwareandgardenware.co.uk> | **Yes, as a shop** — not as a supplier |

**What I would do, in this order.** You have applied to Aosom — good, it is the best fit
and the only one of these with a feed already proven to work at scale. While you wait:

1. **Costway.** Free, and the only one here that hands you a *daily CSV* without a
   subscription. It is the fastest route to a shop with 300 products on it that are
   genuinely in stock in Ipswich. The 10% starting discount is thin — the margin comes
   from the tier, so the maths has to assume Level 1 for the first month.
2. **Furniture To Go.** Furniture is where Aosom's margins are, and this is the
   no-minimum-order way in. Ask for the feed format in the first email; if there isn't
   one, it is a portal supplier (§1, rank 3) and only worth it for a dozen hero products.
3. **VonHaus.** Own-brand means you are not the fifth shop selling the same gazebo. It
   is a trade account rather than a true dropship feed, so treat it as a range to buy
   in, not a catalogue to import.

Skip the directories for now. The Wholesaler and eSources are lead lists: useful in an
afternoon when you want 20 more names, useless as a way to get a feed this week.

---

## 3. AliExpress: possible, legal, and the wrong tool for this shop

*(If you want it anyway — and you do already have them as a supplier — §3a is the operational
answer: the four routes, the platform rule text, and what to ask the seller.)*

**Is it technically possible?** Yes. AliExpress has a Dropshipping Center and thousands
of third-party apps (AutoDS and friends) that push listings into Shopify or a CSV. Our
importer would take such a CSV the same way it takes any other.

**Is it a bit much?** For *this* shop, yes — and the reasons are concrete rather than
taste.

### The three tripwires, in the order they bite

1. **You become the importer of record.** Under £135 per consignment, VAT is collected
   at checkout and there is no customs duty. **Above £135, you import it**: import VAT,
   duty by commodity code, and a carrier handling fee of roughly £8–£12 on top. A
   £400 furniture order that "looked like dropshipping" arrives with a bill attached to
   your name, not the customer's. (Sources: HM Revenue & Customs guidance as summarised
   by *AliDrop*, "AliExpress import tax and customs duties 2026"; *Alishopping Tools*,
   "UK Dropshipping VAT 2026".)

2. **Product safety is your problem, not theirs.** Goods sold in the UK have to meet
   UKCA/CE marking, labelling and the relevant safety regulations — and the Office for
   Product Safety and Standards is explicit that this duty sits with the business that
   puts the product on the market. Electricals, toys and children's goods carry extra
   requirements. Most AliExpress listings were never made to UK standards. (Sources:
   OPSS, "Product safety advice for businesses"; *Epic Sourcing*, "Is AliExpress safe
   for UK buyers? 2026"; *Teemdrop*, "AliExpress dropshipping UK".)

3. **Consumer law does not care where the parcel came from.** The Consumer Rights Act
   2015 and the Consumer Contracts Regulations 2013 (14-day cancellation) apply to the
   sale *you* made. A supplier who will not take a return is your problem, not a defence.

Add the two commercial ones on top: counterfeits and design copies expose you to
Trading Standards, and a 7–15 day delivery window contradicts the delivery promise the
shop already prints.

And the rule is tightening rather than loosening: HM Treasury and HMRC confirmed on
13 July 2026 that the £135 low-value import duty relief will be removed **by October
2028 at the latest**, moving duty responsibility onto sellers and marketplaces.
(*Nichedropshipping*, "Shipping fees AliExpress new law", October 2026.) A model that
depends on the relief has a dated expiry.

### What the shop itself cannot survive

Three things this repository is built around break immediately:

- **Stock truth.** The shop prints "in stock" or "made to order" and means it. An
  AliExpress listing's stock is a stranger's guess, and their price changes without
  telling you.
- **Delivery promise.** Every page carries a delivery window. 7–15 days from Shenzhen
  is not that window.
- **Honest data.** No GTINs, no reliable dimensions, no material composition — and the
  shop's whole argument is that its product pages do not invent things. (Prodigi taught
  us this already: it publishes no GTINs, so the EAN column stays empty rather than
  filled with a guess.)

### What to do instead, if the appeal is cheap goods

- **UK-warehoused sourcing agents** — CJdropshipping and Saleyee both hold stock in UK
  warehouses. Same factory economics, 2–5 day delivery, one supplier to chase. Filter
  hard to UK-stocked SKUs and ignore the rest of the catalogue.
- **Buy a sample, list nothing.** If you want to know whether a £6 gadget sells, buy
  three, photograph them, and sell them as your own stock. That is a shop; the other
  thing is a wager with your name on the invoice.
- **Print on demand stays the cleanest China-free margin** — Prodigi is already wired
  in, and the catalogue script in `docs/prodigi-catalogue-2026-11-20.md` turns their
  product list into importable rows.

---

## 3a. If you still want AliExpress: the four ways people actually do it, ranked

You said it plainly — AliExpress is already a supplier, and sellers on eBay and Amazon use
it. Both true. What is also true is that **the way most of them use it is against the rules
of both platforms**, and that the ones who stay are the ones who moved the stock to the UK
before they sold it. Here is the whole picture, including the rule text, because "people do
it" is not the same as "it survives".

### What eBay and Amazon actually say

| Platform | Allowed | Prohibited in terms |
| --- | --- | --- |
| **eBay** | Fulfilling orders "directly from a **wholesale supplier**", with you responsible for delivery inside your stated handling time | Listing an item "and then **purchasing the item from another retailer or marketplace** that ships directly to your customer" — eBay's own guidance names **AliExpress, Temu, Amazon and Walmart** as the retailers this covers |
| **Amazon** | A third party shipping on your behalf *if* you are the **seller of record**: your name and only your name on packing slips, invoices and outer packaging, with third-party marks removed, and you accepting and processing returns | "You may **not purchase products from another retailer and have that retailer ship directly to customers**." Retailer pricing inserts, a supplier's invoice in the box, or their branding on the carton all break the same rule |

Neither policy is a grey area, and both are enforced by things that leak: the parcel
arrives in AliExpress or Temu packaging; the tracking number belongs to a carrier account
that is not yours; the item location says China on a listing that promised Manchester; a
customer complains that the invoice inside is for £3 less than they paid. On eBay that is
listing removal, selling-limit cuts and eventually MC011; on Amazon it is account health
and loss of seller-fulfilled privileges. And it is not only platforms: a counterfeit or
non-compliant electrical item bought from an AliExpress storefront puts the market
surveillance and the product-liability duty on **you**, because you sold it.

**So how do people keep doing it?** Because a retail-sourced order usually *arrives*, and
enforcement only happens when something else goes wrong first. The business model is not
"compliant", it is "undetected". That is a fine way to make £200 and a poor way to build a
shop that a customer is meant to trust with a wedding gift.

### The four routes, and what each one really costs

| # | Route | Compliant on eBay/Amazon? | Delivery to a UK customer | The catch |
| --- | --- | --- | --- | --- |
| 1 | **Retail drop** — customer buys, you order it on AliExpress to their address | **No** on both | 7–15 days, sometimes 25 | Banned outright; you are the importer of record above £135; returns are a dispute with a Chinese storefront |
| 2 | **UK-warehoused AliExpress/agent SKU** — filter the catalogue to stock already in a UK warehouse | **Yes**, if you have a trade agreement and it ships blind under your name | 2–5 days | A small slice of the catalogue; still someone else's packaging unless you agree otherwise |
| 3 | **Buying agent that re-packs** — CJdropshipping, Saleyee, HyperSKU buy from the AliExpress/1688 seller, inspect, re-label with your invoice, ship from their UK warehouse | **Yes** — this is the layer that makes you seller of record | 2–5 days from UK stock, slower if it has to come from China first | You pay an agent margin; their stock list, not the whole of AliExpress |
| 4 | **Bulk buy + UK 3PL** — order 50–200 units from the same seller, import once, store with a UK fulfilment centre (or your spare room) | **Yes** — you own the stock, so the dropshipping rules do not apply at all | 1–3 days, your packaging, your invoice | Cash up front, and you own the unsold stock. This is what "being a shop" means |

Routes 2–4 are the answer to your question. Route 1 is the one everybody talks about and
the one that ends accounts.

### How to turn an AliExpress seller into a supplier

AliExpress is a **shopfront**, not a factory — most stores there are trading companies
reselling from 1688 or a Zhejiang factory. That is fine, but you have to ask for the trade
relationship explicitly. Message the seller and ask for, in this order:

1. **Wholesale price list** at 50 / 100 / 500 units, and the MOQ.
2. **Where the stock physically is** — China, or a UK/EU warehouse. If they have UK stock,
   that single answer changes the whole proposition.
3. **UK conformity**: UKCA/CE declaration and the test report for anything electrical,
   a lighter or a child's item. No paperwork, no listing — that is the law, not a preference.
4. **Blind packing**: no invoice, no price tag, no promotional insert, neutral carton.
5. **An invoice in your company name**, with the HS commodity code, so the import is yours
   and documented.
6. **The returns address they will accept**, and who pays postage both ways.

Then search the same product on **Alibaba.com** and **1688**: the factory behind the
AliExpress listing is usually there with proper trade terms, certificates and a per-unit
price a third lower. AliExpress is where you *find* the product; Alibaba is where you *buy*
it.

### The maths that decides it

- **Under £135, bought at retail on AliExpress:** the platform collects UK VAT at checkout
  and the parcel is the seller's problem until it lands. Cheap to start, and it is the
  route the platforms ban.
- **Bulk import:** you pay 20% import VAT (reclaimable if VAT-registered), duty at the
  commodity rate (0–12%), plus a carrier handling fee of roughly £8–£12. Unit cost falls,
  working capital rises, and the compliance file becomes yours.
- **The £135 duty relief is being removed by October 2028** (HMRC, 13 July 2026). Every
  year that passes makes China-direct retail slightly worse and UK-warehoused stock
  slightly better. Build for the direction of travel.

### What this shop would have to change before it sold a single AliExpress parcel

Not a wish list — these are the promises already written into the site:

1. **The delivery promise.** The shop says made-to-order and UK-warehoused timing. A
   parcel from Shenzhen makes that a lie on the product page, and lying on a product page
   is the one thing this repository refuses to do.
2. **The returns address.** Consumer Contracts Regulations give 14 days to cancel whatever
   the supplier agrees. A return address in China means the customer pays £18 to send back
   a £12 item — which the law says is not good enough.
3. **The importer's identity.** Above £135 you are the importer of record: your name, your
   VAT, your conformity file, your liability if the item burns a kitchen.
4. **The stock truth.** `feedSource.ts` dates and hashes a feed. A retail listing has no
   feed, so the honest status is "made to order, 7–15 days", not "in stock".

**The shop now has a page for this.** `commerce/src/lanes.ts` and
`/pages/where-it-ships-from.html` set out the four lanes — UK 2–4 working days, EU 4–7, US
5–9, China 10–20 — each with its customs position, its returns address and the warehouses
behind it, marked either as read off the partner's own page or not yet re-checked. The page
exists so that the moment an international line is listed, the delivery window, the duty
warning and the returns address are already written down somewhere a customer can find them.

**Bottom line:** keep AliExpress as the place you *find* products and buy samples. Get the
stock into the UK — a UK-warehoused SKU, an agent that re-packs, or a pallet of your own —
before you sell it. Same factories, same prices roughly, and the four things above stop
being problems instead of becoming excuses.

---

## 3b. The "just order it after the sale" model, mechanically

The question, in your words: *can I not just order from them when my site sells one, let
them fulfil it, and put a commission on top?* On your own site — yes, and nobody can stop
you, because there is no platform to have a rule. That is the difference from §3a: eBay and
Amazon ban it, your own shop has no such rule, and the whole of the difficulty moves to
consumer law, customs and the maths.

Here is exactly what happens, in order.

### The parcel, and what is on the label

1. Your customer pays you. You keep the markup. Nothing has been bought yet.
2. You (or an app: DSers, AutoDS) place a **retail order on AliExpress**, addressed to your
   customer, and choose a shipping method. The cheap default is AliExpress Standard
   Shipping — the seller hands to Cainiao/4PX, it flies, it clears UK customs, and Royal
   Mail or Evri does the last mile. Typical door-to-door: **10–20 days**, and 25+ in
   November–December, over Chinese New Year (the factories close for two to three weeks in
   late January or February), or when a customs officer opens the box.
3. **The sender is the Chinese seller, not you.** The customs declaration (CN22/CN23) is
   completed by them, with *their* declared value and description — commonly a low figure
   or "gift", because that is what their other customers want. You cannot control it, you
   will not see it until the customer photographs the label, and if it is wrong the parcel
   is delayed or your customer is billed.
4. The tracking number is the seller's, on a carrier account that is not yours. For most of
   the journey it will not track on the UK carrier's site.
5. If it never arrives, you are inside AliExpress's **buyer protection window** — usually
   60 days from dispatch — while your customer is inside the Consumer Rights Act and has
   been waiting three weeks. You refund them either way; the dispute is your consolation
   prize.

**The one method that changes this:** AliExpress Choice / "Selection Standard" SKUs that
ship from a **UK or EU warehouse**. Two to five days, sometimes a neutral parcel, and the
customs question disappears. If you use AliExpress at all, that is the slice to use — it is
a small and changing part of the catalogue, so the filter is "ships from United Kingdom",
not a browse.

### Five duties that are yours, not theirs

| Duty | What it means in practice |
| --- | --- |
| **Be the seller** | The Consumer Rights Act 2015 runs between you and your customer. The AliExpress seller's terms are irrelevant to them: 30 days to deliver, 14 days to cancel under the Consumer Contracts Regulations, refunds from you |
| **Say it before the sale** | Pre-contract information: your business name and address, the total price including delivery, the delivery window, the cancellation right **and who pays return postage**. The product page has to carry it, not the order email |
| **Take the return** | A 14-day cancellation means a UK return address. Posting a £12 item back to China costs £15–£25 and takes a month, so in practice you refund and write off the goods — budget 5–10% of revenue for that, not 1% |
| **Be the importer** | Above £135 consignment value you are the importer of record: import VAT, duty, the commodity code, and the conformity file. There is no one behind you to blame |
| **Prove it conforms** | UKCA/CE for electricals, the Plugs and Sockets Regulations 1994 (a Chinese or US plug is illegal to supply here), toy safety for under-14s, REACH for anything a child might chew. A PDF certificate from an AliExpress listing is not a technical file |

### The arithmetic, worked honestly

The surprise is that the margin is usually **fine**. It is the promise that breaks.

| Line | AliExpress, ordered after the sale | UK-warehoused supplier |
| --- | --- | --- |
| Retail price | £24.99 | £24.99 |
| VAT owed (if VAT-registered) | −£4.17 | −£4.17 |
| Card fee (1.5% + 20p) | −£0.57 | −£0.57 |
| Goods and carriage | −£12.00 | −£16.00 |
| **Gross** | **£8.25** | **£4.25** |
| Refunds and lost parcels, 6% at £24.99 | −£1.50 | −£0.60 (stock comes back) |
| **Net** | **£6.75 (27.0%)** | **£3.65 (14.6%)** |

So the AliExpress route makes **more per order** — and that is exactly why so many people
run it. What the table cannot show is the second-order cost: a 10–20 day window against a
shop that advertises 2–4 days, a delivery estimate that a customs officer can overrule, a
returns policy you cannot honour, a "ships from China" label under a page that says UK, and
a chargeback rate that payment providers watch (Stripe starts asking questions around
0.75%). Retail arbitrage buys margin with trust, and trust is the only thing this shop is
actually building.

If you are **not** VAT-registered — under the £90,000 threshold — the same sale nets about
£10.92, which is a real difference and worth knowing before you decide the model is
unviable.

### The version of this that works

Keep the click, move one layer: an agent such as **CJdropshipping** will buy the same
AliExpress/1688 item, receive it, inspect it, re-label it with **your** invoice and post it
from a **UK warehouse**. Same order-after-the-sale mechanics, same roughly unit economics,
but:

- 2–5 working days instead of 10–20;
- your name and address on the parcel and the paperwork;
- a UK returns address the Consumer Contracts Regulations are happy with;
- a declared value you control, because the import is done in bulk by the agent;
- and the ability to say "UK-warehoused" on the product page without it being a lie.

Ask them, in writing: which UK warehouse, what the cut-off is, whether they will blind-ship
under your invoice, and what a return costs. Those four answers decide it.

**One last thing, because it is the part nobody mentions.** Chinese New Year, Golden Week
and the November–December peak do not announce themselves on a product page. A shop whose
whole catalogue is China-direct is a shop that is out of stock, late and apologising for
six weeks a year, every year, on a schedule it could have put in a calendar.

---

## 3c. What the shop now does with an AliExpress export, in one command

The rule the importer follows is the one sentence a supplier conversation keeps coming back
to: **the price comes from the UK market, and the margin is checked against the cost.** Not
the other way round. A cost-plus price is a price nobody compared with anything; the same mug
at £5.60 cost and £8.40 retail looks fine until the shelf opposite has it at £7.99.

### Warehouse is a column, not a decision

`Origin` on the catalogue file takes `UK`, `EU`, `US` or `CN` (and the words people actually
write: `GB`, `England`, `Spain`, `Valencia`, `Shenzhen`, `Hong Kong`). It is optional, and
**absent means UK** — so the existing thirty-two products keep the promise they already make.
What it changes is the promise itself:

| Origin | The line on the product page |
| --- | --- |
| UK / absent | `Free delivery · 2–4 working days`, the 2pm cut-off, next-day at £5.95 |
| EU | `4–7 working days · dispatched from the EU`, the customs position named |
| US | `5–9 working days · dispatched from the US` |
| CN | `10–20 working days · dispatched from China` |

and on a non-UK line the page loses the cut-off sentence entirely, because there is no 2pm
cut-off on a parcel that has a customs entry in front of it. It gains two key facts instead:
**Ships from** and **Import charges** — "Under £135, so no duty — and UK VAT is charged at
checkout", which is the §3a rule, said where a buyer will actually read it.

### The pricing rule, in arithmetic

For each row, in this order:

1. **Retail** = cheapest UK benchmark − 10% (the undercut), rounded *down* to `.99`, and never
   above the benchmark. Undercutting by a penny is not undercutting.
2. **Cost** = item price + shipping, both taken as gross and then net of VAT if the seller is
   VAT-registered, then put through the shop's own `marginFor` — Stripe fee, fulfilment,
   returns provision, the lot.
3. **Proof** = the resulting net margin. Under **20%** → refused. Negative profit → refused,
   with the price it would need.
4. **No benchmark and no comparable cost** → refused. A price with nothing to compare it to
   is a guess, and a guess is not a price.

Worked, from the sample export in `commerce/examples/aliexpress-export-sample.csv`:

| Product | Cost | UK benchmark | Retail (10% under) | Net | Listed? |
| --- | --- | --- | --- | --- | --- |
| Linen storage basket | £5.30 | £26.00 | £22.99 | 43.4% | yes |
| Marble coasters, set of four | £4.00 | £22.00 | £19.99 | 40.1% | yes |
| Bamboo drawer organiser | £3.30 | £14.99 | £12.99 | 19.7% | no — needs £13.10 |
| Cast iron trivet | £13.00 | £12.99 | £10.99 | −9.2% | no — needs £28 against a £12.99 market |
| Silicone utensil set (UK stock) | £1.70 | £9.99 | £8.99 | 6.1% | no — needs £10.60 |
| Teak serving board | £34.00 | £64.00 | £56.99 | 15.7% | no — needs £60.20 |
| Wall hook rail | £2.80 | — | — | — | no — no benchmark |

Two of seven survive. That ratio is the finding, and it is why the refusal prints the number
instead of quietly listing the row: the trivet is not a bad product, it is a product whose
weight makes the shipping the largest line on the invoice, and no commission fixes that.
The organiser is the opposite — a perfectly listable product that the *shop's* 20% floor
rejects at a 10% undercut, which tells you to undercut by 8% there rather than 10%.

### Running it

```
cd commerce
npm run import:aliexpress -- examples/aliexpress-export-sample.csv
```

It writes `catalogue/products-aliexpress.csv` and never touches `products.csv` — a script
that can overwrite the live catalogue is a script that can empty it. Then:

```
npm run art catalogue/products-aliexpress.csv   # art is committed, not rendered at build time
npm run site catalogue/products-aliexpress.csv  # look at the pages before publishing
```

The build will complain, correctly, on the first run: no description (the supplier's is not
copy), no GTIN or MPN (never invented — the validator wants an identity it can prove), and
`0 of 2 products have original copy`. Every AliExpress line needs a paragraph in
`catalogue/editorial.ts` first, and a photograph that is either yours or licensed. The
importer says so in its warnings rather than pretending the row is publishable.

`UNDERCUT_BPS` and `MIN_MARGIN_BPS` override the 10% and 20% defaults without a code change.

---

## 3d. "Can I undercut by 10% and still make the most money?"

Two different tens hide in that sentence, and they point in opposite directions.

**10% under the market** is a price. **10% net margin** is a target. The first is usually a good
idea; the second is nearly always a mistake, because at 10% net one return eats ten orders'
profit and the shop's floor is 20% for exactly that reason.

The linen basket in the sample export, cost £5.30 landed, UK benchmark £26.00, run through the
shop's own cost model:

| Price | Margin | Profit an order | Orders needed to beat £25.99 |
| --- | --- | --- | --- |
| £25.99 — at the market | 49.7% | **£10.77** | 1.00× |
| £23.99 — 5% under | 45.7% | £9.13 | 1.18× |
| £22.99 — 10% under | 43.4% | £8.32 | **1.29×** |
| £19.99 — 20% under | 35.2% | £5.86 | 1.84× |
| £14.30 — priced for a 10% *margin* | 10.2% | £1.21 | 8.9× |

So: **10% under keeps 77% of the profit per order and has to sell 29% more to come out ahead.**
That is a real hurdle but not a silly one — a 12% cheaper price winning fewer than 29% more
baskets is a shop with a traffic problem, not a pricing problem. Twenty percent under keeps 54%
and needs 84% more; by then you are working harder for less.

Pricing for a 10% *margin* is the trap. It makes 9× the sales look necessary to match a single
order at the market price, and no homeware elasticities are that generous.

### The percentage is the wrong dial anyway

Look at the rungs the sweep prints for that basket: 0% → £25.99, 5% → £23.99, 7.5% → **£23.99**,
10% → £22.99. Two different undercuts land on the same pound because prices end in .99. Which
means 7.5% gives away exactly as much margin as 10% and buys *less* — and "undercut by 7.5%" is a
sentence that will cost you money every month you keep believing it.

The dial that matters is the **price rung**, one pound apart:

- **£1 under the cheapest like-for-like UK listing** is what a shopper actually notices, and it
  costs about a tenth of the profit rather than a third. On this basket that is £24.99 — better
  than £23.99 for the same reason £23.99 is better than £22.99.
- Go lower only with a reason: a new listing with no reviews, a category where the shopper sorts
  by price, or a line you are deliberately using as the front door.

`npm run import:aliexpress -- file.csv --sweep` prints the file at 0, 5, 7.5, 10, 12.5, 15 and
20% under, with the profit if one of each sells, so the choice is made against numbers. The
`upliftNeeded` line is the one to read: it says how many extra orders the deeper price has to win
before the discount pays for itself.

---

## 4. What the shop needs from any supplier, in one list

Before you apply anywhere else, ask these five questions. A supplier who cannot answer
three of them is a portal, not a feed.

1. **Is there a feed** — API or dated CSV — and how often is it refreshed?
2. **Which warehouse** does my customer's parcel leave from, and what is the dispatch
   cut-off?
3. **Who takes the return**, at what address, and who pays the postage?
4. **Is delivery included** in the trade price, and what does a 30 kg parcel cost?
5. **What happens when the item is out of stock** after I have taken the money?

The importer in `commerce/` wants 1 and 2; the shop's returns page wants 3; the pricing
in `COMMISSION.md` wants 4; and the order adapter in `src/suppliers/` wants 5.

---

*Checked 20 November 2026. Costway's figures (3,000+ products, two UK warehouses, 2–4
business days, daily CSV, 90-day guarantee, 10–20% tiers, 2–5 day certification) are
from <https://www.costway.co.uk/dropship-with-costway>, opened today. VonHaus's (1,000+
products, 1–3 working days verification, real-time stock) are from
<https://www.vonhaus.com/vonhaus-trade-enquiries>. Furniture To Go's are from their own
LinkedIn and Facebook pages and are marked unconfirmed for that reason. Geko Products
returned HTTP 500 twice and is not claimed. The AliExpress material is cited inline by
publication; nothing in it is a figure I measured.*
