# Everything in the Atlas

242 things: 26 tabs, 26 places, 3 projects, 182 nodes, 5 controls.

## Projects

- **DJKC — the site** — The DJKC artist site on kaysie.sitebuildup.co.uk: a house DJ, live vocalist and producer in the North West. Prices, availability, a priced enquiry and a Stripe deposit. (`#atlas/project-djkc`)
- **Studio — the builder** — Inventory, feature library, agent drafts, pull requests, merge gate. (`#atlas/project-studio`)
- **Commerce — the shop** — Hearth & Grain: a full catalogue, a static build and the commission maths. (`#atlas/project-commerce`)

## In the space

- **Chalkboard** — Stand the todo board in front of you
- **Park the car** — The Kenney saloon, on the ground to your right
- **Blueprint** — The projects as a drawing: frames, schedule, title block
- **Calm sky** — Fewer names and holograms; click again for balanced, then dense
- **The tour** — One stop per district, one sentence each

## Rooms — The Gallery

- **Index** — The catalogue — One page with everything in the Studio: every tab as a link, every document, and plain explanations of the Atlas and of the Studio itself. (`#tab=index`)
- **City** — The corridor — Walk the building: a corridor with a room for every district. Stand in the Projects room and open one, and its own room holds every page and the links between them. Everything in the Atlas, at the scale of a person. (`#tab=city`)
- **Board** — The chalkboard room — The todo lane on a chalkboard: drag a note between Now, Next and Later, pick up the chalk, and leave the registry itself untouched. (`#tab=board`)
- **Atlas (3D)** — The sky — Fly through every project, process, pathway and blog post at once. Works with the keyboard, and in a headset where one is attached. (`#tab=atlas`)

## Rooms — The Observatory

- **Workbench** — The workbench — One project at a time: what is failing on its pages, worst first, and the file in this repository that writes each one — with the work order you can copy or open as an issue. (`#tab=bench`)
- **Search** — The index desk — Look inside every project, and at one public page outside them. (`#tab=search`)
- **Standards** — The standards wall — Everything a website should have, scored against the shop and the band — with the gaps named and the two best examples of each line. (`#tab=standards`)
- **SEO & AEO** — The three readers — Every published project against the three readers: what a search engine indexes, what an answer engine quotes, what a model can check. (`#tab=seo`)
- **Page audit** — The inspection bench — One address in: the page and the three files beside it, judged for a search engine, an answer engine and a generative engine — with the evidence and the fix. (`#tab=audit`)
- **Universal** — The common form — What every site should have, worked out from the sites the Studio has actually read — and an audit of one site against it: what it has, what it does not, and the page that proves each one. (`#tab=universal`)
- **AEO & GEO** — The answering room — The two engines that quote: what an answer engine can lift from a page, and whether a generative engine can check its facts. Works on pasted or saved HTML, with no key and no network. (`#tab=answers`)

## Rooms — The Entrance

- **Projects** — The registry — Everything on the account, newest first, with its history. (`#tab=projects`)
- **Places** — The map table — The Atlas of the Studio: every tab as a room in a plan, with what is inside it and a link that goes there — the Chalkboard is a room with a board in it. (`#tab=places`)
- **Where each is** — The map room — Every property against the same six stages — brief, built, published, measured, answerable, earning — with what proves each one, what needs doing next, and a hologram of what is actually inside it. (`#tab=where`)

## Rooms — The Workshop

- **Packs** — The setup bench — Whole setups — a working site in one pull request, dependencies included. (`#tab=packs`)
- **Feature library** — The parts drawers — What already ships, ready to copy into another project. (`#tab=features`)
- **Builder** — The assembly floor — Assemble a page out of parts, see it whole, and take it away as HTML or as a brief. (`#tab=builder`)
- **Anatomy (3D)** — The cutting room — A page as the parts it is made of, standing in the room: the header as a band, the sidebar beside the content, the hero above it. Read from the HTML, not photographed, so you can turn it and see the proportions. (`#tab=anatomy`)

## Rooms — The Library

- **Agent** — The writing desk — Describe the change; the agent drafts files; you review and open the pull request. (`#tab=draft`)
- **Anything** — The borrowed workshop — The projects you built on anything.com, read with this deployment's key — listed, never changed. (`#tab=anything`)
- **Webmail** — The post room — Your mail lives at Zoho, not here — but the records that make it work, the order to add them in, and a read-back of what the domain actually publishes are all here, because that is the part that goes wrong. (`#tab=webmail`)
- **Shelf** — The shelf — The todo, the sourcing links, and every key the two deployed projects read. (`#tab=resources`)
- **Deploys** — The signal tower — What is serving, and from which commit: the three projects this repository deploys, read from Vercel — with a build in flight and a failed build reported separately from the commit that is live. (`#tab=deploys`)

## Rooms — The Counting House

- **Pitch sheet** — The prospect desk — A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first, and the package that fits — kept in a list you can reopen, with the email to send and a link to the site. (`#tab=pitch`)
- **Money** — The counting room — The ways SiteBuildup can be paid: a deposit, an invoice, a monthly care plan, a card reader — what each is for, what it needs, and what is already in the code. (`#tab=payments`)
- **Supplier** — The trade desk — A distributor's email, and the website it is really asking about: the three answers to send, the four commitments in plain words, and the checklist the shop has to pass. (`#tab=supplier`)

## In the sky — The library

