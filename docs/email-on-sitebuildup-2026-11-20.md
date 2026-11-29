# hello@sitebuildup.co.uk — how to actually have that address

You want an address that ends in your own domain, instead of a Gmail one. This is the
whole job, in the order it happens, with the exact records to paste.

**What I checked before writing any of it** (not assumed): the domain's nameservers
are `cloe.ns.cloudflare.com` and `salvador.ns.cloudflare.com`, and its A records are
Cloudflare's (`172.67.194.38`, `104.21.90.35`). So **DNS for sitebuildup.co.uk lives
in Cloudflare, not in Vercel** — that is where every record below goes. The website
is unaffected: adding MX and TXT records never touches the A records that serve the
site.

---

## 0. Which addresses the site has now, and where each one was found

You said three. It is five, on four domains — and the extra two are the ones that
matter most, because they are placeholders nobody ever replaced.

| # | Address | Where it appears | Where that was seen |
| --- | --- | --- | --- |
| 1 | `hello@sitebuildup.com` | `/contact` | Rendered on <https://www.sitebuildup.co.uk/contact>, fetched again today — still there |
| 2 | `hello@digital-solutions.uk` | `/services` | Rendered on the services page (alongside `0203 627 4444`) |
| 3 | `hello@digitalsolutions.co.uk` | `/about` | Rendered on the about page (alongside `+44 20 7946 0958`) |
| 4 | `privacy@yourcompany.com` | `/privacy`, `/terms`, `/cookies` | In the body text, not a `mailto:` — a template field, unfilled |
| 5 | `legal@yourcompany.com` | `/privacy`, `/terms`, `/cookies` | Same pages, same problem |

The working record of that audit is `docs/sitebuildup-apex-audit-2026-11-20.md`,
lines 57–60, which is where the table above comes from; the `/contact` row was
re-checked live on 20 November 2026 and is unchanged.

Three of these are real domains — `sitebuildup.com`, `digital-solutions.uk`,
`digitalsolutions.co.uk` — and **none of them is the domain the business trades
on**. The fourth domain, `yourcompany.com`, is the template's example and has never
existed for you. Two of the three phone numbers are real; `+44 20 7946 0958` is
inside Ofcom's reserved drama range, so it is guaranteed never to be answered.

That is why this document exists: `hello@sitebuildup.co.uk` is the address the site
should have everywhere, and it is the only one of the five that is both yours and
spelled correctly.

---

## 1. Decide which of the three routes you actually want

| Route | What you get | What it costs | The catch |
| --- | --- | --- | --- |
| **Cloudflare Email Routing** | Anything@sitebuildup.co.uk **arrives** in your Gmail | Free | **Receive only.** You cannot reply *as* hello@ without a mailbox somewhere else, so the address looks fake the moment someone replies |
| **Zoho Mail Free** | A real mailbox on your domain: send and receive | £0, up to 5 users, 5 GB each | Free tier is **webmail only** — no IMAP/POP, so no Apple Mail, no Gmail "send as" over SMTP |
| **Zoho Mail Lite** | The same, plus IMAP, mobile apps, Zia | about **$1 per user per month**, billed annually | Cheap enough that most people skip the free tier for this alone |
| **Google Workspace Business Starter** | Gmail itself, on your domain, plus Drive and Meet | **£5.90 per user per month** (UK, August 2026) | Five times the price for a one-person business that already knows Gmail |

**Recommendation, plainly:** **Zoho Mail Lite, one user.** About 75p a month and you
get a proper mailbox with IMAP and a phone app, so `hello@sitebuildup.co.uk` works in
the Mail app you already use. The free plan is fine if you genuinely only want
webmail; Google Workspace is the right answer only if you want Drive and Meet as well.

Whichever you pick, the DNS work is the same shape: **MX to receive, TXT to prove you
are allowed to send.**

---

## 2. Sign up first, DNS second

1. Go to <https://www.zoho.com/mail/> (European accounts are served from `zoho.eu`; it
   will pick one for you and tell you which).
