## The pages this repository builds — AEO and GEO — 2026-12-27

### studio

- [ ] **studio: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no opening paragraph
      `aeo:studio:answer-first`
- [ ] **studio: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no headings at all
      `aeo:studio:question-headings`
- [ ] **studio: One sentence that defines the thing** (S, now)
      State what the thing is in one plain sentence near the top. It is the sentence a model lifts when somebody asks “what is …”. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no definitional sentence (X is Y)
      `aeo:studio:definition`
- [ ] **studio: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup
      `aeo:studio:faq`
- [ ] **studio: Passages short enough to lift** (M, next)
      Keep answer paragraphs to 40–80 words, full sentences, and start them with the subject rather than “it” or “this”. A pronoun at the start is a sentence that needs the one before it. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 0 paragraphs can stand alone
      `aeo:studio:quotable`
- [ ] **studio: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check
      `aeo:studio:questions-answered`
- [ ] **studio: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:studio:prices`
- [ ] **studio: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:studio:contact-facts`
- [ ] **studio: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page
      `geo:studio:sources`
- [ ] **studio: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher
      `geo:studio:publisher`
- [ ] **studio: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD
      `geo:studio:schema-types`
- [ ] **studio: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table
      `geo:studio:table`
- [ ] **studio: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 5 words in the HTML
      `geo:studio:readable`

### process-blocked-dates-html

- [ ] **process-blocked-dates-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Running the desk · v1.0.0”
      `aeo:process-blocked-dates-html:answer-first`
- [ ] **process-blocked-dates-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 4 answered in 20–80 words
      `aeo:process-blocked-dates-html:questions-answered`
- [ ] **process-blocked-dates-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-blocked-dates-html:prices`
- [ ] **process-blocked-dates-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-blocked-dates-html:contact-facts`
- [ ] **process-blocked-dates-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-blocked-dates-html:sources`

### process-booking-chat-html

- [ ] **process-booking-chat-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Bookings & enquiries · v1.1.0”
      `aeo:process-booking-chat-html:answer-first`
- [ ] **process-booking-chat-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-booking-chat-html:questions-answered`
- [ ] **process-booking-chat-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-booking-chat-html:prices`
- [ ] **process-booking-chat-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-booking-chat-html:contact-facts`
- [ ] **process-booking-chat-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-booking-chat-html:sources`

### process-booking-desk-html

- [ ] **process-booking-desk-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Running the desk · v1.0.0”
      `aeo:process-booking-desk-html:answer-first`
- [ ] **process-booking-desk-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-booking-desk-html:questions-answered`
- [ ] **process-booking-desk-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-booking-desk-html:prices`
- [ ] **process-booking-desk-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-booking-desk-html:contact-facts`
- [ ] **process-booking-desk-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-booking-desk-html:sources`

### process-booking-form-deposits-html

- [ ] **process-booking-form-deposits-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Bookings & enquiries · v1.0.2”
      `aeo:process-booking-form-deposits-html:answer-first`
- [ ] **process-booking-form-deposits-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-booking-form-deposits-html:questions-answered`
- [ ] **process-booking-form-deposits-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-booking-form-deposits-html:prices`
- [ ] **process-booking-form-deposits-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-booking-form-deposits-html:contact-facts`
- [ ] **process-booking-form-deposits-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-booking-form-deposits-html:sources`

### process-bundle-builder-html

- [ ] **process-bundle-builder-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-bundle-builder-html:answer-first`
- [ ] **process-bundle-builder-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-bundle-builder-html:questions-answered`
- [ ] **process-bundle-builder-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-bundle-builder-html:prices`
- [ ] **process-bundle-builder-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-bundle-builder-html:contact-facts`
- [ ] **process-bundle-builder-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-bundle-builder-html:sources`

### process-calendar-feed-html

- [ ] **process-calendar-feed-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Running the desk · v1.0.1”
      `aeo:process-calendar-feed-html:answer-first`
- [ ] **process-calendar-feed-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-calendar-feed-html:questions-answered`
- [ ] **process-calendar-feed-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-calendar-feed-html:prices`
- [ ] **process-calendar-feed-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-calendar-feed-html:contact-facts`
- [ ] **process-calendar-feed-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-calendar-feed-html:sources`