- **Booking form with Stripe deposits** — A priced enquiry form: package selection, suggested budget, deposit or pay-in-full choice, Stripe Checkout, and a verified confirmation on return. (`#atlas/cap-booking-form-deposits`)
- **Vercel KV storage layer** — Thin wrapper over the KV REST API used by every other data feature: command(), hash pairing and constant-time token comparison. Each storage feature needs this first. (`#atlas/cap-storage-kv`)
- **The WordPress bridge** — A WordPress plugin that reads the catalogue this shop publishes: imports it into WooCommerce by SKU with a dry run first, counts page views without a cookie, and renders the catalogue with a shortcode. (`#atlas/cap-wordpress-bridge`)
- **The deploy window** — Answers "is production live, and from which commit" from Vercel's deployment list: three named projects, a build in flight reported apart from the commit serving, and a failed build that does not pretend the site is down. (`#atlas/cap-deploy-window`)
- **Token-gated admin desk** — A private single-page desk for requests and sign-ups: unlock with a token, search, change status, export CSV, manage blocked dates. (`#atlas/cap-booking-desk`)
- **Database-backed mailing list** — Subscribe endpoint with validation and rate limiting, a read/export/delete endpoint for the desk, and a delayed sign-up card for the site. (`#atlas/cap-mailing-list`)
- **Booking chat** — A themed chat panel that answers booking questions and hands off to the enquiry form, with a serverless endpoint that rates-limits and fails safe. (`#atlas/cap-booking-chat`)
- **Blocked dates** — Block holidays and holds so the public availability check steers enquiries elsewhere, managed from the desk. (`#atlas/cap-blocked-dates`)
- **Email notifications** — Emails the desk when an enquiry lands, with reply-to set to the enquirer. Never blocks storage if mail fails. (`#atlas/cap-notifications`)
- **Public calendar feed** — A read-only iCalendar feed of upcoming dates, so the owner can subscribe to their own gig list. (`#atlas/cap-calendar-feed`)
- **Crawlable static pages** — Builds real HTML pages — prices, FAQs, dates, coverage — plus sitemap.xml and llms.txt from your data file, so search engines and answer bots can read the site without running JavaScript. (`#atlas/cap-static-seo-pages`)
- **Sticky booking bar** — Phone-only bottom bar that appears past the hero, steps aside at the form, and preselects the deposit on tap. (`#atlas/cap-sticky-cta-bar`)
- **Section-following browser colour** — Updates the address-bar colour to the section in view, without touching the logo or favicon. (`#atlas/cap-theme-colour`)
- **Storefront core: prices, catalogue, cart, checkout audit** — Integer-penny money, a product and variant model with a completeness validator, typo-tolerant search that never dead-ends, a cart that prices discounts and delivery deterministically, a guest-first checkout audit, and performance and accessibility budgets that fail a build. (`#atlas/cap-store-core`)
- **A page checker for SEO, AEO and GEO** — One engine that reads a page and the three files beside it — robots.txt, sitemap.xml, llms.txt — and judges it for a search engine, an answer engine and a generative engine, with the evidence it found and the fix for each failure. Ships as a serverless endpoint and a page you can paste an address into. (`#atlas/cap-page-audit`)
- **Product catalogue from a supplier CSV** — A supplier CSV parser, column maps for four real feed shapes, per-row repair reporting, a Google Merchant feed exporter, and a build that turns the file into static product pages with structured data, llms.txt and a sitemap. (`#atlas/cap-supplier-catalogue`)

## In the sky — Projects

- **Emergency-Locksmiths** — Locksmiths Wirral | 100% Free Security Check for Domestic & Commercial (`#atlas/template-from-emergency-locksmiths`)
- **wigan-grab-hire** — Wigan Grab Hire & Aggregates | 8-Wheel Grab Lorries & Primary Aggregates North West (`#atlas/template-from-wigan-grab-hire`)
- **NW-Security** — Northwest Vehicle Security | Ghost Immobilisers & Trackers, Fitted (`#atlas/template-from-nw-security`)
- **A2** — A2 Auto Locksmiths | 24/7 Mobile Car Key Specialists in Manchester (`#atlas/template-from-a2`)
- **Mintrs** — Mintrs Ltd | 24h Vehicle Recovery Services | Whalley, Clitheroe & North West UK (`#atlas/template-from-mintrs`)
- **Emergency plumber** — One phone number, a postcode list, and a call-out price that is on the page before anyone rings it. (`#atlas/template-emergency-plumber`)
- **Neighbourhood café** — The menu, the hours, the map, and a table booking that does not need a table plan. (`#atlas/template-neighbourhood-cafe`)
- **Hair and beauty salon** — A price list by stylist, a diary that takes its own bookings, and a cancellation policy people read. (`#atlas/template-hair-and-beauty`)
- **Wedding venue** — Capacity, dates, a gallery that shows the room empty and full, and an enquiry that asks the date first. (`#atlas/template-wedding-venue`)
- **Personal trainer** — A before-and-after that is not a lie, a price per block, and a first session that is free for a reason. (`#atlas/template-personal-trainer`)
- **Small maker** — A shop with twenty products, a story, and a postage price that is honest about the second item. (`#atlas/template-small-maker`)
- **Accountant or bookkeeper** — Fixed monthly fees, a deadline calendar, and a first call that is genuinely free. (`#atlas/template-accountant`)

## In the sky — Pathways

