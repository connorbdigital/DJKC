# Why a page can read zero

11 pages render in the browser · 9 show a crawler nothing at all · 8 carry their words in a payload the audit can read.

A client-rendered page is not an empty page, and it is not a page a crawler can read either. Both halves are true at once, which is why a bare score misleads: the number below was measured on **the text the page's own payload carries**, not on the empty document a request for the URL returns.

Two things follow, and they are different jobs:

- **If a row says `payload`** — the copy exists and is decent. Nothing that does not run JavaScript can see it. The fix is rendering (prerender it, server-render it, or emit a noscript summary), not writing.
- **If a row says `noscript`** — the author thought about a reader without JavaScript. What that reader gets is what the answer engines quote; it is short, but it is honest, and it is the fallback to build on.
- **If a row says `document`** — there is nothing to read at all. That page is invisible to everything except a browser.

| page | what a crawler gets | payload | measured on | AEO | GEO | SEO |
| --- | --- | --- | --- | --- | --- | --- |
| studio-connorbdigital.vercel.app/ | 0 words | 0 | document (0) | 0 | 0 | 50 |
| studio-connorbdigital.vercel.app/snapshots/sitebuildup/ | 0 words · Next.js | 3419 | payload (3419) | 60 | 44 | 38 |
| studio-connorbdigital.vercel.app/snapshots/sitebuildup/about.html | 0 words · Next.js | 2001 | payload (2001) | 50 | 44 | 25 |
| studio-connorbdigital.vercel.app/snapshots/sitebuildup/pricing.html | 0 words · Next.js | 2589 | payload (2589) | 60 | 44 | 25 |
| studio-connorbdigital.vercel.app/snapshots/sitebuildup/services-website-design.html | 0 words · Next.js | 2584 | payload (2584) | 50 | 44 | 38 |
| www.sitebuildup.co.uk/ | 0 words · Next.js | 3419 | payload (3419) | 60 | 44 | 38 |
| www.sitebuildup.co.uk/about | 0 words · Next.js | 2001 | payload (2001) | 50 | 44 | 25 |
| www.sitebuildup.co.uk/pricing | 0 words · Next.js | 2589 | payload (2589) | 60 | 44 | 25 |
| www.sitebuildup.co.uk/services/website-design | 0 words · Next.js | 2584 | payload (2584) | 50 | 44 | 38 |
| kaysie.sitebuildup.co.uk/ | 107 words · React | 0 | noscript (107) | 33 | 38 | 75 |
| studio-connorbdigital.vercel.app/snapshots/djkc/ | 107 words · React | 0 | noscript (107) | 33 | 38 | 75 |

## What each row means

### studio-connorbdigital.vercel.app/

A crawler without JavaScript sees 0 words and no fallback: the page is rendered in the browser and there is nothing to read until it runs.

### studio-connorbdigital.vercel.app/snapshots/sitebuildup/

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 3419 words, which is what it says once it runs; the audit below reads those.

### studio-connorbdigital.vercel.app/snapshots/sitebuildup/about.html

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2001 words, which is what it says once it runs; the audit below reads those.

### studio-connorbdigital.vercel.app/snapshots/sitebuildup/pricing.html

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2589 words, which is what it says once it runs; the audit below reads those.

### studio-connorbdigital.vercel.app/snapshots/sitebuildup/services-website-design.html

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2584 words, which is what it says once it runs; the audit below reads those.

### www.sitebuildup.co.uk/

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 3419 words, which is what it says once it runs; the audit below reads those.

### www.sitebuildup.co.uk/about

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2001 words, which is what it says once it runs; the audit below reads those.

### www.sitebuildup.co.uk/pricing

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2589 words, which is what it says once it runs; the audit below reads those.

### www.sitebuildup.co.uk/services/website-design

A crawler without JavaScript sees 0 words — Next.js renders this page in the browser. Its own payload carries 2584 words, which is what it says once it runs; the audit below reads those.

### kaysie.sitebuildup.co.uk/

A crawler without JavaScript gets the noscript block: 107 words. The rest of the page is React and never reaches a reader without JavaScript.

### studio-connorbdigital.vercel.app/snapshots/djkc/

A crawler without JavaScript gets the noscript block: 107 words. The rest of the page is React and never reaches a reader without JavaScript.

