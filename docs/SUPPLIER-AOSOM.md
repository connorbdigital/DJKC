# Aosom — what the application needs, and what the shop needs to pass it

Received 2026-11-20 from Aosom — trade applications.

0 of 10 in place · 8 to confirm · 2 missing. Nothing here is a reason to delay the reply; two of them are a reason to fix the site this week.

## The three questions, answered

### 1. Which channels do you plan to use — your own webshop or specific marketplaces? And can you share the URL of your website or marketplace storefront?

**Answer:** Our own webshop, on its own domain, with the catalogue and prices published on it. We do not sell on Amazon. Any marketplace listing would be white-label and under our own name.

**What backs it:** The shop's front page and the delivery page — once they answer on our own domain and name the same business under it. On the current preview address they are public, but they do not yet say who is selling.

**Still to do:** The domain, and the two page URLs, go in the reply. The shop currently answers on a preview address, which is the one thing a distributor will notice first.

### 2. Can you accept our standard distribution terms — no Amazon at all, brand use on your own webshop and in physical retail, marketplaces only white-label, and no PPC bidding on our brand names?

**Answer:** Yes to all four. We will not list your products on Amazon, we will use your brand name and images only on our own webshop and in person, any marketplace listing will be white-label, and we will not run paid search on your brand names or list on price-comparison services.

**What backs it:** A written policy on the shop — short, dated, public — is worth more than a sentence in an email, and it is the thing to point at if a listing is ever questioned.

**Still to do:** Publish the four commitments somewhere the site owns: a line on the About page, or a supplier-policy page. Then the reply links to it.

### 3. How did you first learn about our company?

**Answer:** [The honest answer — a search, a marketplace listing, a recommendation, or a trade show. One sentence is enough, and it is the one question here only you can answer.]

**What backs it:** Nothing on the site: this is a fact about you.

**Still to do:** Fill the bracket in. Do not guess at it in the draft — a supplier can tell when the answer is invented, and it is the cheapest question they will ask.

## The four conditions, and what each demands of the site

### Resale is permitted online and offline, with the strict exception of Amazon.

You may sell anywhere except Amazon. Not as a second account, not as a friend's listing, not as a test.

**On the site:** No Amazon links, badges or “also available on” rows — and no Amazon store link on any page. The check is on the site as well as the reply because a distributor's first look is the site.

**Status:** Needs confirming

### You may use our brand name, logos and images in physical retail and on your own independent webshop.

The brand is allowed where the shop is yours. That permission is exactly as wide as the shop you own.

**On the site:** An independent webshop on its own domain — not a marketplace storefront, not a hosted catalogue page. Brand logos and product images on the product pages, credited as the supplier's.

**Status:** Missing

### Sales on third-party marketplaces are permitted only under a white-label arrangement.

If you list on eBay or anywhere else, the listing is presented as yours: your name, your branding, no supplier branding in the title, the images or the packaging.

**On the site:** The shop's own name and identity, used consistently, so a white-label listing has something to be. Terms that say who the seller is.

**Status:** Needs confirming

### PPC advertising on our brand names is prohibited — Google Ads and any price-comparison service.

No paid search on the brand, and no listing the products on comparison sites. Organic search for the brand is not what this is about.

**On the site:** A short written policy on the site, so the commitment is documented rather than remembered — and so the search account and the feed can be checked against it.

**Status:** Needs confirming

## What the website needs

### Its own domain, and https — Missing

“Share the URL of your website” is the first question. A preview address is not a shop's name, and a distributor will treat it as an unfinished project.

**What to put there:** A domain bought for the shop, pointed at the deployment, with the canonical host set on every page so preview URLs never compete with it.

### Who the business is, in text — Missing

A trade account is opened against a legal entity: name, number, address, VAT status. A site with none of that is a site nobody can invoice.

**What to put there:** Company name, company number, registered address and VAT number in the footer and on the About page, in text rather than an image.

### A phone number and an email, not just a form — Needs confirming

The first thing a supplier does with a new account is try to reach it. A form is not a way to reach anybody.

**What to put there:** A contact page with an email address, a phone number and the hours somebody answers, written as text so a crawler and a person both find it.

### Delivery: how long, how much, from where — Needs confirming

Suppliers drop-ship or ship in bulk, and the promise on the shop has to match what they can actually do on a Monday.

**What to put there:** A delivery page naming the dispatch cut-off, the carriers, the estimated days and the cost — the same figures the supplier gave you.

### Returns and cancellation — Needs confirming

UK consumer law gives 14 days to cancel, and the buyer pays return postage unless the terms say otherwise. A shop selling to the public without that page is not trading lawfully.

**What to put there:** Returns, refunds and the 14-day cancellation right, on a page of its own, in the terms and linked from every product page. Built and linked; the live deploy is the part not checked from here.

### Terms, privacy and cookies — Needs confirming

Every trade account asks, and the ICO asks sooner. It is also where the white-label promise belongs, in writing.

**What to put there:** Terms of sale, a privacy notice naming what is collected and why, and a cookie notice that matches the cookies actually set.

### Every product with price, stock and delivery — Needs confirming

