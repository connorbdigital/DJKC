# sitebuildup.co.uk — the audit

Read on 20 November 2026, page by page, as a stranger would: from the home page,
through the services, to the booking form, plus `robots.txt` and `sitemap.xml`.
Everything below is quoted from what the site actually served, at the URL named.

**What this is not.** It is not a Lighthouse score, because I could not run one from
inside this environment; §6 lists the five checks that need a browser and takes ten
minutes. And it is not a traffic report: nobody outside your analytics can see your
traffic, and pretending otherwise would make the rest of this page worthless. §7 is
what can be said honestly about traffic and conversion, and what to measure first.

**The headline.** The technical SEO is better than most UK agency sites — robots and
sitemap exist, AI crawlers are explicitly welcomed, the blog is real writing, and
there are price pages, calculators and comparisons. The problem is not technical. It
is that **the trust signals are fabricated, and they are the kind that are now
illegal**: invented reviews with star ratings, case studies attributed to named
people with stock photographs, and a team page whose founder is called *Your Name
Here*. A prospective client who notices any one of those stops reading, and the
regulator or Google noticing is worse than that. Fix those six things first; the
SEO work is worth doing after, not before.

---

## 1. The six that have to go today

### 1.1 `/team` — "Your Name Here", Founder & Lead Developer

The page's own headline is **"Real people. Real results."** Under it, one card:

> **Your Name Here** — Founder & Lead Developer — 10+ years building digital
> products for startups and enterprise clients…

and a second card reading **"We're Hiring!"**. That is a placeholder shipped to
production on the page that exists to prove there are humans behind the site. It is
the first thing a careful buyer clicks and the last thing they need to see.

**Fix:** replace the placeholder with your real name, a real photograph, a LinkedIn
URL, and one sentence about what you personally do. If you are a one-person business,
say so — "I build the sites and I answer the phone" is a stronger trust signal than
a team of four that does not exist, and §1.2 is why.

### 1.2 `/about` — four named staff, and numbers that contradict the home page

> James Mitchell, Founder & Technical Director — 15+ years…
> Sarah Thompson, Lead Designer & UX Specialist… David Chen… Emily Roberts…

No photographs, no surnames beyond those, no LinkedIn, no headcount. Meanwhile
`/team` says the team is you and you are hiring. Two pages, two different companies.

The stats disagree as well:

| Claim | `/` | `/about` | `/team` |
| --- | --- | --- | --- |
| Projects | 750+ | 200+ | 750+ |
| Years | — | 5+ | 10+ |
| Clients | 500+ | — | — |
| Satisfaction | 98% | 98% | 98% |

**Fix:** one set of numbers, in one place (`catalogue/site.ts`-style constant), used
everywhere. Then delete the invented staff or replace them with real ones.

### 1.3 Reviews and ratings that are declared but not linked

The home page states:

> **Google 4.9 — 127 reviews · Trustpilot 4.8 — 89 reviews · Clutch 5 — 43 reviews**
> Rated 4.9/5 ★ · "Trusted by 500+ UK businesses"

