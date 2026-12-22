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

1. **One price list.** `src/data/priceList.ts` now holds the 13 services and 33
   tiers that `/services` renders, and the pages that quote a price read it: the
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

- **599 hardcoded `£` figures remain** across ~100 components and posts. The price
  list fixes the surfaces that sell; the blog posts quote historical prices in prose
  and were left alone. `grep -rn "£[0-9]" src` counts them, and
  `scripts/check-prices.mjs` only guards the list against `/services`.
- **The live site is behind this code.** `sitebuildup.co.uk` is still serving the
  build that predates `llms.txt`, the price fix and the proof removal. Nothing here
  reaches anyone until it is deployed.
- **`/team` has no people** — `TEAM` in `business.ts` is empty, so the page has
  nothing to name.
- **The counters** on the home page still start at `0+` before the client-side count
  animates.
- **`components/AppPage/ProjectOverview.tsx`** is demo data inside the signed-in
  dashboard. The invented client names are gone, but the percentages are still
  placeholder, and the portal as a whole needs a real database before it means
  anything.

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