### process-deploy-window-html

- [ ] **process-deploy-window-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Running the desk · v1.0.0”
      `aeo:process-deploy-window-html:answer-first`
- [ ] **process-deploy-window-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-deploy-window-html:questions-answered`
- [ ] **process-deploy-window-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-deploy-window-html:prices`
- [ ] **process-deploy-window-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-deploy-window-html:contact-facts`
- [ ] **process-deploy-window-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-deploy-window-html:sources`

### process-derived-price-catalogue-html

- [ ] **process-derived-price-catalogue-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-derived-price-catalogue-html:answer-first`
- [ ] **process-derived-price-catalogue-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 3 of 5 answered in 20–80 words
      `aeo:process-derived-price-catalogue-html:questions-answered`
- [ ] **process-derived-price-catalogue-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-derived-price-catalogue-html:prices`
- [ ] **process-derived-price-catalogue-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-derived-price-catalogue-html:contact-facts`
- [ ] **process-derived-price-catalogue-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-derived-price-catalogue-html:sources`

### process

- [ ] **process: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 18 words in the first paragraph: “The same tree the Atlas draws, written down. Every process has a page; click one…”
      `aeo:process:answer-first`
- [ ] **process: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 8 headings are questions
      `aeo:process:question-headings`
- [ ] **process: One sentence that defines the thing** (S, now)
      State what the thing is in one plain sentence near the top. It is the sentence a model lifts when somebody asks “what is …”. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no definitional sentence (X is Y)
      `aeo:process:definition`
- [ ] **process: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup
      `aeo:process:faq`
- [ ] **process: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check
      `aeo:process:questions-answered`
- [ ] **process: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process:prices`
- [ ] **process: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process:contact-facts`
- [ ] **process: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page
      `geo:process:sources`
- [ ] **process: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher
      `geo:process:publisher`
- [ ] **process: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD
      `geo:process:schema-types`

### process-mailing-list-html

- [ ] **process-mailing-list-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 3 words in the first paragraph: “Marketing · v1.0.1”
      `aeo:process-mailing-list-html:answer-first`
- [ ] **process-mailing-list-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-mailing-list-html:questions-answered`
- [ ] **process-mailing-list-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-mailing-list-html:prices`
- [ ] **process-mailing-list-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-mailing-list-html:contact-facts`
- [ ] **process-mailing-list-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-mailing-list-html:sources`

### process-notifications-html

- [ ] **process-notifications-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Running the desk · v1.0.0”
      `aeo:process-notifications-html:answer-first`
- [ ] **process-notifications-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 4 answered in 20–80 words
      `aeo:process-notifications-html:questions-answered`
- [ ] **process-notifications-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-notifications-html:prices`
- [ ] **process-notifications-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-notifications-html:contact-facts`
- [ ] **process-notifications-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-notifications-html:sources`

### process-page-audit-html

- [ ] **process-page-audit-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 3 words in the first paragraph: “Marketing · v1.0.0”
      `aeo:process-page-audit-html:answer-first`
- [ ] **process-page-audit-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-page-audit-html:questions-answered`
- [ ] **process-page-audit-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-page-audit-html:prices`
- [ ] **process-page-audit-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-page-audit-html:contact-facts`
- [ ] **process-page-audit-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-page-audit-html:sources`

### process-payment-recording-html

- [ ] **process-payment-recording-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-payment-recording-html:answer-first`
- [ ] **process-payment-recording-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-payment-recording-html:questions-answered`
- [ ] **process-payment-recording-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-payment-recording-html:prices`
- [ ] **process-payment-recording-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-payment-recording-html:contact-facts`
- [ ] **process-payment-recording-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-payment-recording-html:sources`

### process-start-again-html

- [ ] **process-start-again-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 12 words in the first paragraph: “Written 2026-11-20, after auditing sitebuildup.co.uk twice in one day, DJKC for …”
      `aeo:process-start-again-html:answer-first`
