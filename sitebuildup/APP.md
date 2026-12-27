# The SiteBuildUp app, in this repository

`sitebuildup/app/` is the Anything export of the SiteBuildUp agency site — the code
that serves `sitebuildup.co.uk`. It arrived as `anything-projects.zip` (29 MB, added
in #156) and is unpacked here so it can be read, changed and reviewed instead of
downloaded and unzipped by hand.

## What came across, and what did not

| From the zip | Here | Why |
| --- | --- | --- |
| `apps/web/` (the Next.js site) | yes | The thing that runs the site |
| `apps/mobile/` (the Expo app) | yes | It is a workspace of the root `package.json`; without it `yarn install` has nothing to link |
| `yarn.lock`, `.yarn/`, `.yarnrc.yml`, `.nvmrc` | yes | So the app installs exactly as it left Anything |
| `db/after-restore/*.sql` | yes | Migration scripts, no data |
| `public/anything-uploads/` (22 MB) | **no** | Client uploads: images and video belonging to other people, served from a rewrite. Take them from the zip; nothing here needs them to build |
| `database/*.sql` (production, development) | **no** | Real user data. Never in a repository |
| `history/chat.md` | **no** | The Anything conversation, 474 KB, no source value |
| `.env*` except `.env.example` | **no** | Credentials. `.env.example` lists the names and holds no values |

To reunite them: unzip the archive over this folder and the omitted paths reappear.

## Running it

```bash
cd sitebuildup/app
yarn install
cd apps/web && yarn dev      # http://localhost:4000
```

It needs a database and a set of secrets before the signed-in parts work:
`MIGRATION.md` and `replit.md` say which, and `.env.example` lists the names. The
marketing pages — home, `/services`, `/pricing`, `/portfolio`, `/blog` — render
without them.

## What changed here, and why

Four things, all of them findings from the audit that could be fixed in the code
rather than described:

1. **One price list.** `src/data/priceList.ts` now holds the 15 services and 37
   tiers (AEO and GEO added 2026-12-23) that `/services` renders, and the pages that quote a price read it: the
   hero cards (`components/Hero/HeroServicesShowcase.tsx`), the homepage sections
   (`components/homepage/ExpandableServicesSection.tsx`), `PRICING` in
   `src/data/business.ts` and the generated `llms.txt`. Before, the home page sold a
   website "from £1,595" that `/services` sells from £795, an app "from £7,997"
   against a list that starts at £1,595, AI "from £4,997" against £395, and a
   £1,495 **cybersecurity** service that is not sold at all. Those figures were not
   stale: they were typed into a component and never connected to anything.
   `scripts/check-prices.mjs` fails the build when `priceList.ts` and
   `masterServices.ts` disagree, so the two cannot drift apart again.

2. **robots.txt, sitemap.xml and llms.txt are generated.** They were three
   hand-written files in `public/`. The sitemap missed nine of the site's own
   routes, `robots.txt` did not name its sitemap, and `llms.txt` — which
   *is* in the code — was a 404 on the live site because it was added after the
   deployed build. `src/data/siteRoutes.ts` is now the one route table,
   `src/lib/siteFiles.ts` turns it into the three files, and
   `scripts/generate-site-files.mts` writes them before `dev` and `build`. The blog
   is read off `src/app/blog`, so a new post is in the sitemap the moment its folder
   exists. Output: 62 URLs (30 pages + 32 posts), no duplicates, and an `llms.txt`
   that carries the address and every one of the 33 prices.

3. **Invented proof is gone from every page, and a check keeps it out.**
   `/portfolio` listed six projects that never happened — "EcoCommerce Platform",
   "MedConnect Telemedicine App", a "RestaurantPro POS System" with a live URL —
   each with a five-star testimonial and a revenue figure; so did
   `/portfolio/[slug]`, the home page client strip, and five service pages, each
   with its own `CaseStudiesSection` and `TestimonialsSection`. All of it is out.

   What replaced it:

   | Surface | Now |
   | --- | --- |
   | `/portfolio` | Renders `CASE_STUDIES` (empty) and says why; the "50+ projects / 98% success rate" strip is four checkable facts |
   | `/portfolio/[slug]` | Same honest "nothing published" state for every slug |
   | 6 service pages (`website-design`, `seo-marketing`, `ai-automation`, `business-automation`, `mobile-apps`, `e-commerce`) | One shared `components/case-studies/ProofSection.tsx` |
   | Home page | The eight invented client names are gone; the "4.9/5 from 500+ reviews" strip and the hero's "4.9/5 — 200+ Reviews" badge are replaced with facts |
   | Metadata, `/landing`, `/bundle-builder`, the bundle popout | "750+ sites, 4.9/5 rated" replaced with the price list |

   Ten now-unused components were deleted rather than left as dead files, and
   `scripts/check-proof.mjs` fails the build if any of it comes back: the invented
   client names, `4.9/5`, `200+ reviews`, `500+ reviews`, "N% success rate".

   This matters legally as well as commercially: fake consumer reviews are
   prohibited by the Digital Markets, Competition and Consumers Act 2024, and the
   CMA can act on them without anyone having to prove a loss.

4. **The address.** The kit demanded a trading address because the audit found the
   footer empty. The export already carries it — `71-75 Shelton Street, Covent
   Garden, London, WC2H 9JQ` — so the kit carries it too, and the footer can print
   it.

## What is still wrong

- **Catalogues unified (was: two price lists).** `/pricing` and the home
  page used to render `allServicesPricing.ts`, a second hand-kept catalogue
  (20 services, ~65 tiers) whose prices disagreed with `/services`. That file
  is now a derived adapter over `priceList.ts` + `masterServices.ts` (numbers
  from the list, features/timelines from `/services`), `/pricing`'s own local
  package/support/add-on arrays are gone, the premade bundles are repriced
  from the canonical tiers they include, and `scripts/check-prices.mjs` fails
  if the adapter ever hard-codes a price again. One list: 15 services, 37 tiers.
- **756 hardcoded `£` figures remain** across 104 files (212 of them in blog posts,
  which quote historical prices in prose and were left alone). The selling surfaces
  read the list; the rest is prose and examples.
  `scripts/check-prices.mjs` guards the list against `/services` and the adapter.
- **Visitors see their own currency; pounds stay canonical.** Prices are stored
  in GBP (`priceList.ts`) and converted for display by browser locale region
  (`src/lib/currency.ts`, indicative rates in one table). Stripe and PayPal
  charge in that same converted currency, so the number shown is the number
  paid, and completed PayPal captures are recorded into `payment_records`
  by `/api/payments/paypal/capture-order` just like Stripe sales. Review
  the rates table periodically; it is not a live feed.
- **The new build is on Vercel; the domain is not flipped yet.** PR #148 is merged
  and production is READY (see "Deployment on Vercel"), but `sitebuildup.co.uk` still
  serves the build that predates `llms.txt`, the price fix and the proof removal
  until DNS is switched at Cloudflare.
- **`/team` names no person.** The page is honest — one founder card, no invented
  names, photos or LinkedIn URLs — but `TEAM` in `business.ts` is empty until the
  owner supplies a real name, photo and LinkedIn profile for each member.
- **The portal is still a shell.** `ProjectOverview` now shows an honest empty
  state instead of demo progress bars, but sign-in, projects, bookings, invoices
  and chat all need the production database and secrets listed under "Deployment
  on Vercel" before any of it means anything.
- **No case studies or reviews are published.** By design: `CASE_STUDIES` and
  `REVIEWS` stay empty until a client agrees to be named and the result was
  measured. `scripts/check-proof.mjs` now also bans the numeric stat-strip claims
  (750+ projects, 98% satisfaction, 300% ROI and their labels) that survived the
  first pass because they were counters, not sentences.

## The domain

One canonical host, in one place: `BUSINESS.url` in
`apps/web/src/data/business.ts` — `https://sitebuildup.co.uk`, apex rather than
www. `www` redirects to it, and the sitemap never names both.

`scripts/generate-site-files.mts` reads `BUSINESS.url` rather than repeating the
string, so changing the domain is one edit and `robots.txt`, `sitemap.xml` and
`llms.txt` follow. The kit's `BUSINESS.site` and every link in the Studio now use
the same apex; the old `www.` links were the same page under two hosts, which is
one page too many for a crawler.

`sitebuildup.do.uk` does not resolve — `.do.uk` is not a registrable UK domain
(`.co.uk`, `.org.uk`, `.me.uk`, `.ltd.uk`, `.plc.uk`, `.ac.uk`, `.gov.uk` are), and
`sitebuildup.co.uk` is what the site serves today, behind Cloudflare. If a second
domain is wanted, add it in Vercel as a redirect to the apex rather than a second
place the site answers.

## Deployment on Vercel

Project `sitebuildup` (`prj_UKDQnrEIgOsj5jqUEU6ToeEsILkw`) on team
`connorbdigital`, root directory `sitebuildup/app/apps/web`, connected to this
repo. Yarn installs from the workspace root (`sitebuildup/app`, yarn.lock there).

The first green build took four fixes, each now in the history: a stray second
`"use client"` in `app/blog/page.tsx` that Turbopack rejects; `components/Services/`
and `components/services/` existing side by side (the lowercase set was dead code,
deleted; its one live file, `services.data.ts`, moved into the capital directory);
two type errors (`adaptV1Route`'s params mapper must be async under Next 16, and
recharts 3.8 dropped the `TooltipValueType` export `chart.tsx` imported); and five
API routes building their Stripe client at module scope, which made the production
build fail in any environment without `STRIPE_SECRET_KEY`. Those clients are built
on first use now, so previews build with no secrets at all.

Preview is live: `sitebuildup-git-arena-be02b9ea-djkc-connorbdigital.vercel.app`
(branch alias). Previews sit behind Vercel SSO (`all_except_custom_domains`), so
they need a Vercel login to view; the custom domain is exempt once it is live.

Both hostnames are attached to the project and unverified — DNS still points at
Cloudflare, which is deliberate (chosen: deploy first, switch after). The production
branch is `main`, so merging the PR produces the production deployment; deployments
until then are triggered manually from the branch.

PR #148 merged 2026-12-23 (merge commit `6f4ea6e`) and the production deployment
built READY (`dpl_Dd2wULWsPPkfJfJLoiRjsEqFfuwP`, aliases `sitebuildup.vercel.app`
etc.) — the first production build to go green, since the root directory did not
exist on `main` before the merge. The custom domains still await the DNS switch
below; until then the apex serves the previous build from Cloudflare.

### DNS switch (when ready)

At Cloudflare, for `sitebuildup.co.uk`:

- `A` `@` → `216.198.79.1` and `64.29.17.1` (or the single `76.76.21.21`)
- `CNAME` `www` → `sitebuildup.co.uk` (Vercel redirects it 308 to the apex)
- `TXT` `_vercel` → `vc-domain-verify=sitebuildup.co.uk,5399801aa9ba2315ca9a`
- `TXT` `_vercel` → `vc-domain-verify=www.sitebuildup.co.uk,1939ae5ac8a69916b0e2`

Vercel issues the certificates once the names resolve to it. If the Cloudflare
proxy (orange cloud) stays on, use SSL mode Full (Strict) so the chain validates.

### Environment variables

Set in Vercel (production; the values never go in this repo):

- Already set: `APP_URL`, `BETTER_AUTH_URL` (both the apex URL).
- Still needed for the portal, auth and payments (checked in Vercel 2026-12-23 —
  only `APP_URL` and `BETTER_AUTH_URL` are set): `DATABASE_URL`,
  `BETTER_AUTH_SECRET` (use the existing secrets export's value, not a new one),
  `LEGACY_ANYTHING_INTEGRATIONS_SECRET`, `STRIPE_SECRET_KEY`,
  `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY` for mail,
  `PAYPAL_CLIENT_ID`/`PAYPAL_CLIENT_SECRET` for PayPal checkout, and — only if those features
  are used — `OPENAI_API_KEY`, `RAPIDAPI_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`,
  and `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` for Google sign-in. Full list with
  comments in `.env.example`.

The marketing pages need none of these; they build and serve without any env at all,
which the preview deployment demonstrates.

## Legal status: sole trader, for now

Neither business is a limited company. SiteBuildUp and Hearth & Grain are
both sole-trader businesses (one proprietor, two trading names): there is no
company number to publish, and "Ltd" must not appear in either name anywhere.
The sites say so plainly — the footer's status line, the Who we are section
of /terms, and the shop's seller block (Legal form: Sole trader).

Still the owner's to do:

- Replace `proprietor: "YOUR FULL NAME"` in `app/apps/web/src/data/business.ts`
  with your full legal name — it prints on /terms, because a sole trader
  trading under a business name must publish the proprietor's own name.
- The same name, plus the business address and returns address, in the shop's
  `seller.json` (`npm run seller -- --form sole-trader --legal "…" --address "…"`
  writes it). The shop build refuses to switch selling on while they are blank.
- Register as self-employed with HMRC and file Self Assessment; keep records
  at least five years; run a separate business bank account in the trading
  name; check whether the ICO data-protection fee applies to you.
- The admin invoice templates name the bank account "SiteBuildUp" — make sure
  that matches the real account before invoices go out.

Later, one limited company can own both brands: incorporate once (check the
name against the register first — SITE BUILD LIMITED already exists), transfer
the domains, contracts and shop to it, and both names become trading names of
that one company, disclosed as such. Then set `legalForm: "limited"` in the
shop seller facts with the company number and registered office, and put the
registered name/number/office on both sites. Directors must verify their
identity with Companies House (compulsory for new directors since Nov 2025).

## Go-live links and account steps

Everything that needs the owner's own accounts (clicks and secret values
cannot be done from the repo — paste values only into Vercel, never chat):

1. **Merge PR #158** on GitHub, wait for the production deployment.
2. **Vercel env vars** (Production): https://vercel.com/connorbdigital/sitebuildup/settings/environment-variables
   Required: `DATABASE_URL`, `BETTER_AUTH_SECRET`,
   `LEGACY_ANYTHING_INTEGRATIONS_SECRET`, `STRIPE_SECRET_KEY`,
   `STRIPE_WEBHOOK_SECRET`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`,
   `RESEND_API_KEY`. Optional: `PAYPAL_BASE_URL` (live:
   `https://api-m.paypal.com`; leave empty for sandbox),
   `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`,
   `NEXT_PUBLIC_BING_SITE_VERIFICATION`.
3. **Stripe**: API keys https://dashboard.stripe.com/apikeys ;
   webhooks https://dashboard.stripe.com/developers/webhooks — endpoint
   `https://sitebuildup.co.uk/api/webhooks/stripe` with the six events in
   `src/app/api/webhooks/stripe/route.tsx`. Test with `4242 4242 4242 4242`.
4. **PayPal**: https://developer.paypal.com/dashboard/applications
   (create an app; sandbox first, then live credentials + PAYPAL_BASE_URL).
5. **Database**: https://console.neon.tech — create a free Postgres project,
   copy its connection string into `DATABASE_URL`, then restore with
   `yarn db:setup --production` in `sitebuildup/app` (see MIGRATION.md).
6. **Cloudflare DNS**: https://dash.cloudflare.com — select
   `sitebuildup.co.uk` > DNS > Records. Add the two `_vercel` TXT records
   and the `A @` records listed in the DNS section below; SSL/TLS set to
   Full (Strict). Vercel then verifies at
   https://vercel.com/connorbdigital/sitebuildup/settings/domains
7. **Google Search Console**: https://search.google.com/search-console —
   Add property > Domain > `sitebuildup.co.uk`; verify by DNS TXT (value
   shown there, add in Cloudflare) or HTML tag (paste into
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel and redeploy). Then
   Sitemaps > `sitemap.xml`, and URL Inspection > Request indexing for `/`.
8. **Bing Webmaster Tools**: https://www.bing.com/webmasters/home —
   add the site (it can import the Search Console property), verify by
   DNS TXT or the `msvalidate.01` HTML tag
   (`NEXT_PUBLIC_BING_SITE_VERIFICATION`), submit `sitemap.xml`.
9. **Google Analytics** (optional): https://analytics.google.com — create a
   GA4 property, copy the `G-…` Measurement ID into
   `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel and redeploy.
10. **Resend** (transactional email): https://resend.com/api-keys

## SEO and GEO per service

Every service page now carries the same basics, generated from the price
list rather than typed per page:

- **Metadata** — unique title, description and canonical URL per service
  page (segment layouts for the client-rendered pages).
- **Structured data** — Service schema with priced offers from
  `priceList.ts`, plus FAQPage schema generated from the same list, on
  every service detail page (`components/seo/ServiceSchema.tsx`), on top
  of the site-wide LocalBusiness/WebSite schema in the root layout.
- **Dedicated GEO and AEO pages** aligned to the canonical prices
  (audit £395 one-off, retainer £795/month), each written answer-first
  with honest FAQs — no promised placements, no invented statistics.
- **llms.txt** lists every service with a one-line summary and its
  prices, generated at build time next to robots.txt and sitemap.xml
  (which includes both AI-search pages).

Still outside the code: submit the sitemap in Google Search Console and
Bing Webmaster Tools after the DNS switch, keep earning mentions and
links (digital PR is inside the GEO retainer), and publish real case
studies as clients agree — never invented ones.

## What the database is for

`DATABASE_URL` is the app's own Postgres — `src/lib/database.ts` talks to Neon's
serverless driver or to plain `pg`, whichever the URL points at. 55 files under
`src/app/api` query it through `src/app/api/utils/sql.ts`, and Better Auth keeps its
users and sessions there. The tables in use: `auth_users`, `teams`, `team_members`,
`projects`, `tasks`, `files`, `file_shares`, `messages`, `conversations`,
`notifications`, `consultation_bookings`, `invoices`, `blog_posts`, `live_chat_*`,
`waitlist_entries`.

The marketing pages do not touch it — home, `/services`, `/pricing`, `/portfolio`
and `/blog` are static or client-side — so the site builds and renders without a
database. Everything behind a sign-in needs one: the client portal, the admin area,
invoices, bookings, live chat, and the checkout and webhook routes that record
payments. `database/production.sql` and `development.sql` in the zip are the dumps
to restore into it; they are deliberately not in this repository.

---

## Off-site profiles: reviews and directories (paste-ready copy)

Paste-ready copy for Google Business Profile, Clutch, Trustpilot, LinkedIn and the
agency directories. Written from `data/business.ts` and `data/priceList.ts` — nothing
invented: no clients, ratings or team size. Fields marked **[YOU]** need a fact only
the owner knows (employee band, review links once each profile is live).
Drafted from the site's own data (`src/data/business.ts` + `src/data/priceList.ts`).
Nothing invented: no clients, no ratings, no team size. Fields marked
**[YOU]** need a fact only you know (employee band, review links once live).

### Master details — use exactly these everywhere

- **Name:** SiteBuildUp
- **Legal name:** SiteBuildUp Ltd
- **Tagline:** Websites, apps and AI for UK businesses
- **Founded:** 2019
- **Website:** https://sitebuildup.co.uk
- **Email:** hello@sitebuildup.co.uk
- **Phone:** +44 7842 630368
- **Address:** 71-75 Shelton Street, London, WC2H 9JQ, United Kingdom
- **Hours:** Monday–Friday, 9:00am–6:00pm (UK time)
- **Payment terms:** 50% deposit to start, 50% on completion before launch. Monthly services billed monthly in advance.
- **Guarantee:** If we miss the delivery date agreed in your proposal for reasons within our control, you get 10% of the project fee back for every week we're late, up to 50%.

### 1. Google Business Profile — https://business.google.com/create

- **Business name:** SiteBuildUp
- **Primary category:** Web designer
- **Additional categories (pick if offered):** Marketing agency · Software company
- **Website:** https://sitebuildup.co.uk
- **Phone:** +44 7842 630368
- **Hours:** Mon–Fri 09:00–18:00

**Description (paste as-is):**

> SiteBuildUp Ltd (founded 2019) is a London-based digital agency building websites, apps and AI automation for UK businesses. Every service has a published fixed price before you enquire — websites from £795, with no hourly billing. We cover website design and build, e-commerce stores, mobile apps, AI chatbots and automation, SEO, AEO and GEO, branding, and ongoing hosting and support. Every project starts with a free 30-minute strategy call and a fixed-price quote, paid 50% upfront and 50% on completion. If we miss the agreed delivery date for reasons within our control, you receive 10% of the project fee back for every week we're late, up to 50%.

**Services to add (name — from-price):**

- Website design & development — from £795
- E-commerce development — from £1,995
- Mobile app development — from £1,595
- AI chatbot integration — from £395
- Automation workflows — from £315
- SEO & digital marketing — from £240
- Answer Engine Optimisation (AEO) — from £395
- Generative Engine Optimisation (GEO) — from £395
- Booking system integration — from £395
- CRM setup — from £555
- Design & branding — from £40
- Hosting & support — from £20

After the profile is live, copy your short review link from the GBP dashboard
(Reviews → "Get more reviews") and put it in the email template below.

### 2. Clutch — https://clutch.co/get-listed (choose the free **Basic** profile)

- **Company name:** SiteBuildUp
- **Tagline:** Websites, apps and AI for UK businesses — fixed prices published upfront
- **Website:** https://sitebuildup.co.uk
- **Location:** London, United Kingdom
- **Minimum project size:** $1,000+ (your lowest fixed tier is £795)
- **Employees:** **[YOU]** select your real band
- **Avg. hourly rate:** Clutch asks for one, but you don't charge hourly — if forced to enter a number, use your internal day-rate equivalent; never publish an hourly rate on your own site.

**Overview (paste as-is):**

> SiteBuildUp is a UK-based digital agency, founded in 2019, that designs and builds websites, mobile apps and AI automation for businesses. Our model is fixed-price: every service and tier is published on our website before a client enquires, quotes are fixed before work starts, and there is no hourly billing. Core services include website design and development (from £795), e-commerce development (from £1,995), mobile app development (from £1,595), AI chatbot integration and automation workflows (from £395), SEO, AEO and GEO (from £240/month), and branding and design. We work in the open: payment is 50% upfront and 50% on completion, and if we miss an agreed delivery date for reasons within our control, clients receive 10% of the project fee back for every week we're late, up to 50%.

**Service focus (suggested split — adjust to your real mix):**

- Web Development — 35%
- E-Commerce Development — 15%
- Mobile App Development — 15%
- AI Development / Automation — 15%
- Search Engine Optimisation — 10%
- Branding & Design — 10%

**Leave blank for now:** key clients and case studies. Add them only with a
named client's permission. After publishing (~3 days for Clutch's review),
use your profile's review link for the email template below.

### 3. Trustpilot — https://business.trustpilot.com (claim your domain)

- **Company name:** SiteBuildUp
- **Categories (suggested):** Web designer · Marketing agency

**Description (paste as-is):**

> SiteBuildUp is a London-based digital agency (est. 2019) building websites, mobile apps and AI automation for UK businesses at published fixed prices — websites from £795, no hourly billing. Web development, e-commerce, apps, AI chatbots, SEO, AEO/GEO, branding and ongoing support. Free 30-minute strategy call, 50/50 payment terms, and a late-delivery guarantee.

### 4. LinkedIn page — https://www.linkedin.com/company/setup/new/

(One already exists and is linked from the site — complete it rather than creating a second.)

- **Tagline:** Websites, apps and AI for UK businesses — fixed prices published upfront
- **Industry:** Design Services (or Software Development — pick your real main activity)
- **Founded:** 2019
- **Headquarters:** London, England
- **Company size:** **[YOU]** select your real band
- **Website:** https://sitebuildup.co.uk

**About (paste as-is):**

> SiteBuildUp is a London-based digital agency founded in 2019. We design and build websites, mobile apps and AI automation for UK businesses — and we publish every price before you enquire.
>
> Websites from £795, e-commerce from £1,995, mobile apps from £1,595, AI chatbots from £395, SEO and AEO/GEO from £240/month. Fixed-price quotes, 50% upfront and 50% on completion, no hourly billing ever.
>
> If we miss the delivery date agreed in your proposal for reasons within our control, you get 10% of the project fee back for every week we're late, up to 50%.
>
> Start with a free 30-minute strategy call: https://sitebuildup.co.uk

**Specialties:** Website Design, Web Development, Mobile App Development, E-Commerce Development, AI Chatbots, Business Automation, SEO, AEO, GEO, Branding, CRM Setup, Booking Systems, Hosting and Support

### 5. Directory blurb (GoodFirms etc., ≤400 characters)

> SiteBuildUp is a London-based agency (est. 2019) building websites, mobile apps and AI automation for UK businesses at published fixed prices — websites from £795, no hourly billing. Web, e-commerce, apps, AI chatbots, SEO/AEO/GEO, branding and support. Free 30-minute strategy call; 50/50 payment; late-delivery guarantee.

### 6. Review-request email (send after a project completes)

**Subject:** A quick favour, [First name]?

> Hi [First name],
>
> Thanks again for trusting us with [project — e.g. your new website]. It's live now at [link], and we hope it's already earning its keep.
>
> If we earned it, would you mind leaving a short review? A sentence or two about what we built and how it went helps other businesses find us far more than any ad. Honest words are what we're after — good or constructive, both are useful.
>
> It takes about two minutes: **[GOOGLE REVIEW LINK]**
>
> Thank you,
> [Your name]
> SiteBuildUp
>
> P.S. If you'd rather tell it to Clutch (they verify every review by interview), here's our profile: **[CLUTCH PROFILE LINK]**

**Follow-up nudge (send once, ~1 week later):**

> Hi [First name] — just floating this to the top of your inbox. If you have two minutes, here's that review link again: **[GOOGLE REVIEW LINK]**. No hard sell either way. Thanks!

**Rules that keep you safe:** one ask per project, honest wording only, never
offer a discount or gift in exchange for a review (banned under the DMCCA),
and never write or buy reviews yourself.

### Where to paste all this (priority order)

1. Google Business Profile — https://business.google.com/create
2. Clutch (free Basic) — https://clutch.co/get-listed
3. LinkedIn page — complete the existing one: https://www.linkedin.com/company/sitebuildup
4. Trustpilot — https://business.trustpilot.com
5. GoodFirms (free but vetted; ~23% of applicants accepted) — https://www.goodfirms.co → "Add Company"
6. DesignRush (free listing, vetted) — https://www.designrush.com → create agency account
7. Sortlist (European alternative to UpCity) — https://www.sortlist.com
8. The Manifest (Clutch's sister site) — https://themanifest.com
9. Yell — https://www.yell.com → "Add your business"

Skip UpCity: it shut down in November 2025.
