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
