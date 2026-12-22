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

3. **The portfolio tells the truth.** `/portfolio` listed six projects that never
   happened — "EcoCommerce Platform", "MedConnect Telemedicine App", a
   "RestaurantPro POS System" with a live URL — each with a five-star testimonial and
   a revenue figure. It now renders `CASE_STUDIES` from `data/business.ts`, which is
   empty, and says why. The invented "50+ projects / 40+ clients / 98% success rate"
   strip above it was replaced with four checkable facts. `data/caseStudies.ts` no
   longer holds the same invented clients.

   This matters legally as well as commercially: fake consumer reviews are
   prohibited by the Digital Markets, Competition and Consumers Act 2024, and the
   CMA can act on them without anyone having to prove a loss.

4. **The address.** The kit demanded a trading address because the audit found the
   footer empty. The export already carries it — `71-75 Shelton Street, Covent
   Garden, London, WC2H 9JQ` — so the kit carries it too, and the footer can print
   it.

## What is still wrong

- **Five service pages still carry invented case studies**: `app/services/ai-automation/data.ts`,
  `business-automation/data.ts`, `mobile-apps/data.ts`, `e-commerce/page.tsx`
  and `hero-examples/results/page.tsx`. Same problem as the portfolio, same fix,
  different files — they were not touched in this pass.
- **599 hardcoded `£` figures remain** across ~100 components and posts. The price
  list fixes the surfaces that sell; the blog posts quote historical prices in prose
  and were left alone. `grep -rn "£[0-9]" src` counts them.
- **The live site is behind this code.** `sitebuildup.co.uk` is still serving the
  build that predates `llms.txt` and the price fix. Nothing here reaches anyone
  until it is deployed.
- **`/team` has no people** — `TEAM` in `business.ts` is empty, so the page has
  nothing to name.
- **The counters** on the home page still start at `0+` before the client-side count
  animates.
