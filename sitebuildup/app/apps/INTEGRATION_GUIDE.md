# 🔧 Integration Setup Guide

Complete step-by-step guide for all third-party integrations.

---

## 📧 1. EMAIL (Resend) - ⚠️ REQUIRED

All your contact forms, bookings, and newsletter need email to work.

### Quick Setup (5 minutes):

**Step 1: Create Account**
```
1. Go to: https://resend.com/signup
2. Sign up (free tier: 3,000 emails/month)
3. Verify your email address
```

**Step 2: Verify Domain**
```
1. Resend Dashboard → Domains → Add Domain
2. Enter: sitebuildup.co.uk
3. Add these DNS records to your domain:

   Type: TXT
   Name: @
   Value: [provided by Resend]

   Type: MX (optional)
   Name: @  
   Value: [provided by Resend]
```

**Step 3: Get API Key**
```
1. Resend Dashboard → API Keys
2. Create API Key
3. Name: "Production"
4. Copy the key (starts with re_)
```

**Step 4: Add to Anything**
```
1. Anything Dashboard → Secrets panel
2. Add new secret:
   Key: RESEND_API_KEY
   Value: re_xxxxxxxxxxxxxxxxxxxxx
3. Save
```

**Step 5: Test**
```
1. Go to /contact on your site
2. Submit test message
3. Check inbox for confirmation
4. Check you receive admin notification
```

### Customize Email Templates

Edit these files to match your brand:

**Contact Form** - `/apps/web/src/app/api/contact/route.js`
**Booking Confirmation** - `/apps/web/src/app/api/contact/booking/route.js`
**Newsletter Welcome** - `/apps/web/src/app/api/newsletter/subscribe/route.js`

What to update:
- Replace `hello@sitebuildup.co.uk` with your email
- Update company name and branding
- Customize email copy and CTAs
- Add your logo
- Change button colors

---

## 💳 2. STRIPE PAYMENTS

Your checkout is built and ready - just needs product configuration.

### Setup Steps:

**Step 1: Create Stripe Account**
```
1. Go to: https://dashboard.stripe.com/register
2. Complete business info
3. Start in Test Mode
```

**Step 2: Create Products**

For EACH service tier, create a product:

**Example: Website Design - Starter**
```
Stripe Dashboard → Products → Add Product

Name: Website Design - Starter Package
Description: 5-page custom website with mobile optimization
Price: £1,497 GBP
Type: One-time payment

→ Save and copy the Price ID (price_xxxxx)
```

Create all 18 products:
- Website Design: Starter, Professional, Enterprise
- Mobile Apps: Starter, Professional, Enterprise  
- AI Automation: Starter, Professional, Enterprise
- Business Automation: Starter, Professional, Enterprise
- E-Commerce: Starter, Professional, Enterprise
- SEO Marketing: Starter, Professional, Enterprise

**Step 3: Update Your Code**

Edit `/apps/web/src/data/pricingData.js`:

```javascript
export const services = [
  {
    id: "website-design",
    name: "Website Design",
    tiers: [
      {
        name: "Starter",
        price: 1497,
        stripePriceId: "price_1OxxxxxxxxxxxH5jX", // ← ADD THIS
        features: [...],
      },
      {
        name: "Professional",
        price: 2997,
        stripePriceId: "price_1OxxxxxxxxxxxK8mZ", // ← ADD THIS
        features: [...],
      },
      // ... continue for all tiers
    ],
  },
  // ... continue for all services
];
```

**Step 4: Configure Webhook**

```
1. Stripe Dashboard → Developers → Webhooks
2. Add Endpoint
3. URL: https://yourdomain.com/api/webhooks/stripe
4. Select events:
   - checkout.session.completed
   - payment_intent.succeeded
   - payment_intent.payment_failed
   - charge.refunded
5. Copy Signing Secret (whsec_xxxxx)
```

**Step 5: Add Webhook Secret**
```
Anything Dashboard → Secrets
Key: STRIPE_WEBHOOK_SECRET
Value: whsec_xxxxxxxxxxxxxxxxxxxxx
```

**Step 6: Test**
```
1. Use test card: 4242 4242 4242 4242
2. Expiry: 12/34 (any future date)
3. CVC: 123 (any 3 digits)
4. Go through checkout
5. Verify order in database:
   SELECT * FROM orders ORDER BY created_at DESC LIMIT 1;
```

**Step 7: Go Live**
```
1. Complete Stripe verification
2. Switch to Live Mode
3. Recreate products in Live Mode
4. Update Secrets with live keys:
   - STRIPE_SECRET_KEY (sk_live_xxxxx)
   - STRIPE_WEBHOOK_SECRET (from live webhook)
5. Update stripePriceId in pricingData.js with live IDs
```

---

## 📊 3. GOOGLE ANALYTICS

Track visitors, conversions, and user behavior.

### Setup (10 minutes):

**Step 1: Create GA4**
```
1. Go to: https://analytics.google.com
2. Admin → Create Account
3. Account name: Pro Web Services
4. Create Property
5. Property name: Pro Web Services Website
6. Time zone: United Kingdom
7. Currency: GBP
8. Copy Measurement ID (G-XXXXXXXXXX)
```