- **sitebuildup.co.uk** — The agency: 25 pages and 32 posts selling websites, apps, AI and SEO at fixed prices. (`#atlas/sitepack-sitebuildup`)
- **kaysie.sitebuildup.co.uk** — The DJ site: house music, live vocals, prices, availability and a deposit. (`#atlas/sitepack-kaysie`)
- **Hearth & Grain** — The shop: 32 homeware products from UK warehouses, priced from the market. (`#atlas/sitepack-hearth-and-grain`)
- **The Studio** — This space: the shelf, the space, the pages, and the agent that drafts the next thing. (`#atlas/sitepack-studio`)
- **Start a new site** — A site that can take bookings: storage, the priced enquiry form with Stripe deposits, email alerts, a booking chat, the phone-only booking bar and crawlable static pages. (`#atlas/pack-new-site`)
- **Take bookings and run them** — The whole booking loop: priced form with deposits, email alerts, a token-gated desk, blocked dates and a subscribe-able calendar feed. (`#atlas/pack-bookings-desk`)
- **Open a product store** — A working shop from a supplier spreadsheet: pricing and catalogue that cannot drift, a cart and checkout policy that can be audited, structured data and budgets, then the CSV importer, Merchant feed and static product pages built on top. (`#atlas/pack-product-store`)
- **Mailing list and a desk** — A sign-up endpoint with rate limiting, CSV export and GDPR deletes, plus the token-gated desk to read, search and remove subscribers. (`#atlas/pack-list-and-desk`)

## In the sky — The pages

- **Booking form with Stripe deposits** — A priced enquiry form: package selection, suggested budget, deposit or pay-in-full choice, Stripe Checkout, and a verified confirmation on return. (`#atlas/page-booking-form-deposits`)
- **Vercel KV storage layer** — Thin wrapper over the KV REST API used by every other data feature: command(), hash pairing and constant-time token comparison. Each storage feature needs this first. (`#atlas/page-storage-kv`)
- **The WordPress bridge** — A WordPress plugin that reads the catalogue this shop publishes: imports it into WooCommerce by SKU with a dry run first, counts page views without a cookie, and renders the catalogue with a shortcode. (`#atlas/page-wordpress-bridge`)
- **The deploy window** — Answers "is production live, and from which commit" from Vercel's deployment list: three named projects, a build in flight reported apart from the commit serving, and a failed build that does not pretend the site is down. (`#atlas/page-deploy-window`)
- **Token-gated admin desk** — A private single-page desk for requests and sign-ups: unlock with a token, search, change status, export CSV, manage blocked dates. (`#atlas/page-booking-desk`)
- **Database-backed mailing list** — Subscribe endpoint with validation and rate limiting, a read/export/delete endpoint for the desk, and a delayed sign-up card for the site. (`#atlas/page-mailing-list`)
- **Booking chat** — A themed chat panel that answers booking questions and hands off to the enquiry form, with a serverless endpoint that rates-limits and fails safe. (`#atlas/page-booking-chat`)
- **Blocked dates** — Block holidays and holds so the public availability check steers enquiries elsewhere, managed from the desk. (`#atlas/page-blocked-dates`)
- **Email notifications** — Emails the desk when an enquiry lands, with reply-to set to the enquirer. Never blocks storage if mail fails. (`#atlas/page-notifications`)
- **Public calendar feed** — A read-only iCalendar feed of upcoming dates, so the owner can subscribe to their own gig list. (`#atlas/page-calendar-feed`)
- **Crawlable static pages** — Builds real HTML pages — prices, FAQs, dates, coverage — plus sitemap.xml and llms.txt from your data file, so search engines and answer bots can read the site without running JavaScript. (`#atlas/page-static-seo-pages`)
- **Sticky booking bar** — Phone-only bottom bar that appears past the hero, steps aside at the form, and preselects the deposit on tap. (`#atlas/page-sticky-cta-bar`)
- **Section-following browser colour** — Updates the address-bar colour to the section in view, without touching the logo or favicon. (`#atlas/page-theme-colour`)
- **Storefront core: prices, catalogue, cart, checkout audit** — Integer-penny money, a product and variant model with a completeness validator, typo-tolerant search that never dead-ends, a cart that prices discounts and delivery deterministically, a guest-first checkout audit, and performance and accessibility budgets that fail a build. (`#atlas/page-store-core`)
- **A page checker for SEO, AEO and GEO** — One engine that reads a page and the three files beside it — robots.txt, sitemap.xml, llms.txt — and judges it for a search engine, an answer engine and a generative engine, with the evidence it found and the fix for each failure. Ships as a serverless endpoint and a page you can paste an address into. (`#atlas/page-page-audit`)
- **Product catalogue from a supplier CSV** — A supplier CSV parser, column maps for four real feed shapes, per-row repair reporting, a Google Merchant feed exporter, and a build that turns the file into static product pages with structured data, llms.txt and a sitemap. (`#atlas/page-supplier-catalogue`)
- **The library as a tree** — Every shelf and every process under it, indented — the whole library in one page you can read without the 3D renderer. (`#atlas/page-library-tree`)
- **Every room, as text** — All ten districts and everything in them, written out — the whole space readable without the 3D renderer. (`#atlas/page-rooms-text`)
- **The library as plain text** — The same tree with box-drawing characters: for a terminal, a paste, or a diff. (`#atlas/page-library-text`)
- **If it were started again** — The three properties and the Atlas, rebuilt on paper: what a price source, a page registry and one renderer would change, with an order of work for each. (`#atlas/page-start-again`)
- **The seven templates** — One index for the seven business templates: what each one is, and a link into its own site. (`#atlas/page-templates`)
- **Emergency plumber — the demo** — One phone number, a postcode list, and a call-out price that is on the page before anyone rings it. 6 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-emergency-plumber`)
- **Neighbourhood café — the demo** — The menu, the hours, the map, and a table booking that does not need a table plan. 5 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-neighbourhood-cafe`)
- **Hair and beauty salon — the demo** — A price list by stylist, a diary that takes its own bookings, and a cancellation policy people read. 5 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-hair-and-beauty`)
- **Wedding venue — the demo** — Capacity, dates, a gallery that shows the room empty and full, and an enquiry that asks the date first. 6 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-wedding-venue`)
- **Personal trainer — the demo** — A before-and-after that is not a lie, a price per block, and a first session that is free for a reason. 5 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-personal-trainer`)
- **Small maker — the demo** — A shop with twenty products, a story, and a postage price that is honest about the second item. 6 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-small-maker`)
- **Accountant or bookkeeper — the demo** — Fixed monthly fees, a deadline calendar, and a first call that is genuinely free. 6 pages, plus privacy and terms written from what the business needs. (`#atlas/page-template-accountant`)
- **The space as data** — Every district, node, page, template, site and shipped change as JSON — so an agent asking what this repo can do does not have to read a canvas. (`#atlas/page-atlas-json`)
- **llms.txt** — The short version, in the shape an answer engine expects: what this is, the pages, the templates, and where the data lives. (`#atlas/page-llms`)
- **llms-full.txt** — The same, page by page, for a reader that wants the content rather than the index. (`#atlas/page-llms-full`)

