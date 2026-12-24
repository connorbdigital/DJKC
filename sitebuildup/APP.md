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