**Step 2: Add to Website**

Edit `/apps/web/src/app/layout.jsx` and add before closing `</head>`:

```javascript
import Script from 'next/script'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* ... existing head content ... */}
        
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-XXXXXXXXXX', {
              page_path: window.location.pathname,
            });
          `}
        </Script>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
```

**Step 3: Set Up Conversions**

Track these events:

```javascript
// Contact form submission
gtag('event', 'contact_form_submit', {
  event_category: 'engagement',
  event_label: 'Contact Form',
});

// Booking
gtag('event', 'consultation_booking', {
  event_category: 'conversion',
  event_label: service,
  value: 0,
});

// Newsletter signup
gtag('event', 'newsletter_signup', {
  event_category: 'engagement',
});

// Checkout started
gtag('event', 'begin_checkout', {
  event_category: 'ecommerce',
  value: totalAmount,
  currency: 'GBP',
});

// Purchase completed
gtag('event', 'purchase', {
  event_category: 'ecommerce',
  transaction_id: orderId,
  value: totalAmount,
  currency: 'GBP',
  items: [{
    item_id: serviceId,
    item_name: serviceName,
    price: price,
  }],
});
```

---

## 🔍 4. GOOGLE SEARCH CONSOLE

Monitor SEO performance and indexing.

### Setup (5 minutes):

```
1. Go to: https://search.google.com/search-console
2. Add Property: sitebuildup.co.uk
3. Verify ownership (use DNS TXT record method)
4. Submit sitemap: https://sitebuildup.co.uk/sitemap.xml
5. Request indexing for key pages:
   - Homepage
   - All service pages
   - Blog articles
   - About page
```

---

## 🛡️ 5. SECURITY: RATE LIMITING

Protect your API endpoints from abuse.

### Already Created!

Rate limiting middleware is ready at:
`/apps/web/src/app/api/middleware/rateLimit.js`

### How to Use:

**Example 1: Contact Form**

Edit `/apps/web/src/app/api/contact/route.js`:

```javascript
import { rateLimitMiddleware } from '@/app/api/middleware/rateLimit';

export async function POST(request) {
  // Rate limit: 5 requests per minute per IP
  const rateLimit = rateLimitMiddleware(request, { 
    limit: 5, 
    window: 60000 
  });
  
  if (!rateLimit.allowed) {
    return Response.json(
      { error: 'Too many requests. Please try again in a minute.' },
      { 
        status: 429,
        headers: {
          'Retry-After': String(rateLimit.retryAfter),
          'X-RateLimit-Limit': '5',
          'X-RateLimit-Remaining': '0',
        }
      }
    );
  }
  
  // Rest of your contact form logic...
}
```

**Example 2: Newsletter**

Edit `/apps/web/src/app/api/newsletter/subscribe/route.js`:

```javascript
import { rateLimitMiddleware } from '@/app/api/middleware/rateLimit';

export async function POST(request) {
  // Stricter limit for newsletter (prevent spam)
  const rateLimit = rateLimitMiddleware(request, { 
    limit: 3, 
    window: 300000 // 3 requests per 5 minutes
  });
  
  if (!rateLimit.allowed) {
    return Response.json(
      { error: 'Too many signup attempts. Please try again later.' },
      { status: 429 }
    );
  }
  
  // Rest of newsletter logic...
}
```

**Recommended Limits:**
- Contact forms: 5/minute
- Newsletter: 3/5min
- Booking: 5/minute  
- Checkout: 10/minute
- Login: 5/5min
- Signup: 3/hour

---

## 🎯 6. META PIXEL (Facebook Ads - Optional)

Only if you're running Facebook/Instagram ads.

### Setup:

**Step 1: Create Pixel**
```
1. Go to: https://business.facebook.com
2. Events Manager → Create Pixel
3. Name: Pro Web Services
4. Copy Pixel ID
```

**Step 2: Add to Website**

Edit `/apps/web/src/app/layout.jsx`:

```javascript
<Script id="facebook-pixel" strategy="afterInteractive">
  {`
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', 'YOUR_PIXEL_ID');
    fbq('track', 'PageView');
  `}
</Script>
```

**Step 3: Track Events**
```javascript
// Lead (contact form)
fbq('track', 'Lead');

// Purchase (checkout)
fbq('track', 'Purchase', {
  value: amount,
  currency: 'GBP',
});
```

---

## 📱 7. SMS NOTIFICATIONS (Twilio - Optional)

Send booking reminders via text.

### Setup:

**Step 1: Create Account**
```
1. Go to: https://www.twilio.com/try-twilio
2. Sign up (free trial: £10 credit)
3. Get a phone number
```

**Step 2: Get Credentials**
```
Twilio Console → Account Info:
- Account SID
- Auth Token
- Your Twilio Phone Number
```

**Step 3: Add to Secrets**
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+44xxxxxxxxxx
```

**Step 4: Create SMS API**

Create `/apps/web/src/app/api/sms/send/route.js`:

