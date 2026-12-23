# Payment integrations — SiteBuildup

8 ways to take money: 2 available now (Stripe, Our own bank), 1 worth switching on this week, and 1 that is not our kind of payment.

No fee is written down here on purpose. Every provider prices by card type, country, volume and plan, and changes it without asking; a number in a file goes stale and then gets quoted. Each option says the shape of the cost — per transaction, per invoice, per mandate — and the provider's own page has the number.

## Card and wallet, at the moment of yes

**Stripe — Checkout** · available now

A hosted payment page: our site sends an amount, Stripe takes the card, we get a session back. Apple Pay and Google Pay appear by themselves on a phone.

**What it does for SiteBuildup:** The deposit that holds a build slot, and the DJKC booking deposit that already uses it. It is the only one of these where the money arrives before the work starts.

**Takes:** Visa / Mastercard / Amex, Apple Pay, Google Pay, Link.

**Needs:** A Stripe account with the business's legal details; STRIPE_SECRET_KEY in the deployment's environment; A success page that does not claim to know the order; A refund route, decided before the first refund.

**In this repository:** api/deposit.ts — `createCheckout` builds the session, `chargeFor` works out the deposit share, and nothing fails when the key is absent: an enquiry still lands.

**Still missing:** A webhook so an order is recorded without a person reading the Stripe dashboard; A refund policy that says who decides and in how many days.

**Cost:** a percentage of each transaction plus a fixed amount per charge; card type changes the percentage.

## Invoice and Faster Payments

**Our own bank** · available now

A invoice with a sort code and account number. The money arrives in minutes during banking hours, and costs nothing on either side.

**What it does for SiteBuildup:** Every build fee over a few hundred pounds, and any client whose finance team pays suppliers this way because that is what their process is.

**Takes:** Faster Payments, CHAPS for large sums, International transfers, at the sender's cost.

**Needs:** Account name and number on every invoice — ours, not a template's; A reference rule the client cannot mistype; Somebody to reconcile, or the books drift.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** The invoice template with real bank details (they are not in this repository, and should not be); A reconciliation habit: one reference per invoice.

**Cost:** nothing from the bank for a UK transfer; the sender may be charged for an international one.

## An invoice a company can actually pay

**Stripe — Invoicing / Payment Links** · the next one to add

A numbered invoice with our bank and card options on it, sent by email, marked paid automatically when the money lands. No code: a link and a template.

**What it does for SiteBuildup:** Build fees paid net-14 by a client's finance department. It replaces a PDF and a manual check of the bank account, and it gives every invoice a URL that can be chased.

**Takes:** Card, Bank transfer (via the invoice), Occasionally a financing option, if enabled.

**Needs:** Business name, address and VAT number on the invoice; An invoice numbering habit that does not restart each year; A dunning rule — what happens on day 15.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** Nothing to write: this is configuration, not code; Decide the terms first — net-7, net-14, or half up front.

**Cost:** a percentage per paid invoice, with the same card pricing behind it.

## Hosting and care, monthly

**Stripe — Billing** · worth having, not yet

A recurring charge on the card already on file, with a customer portal where the client can change the card or cancel without emailing us.

**What it does for SiteBuildup:** The care plan that pays for the site to keep existing: updates, backups, small changes. It is the difference between an agency and a series of one-off jobs.

**Takes:** Card, Apple Pay / Google Pay on the first payment.

**Needs:** A price list with what each plan includes; A cancellation rule, in writing; Somewhere the client can see the plan and the next charge.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** The plan definitions — what is included, what is extra; The portal link on the site; A failed-payment email, or a client silently loses the site.

**Cost:** a percentage of each recurring charge, plus the same fixed amount.

## Direct debit for retainers

**GoCardless** · worth having, not yet

A UK bank mandate: the client authorises a monthly collection from their account, once, and it repeats. No card to expire, no card fee on a large monthly sum.

**What it does for SiteBuildup:** Care plans and retainers above a few tens of pounds a month, where card pricing starts to be the largest line in the plan. It also cannot be charged back the way a card can.

**Takes:** UK current accounts (BACS), Euro accounts, via the same provider.

**Needs:** A GoCardless account and a verified business; A mandate flow on our side, or their hosted one; A webhook for failed collections — a cancelled mandate is silent.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** The mandate page and its confirmation; The failed-collection email; A decision: card for the first payment, debit afterwards?.

**Cost:** a capped percentage per collection, and the cap is what makes it cheap at scale.

## For the client who asks for it

**PayPal — Business, and PayPal Invoicing** · worth having, not yet

A second card processor that some finance teams already have an account with, and a buyer-protection story some consumers trust more than a card form.

**What it does for SiteBuildup:** The occasional client who cannot use a card form, and consumer-facing work where the buyer expects the PayPal button. It is a fallback, not a primary.

**Takes:** PayPal balance, Card, through PayPal, Pay in 3, where offered.

**Needs:** A business account; A second webhook and a second refund path; An agreement about who pays the extra cost, if it is passed on.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** All of it — no code, no account; A rule about not running two processors on the same checkout without a reason.

**Cost:** a percentage per transaction, usually a little higher than a card processor's.

## Card present, at handover

**SumUp / Zettle** · worth having, not yet

A card reader and an app: tap the card, take the payment, send a receipt. Works with no signal for a while and needs no integration at all.

**What it does for SiteBuildup:** The day the site is handed over and somebody would rather pay there and then, and markets or events where a laptop is impractical.

**Takes:** Contactless card, Chip and PIN, Apple Pay / Google Pay.

**Needs:** The reader (buy it outright, do not rent); The business's bank account linked to the app; A receipt that names the business, not the reader.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** A reader, and a decision about who carries it; A way to record the payment in the same place as the card payments.

**Cost:** a percentage per tap, typically with no monthly fee.

## Buy now, pay later

**Klarna / Clearpay** · not for an agency

The payer splits the cost over weeks; the provider settles with us in full, minus their cut.

**What it does for SiteBuildup:** Retail goods, which is what the shop sells — not a B2B build fee, where the buyer is a company with a finance department and no interest in instalments.

**Takes:** Card for the first instalment, Direct debit for later ones.

**Needs:** A consumer retail checkout with a basket; Underwriting by the provider, which can refuse a customer; A returns process that reverses the instalments.

**In this repository:** nothing yet — there is no code for this one.

**Still missing:** Not applicable to SiteBuildup's own invoices; For the shop, it is a checkout decision, not an agency one.

**Cost:** a percentage per order, usually higher than a card.