This is the same reading as the AEO and GEO bench: a model can only quote a price it can find, in text, with a currency, on a page that says when it ships.

**What to put there:** Product pages generated from the supplier's feed — title, brand, SKU, price, availability, delivery estimate, dimensions and weight — with Product structured data and a canonical address each. The build writes 32 of them from the CSV with price, stock and delivery in text.

### The supplier's brand, used properly — Needs confirming

The permission is specific: logos and images on your own shop and in person. Used anywhere else it is a breach, and used badly it is the supplier's brand on your page.

**What to put there:** Product images and brand marks on the shop as the supplier supplied them, credited, never re-badged, and a note in the terms that the brands belong to their owners.

### The four commitments, written down — Needs confirming

Answering an email is a promise to one person. A dated page is a promise the site can be held to — and it is the strongest thing to link to when a distributor is deciding.

**What to put there:** A short supplier-policy page: no Amazon, brand use only on this shop and in person, marketplaces white-label only, no paid search on brand names and no price-comparison listings. Written and built — /pages/supplier-commitments.html, dated, linked from every page — so this is now a deploy check rather than a page to write.

### The facts an answer engine can quote — Needs confirming

Increasingly the first look at a shop is a model's summary, not a person's. A shop whose delivery and returns exist only in an image or a chat widget is a shop that gets skipped.

**What to put there:** The AEO & GEO bench run on the shop, with the product, delivery and returns facts in text, FAQ markup for the six questions buyers ask, and an llms.txt. The build emits the markup, the FAQ and llms.txt; nobody has swept the live shop yet, so this stays open until a snapshot exists.

## Channels

### Your own webshop — allowed

The only channel with no third party between you and the buyer, and the only one where the supplier's brand is unambiguously allowed.

- A domain, and https on every page
- Legal identity, contact, delivery, returns, terms
- Product pages with price, stock and delivery in text
- Payment and order confirmation that a buyer can trust

### eBay — white-label

A business seller account: the listing is your shop's window, and the buyer is eBay's until the sale completes.

- A business account with verified identity and bank details
- Item specifics filled in — brand, MPN, size, colour — or the listing is buried
- A returns policy and a handling time you can actually meet
- White-label presentation: your name and branding, no supplier branding in the title

### Amazon — prohibited

The one this supplier forbids outright. Selling there — even under another name — is a breach, not a grey area.

- Not applicable: prohibited by the terms above
- If you ever want it, the supplier has to change the terms in writing first

### Aosom (supplier) — allowed

Not a sales channel of yours: their own store competes with you, and their terms are what keep that competition civil.

- Their terms accepted in writing
- Their feed, their SKUs, their images
- Their brand names off your paid search and off comparison sites

## The reply

```
Hello,

Thank you for coming back to me — and for setting the terms out so clearly. Answers below, in your order.

1. Sales channels and store identity
Our own webshop, on its own domain, with the catalogue and prices published on it. We do not sell on Amazon. Any marketplace listing would be white-label and under our own name.
Our webshop: [https://your-shop-domain/] — [it is on its own domain, and the catalogue, delivery and returns pages are public].

2. Distribution and branding conditions
Yes to all four. We will not list your products on Amazon, we will use your brand name and images only on our own webshop and in person, any marketplace listing will be white-label, and we will not run paid search on your brand names or list on price-comparison services.
To make that checkable rather than a promise: [https://your-shop-domain/pages/supplier-commitments.html] sets out the four commitments and the date they were adopted.

3. Referral source
[The honest answer — a search, a marketplace listing, a recommendation, or a trade show. One sentence is enough, and it is the one question here only you can answer.]

If it would help, I am happy to send the product list we would start with, the delivery promise we intend to make, and the business details you need for a trade account.

Kind regards,
[Name]
[Business name · company number · VAT number]
[Phone · email]
```

---

## The reply, as sent

```text
Hello,

Thank you for coming back to me — and for setting the terms out so clearly. Answers below, in your order.

1. Sales channels and store identity
Our own webshop, on its own domain, with the catalogue and prices published on it. We do not sell on Amazon. Any marketplace listing would be white-label and under our own name.
Our webshop: [https://your-shop-domain/] — [it is on its own domain, and the catalogue, delivery and returns pages are public].

2. Distribution and branding conditions
Yes to all four. We will not list your products on Amazon, we will use your brand name and images only on our own webshop and in person, any marketplace listing will be white-label, and we will not run paid search on your brand names or list on price-comparison services.
To make that checkable rather than a promise: [https://your-shop-domain/pages/supplier-commitments.html] sets out the four commitments and the date they were adopted.

3. Referral source
[The honest answer — a search, a marketplace listing, a recommendation, or a trade show. One sentence is enough, and it is the one question here only you can answer.]

If it would help, I am happy to send the product list we would start with, the delivery promise we intend to make, and the business details you need for a trade account.

Kind regards,
[Name]
[Business name · company number · VAT number]
[Phone · email]
```

0 of 10 in place · 8 to confirm · 2 missing. Nothing here is a reason to delay the reply; two of them are a reason to fix the site this week.
