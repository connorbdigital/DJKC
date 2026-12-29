// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = "SiteBuildUp <hello@sitebuildup.co.uk>";

async function sendEmail({ to, subject, html }) {
  if (!RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set — skipping email send");
    return { ok: false, skipped: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Resend error: ${err}`);
  }
  return res.json();
}

const emailTemplates = {
  welcome: ({ name }) => ({
    subject: `Welcome to SiteBuildUp, ${name || "there"}! Here's what happens next`,
    html: `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#9333ea,#4f46e5);padding:40px 32px;text-align:center">
          <div style="width:64px;height:64px;background:rgba(255,255,255,0.15);border-radius:16px;display:inline-flex;align-items:center;justify-content:center;font-size:28px;margin-bottom:16px">🏗️</div>
          <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0">Welcome aboard, ${name || "there"}!</h1>
        </div>
        <div style="padding:32px">
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">Thanks for reaching out to SiteBuildUp. We're excited to learn about your project.</p>
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">Here's what happens next:</p>
          <div style="display:flex;flex-direction:column;gap:16px;margin-bottom:32px">
            ${[
              "We'll review your enquiry within 2 hours (Mon–Fri)",
              "A member of our team will send you a personal response",
              "If you'd like to move faster, book a call below",
            ]
              .map(
                (s, i) => `
              <div style="display:flex;gap:12px;align-items:flex-start">
                <div style="width:28px;height:28px;border-radius:50%;background:rgba(147,51,234,0.2);border:1px solid rgba(147,51,234,0.4);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#c084fc;flex-shrink:0">${i + 1}</div>
                <p style="color:rgba(255,255,255,0.75);font-size:15px;margin:0;padding-top:4px">${s}</p>
              </div>
            `,
              )
              .join("")}
          </div>
          <a href="https://sitebuildup.co.uk/book-consultation" style="display:inline-block;background:linear-gradient(135deg,#9333ea,#4f46e5);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">Book a Free Strategy Call →</a>
          <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk · sitebuildup.co.uk</p>
        </div>
      </div>
    `,
  }),
  postconsultation: ({ name }) => ({
    subject: `Your SiteBuildUp consultation summary + next steps`,
    html: `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#059669,#0d9488);padding:40px 32px;text-align:center">
          <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0">Great to meet you, ${name || "there"}! 🎉</h1>
        </div>
        <div style="padding:32px">
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">Thank you for taking the time to chat with us. We loved hearing about your project.</p>
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">We'll have your <strong style="color:#34d399">tailored proposal</strong> ready within 24 hours.</p>
          <a href="https://sitebuildup.co.uk/portfolio" style="display:inline-block;background:linear-gradient(135deg,#059669,#0d9488);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">View Our Portfolio →</a>
          <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
        </div>
      </div>
    `,
  }),
  reengagement: ({ name }) => ({
    subject: `Still thinking about it, ${name || "there"}? Here's a 10% offer`,
    html: `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#d97706,#b45309);padding:40px 32px;text-align:center">
          <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0">Still thinking, ${name || "there"}? 🤔</h1>
        </div>
        <div style="padding:32px">
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">We noticed you haven't moved forward yet — totally fine, these decisions take time.</p>
          <div style="background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:20px;text-align:center;margin-bottom:24px">
            <p style="font-size:32px;font-weight:800;color:#fbbf24;margin:0">10% OFF</p>
            <p style="color:rgba(255,255,255,0.6);font-size:13px;margin:4px 0 0">Valid for 7 days. No minimum spend.</p>
          </div>
          <a href="https://sitebuildup.co.uk/book-consultation" style="display:inline-block;background:linear-gradient(135deg,#d97706,#b45309);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">Claim My 10% Discount →</a>
          <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
        </div>
      </div>
    `,
  }),
  postpayment: ({ name, service }) => ({
    subject: `Your project has started! Here's everything you need to know`,
    html: `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#9333ea,#4f46e5);padding:40px 32px;text-align:center">
          <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0">🚀 Your project is live, ${name || "there"}!</h1>
        </div>
        <div style="padding:32px">
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">Payment confirmed. Your <strong style="color:#c084fc">${service || "project"}</strong> is now officially underway.</p>
          <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">You can track every milestone, share files, and message us anytime from your client portal:</p>
          <a href="https://sitebuildup.co.uk/client-portal" style="display:inline-block;background:linear-gradient(135deg,#9333ea,#4f46e5);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px;margin-bottom:24px">Open My Client Portal →</a>
          <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
        </div>
      </div>
    `,
  }),
};

async function POST(request) {
  try {
    const { type, email, name, service, metadata } = await request.json();
    if (!type || !email) {
      return Response.json({ error: "Missing type or email" }, { status: 400 });
    }

    const templateFn = emailTemplates[type];
    if (!templateFn) {
      return Response.json(
        { error: `Unknown email type: ${type}` },
        { status: 400 },
      );
    }

    const { subject, html } = templateFn({ name, service, metadata });
    const result = await sendEmail({ to: email, subject, html });

    // Log to DB (non-fatal)
    try {
      await sql`
        INSERT INTO email_drip_log (email, type, status, sent_at)
        VALUES (${email}, ${type}, 'sent', NOW())
      `;
    } catch (e) {
      console.error("email_drip_log insert failed:", e);
    }

    return Response.json({ success: true, result });
  } catch (err) {
    console.error("Email drip error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

async function GET() {
  return Response.json({
    types: [
      {
        id: "welcome",
        label: "Welcome / Enquiry received",
        trigger: "On contact form submit",
      },
      {
        id: "postconsultation",
        label: "Post consultation follow-up",
        trigger: "After booking confirmed",
      },
      {
        id: "reengagement",
        label: "30-day re-engagement",
        trigger: "30 days after enquiry, no conversion",
      },
      {
        id: "postpayment",
        label: "Post-payment onboarding",
        trigger: "After Stripe payment confirmed",
      },
    ],
  });
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
