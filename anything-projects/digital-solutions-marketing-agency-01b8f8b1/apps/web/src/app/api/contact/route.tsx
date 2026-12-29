// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { rateLimitMiddleware } from "@/app/api/middleware/rateLimit";

async function POST(request) {
  // Rate limit: 5 requests per minute per IP
  const rateLimit = rateLimitMiddleware(request, { limit: 5, window: 60000 });
  if (!rateLimit.allowed) {
    return Response.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } },
    );
  }

  try {
    const body = await request.json();
    const { name, email, phone, company, message, service } = body;

    // Validate required fields
    if (!name || !email || !message) {
      return Response.json(
        { error: "Name, email, and message are required" },
        { status: 400 },
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Save to waitlist_entries table (multi-purpose contact table)
    await sql`
      INSERT INTO waitlist_entries (
        name, email, company, message, waitlist_type, marketing_service, status, created_at
      ) VALUES (
        ${name}, 
        ${email}, 
        ${company || null},
        ${message}, 
        'contact',
        ${service || "General Inquiry"},
        'pending',
        NOW()
      )
    `;

    // Send confirmation email to customer via Resend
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
            subject: "We've Received Your Message! 🚀",
            html: `
              <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #050510; color: white; border-radius: 16px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #9333EA, #4F46E5); padding: 40px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px; font-weight: 900;">Thanks for Reaching Out! 💬</h1>
                </div>
                <div style="padding: 40px;">
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    Hi ${name},
                  </p>
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    Thank you for contacting Pro Web Services. We've received your message and will get back to you within 24 hours.
                  </p>
                  <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <h3 style="margin: 0 0 16px; color: white;">Your Message:</h3>
                    <p style="margin: 0; color: rgba(255,255,255,0.7); line-height: 1.6;">${message}</p>
                  </div>
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    In the meantime, feel free to explore our services or book a free consultation:
                  </p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="https://sitebuildup.co.uk/book-consultation" style="background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">
                      Book Free Consultation →
                    </a>
                  </div>
                  <p style="font-size: 14px; color: rgba(255,255,255,0.5); text-align: center; margin-top: 40px;">
                    Pro Web Services · <a href="https://sitebuildup.co.uk" style="color: #9333EA;">sitebuildup.co.uk</a>
                  </p>
                </div>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error("Confirmation email failed (non-fatal):", emailErr);
      }

      // Notify admin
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
            subject: `🔔 New Contact Form: ${name} - ${service || "General Inquiry"}`,
            html: `
              <h2>New Contact Form Submission</h2>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone || "N/A"}</p>
              <p><strong>Company:</strong> ${company || "N/A"}</p>
              <p><strong>Service Interest:</strong> ${service || "General Inquiry"}</p>
              <p><strong>Message:</strong></p>
              <p style="background: #f5f5f5; padding: 16px; border-radius: 8px;">${message}</p>
              <p><a href="https://sitebuildup.co.uk/admin/leads">View in Admin →</a></p>
            `,
          }),
        });
      } catch (e) {
        console.error("Admin notification failed:", e);
      }
    }

    return Response.json({
      success: true,
      message: "Thank you! We'll be in touch within 24 hours.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return Response.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