- [ ] **process-start-again-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 7 answered in 20–80 words
      `aeo:process-start-again-html:questions-answered`
- [ ] **process-start-again-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-start-again-html:prices`
- [ ] **process-start-again-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-start-again-html:contact-facts`
- [ ] **process-start-again-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page
      `geo:process-start-again-html:sources`
- [ ] **process-start-again-html: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher
      `geo:process-start-again-html:publisher`
- [ ] **process-start-again-html: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD
      `geo:process-start-again-html:schema-types`

### process-static-seo-pages-html

- [ ] **process-static-seo-pages-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 6 words in the first paragraph: “Search & AI answers · v1.2.0”
      `aeo:process-static-seo-pages-html:answer-first`
- [ ] **process-static-seo-pages-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-static-seo-pages-html:questions-answered`
- [ ] **process-static-seo-pages-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-static-seo-pages-html:prices`
- [ ] **process-static-seo-pages-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-static-seo-pages-html:contact-facts`
- [ ] **process-static-seo-pages-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-static-seo-pages-html:sources`

### process-sticky-cta-bar-html

- [ ] **process-sticky-cta-bar-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Design & conversion · v1.0.1”
      `aeo:process-sticky-cta-bar-html:answer-first`
- [ ] **process-sticky-cta-bar-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-sticky-cta-bar-html:questions-answered`
- [ ] **process-sticky-cta-bar-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-sticky-cta-bar-html:prices`
- [ ] **process-sticky-cta-bar-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-sticky-cta-bar-html:contact-facts`
- [ ] **process-sticky-cta-bar-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-sticky-cta-bar-html:sources`

### process-storage-kv-html

- [ ] **process-storage-kv-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Data & storage · v1.0.0”
      `aeo:process-storage-kv-html:answer-first`
- [ ] **process-storage-kv-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-storage-kv-html:questions-answered`
- [ ] **process-storage-kv-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-storage-kv-html:prices`
- [ ] **process-storage-kv-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-storage-kv-html:contact-facts`
- [ ] **process-storage-kv-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-storage-kv-html:sources`

### process-store-core-html

- [ ] **process-store-core-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-store-core-html:answer-first`
- [ ] **process-store-core-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-store-core-html:questions-answered`
- [ ] **process-store-core-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-store-core-html:prices`
- [ ] **process-store-core-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-store-core-html:contact-facts`
- [ ] **process-store-core-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-store-core-html:sources`

### process-supplier-catalogue-html

- [ ] **process-supplier-catalogue-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-supplier-catalogue-html:answer-first`
- [ ] **process-supplier-catalogue-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-supplier-catalogue-html:questions-answered`
- [ ] **process-supplier-catalogue-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-supplier-catalogue-html:prices`
- [ ] **process-supplier-catalogue-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-supplier-catalogue-html:contact-facts`
- [ ] **process-supplier-catalogue-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-supplier-catalogue-html:sources`

### process-theme-colour-html

- [ ] **process-theme-colour-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Design & conversion · v1.0.0”
      `aeo:process-theme-colour-html:answer-first`
- [ ] **process-theme-colour-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-theme-colour-html:questions-answered`
- [ ] **process-theme-colour-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-theme-colour-html:prices`
- [ ] **process-theme-colour-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-theme-colour-html:contact-facts`
- [ ] **process-theme-colour-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-theme-colour-html:sources`

### process-unified-chat-html

- [ ] **process-unified-chat-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 3 words in the first paragraph: “Marketing · v1.0.0”
      `aeo:process-unified-chat-html:answer-first`
- [ ] **process-unified-chat-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 5 answered in 20–80 words
      `aeo:process-unified-chat-html:questions-answered`