```javascript
export async function POST(request) {
  const { to, message } = await request.json();
  
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  
  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: to,
        From: from,
        Body: message,
      }),
    }
  );
  
  if (!response.ok) {
    throw new Error('Failed to send SMS');
  }
  
  return Response.json({ success: true });
}
```

**Step 5: Send Booking Reminders**

Edit `/apps/web/src/app/api/contact/booking/route.js`:

```javascript
// After creating booking, send SMS
if (phone && process.env.TWILIO_ACCOUNT_SID) {
  await fetch('/api/sms/send', {
    method: 'POST',
    body: JSON.stringify({
      to: phone,
      message: `Hi ${name}! Your consultation for ${service} is confirmed for ${preferredDate}. We'll send you a reminder 24 hours before. - Pro Web Services`,
    }),
  });
}
```

---

## 🗓️ 8. GOOGLE CALENDAR SYNC (Optional)

Automatically add bookings to Google Calendar.

### Setup:

**Step 1: Enable API**
```
1. Go to: https://console.cloud.google.com
2. Create project: "Pro Web Services"
3. Enable: Google Calendar API
4. Create OAuth 2.0 credentials
5. Download JSON file
```

**Step 2: Get Refresh Token**
```
Use this tool: https://developers.google.com/oauthplayground
Scope: https://www.googleapis.com/auth/calendar
Exchange authorization code for tokens
Copy refresh token
```

**Step 3: Add to Secrets**
```
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxx
GOOGLE_REFRESH_TOKEN=xxxxx
```

**Step 4: Update Booking API**

Edit `/apps/web/src/app/api/contact/booking/route.js`:

```javascript
// After saving booking to database
if (process.env.GOOGLE_REFRESH_TOKEN) {
  const accessToken = await getAccessToken(); // implement this
  
  await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary: `Consultation: ${name} - ${service}`,
      description: message,
      start: {
        dateTime: preferredDate,
        timeZone: 'Europe/London',
      },
      end: {
        dateTime: new Date(new Date(preferredDate).getTime() + 60*60*1000).toISOString(),
        timeZone: 'Europe/London',
      },
      attendees: [
        { email: email },
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 30 },
        ],
      },
    }),
  });
}
```

---

## 🚨 9. ERROR MONITORING (Sentry - Recommended)

Track errors and performance issues.

### Setup (5 minutes):

```bash
# Install
npm install @sentry/nextjs

# Initialize
npx @sentry/wizard@latest -i nextjs
```

Follow wizard prompts:
- Create Sentry account
- Create project
- Get DSN
- Auto-configure Next.js

---

## ⚡ 10. PERFORMANCE MONITORING

**Option 1: Vercel Analytics** (Free if hosting on Vercel)
```
Already enabled automatically!
View in Vercel dashboard
```

**Option 2: Cloudflare Analytics** (Free)
```
If using Cloudflare:
Dashboard → Analytics → Enable
```

**Option 3: New Relic** (Advanced)
```
For detailed performance monitoring
https://newrelic.com
```

---

## ✅ INTEGRATION PRIORITY

### 🔴 **Must Have** (Before Launch)
1. ✅ Resend Email (CRITICAL)
2. ✅ Stripe Payment Processing
3. ✅ Google Analytics
4. ✅ Rate Limiting

### 🟡 **Should Have** (Soon After Launch)
5. Google Search Console
6. Error Monitoring (Sentry)
7. Email Template Customization

### 🟢 **Nice to Have** (Optional)
8. Meta Pixel (if running ads)
9. SMS Notifications (Twilio)
10. Calendar Sync
11. Advanced Analytics

---

## 🆘 TROUBLESHOOTING

### Emails Not Sending?
```
✓ Check RESEND_API_KEY is correct
✓ Verify domain in Resend dashboard
✓ Check spam/junk folder
✓ View logs in Resend dashboard
✓ Test with different email address
```

### Stripe Checkout Failing?
```
✓ Verify stripePriceId matches Stripe dashboard
✓ Check price IDs are for correct mode (test/live)
✓ Ensure webhook is receiving events
✓ Check Stripe logs for errors
✓ Verify STRIPE_SECRET_KEY is correct
```

### Analytics Not Tracking?
```
✓ Wait 24-48 hours for data
✓ Use Realtime view to see immediate data
✓ Check Measurement ID is correct
✓ Verify Script is loading (check Network tab)
✓ Disable ad blockers when testing
```

### Rate Limiting Too Strict?
```
✓ Increase limit parameter
✓ Increase window parameter
✓ Use different limits per endpoint
✓ Whitelist your IP for testing
```

---

## 📞 SUPPORT

**Resend**: https://resend.com/docs  
**Stripe**: https://stripe.com/docs  
**Google Analytics**: https://support.google.com/analytics  
**Twilio**: https://www.twilio.com/docs  

---

**Integration Status:**
- ✅ Database: Connected
- ✅ Authentication: Working
- ✅ Stripe: Configured (needs products)
- ⏳ Email: Ready (needs API key)
- ⏳ Analytics: Ready (needs setup)

**You're ready to launch! Just add the email key and you're good to go.** 🚀