2. Choose the plan, add the domain **sitebuildup.co.uk**.
3. Zoho asks you to prove you own it. The easiest proof is a **TXT record** it gives
   you — add it in Cloudflare (step 3), wait two minutes, click verify.

Do not add the MX records before the domain is verified: mail arrives at a mailbox
that does not exist yet and bounces, and a bounce is remembered by the sender.

---

## 3. The records, in Cloudflare

Cloudflare dashboard → **sitebuildup.co.uk** → **DNS** → **Records** → **Add record**.
Set the proxy status to **DNS only** for all of these — MX and TXT cannot be proxied,
and Cloudflare will force that anyway.

### To receive: MX

| Type | Name | Mail server | Priority |
| --- | --- | --- | --- |
| MX | `@` | `mx.zoho.eu` | 10 |
| MX | `@` | `mx2.zoho.eu` | 20 |
| MX | `@` | `mx3.zoho.eu` | 50 |

*(If your Zoho account was created on `zoho.com` rather than `zoho.eu`, the three hosts
are `mx.zoho.com`, `mx2.zoho.com`, `mx3.zoho.com`. **Copy the three from your own Zoho
admin panel → Domains → Email Configuration — they are the authority, not this file.**)*

### To send: SPF

One TXT record, and there must only ever be **one** SPF record on a domain — two is a
guaranteed failure:

| Type | Name | Content |
| --- | --- | --- |
| TXT | `@` | `v=spf1 include:zoho.eu ~all` |

If you ever send through something else (Resend, Mailchimp, Stripe receipts), add its
`include:` to this same string. Never add a second SPF record.

### To send credibly: DKIM

In Zoho: **Admin → Email Authentication → DKIM → Add**, choose the selector (the
default is `zmail`) and it gives you a TXT record like:

| Type | Name | Content |
| --- | --- | --- |
| TXT | `zmail._domainkey` | `v=DKIM1; k=rsa; p=MIGfMA0GCSq…` (a long key — paste exactly) |

Then click **Verify** in Zoho. DKIM is what stops your quotes landing in a spam
folder, and it is what Google and Microsoft now expect before they will trust a new
domain at all.

### To be told when it breaks: DMARC