- [ ] **process-unified-chat-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-unified-chat-html:prices`
- [ ] **process-unified-chat-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-unified-chat-html:contact-facts`
- [ ] **process-unified-chat-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-unified-chat-html:sources`

### process-wordpress-bridge-html

- [ ] **process-wordpress-bridge-html: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 5 words in the first paragraph: “Store & catalogue · v1.0.0”
      `aeo:process-wordpress-bridge-html:answer-first`
- [ ] **process-wordpress-bridge-html: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 of 4 answered in 20–80 words
      `aeo:process-wordpress-bridge-html:questions-answered`
- [ ] **process-wordpress-bridge-html: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page
      `geo:process-wordpress-bridge-html:prices`
- [ ] **process-wordpress-bridge-html: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:process-wordpress-bridge-html:contact-facts`
- [ ] **process-wordpress-bridge-html: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 1 external link: https://github.com/connorbdigital/DJKC/blob/main/studio
      `geo:process-wordpress-bridge-html:sources`

### snapshots

- [ ] **snapshots: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 words in the first paragraph: “Questions” (9 of 97 pages)
      `aeo:snapshots:answer-first`
- [ ] **snapshots: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 15 of 16 answered in 20–80 words (10 of 97 pages)
      `aeo:snapshots:questions-answered`
- [ ] **snapshots: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:snapshots:publisher`
- [ ] **snapshots: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (6 of 97 pages)
      `geo:snapshots:table`
- [ ] **snapshots: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 1 headings are questions (7 of 97 pages)
      `aeo:snapshots:question-headings`
- [ ] **snapshots: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (6 of 97 pages)
      `aeo:snapshots:faq`
- [ ] **snapshots: Passages short enough to lift** (M, next)
      Keep answer paragraphs to 40–80 words, full sentences, and start them with the subject rather than “it” or “this”. A pronoun at the start is a sentence that needs the one before it. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 2 paragraphs can stand alone (5 of 97 pages)
      `aeo:snapshots:quotable`
- [ ] **snapshots: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (6 of 97 pages)
      `geo:snapshots:sources`
- [ ] **snapshots: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: WebSite (5 of 97 pages)
      `geo:snapshots:schema-types`
- [ ] **snapshots: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 132 words in the HTML (5 of 97 pages)
      `geo:snapshots:readable`
- [ ] **snapshots: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (5 of 97 pages)
      `geo:snapshots:contact-facts`
- [ ] **snapshots: One sentence that defines the thing** (S, now)
      State what the thing is in one plain sentence near the top. It is the sentence a model lifts when somebody asks “what is …”. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no definitional sentence (X is Y) (4 of 97 pages)
      `aeo:snapshots:definition`
- [ ] **snapshots: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page (4 of 97 pages)
      `geo:snapshots:prices`

### templates-accountant

- [ ] **templates-accountant: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 14 words in the first paragraph: “Fixed monthly fees, a deadline calendar, and a first call that is genuinely free…” (6 of 97 pages)
      `aeo:templates-accountant:answer-first`
- [ ] **templates-accountant: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (5 of 97 pages)
      `aeo:templates-accountant:question-headings`
- [ ] **templates-accountant: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (7 of 97 pages)
      `aeo:templates-accountant:faq`
- [ ] **templates-accountant: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check (7 of 97 pages)
      `aeo:templates-accountant:questions-answered`
- [ ] **templates-accountant: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (8 of 97 pages)
      `geo:templates-accountant:contact-facts`
- [ ] **templates-accountant: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (8 of 97 pages)
      `geo:templates-accountant:sources`
- [ ] **templates-accountant: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:templates-accountant:publisher`
- [ ] **templates-accountant: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD (8 of 97 pages)
      `geo:templates-accountant:schema-types`
- [ ] **templates-accountant: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (7 of 97 pages)
      `geo:templates-accountant:table`
- [ ] **templates-accountant: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 136 words in the HTML (5 of 97 pages)
      `geo:templates-accountant:readable`

### templates-emergency-plumber

- [ ] **templates-emergency-plumber: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 19 words in the first paragraph: “One phone number, a postcode list, and a call-out price that is on the page befo…” (6 of 97 pages)
      `aeo:templates-emergency-plumber:answer-first`
- [ ] **templates-emergency-plumber: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 question headings, no FAQPage markup (7 of 97 pages)
      `aeo:templates-emergency-plumber:faq`
- [ ] **templates-emergency-plumber: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 1 answered in 20–80 words (7 of 97 pages)
      `aeo:templates-emergency-plumber:questions-answered`