## In the sky — The Studio itself

- **The header** — Title, ⌘K, Enter the City, Lock — the row that never scrolls away. (`#atlas/ui-header`)
- **The tab row** — Projects, Packs, Feature library, Builder, Search, Agent, Standards, Pitch sheet, SEO & AEO, Page audit, Universal, AEO & GEO, Anything, Shelf, Deploys, Board, City, Anatomy (3D), Atlas (3D). (`#atlas/ui-tabs`)
- **The gate** — The front door: a token, or the two spaces without one. (`#atlas/ui-gate`)
- **The palette** — ⌘K: every project, pack, process, brief and site, one key away. (`#atlas/ui-palette`)
- **✷ Stars** — Every project as a list, with Fly and Go in. (`#atlas/ui-stars-sheet`)
- **The detail card** — Select anything and it says what it is, in the space, on a board you can read. (`#atlas/ui-detail-card`)
- **A project's own space** — A room: the front page as its sun, every page a star on a ring, every picture hanging behind it. (`#atlas/ui-project-space`)
- **The Builder** — Parts on the left, the order in the middle, the finished page in a frame on the right. (`#atlas/ui-the-builder`)
- **SEO and AEO** — Every published project against the three readers, worst score first. (`#atlas/ui-seo-and-aeo`)
- **The pane beside the tab** — Four faces — the space, the notes, the lane, the account — on the right of whatever you are doing. (`#atlas/ui-the-pane`)
- **The City's bar** — Where you are, a chip per room, and the way back to the Atlas. (`#atlas/ui-city-bar`)
- **The notepad** — A scratchpad in the Atlas, kept in this browser, exported as Markdown. (`#atlas/ui-notepad`)
- **Full screen** — The space without the browser's furniture. (`#atlas/ui-fullscreen`)
- **The pitch sheet** — A URL in, five faults out, an email, and a list that remembers. (`#atlas/ui-pitch-sheet`)
- **The Standards board** — The house rules, and which of them the code actually keeps. (`#atlas/ui-standards`)
- **The Anything tab** — Every app on anything.com, with its parts, read and never changed. (`#atlas/ui-anything-tab`)
- **The feel row** — Four looks, a speed switch, and a turbo button that latches. (`#atlas/ui-feel-row`)
- **The site panels** — A live page hanging in the space, in CSS3D, with a link out if it refuses framing. (`#atlas/ui-site-panels`)
- **Search** — One box over every star, ranking a title match above a passing mention. (`#atlas/ui-search`)
- **Page audit** — One page against three readers: a search engine, an answer engine, a generative engine. (`#atlas/ui-page-audit`)
- **Universal** — One site against the inventory: what it has, what it does not, and the page that proves it. (`#atlas/ui-universal`)
- **Pitch sheet** — A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first. (`#atlas/ui-pitch`)
- **Agent** — Describe the change; it drafts the files; you read them and open the pull request. (`#atlas/ui-agent`)
- **Repository search** — Look inside every project's files, and at one public page outside them. (`#atlas/ui-search-tab`)

## In the sky — The shelf

