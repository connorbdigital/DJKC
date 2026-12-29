// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { rateLimitMiddleware } from "@/app/api/middleware/rateLimit";

async function POST(request) {
  // Rate limit: 3 requests per 5 minutes per IP (prevent spam signups)
  const rateLimit = rateLimitMiddleware(request, { limit: 3, window: 300000 });
  if (!rateLimit.allowed) {
    return Response.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } },
    );
  }

  try {
    const body = await request.json();
    const { email, name = "", source = "newsletter", tags = [] } = body;

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Check for duplicate
    const existing = await sql`
      SELECT id FROM waitlist_entries WHERE email = ${email}
    `;

    if (existing.length > 0) {
      return Response.json(
        { success: true, message: "Already subscribed!", alreadyExists: true },
        { status: 200 },
      );
    }

    // Save to DB
    const result = await sql`
      INSERT INTO waitlist_entries (name, email, waitlist_type, status, metadata, created_at, updated_at)
      VALUES (
        ${name || email.split("@")[0]},
        ${email},
        'newsletter',
        'pending',
        ${JSON.stringify({ source, tags, subscribedAt: new Date().toISOString() })}::jsonb,
        NOW(),
        NOW()
      )
      RETURNING id, email, name, created_at
    `;

    // Send welcome email via Resend (placeholder — add your key in Secrets)
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (RESEND_API_KEY) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Pro Web Services <hello@sitebuildup.co.uk>",
            to: [email],
            subject: "Welcome! Your Free Strategy Session is Ready 🚀",
            html: `
              <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #050510; color: white; border-radius: 16px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #9333EA, #4F46E5); padding: 40px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px; font-weight: 900;">Welcome to Pro Web Services! 🚀</h1>
                  <p style="margin: 12px 0 0; opacity: 0.9; font-size: 16px;">We're excited to help grow your business</p>
                </div>
                <div style="padding: 40px;">
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    Hi ${name || "there"},
                  </p>
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    Thank you for joining! You're now in line for exclusive tips, strategies, and offers.
                  </p>
                  <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <h3 style="margin: 0 0 16px; color: white;">🎁 Your Free Bonuses:</h3>
                    <p style="margin: 8px 0; color: rgba(255,255,255,0.8);">✅ Free Strategy Session (Worth £497)</p>
                    <p style="margin: 8px 0; color: rgba(255,255,255,0.8);">✅ Free Website Audit Report (Worth £350)</p>
                    <p style="margin: 8px 0; color: rgba(255,255,255,0.8);">✅ 3 Quick Wins for Your Business (Worth £200)</p>
                  </div>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="https://sitebuildup.co.uk/book-consultation" style="background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">
                      Book Your Free Strategy Session →
                    </a>
                  </div>
                  <p style="font-size: 14px; color: rgba(255,255,255,0.5); text-align: center;">
                    Pro Web Services · <a href="https://sitebuildup.co.uk" style="color: #9333EA;">sitebuildup.co.uk</a>
                  </p>
                </div>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error("Welcome email failed (non-fatal):", emailErr.message);
      }
    }

    // Notify admin via Resend
    if (RESEND_API_KEY) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Leads Bot <hello@sitebuildup.co.uk>",
            to: ["hello@sitebuildup.co.uk"],
            subject: `🔔 New Subscriber: ${email}`,
            html: `<p>New newsletter subscriber!</p><p><strong>Email:</strong> ${email}</p><p><strong>Name:</strong> ${name || "N/A"}</p><p><strong>Source:</strong> ${source}</p><p><a href="https://sitebuildup.co.uk/admin/leads">View in Admin →</a></p>`,
          }),
        });
      } catch (e) {
        // non-fatal
      }
    }

    return Response.json({
      success: true,
      message: "Successfully subscribed!",
      data: result[0],
    });
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    return Response.json(
      { error: "Failed to subscribe. Please try again." },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