| Type | Name | Content |
| --- | --- | --- |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@sitebuildup.co.uk; adkim=r; aspf=r` |

Start at `p=none` — it reports without blocking. After two weeks of clean reports,
change it to `p=quarantine`. Going straight to `p=reject` on a new domain is how
people lose their own mail.

### Optional, and worth it: point the obvious addresses at the one mailbox

| Type | Name | Content |
| --- | --- | --- |
| TXT | `@` | `v=spf1 include:zoho.eu ~all` *(already above — do not duplicate)* |

Zoho handles aliases inside the mailbox: add `sales@`, `info@`, `privacy@` and
`dmarc@` as **aliases** of `hello@`, in Zoho → Mail Administration → User Aliases.
That is free and it means the address printed on a legal page never bounces.

---

## 4. The five-minute test, before you tell anyone

1. From your old Gmail, send a message to `hello@sitebuildup.co.uk`. It should arrive
   within a minute.
2. Reply from the new mailbox to that Gmail. In Gmail, open it → **Show original** →
   look for **SPF: PASS**, **DKIM: PASS**, **DMARC: PASS**. Three passes, or something
   above is wrong.
3. Send the same message to <https://www.mail-tester.com/> and aim for 9/10 or better,
   with no "your message is not authenticated" line.
4. Add the address to the site: `BRAND.email`-style config, the footer, `/contact`,
   `/privacy`, `/terms`, `/cookies` and `llms.txt` — **one** address everywhere. The
   audit found five addresses on four domains (§0) and three phone numbers, one of
   them in Ofcom's fiction range. One identity is the fix, and it is worth more than
   any of the SEO items above it.

---

## 5. names.co.uk is the registrar; Cloudflare is where the records go

This is the part that confuses almost everyone, and it costs an afternoon if you get
it wrong.

| Company | What they actually hold for you | What you do there |
| --- | --- | --- |
| **names.co.uk** | The **registration** — the name is yours, paid for, renewed | Renew it. Keep the contact details right. Nothing else |
| **Cloudflare** | The **nameservers** — `cloe.ns.cloudflare.com`, `salvador.ns.cloudflare.com` | **Every MX, TXT, CNAME and A record below** |
| **Zoho** | The **mailbox** | Where the mail lands and where you read it |

A DNS zone is answered by whoever holds the nameservers. Yours are Cloudflare's, so
Cloudflare is the only place that will answer a query for `sitebuildup.co.uk`. A
record typed into names.co.uk's control panel sits in a zone nobody asks.

So, concretely:

1. **In Cloudflare** → *sitebuildup.co.uk* → **DNS → Records** → add the MX, SPF,
   DKIM and DMARC records in §3. Leave them **DNS only**.
2. **In names.co.uk**, find whatever mail service came with the domain (usually
   *Email* or *Mailboxes* in the account menu) and **turn it off**. If it stays on,
   names.co.uk keeps advertising its own MX hosts and the world gets two conflicting
   answers — mail then takes turns failing in ways that look random.
3. **Do not change the nameservers.** Moving them back to names.co.uk's own would
   take the website down as well, since Cloudflare also serves the A records.
4. If a names.co.uk screen offers "DNS management", "advanced DNS" or "point your
   domain", it is writing to the same zone — but only if the nameservers moved back
   there. While Cloudflare holds them, those screens change nothing. Check the
   nameservers before believing either dashboard: `dig NS sitebuildup.co.uk
   +short` should still print the two Cloudflare hosts afterwards.

The check in §7 reads the answer a stranger's mail server gets, so it also tells you
which of the two companies is currently winning.

---

## 6. The webmail tab in the Studio

There is now a **Webmail** tab in the Studio (the `✉` in the *Look around* group, or
`#tab=webmail`). It is worth being blunt about what it is, because the request was
for a webmail *in* the Studio and that is not something a static site can be:

- **It is not an inbox.** The Studio is a bundle of files served by a serverless
  proxy. There is no process to hold an IMAP connection, so no mail can be displayed
  there. The tab says that in its first paragraph rather than implying otherwise.
- **It is the checklist and the reader.** The exact six records, in the order to add
  them, with a copy button on each; where they go (Cloudflare) and where they must
  not (names.co.uk); the five mistakes that cost a day; and a **Check the records**
  button that reads MX, the domain's TXT, the DKIM selector and DMARC from public DNS
  through a small endpoint with a fixed upstream (`api/dns.ts`) — not the page proxy,
  which refuses a DNS-over-HTTPS content type and should not be loosened to read mail.
- **It hands you the inbox that does exist** — `mail.zoho.eu` — in a new tab.

The reader can tell you that the records are published and correct. It cannot tell
you that a mailbox exists or that mail arrives, and it does not: if a lookup fails it
reports *unknown*, never a tick and never a cross. Two things prove mail works, and
the tab lists them: send from an outside address, then read the reply's headers for
`spf=pass`, `dkim=pass`, `dmarc=pass`.

The logic lives in `studio/src/mail.ts` (records, records-by-hand, the verdict rules)
with 22 tests in `studio/src/mail.test.ts` and six more for the endpoint in
`studio/src/dnsHandler.test.ts`; the tab itself is `studio/src/components/Webmail.tsx`.
The optional write half is `studio/api/zone.ts` with its rules in `studio/src/zone.ts`
(20 + 13 tests), driven by `studio/src/components/ZonePanel.tsx` and off unless
`CLOUDFLARE_API_TOKEN` is set.

---

## 6a. If you want the tab to add the records for you: the Cloudflare token

You do not need this. Six records are five minutes in a dashboard, and the tab's
checklist is complete without it. What a token buys is that the records are written by
the API instead of by hand, with the exact payload shown first — no typo in a DKIM key,
no MX recorded at priority 1 instead of 10.