- **The Studio** — Inventory, a feature library, agent drafts, pull requests and a merge gate that will not merge its own work. (`#atlas/built-studio`)
- **The storefront framework** — Prices as integers, a page per product, and a shop built without a server. (`#atlas/built-storefront`)
- **Priced enquiries and deposits** — A form that quotes before it asks, takes a deposit through Stripe, and leaves a booking desk behind it. (`#atlas/built-bookings`)
- **The Shelf** — What to do next, where everything lives, and every key with the reason it exists — in one tab, offline. (`#atlas/built-shelf`)
- **GitHub, read through the deployment** — The Studio reads GitHub with a server-held token, so nobody pastes a credential into a browser to look around. (`#atlas/built-github-proxy`)
- **Anything, read-only** — Your anything.com projects and their modules, read server-side so the key never reaches the page. (`#atlas/built-anything-key`)
- **The Atlas as a compass** — Four arms of equal length, one ring through them, spokes and rim ticks — and your Anything apps on the diagonal. (`#atlas/built-compass`)
- **Put the Stripe key on the shop** — The checkout is built and prices every basket on the server, but with no STRIPE_SECRET_KEY it answers 503 and takes no card. One test key makes the whole path real; the live key needs the business verified first. (`#atlas/todo-shop-stripe-key`)
- **Give the Studio's Agent a key on preview too** — ANTHROPIC_API_KEY is set for Production only, so the Agent works on the live Studio and refuses on every preview deployment — which is where a change gets tried first. (`#atlas/todo-anthropic-key`)
- **Open AliExpress and price the first ten candidates** — The importer, the sweep and the benchmark to-do are built and tested, and there is nothing in them. One account, one category export and ten UK prices with a URL each is a day's work — and it is the step that decides whether the idea survives, since two of seven survived the sample. (`#atlas/todo-aliexpress-benchmarks`)
- **Provision KV, ADMIN_TOKEN, Resend, Stripe, SITE_URL** — Every 'real' feature is built and inert without them: storage, the desk, email, deposits, and links in emails. (`#atlas/todo-provision-site-keys`)
- **sitebuildup.co.uk: real case studies, an /llms.txt, and one price ladder** — Not in this repository — that site is deployed from its own project, so this is a list of three edits made in another checkout. Read on 2026-12-02: three case studies carry stock photographs and invented client names (a banned practice under the DMCC Act 2024, not a style choice); robots.txt welcomes GPTBot and ClaudeBot to a site with no /llms.txt; and the prices disagree with themselves — apps from £3,995 in the services strip and £6,995 on /pricing, the hero from £795 and the ladder starting at £995. Also stale here: this repo already writes sitemap.xml and robots.txt for every site it builds, so the old 'sitemap.xml and robots.txt' todo was about that other checkout. (`#atlas/todo-sitebuildup-proof`)
- **A merged commit now waits for the Hobby build quota** — Checked on 2026-12-02: production is current through PR #122, then three Vercel checks answered `upgradeToPro=build-rate-limit` and PR #123's deploy went with them. The code was fine; the plan ran out of builds for the day. Either merge in batches and accept a lag, or the plan changes — nothing to code either way, which is why it is not in 'now'. (`#atlas/todo-build-rate-limit`)
- **Claim the Google Business Profile** — The strongest free lead source for a local service business, and SiteBuildup has no listing: searching "web designer Leeds" cannot find it. (`#atlas/todo-band-google-business`)
- **Fill in who the customer is buying from** — Checked on 2026-12-02: commerce/ already writes all four pages — privacy, terms of sale, cookies and an accessibility statement — and the terms page now opens with the seller's details. Five of them are deliberately blank: registered company name, company number, registered office, VAT number and returns address. The build refuses to switch selling on while they are empty, so this is the last fact between the shop and a card being taken, and it is not code. (`#atlas/todo-shop-legal`)
- **Order one at retail and time it** — The cheapest research in the whole plan: the real lead time, the real packaging, the real quality and something to photograph. Everything before it is a listing's promise, and everything after it is a fact. (`#atlas/todo-aliexpress-sample-order`)
- **Search Console on both sitebuildup addresses** — The audit can read a page; only Search Console knows which queries it was chosen for, who linked to it and what a real visitor's Core Web Vitals were — the four questions `NOT_VISIBLE` lists. It is free and it is a DNS or HTML-file verification on each domain. Nothing here can do it: it needs the domain's own DNS or the site's own root, and it is the only way to answer "is it working" rather than "is it well-formed". (`#atlas/todo-search-console`)
- **Reconcile £795 and £995** — The hero says 'from £795' and the services list says 'from £995'. Whichever is right, one of them is lying to a customer. (`#atlas/todo-price-mismatch`)
- **Replace the demo name with the real one** — The shop is called Ecommerce because that is what the misspelling meant; when there is a trading name, it goes in commerce/catalogue/site.ts and every page follows. (`#atlas/todo-brand-name`)
- **The AEO and GEO sweep in the Sandbox workflow** — `npm run answers` writes the ranking, the snapshot and the todos, and `docs/ANSWERS-SNAPSHOT.json` is the comparison. What is missing is the runner: a step in `Sandbox` that runs it after the build and puts the line — 73 pages, so much answer engine, so much generative, the movement since last time — in the summary and the artifact. Then the number in this repository moves in a place a person can watch without opening a terminal. (`#atlas/todo-answers-in-sandbox`)
- **Walk the Atlas on a real phone** — Everything so far is emulated touch in desktop Chromium. It sends the same pointer events; it is not a phone. (`#atlas/todo-physical-device`)
- **Open one real supplier account** — SUPPLIERS.md documents ten feeds and the catalogue is invented. One free trade account and one sample order turns the pipeline into a shop. (`#atlas/todo-supplier-account`)
- **Three case studies for SiteBuildup** — Every quote in the market is compared against proof. The band's site sells nothing yet because there is nothing on it that says what was built and what it did. (`#atlas/todo-band-case-studies`)
- **Settle one price ladder on sitebuildup.co.uk, and stop the counters reading zero** — The homepage is fixed: it renders, and it has a title. What is left is the number bug — the services strip says apps from £3,995, /pricing says £6,995, the hero says from £795 and the pricing table starts at the same ladder at £995, and the four homepage counters render as "0+" whenever a script has not run. One source for prices, and counters that print the real figure and animate a copy of it. (`#atlas/todo-sitebuildup-prices`)
- **Write the copy and shoot the photos for the first lines** — The build refuses a catalogue where a line has no original paragraph, and correctly so. The seller's description is keyword soup and the seller's photograph is the seller's — the paragraph and a windowsill shot are what make the page ours. (`#atlas/todo-aliexpress-copy`)
- **Write the copy the template pages ask for** — The seven template sites are real pages with real navigation, schema and legal wording, and their bodies are briefs: this page is for a price table, this one for the postcodes. The next honest step is a copy pass on one of them — the plumber's price page, written as a plumber would — so the template stops describing the page and starts being one. (`#atlas/todo-template-copy`)
- **A share picture for each of the seven templates** — The audit run on 2026-11-20 scores the 54 template pages at 66% and the one failure left on every one of them is the same: no `og:image`. A link to a template with no picture is a grey rectangle in every message it is pasted into, which is the opposite of what a template is for. It needs one 1200×630 picture per template — generated or drawn — and one og:image line in `templateSites.ts`. The picture is the work; the tag is a line. (`#atlas/todo-template-share-picture`)
- **The builder can hand its page to Anything, but not publish it** — `renderPage` produces a file and `pageBrief` produces the ask; what is missing is the middle: the bridge has no write for files, only for a prompt, so "put this page in that project" is a brief containing the HTML — which is honest but long, and past the 12,000 characters of most pages. Worth doing properly when Anything exposes a file write; until then the download button and the brief are the two real routes, and the tab says so rather than offering a Publish that would fail. (`#atlas/todo-builder-to-anything`)
- **Test the Atlas in a headset** — WebXR is wired and has only ever answered 'No headset'. Untested is not the same as working. (`#atlas/todo-vr-hardware`)
- **Replace the placeholder photography** — The site sells a wedding DJ on invented images. This is the one gap no amount of code closes. (`#atlas/todo-real-photos`)
- **Sending a brief is the last thing this side can watch** — The bridge has four calls and one of them writes: a brief starts a revision, and what comes back is a revision id and a thread. There is no read for a revision's progress in the surface the key has, so "is it done, and what did it change" is answered by looking at the project page on anything.com — the Studio can only notice that a project's `updatedAt` moved. Worth doing when Anything exposes a revisions read; until then the honest move is the id, the link, and no invented progress bar. Not a key problem, so not in 'now'. (`#atlas/todo-follow-a-revision`)
- **The city is still one box per node** — The stars, their light and the selection ring are batches now — the sky is four draw calls. The city view still builds a box, a plinth, a crown sprite and a per-node canvas façade texture for every node, which is the same problem one district further on, and a different geometry family with a repeating texture rather than a radial gradient. Worth doing when the city is somewhere a person actually stays, and worth doing with a browser open, because a façade is a thing you can only judge by looking at it. (`#atlas/todo-atlas-city-instancing`)
- **Move the first proven line to an agent or a 3PL** — The only lever that adds profit without adding an order: the same shelf price at a lower landed cost. It needs one line selling twenty times a month first, which is why it sits here rather than at the top. (`#atlas/todo-stock-conversion`)
- **Aosom B2B** — Wholesale arm of Homcom, Outsunny and Pawhut. Live feed with tiered trade pricing; big items, so check carriage first. (`#atlas/link-aosom-b2b`)
- **Dropship For You** — Two documented UK feeds — products and stock — which is what the importer was built against. (`#atlas/link-dropship-for-you`)
- **BigBuy** — 400k+ SKUs, no minimum order, CSV/XML/API. Descriptions are shared with every other reseller. (`#atlas/link-bigbuy`)
- **Avasam** — UK dropship platform over a vetted supplier network; plain packaging, no invoice in the box. (`#atlas/link-avasam`)
- **Something Different** — Swansea giftware and homeware, trading since 1999. Same-day dispatch before 1pm. (`#atlas/link-something-different`)
- **AW Dropship** — Sheffield gifts and home fragrance. Trade prices are login-only, so budgeting starts after approval. (`#atlas/link-aw-dropship`)
- **Costway UK** — Own-brand home and garden with UK warehouses; 10–12% discount by sales level. (`#atlas/link-costway-uk`)
- **The Range Marketplace** — Application, not a CSV. The one most people mean when they say "The Range dropship". (`#atlas/link-the-range-marketplace`)
- **OnBuy** — Cheapest UK marketplace to start on; thinner traffic than eBay or Amazon. (`#atlas/link-onbuy`)
- **eBay UK** — Fastest route to a first sale; fees eat most of a thin margin. (`#atlas/link-ebay-uk`)
- **Amazon UK** — Largest audience, highest bar: compliance, brand, and a fee stack that suits volume only. (`#atlas/link-amazon-uk`)
- **Wayfair Partners** — Furniture and home only. Worth it if the catalogue goes heavy on one category. (`#atlas/link-wayfair-partners`)
- **Baymard Institute** — The reference work on checkout abandonment. Third-party research — not measured on this site. (`#atlas/link-baymard-institute`)
- **Nielsen Norman Group** — Usability research that survives fashion. Good for justifying a design decision. (`#atlas/link-nielsen-norman-group`)
- **Shopify product data docs** — The schema a supplier feed ends up in, if the catalogue ever leaves this repo. (`#atlas/link-shopify-product-data-docs`)
- **Stripe Checkout docs** — The deposit pattern in api/deposit.ts is straight from here. (`#atlas/link-stripe-checkout-docs`)
- **GitHub fine-grained tokens** — Where the Studio's key comes from: Contents read, Pull requests read/write, Checks read. (`#atlas/link-github-fine-grained-tokens`)
- **Anthropic console** — ANTHROPIC_API_KEY — without it the Agent tab refuses to draft. (`#atlas/link-anthropic-console`)
- **Resend** — RESEND_API_KEY — enquiry and booking emails. Without it the desk never hears about a booking. (`#atlas/link-resend`)
- **Stripe dashboard** — STRIPE_SECRET_KEY — the priced booking form takes a deposit through it. (`#atlas/link-stripe-dashboard`)
- **Vercel KV** — KV_REST_API_URL and KV_REST_API_TOKEN — storage for bookings and sign-ups. (`#atlas/link-vercel-kv`)
- **OpenAI platform** — The site's chat widget. Vercel holds it as OPEN_AI_KEY and api/chat.ts now accepts both spellings, so it works without re-pasting a secret Vercel will not show again. (`#atlas/link-openai-platform`)
- **The site** — The live single-page site: priced enquiry form, booking desk, static pages generated for search. (`#atlas/link-the-site`)
- **The Studio** — This app in production. Private: Vercel Authentication is on for every URL. (`#atlas/link-the-studio`)
- **The repository** — Everything here, including the documents below. (`#atlas/link-the-repository`)
- **commerce/GAPS.md** — What a real store has that this one does not, with an effort estimate for each gap. (`#atlas/link-commerce-gaps-md`)
- **commerce/SUPPLIERS.md** — The sourcing write-up these links come from: formats, rough costs, and where each one hurts. (`#atlas/link-commerce-suppliers-md`)
- **commerce/COMMISSION.md** — Three routes to money, with the arithmetic for each. (`#atlas/link-commerce-commission-md`)

