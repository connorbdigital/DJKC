// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { rateLimitMiddleware } from "@/app/api/middleware/rateLimit";

async function POST(request) {
  // Rate limit: 5 bookings per minute per IP
  const rateLimit = rateLimitMiddleware(request, { limit: 5, window: 60000 });
  if (!rateLimit.allowed) {
    return Response.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } },
    );
  }

  try {
    const formData = await request.json();

    const {
      name,
      email,
      phone,
      company,
      service,
      budget,
      message,
      preferredDate,
      preferredTime,
    } = formData;

    // Validate required fields
    if (!name || !email || !service) {
      return Response.json(
        { error: "Name, email, and service are required" },
        { status: 400 },
      );
    }

    // Insert booking request into database
    await sql`
      INSERT INTO consultation_bookings (
        name, email, phone, company, service, budget, 
        message, preferred_date, preferred_time, status, created_at
      ) VALUES (
        ${name}, ${email}, ${phone || null}, ${company || null}, 
        ${service}, ${budget || null}, ${message || null}, 
        ${preferredDate || null}, ${preferredTime || null}, 
        'pending', NOW()
      )
    `;

    // Send emails via Resend
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (RESEND_API_KEY) {
      // Client confirmation email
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
            subject: "Consultation Booked! Here's What Happens Next 🚀",
            html: `
              <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #050510; color: white; border-radius: 16px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #9333EA, #4F46E5); padding: 40px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px; font-weight: 900;">Consultation Request Confirmed! ✅</h1>
                  <p style="margin: 12px 0 0; opacity: 0.9;">We'll be in touch within 24 hours to confirm your slot</p>
                </div>
                <div style="padding: 40px;">
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">Hi ${name},</p>
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    Thank you for booking a consultation with Pro Web Services! We've received your request and will confirm your appointment shortly.
                  </p>
                  <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <h3 style="margin: 0 0 16px; color: white;">Booking Summary:</h3>
                    <p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Service:</strong> ${service}</p>
                    ${preferredDate ? `<p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Preferred Date:</strong> ${preferredDate}</p>` : ""}
                    ${preferredTime ? `<p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Preferred Time:</strong> ${preferredTime}</p>` : ""}
                    ${budget ? `<p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Budget:</strong> ${budget}</p>` : ""}
                  </div>
                  <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                    A member of our team will reach out to confirm the time and send you a calendar invite.
                  </p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="https://sitebuildup.co.uk/services" style="background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">
                      Explore Our Services →
                    </a>
                  </div>
                  <p style="font-size: 14px; color: rgba(255,255,255,0.5); text-align: center; margin-top: 40px;">
                    Pro Web Services · <a href="https://sitebuildup.co.uk" style="color: #9333EA;">sitebuildup.co.uk</a> · hello@sitebuildup.co.uk
                  </p>
                </div>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.error(
          "Booking confirmation email failed (non-fatal):",
          emailErr,
        );
      }

      // Admin notification
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Bookings Bot <hello@sitebuildup.co.uk>",
            to: ["hello@sitebuildup.co.uk"],
            subject: `📅 New Consultation Booking: ${name} — ${service}`,
            html: `
              <h2>New Consultation Booking</h2>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone || "N/A"}</p>
              <p><strong>Company:</strong> ${company || "N/A"}</p>
              <p><strong>Service:</strong> ${service}</p>
              <p><strong>Budget:</strong> ${budget || "N/A"}</p>
              <p><strong>Preferred Date:</strong> ${preferredDate || "Flexible"}</p>
              <p><strong>Preferred Time:</strong> ${preferredTime || "Flexible"}</p>
              ${message ? `<p><strong>Message:</strong></p><p style="background:#f5f5f5;padding:16px;border-radius:8px;">${message}</p>` : ""}
              <p><a href="https://sitebuildup.co.uk/admin/bookings">View in Admin →</a></p>
            `,
          }),
        });
      } catch (e) {
        console.error("Admin booking notification failed:", e);
      }
    }

    return Response.json(
      {
        success: true,
        message: "Booking request submitted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error processing booking request:", error);
    return Response.json(
      { error: "Failed to process booking request" },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
