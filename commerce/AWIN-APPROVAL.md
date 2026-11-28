# What Awin (and each advertiser) needs before they approve you

Awin approves the *publisher account* quickly. The brands inside it approve *you*,
one at a time, and they are the ones who decide whether a link ever pays. Both
look at the same three things: is this a real site, does it have real content, and
is the traffic plausibly human.

This is the checklist against what this shop actually has, today, with the gap
named rather than glossed. Nothing here is a guess about unpublished criteria —
where a requirement is a judgement call, it says so.

## The blunt answer first

**This site would not be approved yet, and the reason is not SEO.** It says, in
its own footer, that the brand and products are invented and nothing can be
bought. That honesty is correct and it is fatal to a publisher application:
advertisers approve sites that sell or write about real things to real people.

Two changes make it approvable, and neither is code:

1. **A real supplier feed** replaces the invented catalogue (`npm run feed`, then
   `npm run site`). Real products, real stock, real GTINs, real photography.
2. **A trading identity** — company name, address, contact, VAT number where
   applicable — on the about and contact pages, and the demo notice removed *when
   it stops being true*.

Until both are done, applying is a rejection with a 7–14 day wait attached.

## The checklist, as advertisers judge it

| What they look for | Why | Where it stands |
| --- | --- | --- |
| **A working site on its own domain** | A `*.vercel.app` URL is a flag; a domain is a cost someone paid | **Missing.** Shop runs at `ecommerce-two-psi-13.vercel.app`. One domain, one constant (`BRAND.url`), one DNS change |
| **Real content, more than product listings** | Product pages alone are a feed, not a publisher | **Done this pass.** Five guides, answer-first, with FAQ schema — `guides/` |
| **Pages a person would read** | Grammar, specificity, no keyword stuffing | **Done.** The guides are 350–500 words each, with measurements and limits |
| **About and contact, with a human behind them** | The single most common rejection reason | **Partial.** Both pages exist and are honest; they describe a build, not a business |
| **Privacy, cookie and returns policies** | Legal, and a credibility signal | **Done.** Four legal pages, written from what the code does |
| **Affiliate disclosure** | CAP Code: paid links must be identifiable as advertising | **Built, not yet used.** `DISCLOSURE` + `rel="sponsored"` in `npm run links --markup` |
| **Traffic** | They ask; smaller sites are still accepted | **None yet.** Nothing is measured, so nothing can be claimed |
| **No thin/proxy/MFA content** | Networks reject sites built to farm links | **Clean.** Every page is generated from a catalogue and written here |
| **Contactable, responsive** | Advertisers check | **Partial.** `BRAND.email` exists and is answered in the copy; it needs to be a real inbox |
| **A reason to exist in the niche** | They approve specialists | **Weak.** Homeware is broad; the guides are the beginning of a point of view |

## What was built this pass, and why it helps an application

- **Five guides** (`guides/`), each opening with a 40–60 word answer, then a
  comparison table and four real FAQs. This is the "real content" box, and it is
  also the AEO work: these are the pages an assistant can quote, because a product
  page has nothing to say about a question.
- **A guides hub** at `guides/index.html`, linked from the main nav on every page
  and from the home page. Crawlable, and a reader can find them.
- **Schema that matches the page**: `FAQPage`, `BreadcrumbList` and `ItemList` per
  guide, asserted in tests so the markup cannot drift from the words.

## SEO and AEO: what is now done, and what is not

| Done | Not done |
| --- | --- |
| Answer-first paragraphs on every guide | **SVG images** — Merchant Center rejects them, and no product has a social preview |
| `FAQPage` + `BreadcrumbList` + `ItemList` markup, tested | **`identifier_exists`** is sent, but there are no real GTINs until a feed arrives |
| Guides in the nav, the home page, the sitemap and `llms.txt` | **Own copy on product pages** — still the supplier's wording |
| Internal links from guides to products and between guides | **No reviews**, so no star annotations anywhere |
| `robots.txt` welcoming AI crawlers, `llms.txt` + `llms-full.txt` | **No Google Business Profile**, no backlinks, no measurement |

The three that matter most, in order: raster images, real GTINs from a feed, and
own copy on the top ten products. All three need a supplier, which is exactly why
the feed comes before the application.

## The order of operations, then

1. **Aosom (or any) trade account** → real feed → `npm run feed` → `npm run site`.
   The catalogue stops being invented, which fixes photography, GTINs and "real
   content" in one step.
2. **A domain** on the project, and `BRAND.url` changed to it.
3. **Trading details** on about and contact; the demo notice comes off when it is
   no longer true.
4. **Apply to Awin as a publisher**, then to individual brands — start with two or
   three home-and-garden programmes rather than ten.
5. **Publish the guides**, then keep adding one a month. The application is judged
   on what is live when they look, not on what is planned.
6. **Only then** build the outbound links (`npm run links`) — a link programme on a
   site with no readers earns nothing and looks like what it is.

## What I cannot do from here

- Buy the domain, or know what it is going to be called.
- Register a company, or know the trading address and VAT number.
- Join Awin, or accept the terms on your behalf.
- Tell you your traffic numbers: nothing on this site measures anything yet, and
  inventing a figure for an application is a fast route to a ban.

Everything else on this page is either done or a command in `GETTING-SET-UP.md`.