- [ ] **templates-emergency-plumber: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (8 of 97 pages)
      `geo:templates-emergency-plumber:contact-facts`
- [ ] **templates-emergency-plumber: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (8 of 97 pages)
      `geo:templates-emergency-plumber:sources`
- [ ] **templates-emergency-plumber: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:templates-emergency-plumber:publisher`
- [ ] **templates-emergency-plumber: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (7 of 97 pages)
      `geo:templates-emergency-plumber:table`
- [ ] **templates-emergency-plumber: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (4 of 97 pages)
      `aeo:templates-emergency-plumber:question-headings`
- [ ] **templates-emergency-plumber: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: Service (6 of 97 pages)
      `geo:templates-emergency-plumber:schema-types`
- [ ] **templates-emergency-plumber: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 147 words in the HTML (3 of 97 pages)
      `geo:templates-emergency-plumber:readable`

### templates-hair-and-beauty

- [ ] **templates-hair-and-beauty: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 18 words in the first paragraph: “A price list by stylist, a diary that takes its own bookings, and a cancellation…” (5 of 97 pages)
      `aeo:templates-hair-and-beauty:answer-first`
- [ ] **templates-hair-and-beauty: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (4 of 97 pages)
      `aeo:templates-hair-and-beauty:question-headings`
- [ ] **templates-hair-and-beauty: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (7 of 97 pages)
      `aeo:templates-hair-and-beauty:faq`
- [ ] **templates-hair-and-beauty: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check (6 of 97 pages)
      `aeo:templates-hair-and-beauty:questions-answered`
- [ ] **templates-hair-and-beauty: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (7 of 97 pages)
      `geo:templates-hair-and-beauty:contact-facts`
- [ ] **templates-hair-and-beauty: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (7 of 97 pages)
      `geo:templates-hair-and-beauty:sources`
- [ ] **templates-hair-and-beauty: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (7 of 97 pages)
      `geo:templates-hair-and-beauty:publisher`
- [ ] **templates-hair-and-beauty: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: only ReservationAction (7 of 97 pages)
      `geo:templates-hair-and-beauty:schema-types`
- [ ] **templates-hair-and-beauty: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (6 of 97 pages)
      `geo:templates-hair-and-beauty:table`
- [ ] **templates-hair-and-beauty: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 137 words in the HTML (4 of 97 pages)
      `geo:templates-hair-and-beauty:readable`

### templates

- [ ] **templates: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 8 headings are questions
      `aeo:templates:question-headings`
- [ ] **templates: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup
      `aeo:templates:faq`
- [ ] **templates: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check
      `aeo:templates:questions-answered`
- [ ] **templates: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address
      `geo:templates:contact-facts`
- [ ] **templates: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page
      `geo:templates:sources`
- [ ] **templates: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher
      `geo:templates:publisher`
- [ ] **templates: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD
      `geo:templates:schema-types`
- [ ] **templates: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table
      `geo:templates:table`

### templates-neighbourhood-cafe

- [ ] **templates-neighbourhood-cafe: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 17 words in the first paragraph: “The menu, the hours, the map, and a table booking that does not need a table pla…” (5 of 97 pages)
      `aeo:templates-neighbourhood-cafe:answer-first`
- [ ] **templates-neighbourhood-cafe: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (5 of 97 pages)
      `aeo:templates-neighbourhood-cafe:question-headings`
- [ ] **templates-neighbourhood-cafe: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (7 of 97 pages)
      `aeo:templates-neighbourhood-cafe:faq`
- [ ] **templates-neighbourhood-cafe: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check (6 of 97 pages)
      `aeo:templates-neighbourhood-cafe:questions-answered`
- [ ] **templates-neighbourhood-cafe: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (7 of 97 pages)
      `geo:templates-neighbourhood-cafe:contact-facts`
- [ ] **templates-neighbourhood-cafe: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (7 of 97 pages)
      `geo:templates-neighbourhood-cafe:sources`
- [ ] **templates-neighbourhood-cafe: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (7 of 97 pages)
      `geo:templates-neighbourhood-cafe:publisher`
- [ ] **templates-neighbourhood-cafe: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD (7 of 97 pages)
      `geo:templates-neighbourhood-cafe:schema-types`
- [ ] **templates-neighbourhood-cafe: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (6 of 97 pages)
      `geo:templates-neighbourhood-cafe:table`
- [ ] **templates-neighbourhood-cafe: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 139 words in the HTML (4 of 97 pages)
      `geo:templates-neighbourhood-cafe:readable`

### templates-personal-trainer

- [ ] **templates-personal-trainer: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 21 words in the first paragraph: “A before-and-after that is not a lie, a price per block, and a first session tha…” (5 of 97 pages)
      `aeo:templates-personal-trainer:answer-first`
- [ ] **templates-personal-trainer: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (5 of 97 pages)
      `aeo:templates-personal-trainer:question-headings`
- [ ] **templates-personal-trainer: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (7 of 97 pages)
      `aeo:templates-personal-trainer:faq`
- [ ] **templates-personal-trainer: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check (6 of 97 pages)
      `aeo:templates-personal-trainer:questions-answered`
- [ ] **templates-personal-trainer: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (7 of 97 pages)
      `geo:templates-personal-trainer:contact-facts`
- [ ] **templates-personal-trainer: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (7 of 97 pages)
      `geo:templates-personal-trainer:sources`
- [ ] **templates-personal-trainer: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (7 of 97 pages)
      `geo:templates-personal-trainer:publisher`
- [ ] **templates-personal-trainer: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no JSON-LD (7 of 97 pages)
      `geo:templates-personal-trainer:schema-types`
- [ ] **templates-personal-trainer: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (6 of 97 pages)
      `geo:templates-personal-trainer:table`
- [ ] **templates-personal-trainer: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 146 words in the HTML (3 of 97 pages)
      `geo:templates-personal-trainer:readable`

### templates-small-maker

- [ ] **templates-small-maker: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 18 words in the first paragraph: “A shop with twenty products, a story, and a postage price that is honest about t…” (6 of 97 pages)
      `aeo:templates-small-maker:answer-first`
- [ ] **templates-small-maker: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 2 question headings, no FAQPage markup (8 of 97 pages)
      `aeo:templates-small-maker:faq`
- [ ] **templates-small-maker: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 2 answered in 20–80 words (7 of 97 pages)
      `aeo:templates-small-maker:questions-answered`
- [ ] **templates-small-maker: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (8 of 97 pages)
      `geo:templates-small-maker:contact-facts`
- [ ] **templates-small-maker: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (8 of 97 pages)
      `geo:templates-small-maker:sources`
- [ ] **templates-small-maker: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:templates-small-maker:publisher`
- [ ] **templates-small-maker: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: LocalBusiness (8 of 97 pages)
      `geo:templates-small-maker:schema-types`