**Use an API Token. Never the Global API Key.** The Global API Key is the one paired
with your login email: it can do anything to every zone on the account, so a leak is
your whole Cloudflare account. The token below can only touch DNS on one zone.

### Making the token (Cloudflare, 2 minutes)

1. <https://dash.cloudflare.com/profile/api-tokens> → **Create Token**.
2. **Create Custom Token** (not a template — a template is wider than this needs).
3. **Permissions:** `Zone` → `DNS` → **Edit**. That is the only line.
   Optional: add `Zone` → `Zone` → **Read** if you do not want to paste the zone id.
4. **Zone Resources:** Include → **Specific zone** → `sitebuildup.co.uk`.
   Not "All zones from an account".
5. **TTL:** an expiry is a good habit — 90 days, then make another.
6. **Continue → Create Token**. The value is shown **once**. Copy it then.

What that token can do if it leaks: add, edit and delete DNS records on
`sitebuildup.co.uk` — including an A record, which would let someone point your site
somewhere else. That is why the endpoint only accepts MX, TXT and CNAME, why it is
off unless you set it, and why rotating it every quarter costs nothing.

### Putting it on the deployment (Vercel)

1. Vercel → the **studio** project (not ecommerce, not the root) → **Settings** →
   **Environment Variables**.
2. Key `CLOUDFLARE_API_TOKEN`, value the token, environments **Production** (add
   Preview only if you want to test on a branch), type **Sensitive**.
3. Optional: `CLOUDFLARE_ZONE_ID` — the zone id from the Cloudflare dashboard's
   overview page. It saves one lookup.
4. **Redeploy.** A changed variable does not reach an existing deployment; this is the
   single most common reason a key "does not work".
5. Open the Studio → **Webmail** → **Read the zone**. You should see the zone name and
   the token's status. If you see `503`, the variable is missing; if `401`, Cloudflare
   refused the token (usually the permission is `Zone → Zone → Read` but not
   `DNS → Edit`, or the zone resource was left as "all zones").

### What it will and will not do

| It will | It will not |
| --- | --- |
| add an MX, TXT or CNAME that is **not** in the zone | edit or replace an existing record |
| show the exact JSON before sending, and send nothing until you press the second button | add a second record of the same name and type — a second MX is two providers, a second SPF is broken SPF |
| report Cloudflare's own refusal, per record | touch A, AAAA, NS, SRV, CAA — refused by name, in code, with tests |
| add six records in one session | proxy anything: mail records are DNS-only, always |

Because it never edits, a **wrong** existing record is a dashboard job: delete the old
one, then let the tab add the right one. That is a deliberate half-step — the failure
mode of "edit in place" is that a wrong DKIM key is replaced by another wrong one
without anyone reading it.

---

## 7. What this does not fix

- **Deliverability reputation.** A new domain has none. Send real replies to real
  people for a fortnight before you send anything bulk.
- **The `.com`.** If `sitebuildup.com` is also yours, forward it to the `.co.uk`
  mailbox rather than running two identities. If it is not yours, stop printing it.
- **Anyone can still spoof you** until DMARC reaches `p=reject`. That is step three,
  after two weeks of reports, not day one.

---

*Checked 20 November 2026. The five addresses in §0 come from
`docs/sitebuildup-apex-audit-2026-11-20.md` (lines 57–60) with `/contact`
re-fetched live that day; the registrar/nameserver split from the Vercel domain
configuration for sitebuildup.co.uk and the user's own account with names.co.uk.
Prices and record formats come from: Email Ops, "Google
Workspace vs Zoho Mail for UK Small Business" (10 August 2026) and AI Productivity,
"Zoho Mail Pricing 2026" (31 October 2026) for the plan limits and the £5.90 figure;
the nameservers from the Vercel domain configuration for sitebuildup.co.uk. The MX,
SPF and DKIM values are examples — the provider's own setup page is the authority.*
