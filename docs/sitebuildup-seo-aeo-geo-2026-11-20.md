# sitebuildup.co.uk — SEO, AEO and GEO, read again on 20 November 2026

A second pass over the agency site, this time only through the lens the new page
checker uses: what a **search engine**, an **answer engine** and a **generative
engine** each get from it. The full audit — trust, compliance, conversion, the six
services — is `sitebuildup-apex-audit-2026-11-20.md`; this does not repeat it.

**How it was measured, and the limit.** Every line below comes from fetching the
page through a reader, which returns the page **after** JavaScript has run. That is
enough to judge the words, the headings, the claims and the links; it is not enough
to see the raw `<head>` or the HTTP status. So the technical items that need the
source — per-route `<title>`, schema in the HTML, status codes — are marked
**needs the checker** rather than guessed at. The checker exists now: run
`/audit.html?url=https://sitebuildup.co.uk/` from the deployed shop, or Studio →
**Page audit**, and it prints the head-side checks with the evidence.

---

## 1. What improved since the last pass

One thing, and it is the right one: **`robots.txt` now exists and welcomes the AI
crawlers.**

```
User-agent: GPTBot        Allow: /
User-agent: ChatGPT-User  Allow: /
User-agent: ClaudeBot     Allow: /
User-agent: PerplexityBot Allow: /
User-agent: Google-Extended, Applebot-Extended  Allow: /
Sitemap: https://sitebuildup.co.uk/sitemap.xml
```

That is the single highest-leverage line in generative search and most agencies
have not done it. It is worth saying out loud on the site, because it is a
demonstrable difference from the competitor whose homepage also says "SEO".

Still true from the last pass: the sitemap is referenced, admin paths are properly
disallowed, and the blog is real writing rather than filler.

---

## 2. What a search engine still gets wrong

| Check | What is served | The fix |
| --- | --- | --- |
| Title length | `SiteBuildUp \| Website Design, Mobile Apps & AI Automation for UK Businesses — From £795` — **96 characters** | 60 is the cut. `Website design, apps & AI automation — SiteBuildUp` (52). The £795 belongs in the description, where it is not truncated |
| H1 | `Websites, apps &  AI that pays for itself.` | Two spaces, three ideas, and "that pays for itself" is a claim with no number behind it. One of these: `Websites, apps and AI automation for UK businesses` |
| Price consistency | Home: "from £795", website design "from £995", apps "from £3,995". `/services`: "Starting From £795", 33 tiers, app starter at a different number | One price list, rendered everywhere from one file. This is the single thing that costs the most trust per fix |
| Counters | `0+ Projects Delivered`, `0% Client Satisfaction`, `0% Average ROI`, `0+ Businesses Served` | The numbers are hard-coded to zero and meant to be animated. Render the final value server-side and animate **up to** it — a crawler and a hurried visitor both see zero now |
| Proof | `4.9/5 · 127 reviews`, `4.8 · 89`, `5 · 43`, "500+ UK businesses", `750+`, `98%`, `£2M+` | No rating may be published without a link to the live profile it came from. Under the DMCC Act 2024 a rating you cannot evidence is a misleading commercial practice — and these are the numbers an answer engine is most likely to quote **against** you |
| Logo wall | `EcoCommerce MedConnect FinanceFlow StyleHub LogiTrack PropertyPro TechStart BuildRight` and eight named testimonials | These are invented. Replace with real clients, or say "the first three are coming" — an honest empty state beats a wall of fiction |
| `llms.txt` | missing (`/llms.txt` does not resolve) | The cheapest AEO file there is: who you are, the six services, the prices, the delivery time, the contact block. The shop's own is 4.9 kB and two hours' work |

**Needs the checker:** per-route `<title>` and description (the reader sees one
title for the whole SPA, which was the finding last time and may still be true),
canonical tags, `og:image`, and whether the service pages have `Service` +
`Offer` schema or none.

---

## 3. What an answer engine still cannot quote

An answer engine is looking for a sentence it can lift and attribute. The site
has very few, because almost everything is a **claim about the agency** rather
than **a fact about the customer's problem**.

Ranked by what would pay back fastest:

1. **A price table, in the HTML, on every service page.** Not "from £499" in a
   hero — the actual tiers, the delivery window for each, and what is not
   included. The `/services` page already has 33 tiers; they are behind a sortable
   component and one shared title.
2. **One question per service, answered in the first two sentences.** "How much
   does a website cost in the UK in 2026?" is a query; the page answers it in
   paragraph nine, if at all. The shop's guides were written to this rule and the
   checker scores them at 90%.
3. **A named author.** `Article` without an author is a page nobody is accountable
   for. One person, a photograph, a line of what they have actually shipped, and
   the same `sameAs` links in every post.
4. **Dates.** "Checked 20 November 2026" on every service page. Median cited pages
   lose half their citation share within **11 days** (Profound, 883,000 pages,
   reported 30 September 2026) — freshness is not decoration, it is the ranking.