None of those is a link to the profile it names. If the profiles exist, link them —
that is free and it converts. If they do not, this is the specific practice the
**Digital Markets, Competition and Consumers Act 2024** banned from **6 April 2025**:
fake reviews, and publishing review information in a misleading way, are "banned
practices" the CMA can act on directly, with a maximum penalty of **10% of global
turnover** ([CMA guidance CMA208](https://www.gov.uk/government/publications/fake-reviews-cma208)).
In July 2025 the CMA reviewed more than 100 business websites and wrote to 54 of
them about exactly this. A shop that shows a star rating is a *review publisher* in
the CMA's eyes.

**Fix:** if the profiles are real, link them. If they are not, delete every star,
count and "rated" claim on the site this week, and ask your last ten clients for a
Google review — that takes one email and produces a 4.8 you can point at.

### 1.4 Case studies with named people and stock photographs

`/services/seo-marketing` has three "Marketing Success Stories":

> **TechStart Solutions** — "The SEO results exceeded our expectations. We're now
> ranking #1 for our main keywords…" — **Sarah Mitchell, Head of Marketing**
> **Local Home Services** — "…more leads than we can handle." — **Mike Johnson, Owner**
> **E-commerce Fashion** — "…game-changing for our online store." — **Emma Chen**

Each is illustrated with an image served from `images.unsplash.com` — a stock photo
of a generic office, not the client. Alongside them: 275% traffic growth, 340% more
leads, £2.3M additional revenue, 450% local visibility, 300% ROI.

This is the same problem as §1.3 in a different costume, and it is the one a rival
would screenshot. A stock photo under a named testimonial is how people discover that
the testimonial is not real.

**Fix:** replace with two case studies you can stand behind — real client, real
permission, real numbers you can show in an Analytics screenshot with the client's
name redacted. Two are enough. Delete the third rather than invent it.

### 1.5 The home page still carries a different company

A search engine's snapshot of `https://www.sitebuildup.co.uk/` contains strings the
live page does not show a visitor:

> **Tech Innovate HQ, Manchester, UK M1 1AA** · "24/7 Emergency Support"
> "Our website packages start from **£2,997**"
> "**No account needed - we'll create one for you after payment**"
> Dashboard navigation: Projects · Teams · Messages · Files · Analytics · AI Tools ·
> Subscription · Performance Dashboard
> A testimonial beginning "**Tech Innovate** transformed our online presence…"

Whether those are still in the HTML behind a hidden section or were published
previously, they are the residue of a template or an earlier build — another company
name, another city, another price, and a client-facing dashboard that does not exist.

**Fix:** `grep -rn "Tech Innovate\|M1 1AA\|2,997\|No account needed" .` in the
repository, and delete every hit. Then re-crawl the page and check the snapshot
changes.

### 1.6 There is no legal identity anywhere

No registered company name, no company number, no registered address, no VAT number
— not on `/contact`, not on `/about`, not in the footer of any page I read. The
**Companies Act 2006** (Company, LLP and Business (Websites) Regulations 2007)
requires a limited company to disclose its registered name, number, place of
registration and registered office on its website; the **E-Commerce Regulations
2002** require a geographic address and an email. Separately, the contact address is
inconsistent: `/contact` says **hello@sitebuildup.com** (a different domain from the
one you are on), `/about` says **hello@sitebuildup.co.uk**.

**Fix:** one footer block, on every page: company name, company number, registered
office, VAT number if registered, one email, one phone number. Every page, no
exceptions. It is five minutes and it is the cheapest credibility on the list.

---

## 2. SEO: the technical layer is fine, the titles are not

**Working:** `robots.txt` allows everything except private areas and explicitly
welcomes GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended and
Applebot-Extended. `sitemap.xml` exists and lists ~60 URLs. The blog is real
writing — the SEO guide genuinely explains technical foundations, keyword intent,
on-page placement, content depth, schema, page speed, authority. That is more than
most competitors have.

**The five defects, in order of cost:**

1. **Titles are hard-coded in places, so pages share them.** The home page and
   `/team` both serve *"SiteBuildUp | Website Design, Mobile Apps & AI Automation for
   UK Businesses — From £795"* — and the blog article `/blog/seo-guide-uk-2026`
   serves *"Blog — Web Design, SEO, AI & E-commerce Guides | SiteBuildUp"*, i.e. the
   **blog hub's** title. If that is template-wide, forty articles are competing with
   the hub and with each other on one title. This is the single highest-value
   technical fix on the site.
2. **The title is 95 characters.** Google shows roughly 50–60. Your own SEO guide
   says: *"Title tag: 50–60 characters, keyword first, brand last."* The site's own
   title puts the brand in the middle and a price at the end where it is truncated.
   The article also contradicts itself, which a prospect will notice. Something like
   *Website Design from £995 | SiteBuildUp* is 41 characters and says more.
3. **Apex versus `www` disagree.** The site serves on `www.sitebuildup.co.uk`, but
   `sitemap.xml` and the `Sitemap:` line in `robots.txt` both use the apex. Every URL
   in your sitemap therefore redirects. Pick one host, 308 the other to it, and
   generate the sitemap with the canonical host.
4. **No `lastmod` in the sitemap.** `<changefreq>` and `<priority>` are present —
   Google has ignored both for years — and the one element it does read is missing.
   Add a real date per URL, and only where the page actually changed.
5. **Two pages for one intent.** `/contact` ("Book Your Free Consultation") and
   `/book-consultation` ("Book Your Consultation") target the same query and split
   the same job. Make `/book-consultation` the destination and reduce `/contact` to
   an email/phone/address page, linked from it.

**Also worth fixing, cheap:** the sitemap includes `/demo`, `/bundle-builder`,
`/quote-calculator` and `/comparison` at priority 0.6–0.7; utility and demo pages
should be `noindex` rather than submitted. Blog slugs from the previous year
(`ai-automation-tools-2025`, `why-your-business-needs-ai-automation-2025`,
`how-much-does-custom-website-cost-uk-2025`) read as stale in November 2026 —
either refresh the pages and drop the year from the slug, or retire them.

---

## 3. AEO: the pages are not shaped like answers

AEO is being the sentence an assistant quotes. The measured levers are narrow and
cheap — a quotation, a numbered statistic, an inline attribution, and a page that
looks maintained:

- **No citations anywhere.** The SEO guide gives eight pillars and a lot of good
  advice, and cites nobody: no Google documentation, no study, no primary source.
  Adding three real citations per pillar-level claim is the highest-leverage content
  change available on the site, and it costs a day of writing.
- **No author, no date visible on the article body.** The post shows "March 23, 2026
  · 14 min read" — good — but no byline. Google's guidance and every answer engine
  reward a named author with a track record. You have a founder; put their name on
  it and link it to the about page.
- **The article claims things the site does not have.** It says: *"llms.txt at
  /llms.txt — structured summary for AI search engines"*, *"Article schema on every
  blog post — author and publish date included"*, *"LocalBusiness schema with address,
  hours and rating in the footer code"*. I fetched `/llms.txt` and it did not
  resolve; there is no address in the footer to put in `LocalBusiness`; and an
  `Article` without an author is not the schema the post describes. **A page that
  claims a feature the site lacks is a page that teaches a reader to distrust the
  rest of it.** Either build all three this week, or cut the paragraph.
- **No answer-first paragraph.** Every service page opens with a slogan — "Dominate
  search results, drive qualified traffic…" — before any fact. The first 40–60 words
  should be a self-contained answer with a number in it ("A five-page site is £995
  and takes 2–3 weeks; SEO packages start at £499 a month and expect 3–6 months"),
  because that is the block an engine can lift.
- **The blog is 40 general guides competing with everybody.** "The Complete SEO
  Guide for UK Businesses (2026)" cannot be the answer to that query against
  Moz, Ahrefs and Semrush. The pages that can win are the ones only you can write:
  *what a website actually costs in [your city]*, *why a £795 site and a £5,995 site
  differ*, *what we do in week one*, and price pages with the numbers on them. You
  already have the calculators and the comparison page — those are the assets.

---

## 4. GEO: the entity is not verifiable

Being the *recommended brand* ("the best agency for X in Y") is won mostly off your
own site, and it depends on the model being able to resolve you as a real entity.

| Signal | State | What to do |
| --- | --- | --- |
| Google Business Profile | Not verifiable from here | Claim it, with the real address, category "Website designer", hours, and ten real reviews |
| Companies House record | Not linked anywhere | Add the company number to the footer and to `Organization` schema; it is a public, checkable fact and models like facts |
| Named humans | One placeholder, four inventions | One real name, one real photo, one LinkedIn |
| Mentions elsewhere | Unknown | Local press, a chamber of commerce listing, a supplier's partner page — three real mentions beat forty directory listings |
| Reviews off-site | Claimed, not linked | The profiles you name must exist and be linkable |

The blunt version: an answer engine asked "who builds websites in [your area]" will
recommend businesses it can verify. Right now the verifiable facts about this one are
thin, and the unverifiable ones are the loudest.

---

## 5. Conversion: five things that lose the sale before the copy does

1. **Prices that disagree with each other.** Hero: *"Fixed prices from £795."*
   Website design tile: *From £995*. `/services`: *Starting From £795*, and a tier at
   £395. The FAQ on the (cached) home page: *"Our website packages start from
   £2,997."* SEO packages: £499/month. A buyer comparing two pages cannot tell what
   anything costs. Fix: one price table, one starting figure, and the same figure in
   the title, the hero and the FAQ.
2. **Broken labels in the catalogue.** 33 tiers labelled *"Per starting from"*,
   *"Per project-based"*, *"Per per page"*, *"Per per project"*, *"Per each"*. Also
   "+2 more features…" and "+3 more features…" shown as visible text, and two
   different Automation tiers both at £795. This is the part of the page that makes
   people think nobody looked at it before shipping.
3. **"Purchase Now" on bespoke work.** A £9,995 enterprise store plan with an instant
   purchase button and no scoping call is a refund waiting to happen, and it reads as
   a template shop rather than an agency. Every one of those buttons should be "Get a
   quote" except where the deliverable is genuinely fixed-price.
4. **The booking path has four steps and a competitor.** "Book a Free Strategy Call"
   leads to a wizard that first asks which services you want (8 options, different
   meeting lengths), and `/contact` offers a second, plainer form with a date and
   time picker. Two paths, neither obviously the real one. Pick one, put it
   everywhere, and make the first question "what is your project?" rather than
   "which of eight services?".
5. **Guarantees that cannot be honoured.** "100% guarantee" in the SEO pricing row
   and a "30-day money-back guarantee" on the home page, alongside "90 Days To See
   Results" and "275% Avg Traffic Growth". A 100% guarantee on SEO results is not
   deliverable, and it undercuts the credible parts of the offer (fixed pricing, no
   long contract on the starter tier).

---

## 6. The ten-minute checks I could not run

These need a browser and a live URL; each takes two minutes and each can contradict
something above:

1. <https://pagespeed.web.dev/> → your home page, **mobile**. Core Web Vitals
   (LCP < 2.5s, INP < 200ms, CLS < 0.1) and the opportunities list.
2. <https://search.google.com/test/rich-results> → the home page and one blog post.
   Which of `Organization`, `LocalBusiness`, `Article`, `FAQPage`, `BreadcrumbList`
   actually parse — and whether the reviews you display are marked up as
   `AggregateRating`, which is where a fake rating becomes a Google policy problem
   rather than only a CMA one.
3. <https://securityheaders.com/?q=www.sitebuildup.co.uk> → HSTS, CSP,
   `X-Content-Type-Options`. Next.js gives you some by default; the rest is a
   `next.config.js` block.
4. <https://validator.w3.org/nu/> → the home page. A page with 30 validation errors
   is usually a page with duplicated IDs and a broken heading order.
5. In Chrome: **View source** on one blog post and search for `<title>`,
   `<link rel="canonical"` and `application/ld+json`. That answers §2.1 and §3 in
   thirty seconds, and it is the check that decides whether the forty articles are
   indexed as forty pages or as one.

---

## 7. Traffic and conversion, said honestly

**I cannot see your traffic.** No search console access, no analytics, no server
logs. Anyone who quotes you a traffic number for a site they do not have access to is
making it up — which is the point of §1.3.

What can be said without access:

**The market moved.** 68% of US Google searches now end without a click (SparkToro,
Jan–Apr 2026), and a #1 organic result under an AI Overview loses roughly 58–69% of
its clicks (Ahrefs). For "website design agency [city]" — a query with a commercial
answer — the click is increasingly the *second* step, after the answer. That makes
two things matter more than they did: being the source the answer quotes, and being
findable in the map pack.

**The arithmetic, with the assumptions labelled.** Benchmarks, not your data:

- B2B services sites convert at about **2.1%** on average (Contentsquare, 46 billion
  sessions, 2026); a contact form averages **2.4%**, top performers 5%+.
- Lead-to-client close rate for professional services: **about 18.5%** (Unbounce,
  cited by Cufinder, 2026).
- Your stated starting prices: £995 website, £1,995 mid, £4,995 professional store.
  Take **£1,995** as an average project.

At 2.1% and 18.5%, per **1,000 monthly visits**: 21 enquiries → 3.9 clients →
**~£7,780 of work a month**. At 500 visits: £3,890. At 5,000: £38,900. The traffic
number you need is therefore *small* if the site converts at benchmark — which is why
the trust fixes in §1 matter more than another twenty blog posts. Two or three
enquiries a week at 400 visits is a site doing its job at 0.5% conversion, because
the average client is worth thousands.

**What to instrument before touching anything else** (all free, one afternoon):

| Measure | How | Why this one |
| --- | --- | --- |
| Bookings started → completed | GA4 events on each step of the wizard, plus a `generate_lead` event on submit | tells you whether the four-step wizard loses people at step 1 or step 4 |
| Form vs phone vs chat | Three separate conversion events, and a call-tracking number | you cannot improve a channel you cannot see |
| Which pages earn enquiries | GA4 landing-page report filtered to `generate_lead` | the blog's job is to feed the service pages; this shows whether it does |
| Search queries with impressions and no clicks | Search Console → Performance → Queries, position 5–20 | the fastest wins on the site are pages that nearly rank |
| Price-page behaviour | Scroll depth and exit rate on `/pricing` and each service page | the §5 findings say price confusion is your biggest leak; measure it |
| AI referrals | Referrer host `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai` | small volume, better quality — and it is where agency searches are going |

**A note on consent.** If you add GA4, you need a consent banner and a real cookie
policy; the current `/cookies` page needs to match whatever you install. The
referrer-only counter we built for the shop (`/api/referrer`) needs no cookie and no
banner, because it stores a source and a date and nothing else — it is the pattern to
copy if you want a number without the compliance overhead.

---

## 8. The next fourteen days, in order

| Day | Do this | Why first |
| --- | --- | --- |
| 1 | Delete the placeholder founder, the four invented staff, the three stock-photo case studies and every unlinked star rating. Add the legal footer block. | These are legal risk and they poison every other signal. A day's work. |
| 2 | One set of numbers, one contact email, one price table. Grep for "Tech Innovate", "M1 1AA", "2,997", "No account needed". | Consistency is what a buyer checks in the second tab. |
| 3 | Fix titles: unique per page, 50–60 characters, keyword first, brand last. Fix the blog template so each article has its own. | The cheapest ranking gain on the site, and it is currently broken site-wide. |
| 4 | Canonical host: 308 apex → `www`, regenerate the sitemap with `lastmod`, drop `/demo` and the calculators from it, `noindex` them. | Removes a redirect on every sitemap URL. |
| 5 | Pick one booking path, put it everywhere, instrument each step in GA4. | You cannot fix conversion before you can see where it breaks. |
| 6–7 | Ask ten past clients for a Google review, with the link. Claim the Google Business Profile properly. | Real reviews replace the fake ones, and they are what the map pack reads. |
| 8–10 | Rewrite the three money pages answer-first, with the price in the first sentence and one cited source per claim. | AEO: the block an assistant can lift. |
| 11–12 | Build or fix `/llms.txt`, add `Organization` + `LocalBusiness` + `Article` with a named author, then check with the Rich Results test. | The blog post already claims these exist. |
| 13–14 | Two real case studies with permission, one number each, no stock photography. | Replaces the weakest content on the site with the strongest. |

Then, and only then, write more content.

---

## 9. The uncomfortable comparison

The shop in this repository refuses to invent a GTIN, an `aggregateRating`, a review,
a stock figure or a traffic number, and it says so in `GEO-AEO-2026-11-20.md` and in
the tests. `sitebuildup.co.uk` does the opposite on its most prominent page: star
ratings for profiles it does not link, testimonials from people called Sarah
Mitchell above photographs of a stock office, and 750+ projects from a team whose
founder is called *Your Name Here*.

The interesting part is that the honest version is **cheaper**. One email to ten past
clients produces a real 4.8. Two case studies with permission and a screenshot beat
three invented ones with a stock photo, because a prospect can check them. And "I
build the sites, I answer the phone, here is my company number" is a better answer to
"who are you" than a team page with four names that do not exist.

Fix §1 and this becomes a decent agency site with unusually good SEO plumbing. Leave
it, and every improvement in §2–§5 is spent promoting a page that cannot survive
being checked.
