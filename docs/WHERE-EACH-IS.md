# Where each project is

DJKC is published · SiteBuildup is published · The shop is built.

## DJKC — the artist site

https://kaysie.sitebuildup.co.uk/

- ✓ **Brief** — It exists, and this Studio is the brief: the pages it has and the questions it answers.
- ✓ **Built** — React + Vite in this repository, with generated search pages and api/ on Vercel.
- ✓ **Published** — kaysie.sitebuildup.co.uk answers over https, on its own subdomain.
- ? **Measured** — No sweep of the live pages has been recorded yet — run the Snapshots workflow, then read the workspace.
- ✗ **Answerable** — The sweep of the built pages found no contact facts, no external source and no question heading with an answer under it.
- ? **Earning** — The Stripe deposit route exists in api/deposit.ts; whether the key is set in the deployment is not visible from here.

**Next:**

- [now] Answer the price question in the first line of the prices page — It is the one question every visitor and every assistant asks, and the page currently makes them scroll for it. (AEO & GEO → DJKC)
- [now] Put a venue, a date and a name on the front page — Contact facts are what an answer engine quotes; without them the site is unquotable however good the copy is. (AEO & GEO → DJKC)
- [next] Run the snapshots workflow, then read the live workspace — Every score in this Studio is currently a reading of the built pages, not of the live ones. (Actions → Snapshots)
- [next] Confirm the Stripe key is set, and test one deposit end to end — The route is written; whether it is live is the difference between a booking and an enquiry. (Vercel → djkc → Environment)

## SiteBuildup — the agency

https://sitebuildup.co.uk/

- ✓ **Brief** — It exists, and this Studio is the brief: the pages it has and the questions it answers.
- ✓ **Built** — The agency site at the apex, with pricing, services and about.
- ✓ **Published** — sitebuildup.co.uk answers over https; www redirects to it.
- ? **Measured** — No dated reading of the live pages is stored in this repository yet.
- ✗ **Answerable** — Nothing here has been judged for an answer engine; nothing claims it has.
- ✗ **Earning** — No invoice, subscription or direct-debit route is wired: a build fee would be chased by hand. See the Money tab.

**Next:**

- [now] Switch on invoicing, and decide the terms — A build fee with no invoice route is chased by hand; the Money tab has the options and what each needs. (Money)
- [next] Publish what a care plan includes, and what it costs — A monthly sum needs a page: what is covered, what is extra, how to cancel. (Money → subscriptions)
- [next] Answer the agency's own questions the way it sells them — It audits clients for answer engines and does not pass its own audit — the first thing a prospect checks. (AEO & GEO → SiteBuildup)
- [then] Store a dated reading of the live pages — Without a baseline, every improvement is a claim rather than a comparison. (Actions → Snapshots)

## The shop

https://ecommerce-two-psi-13.vercel.app/

- ✓ **Brief** — It exists, and this Studio is the brief: the pages it has and the questions it answers.
- ✓ **Built** — The catalogue builds 62 pages, a feed, llms.txt and the legal pages from one script.
- ? **Published** — It answers on a preview host; whether that is the address a customer should use is a decision, not a fact.
- ? **Measured** — The built pages have not been swept here since the last change.
- ✗ **Answerable** — No supplier-commitments page, no own domain and no legal identity on the live build: a distributor's first three questions are unanswered.
- ✗ **Earning** — The build refuses to charge a card until the seller details are filled in — deliberately.

**Next:**

- [now] Point the shop at its own domain — It is the first thing a supplier and a customer both look for, and every other answer depends on it. (Vercel → ecommerce → Domains)
- [now] Fill in the seller details so the build will take an order — The build refuses to charge while the legal identity, address and contact are blank — that is the guard, not a bug. (commerce/catalogue/site.ts)
- [now] Publish the supplier commitments page — The four terms are in an email; a distributor wants them on the site, dated, where a listing can be pointed at. (Supplier)
- [next] Send the Aosom reply with the domain and the referral answer in it — The email is waiting on two brackets, and nothing else on this list blocks it. (Supplier → the reply)

