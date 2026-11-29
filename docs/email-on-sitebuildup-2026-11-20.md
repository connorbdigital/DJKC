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

## 1. Decide which of the three you actually want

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
   audit found `hello@sitebuildup.com`, `hello@digital-solutions.uk`,
   `privacy@yourcompany.com` and three phone numbers across the current site. One
   identity is the fix, and it is worth more than any of the SEO items above it.

---

## 5. What this does not fix

- **Deliverability reputation.** A new domain has none. Send real replies to real
  people for a fortnight before you send anything bulk.
- **The `.com`.** If `sitebuildup.com` is also yours, forward it to the `.co.uk`
  mailbox rather than running two identities. If it is not yours, stop printing it.
- **Anyone can still spoof you** until DMARC reaches `p=reject`. That is step three,
  after two weeks of reports, not day one.

---

*Checked 20 November 2026. Prices and record formats come from: Email Ops, "Google
Workspace vs Zoho Mail for UK Small Business" (10 August 2026) and AI Productivity,
"Zoho Mail Pricing 2026" (31 October 2026) for the plan limits and the £5.90 figure;
the nameservers from the Vercel domain configuration for sitebuildup.co.uk. The MX,
SPF and DKIM values are examples — the provider's own setup page is the authority.*