## In the sky — How the builder works

- **1. Take inventory** — Reads a project's file tree, package.json, routes, tests and features.json, then reports what is actually in it. (`#atlas/step-1`)
- **2. Preflight against the target** — Reads the target's current files, flags collisions, missing dependencies, missing expected files, and relative imports that would not resolve after the copy. (`#atlas/step-2`)
- **3. Draft the files** — Copies the listed files byte-for-byte from the source project, rewriting relative imports for the destination folder. (`#atlas/step-3`)
- **4. Open a pull request** — Creates a branch, commits the files, and opens a PR whose body lists what still needs editing by hand. (`#atlas/step-4`)
- **5. Watch the checks** — Polls the PR's check runs and reports pass, fail or still running, with a link to the failing job. (`#atlas/step-5`)
- **6. The gate** — Blocks the installer until a token with the right scopes is present, and refuses to touch a repository outside the account it is given. (`#atlas/step-6`)
- **7. Site check** — Fetches a public page and reports title, description, headings, word count, images without alt text, structured data and robots/sitemap presence. (`#atlas/step-7`)
- **8. Cross-project code search** — Runs GitHub code search scoped to one account or repository, groups hits by file, and highlights the matching fragment. (`#atlas/step-8`)

## In the sky — The blog plan

- **Your checkout is losing 7 in 10** — Your checkout is losing 7 in 10 baskets — and it is fixable in a week (`#atlas/brief-checkout-losing-money`)
- **Show the delivery price before the pay** — Show the delivery price before the pay button, or watch them leave (`#atlas/brief-delivery-cost-before-payment`)
- **100 milliseconds of load time is worth** — 100 milliseconds of load time is worth 3.5% of your revenue (`#atlas/brief-speed-100ms`)
- **Your search box is a revenue surface,** — Your search box is a revenue surface, and 70% of queries fail on it (`#atlas/brief-search-box-revenue`)
- **Getting quoted by ChatGPT and Perplexity** — Getting quoted by ChatGPT and Perplexity: what actually decides it (`#atlas/brief-get-quoted-by-ai`)
- **The product schema that earns the click** — The product schema that earns the click — and the one that gets you demoted (`#atlas/brief-schema-that-earns-clicks`)
- **£3.99 or £3.71** — £3.99 or £3.71: the 28p that decides whether you hold stock (`#atlas/brief-affiliate-vs-resell`)
- **Twelve departments, not a 'shop' page** — Twelve departments, not a 'shop' page: how to structure a catalogue people can navigate (`#atlas/brief-twelve-departments`)
- **Returns are a marketing channel, and most** — Returns are a marketing channel, and most UK shops treat them as a cost (`#atlas/brief-returns-are-marketing`)
- **Why every change we make opens a** — Why every change we make opens a pull request first (`#atlas/brief-why-we-open-a-pr`)
- **Buy the boring parts** — Buy the boring parts: four things no small business should build itself (`#atlas/brief-buy-dont-build`)
- **What a fixed-price website should include (and** — What a fixed-price website should include (and what 'from £795' must not hide) (`#atlas/brief-fixed-price-website`)
- **llms.txt in practice** — llms.txt in practice: what we shipped, and what it changed (`#atlas/brief-llms-txt-worth-it`)
- **What 287 tests look like to a** — What 287 tests look like to a client who cannot read code (`#atlas/brief-testing-as-sales-proof`)

## In the sky — The gallery

- **kaysie.sitebuildup.co.uk** — Your site — DJKC — a house DJ, live vocalist and producer in the North West: prices, availability, a priced enquiry form and a deposit. It lives on a subdomain of sitebuildup.co.uk, but it is not that site: the apex is the SiteBuildup agency, a separate property with separate pages. (`#atlas/site-sitebuildup`)
- **ecommerce-two-psi-13.vercel.app** — The demo shop — The shop this repository builds: a catalogue, a department rail and a static site that never needs a server. (`#atlas/site-ecommerce`)
- **studio-connorbdigital.vercel.app** — This space — The Studio itself: the inventory, the feature library, the draft → pull request → checks gate, the pitch sheet, and both spaces — the Atlas and the City. (`#atlas/site-studio`)
- **amazon.co.uk** — Reference: scale — The catalogue at scale: a search that always answers, and a product page that has been tested on more people than any other. (`#atlas/site-amazon`)
- **argos.co.uk** — Reference: checkout — The British high-street model: reserve now, collect today, and a checkout that knows which store has it. (`#atlas/site-argos`)
- **wayfair.co.uk** — Reference: catalogue — A catalogue where the product is impossible to photograph well, so the filters do the selling. (`#atlas/site-wayfair`)
- **ikea.com/gb** — Reference: navigation — Navigation as the product: a catalogue organised the way a room is, not the way a warehouse is. (`#atlas/site-ikea`)
- **therange.co.uk** — Reference: taxonomy — The discounter's catalogue: thousands of cheap things, arranged so a price-led shopper can find them. (`#atlas/site-therange`)

## Tabs

- **Index** — One page with everything in the Studio: every tab as a link, every document, and plain explanations of the Atlas and of the Studio itself. (`#tab=index`)
- **Workbench** — One project at a time: what is failing on its pages, worst first, and the file in this repository that writes each one — with the work order you can copy or open as an issue. (`#tab=bench`)
- **Projects** — Everything on the account, newest first, with its history. (`#tab=projects`)
- **Packs** — Whole setups — a working site in one pull request, dependencies included. (`#tab=packs`)
- **Feature library** — What already ships, ready to copy into another project. (`#tab=features`)
- **Builder** — Assemble a page out of parts, see it whole, and take it away as HTML or as a brief. (`#tab=builder`)
- **Search** — Look inside every project, and at one public page outside them. (`#tab=search`)
- **Agent** — Describe the change; the agent drafts files; you review and open the pull request. (`#tab=draft`)
- **Standards** — Everything a website should have, scored against the shop and the band — with the gaps named and the two best examples of each line. (`#tab=standards`)
- **Pitch sheet** — A prospect's URL in, a one-page audit out: five faults, what each costs, what to do first, and the package that fits — kept in a list you can reopen, with the email to send and a link to the site. (`#tab=pitch`)
- **SEO & AEO** — Every published project against the three readers: what a search engine indexes, what an answer engine quotes, what a model can check. (`#tab=seo`)
- **Page audit** — One address in: the page and the three files beside it, judged for a search engine, an answer engine and a generative engine — with the evidence and the fix. (`#tab=audit`)
- **Universal** — What every site should have, worked out from the sites the Studio has actually read — and an audit of one site against it: what it has, what it does not, and the page that proves each one. (`#tab=universal`)
- **Anything** — The projects you built on anything.com, read with this deployment's key — listed, never changed. (`#tab=anything`)
- **Webmail** — Your mail lives at Zoho, not here — but the records that make it work, the order to add them in, and a read-back of what the domain actually publishes are all here, because that is the part that goes wrong. (`#tab=webmail`)
- **Shelf** — The todo, the sourcing links, and every key the two deployed projects read. (`#tab=resources`)
- **Deploys** — What is serving, and from which commit: the three projects this repository deploys, read from Vercel — with a build in flight and a failed build reported separately from the commit that is live. (`#tab=deploys`)
- **City** — Walk the building: a corridor with a room for every district. Stand in the Projects room and open one, and its own room holds every page and the links between them. Everything in the Atlas, at the scale of a person. (`#tab=city`)
- **Anatomy (3D)** — A page as the parts it is made of, standing in the room: the header as a band, the sidebar beside the content, the hero above it. Read from the HTML, not photographed, so you can turn it and see the proportions. (`#tab=anatomy`)
- **AEO & GEO** — The two engines that quote: what an answer engine can lift from a page, and whether a generative engine can check its facts. Works on pasted or saved HTML, with no key and no network. (`#tab=answers`)
- **Places** — The Atlas of the Studio: every tab as a room in a plan, with what is inside it and a link that goes there — the Chalkboard is a room with a board in it. (`#tab=places`)
- **Where each is** — Every property against the same six stages — brief, built, published, measured, answerable, earning — with what proves each one, what needs doing next, and a hologram of what is actually inside it. (`#tab=where`)
- **Money** — The ways SiteBuildup can be paid: a deposit, an invoice, a monthly care plan, a card reader — what each is for, what it needs, and what is already in the code. (`#tab=payments`)
- **Supplier** — A distributor's email, and the website it is really asking about: the three answers to send, the four commitments in plain words, and the checklist the shop has to pass. (`#tab=supplier`)
- **Board** — The todo lane on a chalkboard: drag a note between Now, Next and Later, pick up the chalk, and leave the registry itself untouched. (`#tab=board`)
- **Atlas (3D)** — Fly through every project, process, pathway and blog post at once. Works with the keyboard, and in a headset where one is attached. (`#tab=atlas`)