- [ ] **templates-small-maker: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (7 of 97 pages)
      `geo:templates-small-maker:table`
- [ ] **templates-small-maker: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (4 of 97 pages)
      `aeo:templates-small-maker:question-headings`
- [ ] **templates-small-maker: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 145 words in the HTML (3 of 97 pages)
      `geo:templates-small-maker:readable`

### templates-wedding-venue

- [ ] **templates-wedding-venue: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 19 words in the first paragraph: “Capacity, dates, a gallery that shows the room empty and full, and an enquiry th…” (6 of 97 pages)
      `aeo:templates-wedding-venue:answer-first`
- [ ] **templates-wedding-venue: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 of 3 headings are questions (5 of 97 pages)
      `aeo:templates-wedding-venue:question-headings`
- [ ] **templates-wedding-venue: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (8 of 97 pages)
      `aeo:templates-wedding-venue:faq`
- [ ] **templates-wedding-venue: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no question headings to check (7 of 97 pages)
      `aeo:templates-wedding-venue:questions-answered`
- [ ] **templates-wedding-venue: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (8 of 97 pages)
      `geo:templates-wedding-venue:contact-facts`
- [ ] **templates-wedding-venue: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (8 of 97 pages)
      `geo:templates-wedding-venue:sources`
- [ ] **templates-wedding-venue: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:templates-wedding-venue:publisher`
- [ ] **templates-wedding-venue: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: only Event (8 of 97 pages)
      `geo:templates-wedding-venue:schema-types`
- [ ] **templates-wedding-venue: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (7 of 97 pages)
      `geo:templates-wedding-venue:table`
- [ ] **templates-wedding-venue: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 148 words in the HTML
      `geo:templates-wedding-venue:readable`

### https

- [ ] **https: The answer comes before the pitch** (S, now)
      Open with 40–80 words that answer the page's question outright. A model quotes the first thing that answers, not the thing that warms up. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 4 words in the first paragraph: “Price guide · GBP” (9 of 97 pages)
      `aeo:https:answer-first`
- [ ] **https: Every question heading has its answer** (S, next)
      Put the answer directly under the question, 20–80 words, then the detail. An answer that starts three paragraphs later is an answer a model may miss. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 4 answered in 20–80 words (10 of 97 pages)
      `aeo:https:questions-answered`
- [ ] **https: Somebody is accountable for it** (S, next)
      Name the business or the person in Organization markup and on the page. Unattributed facts are facts a model hedges. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no author and no publisher (8 of 97 pages)
      `geo:https:publisher`
- [ ] **https: Headings phrased the way people ask** (S, next)
      Write section headings as the question: “How much does a wedding DJ cost in Leeds?” rather than “Pricing”. Each one is a slot an answer engine can fill. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 6 headings are questions — “What a night with KC costs” (7 of 97 pages)
      `aeo:https:question-headings`
- [ ] **https: A FAQ, in markup and on the page** (M, next)
      Add a FAQ section with FAQPage markup for the six questions customers actually ask. On-page text without the markup is a quote a crawler has to guess at. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 0 question headings, no FAQPage markup (6 of 97 pages)
      `aeo:https:faq`
- [ ] **https: A comparison a machine can read** (L, next)
      Put options side by side in a table — package, price, what is included. Tables are the shape a generative answer copies most accurately. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 0 lists, no table (6 of 97 pages)
      `geo:https:table`
- [ ] **https: Passages short enough to lift** (M, next)
      Keep answer paragraphs to 40–80 words, full sentences, and start them with the subject rather than “it” or “this”. A pronoun at the start is a sentence that needs the one before it. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: 1 of 2 paragraphs can stand alone (5 of 97 pages)
      `aeo:https:quotable`
- [ ] **https: Claims have somewhere to point** (M, next)
      Cite the source of any claim that is not yours — a regulation, a statistic, a warranty. A model trusts a page that shows its working. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no links off the page (6 of 97 pages)
      `geo:https:sources`
- [ ] **https: The most specific type that is true** (M, next)
      Use the specific types — LocalBusiness, Product, Service, FAQPage, HowTo — not just WebSite. The type is how a model decides what kind of thing it is reading. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: WebSite (5 of 97 pages)
      `geo:https:schema-types`
- [ ] **https: The text is there without running anything** (L, now)
      Render the words in the HTML, not from a script. A model that receives an empty shell quotes nothing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: 132 words in the HTML (5 of 97 pages)
      `geo:https:readable`
- [ ] **https: One sentence that defines the thing** (S, now)
      State what the thing is in one plain sentence near the top. It is the sentence a model lifts when somebody asks “what is …”. An answer engine quotes the first passage that answers the question, so this is the shape it looks for. What the page does now: no definitional sentence (X is Y) (4 of 97 pages)
      `aeo:https:definition`
- [ ] **https: Prices, with a currency and a number** (S, next)
      State prices as an amount with a currency, in text. A model asked “how much” will answer from the number it can find — or leave the answer to a competitor. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no price anywhere on the page (4 of 97 pages)
      `geo:https:prices`
- [ ] **https: The contact facts are on the page** (S, next)
      Put the phone number and the email in text, not only in a button. It is the fact most often looked up and most often missing. A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable. What the page does now: no phone number or email address (5 of 97 pages)
      `geo:https:contact-facts`

234 items · 46 that block the rest. Ids are stable: a second audit updates these rather than adding more.