5. **A FAQPage block per service.** Google AI Overviews draw on FAQ and Article
   schema more than on rankings; the six service pages currently have no questions
   marked up at all.

---

## 4. What a generative engine needs that is missing

- **`llms.txt`** — absent. Everything an assistant would have to infer is in it.
- **One entity.** The site has asked for `hello@sitebuildup.com`,
  `hello@digital-solutions.uk`, `privacy@yourcompany.com` and three phone numbers
  across its pages. A generative engine builds one description of a business;
  conflicting identities mean it picks none of them, or picks the template it
  found in the markup.
- **`sameAs` links** — LinkedIn, Companies House, Google Business Profile, the
  GitHub account. This is how a model distinguishes you from a similarly named
  shop. The checker fails every page of the shop for the same reason, which is
  honest: the shop has no profiles either.
- **Third-party mentions.** **79.3%** of AI citations point at third-party and
  earned media rather than the brand's own site (Top GEO Agencies, 2026 report).
  For an agency this is the whole game: the answer to "who builds websites in
  Leeds?" is assembled from directories, reviews and other people's pages, not
  from your own.

---

## 5. What is trending in 2026, and what it means for these six services

Every number below is sourced; none of it is a prediction dressed as data.

| Finding | Number | Source |
| --- | --- | --- |
| Only 11% of domains are cited by both ChatGPT and Perplexity | 11% | Profound, 680M citations, via Distribution Studio (June 2026) |
| Brand citation rate differs by engine | ChatGPT 0.59%, Perplexity 13.05% | 2026 study of 34,234 AI responses (Maximus Labs) |
| Community pages take most citations | 52.5% Reddit/Quora across the three engines | OtterlyAI, >1M citations, 2026 |
| Cited pages decay fast | median loses half its share in 11 days; 78% within two weeks | Profound, 30 Sept 2026 |
| AI referrals convert better | 7.2% vs 1.9% traditional organic (median) | Top GEO Agencies, 2026 |
| Citations favour third parties | 79.3% to earned media | Top GEO Agencies, 2026 |
| Most brands are invisible | 89% of 200+ B2B companies failed the citation baseline | Maximus Labs, 2026 |

**Read across, not down.** The engines disagree with each other, and with Google.
So a single-strategy "SEO page" cannot be the offer. What the six services should
say, and what the site should demonstrate:

- **Website design** — "your pages will be readable by four engines, not one" is a
  concrete, checkable promise. Ship each client a `/audit.html`-style report on
  their own domain at handover. Nobody else in Leeds does that.
- **SEO & marketing** — the honest pitch in 2026 is *both* halves: rankings **and**
  citations, because 11% overlap means ranking well does not buy you the answer.
- **AI automation** — the engines cite third parties, so the automation that pays
  is the one that keeps your facts (prices, hours, stock, service area) consistent
  across the profiles an assistant reads.
- **E-commerce** — product schema with price, availability and GTIN; the shop in
  this repository is the worked example, scored 88% by the checker with two known
  fixes.
- **Mobile apps** — App Store and Play listings are themselves cited sources; treat
  the listing copy as AEO copy, not admin.
- **Business automation** — the least searchable of the six. What works is
  case-shaped content: "we removed 14 hours of invoicing a month at a firm of
  nine" with a number and a date.

---

## 6. The order to do it in

1. **One price list** in `src/data/business.ts`, rendered everywhere. (Half a day;
   ends the most visible contradiction on the site.)
2. **Per-route titles and descriptions**, no two alike, under 60 characters. (A day,
   and it is the difference between six pages and one page repeated six times.)
3. **Delete or evidence the numbers**: `500+`, `750+`, `312%`, `98%`, `£2M+`, the
   three star ratings, the eight logos. Replace with what can be shown. (A morning,
   and it removes a legal exposure.)
4. **`llms.txt` + `sitemap.xml` with `lastmod` + `FAQPage` per service.** (A day.)
5. **One author** with a bio and `sameAs`, on every post and service page. (An hour.)
6. **A written answer at the top of each service page** — 40 to 80 words, dated.
   (Two hours per page; do the two that pay first.)
7. **Ask three clients for a sentence you can quote, with their name on it.**
   Third-party mentions are 79.3% of what gets cited and cannot be manufactured.

Then run the checker on every route and keep the report as the before-and-after.
The tooling is in this repository: `/audit.html` on the shop, or **Studio → Page
audit**, which uses the same engine.

---

## 7. What this pass could not see

- Whether the Anything project has been changed since 20 November (the Studio's
  Anything tab reports `ok: false — no Anything key was set for this build`; set
  `ANYTHING_API_KEY` on the Studio deployment and the scan reads all 41 parts).
- Core Web Vitals, status codes, redirect chains, Search Console coverage.
- The per-route `<head>` as served, for the reasons in the header. The checker
  closes this gap the moment it is deployed.
