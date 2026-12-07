## The Studio's own 73 pages — 2026-12-07

### studio

- [ ] **studio: exactly one H1** (S, now)
      none. One H1, matching the title. Two H1s is a page that could not decide what it is about.
      `seo:studio:h1`
- [ ] **studio: a canonical that names itself** (S, now)
      no rel=canonical. Add <link rel="canonical" href="the full absolute URL">. Without it, ?ref= and trailing-slash versions compete with each other. (3 of 73 pages)
      `seo:studio:canonical`
- [ ] **studio: structured data that parses** (M, next)
      no JSON-LD. Add one JSON-LD block with the most specific type that is true — Product, Service or LocalBusiness — and validate it before shipping. (33 of 73 pages)
      `seo:studio:jsonld`
- [ ] **studio: a link preview that is not blank** (M, next)
      og:title missing, og:image missing. Set og:title, og:description and og:image. This is the card that appears when somebody shares the link. (73 of 73 pages)
      `seo:studio:og`
- [ ] **studio: headings phrased as questions** (M, next)
      no section headings at all. Write the section headings the way people ask: "How long does delivery take?", not "Delivery". An answer engine matches the question. (29 of 73 pages)
      `aeo:studio:questions`
- [ ] **studio: the answer comes before the pitch** (M, next)
      no opening paragraph. Put a 40–80 word answer in the first paragraph, then the detail. A summary engine quotes the first thing that answers the question. (8 of 73 pages)
      `aeo:studio:answer-first`
- [ ] **studio: a visible, machine-readable date** (M, next)
      no dateModified, datePublished or <time>. Add dateModified to the JSON-LD and show “Updated 20 November 2026” on the page. Answer engines quote dated facts and skip undated ones. (57 of 73 pages)
      `aeo:studio:dates`
- [ ] **studio: something to attribute it to** (M, next)
      no author and no publisher. Name the person who wrote it, or the business that publishes it, in the markup and on the page. An unattributed page is a page nobody is accountable for. (4 of 73 pages)
      `aeo:studio:author`
- [ ] **studio: sources it can cite** (M, next)
      no outbound links to a source in the main content. Link the primary source for every number you state — the regulator, the standards body, the study. A claim with a link is quotable; a bare claim is not. (57 of 73 pages)
      `aeo:studio:citations`
- [ ] **studio: facts in lists and tables** (M, next)
      0 lists, 0 tables. Put the specifications, sizes, prices and delivery times in lists or tables. Prose hides facts from extraction; a table of them gets quoted. (66 of 73 pages)
      `aeo:studio:structure`
- [ ] **studio: the content is in the HTML, not the JavaScript** (M, next)
      35 characters of text before any script runs. Render the text server-side. A page whose words arrive by JavaScript is a page most crawlers see as empty. (21 of 73 pages)
      `geo:studio:readable-without-js`
- [ ] **studio: the business is a described entity** (M, next)
      no sameAs links to confirm the identity. Add Organization or LocalBusiness markup with sameAs links to the profiles that are really yours. That is how a model tells you from a shop with a similar name. (73 of 73 pages)
      `geo:studio:entity`
- [ ] **studio: questions marked up, not just written** (M, next)
      4 question headings with no markup. Wrap the questions you already answer in FAQPage markup. It is the cheapest structured data there is and the most quoted. (43 of 73 pages)
      `aeo:studio:faq`
- [ ] **studio: a title of the right length** (S, now)
      67 characters: “Booking form with Stripe deposits — a process in the Studio library”. Write a title of 15–65 characters: the product or service, then the brand. Google truncates around 60. (5 of 73 pages)
      `seo:studio:title`
- [ ] **studio: a meta description that earns the click** (S, next)
      175 characters. Write 50–160 characters that state the offer and one concrete fact — a price, a delivery time, a guarantee. (17 of 73 pages)
      `seo:studio:description`
- [ ] **studio: a phone number and an address a customer can check** (M, next)
      neither in the markup. Put telephone and the full postal address in LocalBusiness markup, matching Companies House and Google Business Profile exactly. (13 of 73 pages)
      `service:studio:service-contact`
- [ ] **studio: a price signal** (M, next)
      no priceRange. Add priceRange ("££") or, better, a real starting price on the page. Enquiries arrive pre-qualified when the price is visible. (13 of 73 pages)
      `service:studio:service-price`
- [ ] **studio: where you actually work** (M, next)
      no areaServed. Add areaServed — "Leeds", "West Yorkshire", "GB". “We serve everyone” is not a service area and ranks for nothing.
      `service:studio:service-area`
- [ ] **studio: price and availability in the markup** (M, next)
      no price in the Product markup. Add offers with price, priceCurrency and availability. Without them a product is a description, not something an assistant can offer.
      `product:studio:product-offer`
- [ ] **studio: a barcode or SKU** (M, next)
      no gtin, mpn or sku. Add gtin13 (the barcode) or your own sku. It is what lets a shopping engine match your page to the same item elsewhere.
      `product:studio:product-identifier`
- [ ] **studio: a brand** (M, next)
      no brand in the markup. Add brand to the Product markup. Own-brand items are the only ones where you control the price.
      `product:studio:product-brand`

21 items · 3 that block the rest. Ids are stable: a second audit updates these rather than adding more.
