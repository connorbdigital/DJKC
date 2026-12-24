// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

async function POST(request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      company,
      marketing_service,
      message,
      waitlist_type = "digital_agency",
      metadata = null,
      referral_source = null,
      business_size = null,
    } = body;

    // Validate required fields
    if (!name || !email) {
      return Response.json(
        { error: "Name and email are required" },
        { status: 400 },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: "Please enter a valid email address" },
        { status: 400 },
      );
    }

    // Check if email already exists
    const existingEntry = await sql`
      SELECT id FROM waitlist_entries 
      WHERE email = ${email}
    `;

    if (existingEntry.length > 0) {
      return Response.json(
        { error: "This email is already on our waitlist" },
        { status: 409 },
      );
    }

    // Insert new waitlist entry
    const result = await sql`
      INSERT INTO waitlist_entries (
        name, 
        email, 
        company, 
        marketing_service, 
        message,
        waitlist_type,
        status,
        metadata,
        referral_source,
        business_size,
        created_at,
        updated_at
      )
      VALUES (
        ${name}, 
        ${email}, 
        ${company || null}, 
        ${marketing_service || null}, 
        ${message || null},
        ${waitlist_type},
        'pending',
        ${metadata ? JSON.stringify(metadata) : null}::jsonb,
        ${referral_source || null},
        ${business_size || null},
        NOW(),
        NOW()
      )
      RETURNING id, name, email, company, marketing_service, created_at
    `;

    // Send notification email via Resend (add RESEND_API_KEY to Secrets)
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (RESEND_API_KEY) {
      try {
        // Welcome email to lead
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Pro Web Services <hello@sitebuildup.co.uk>",
            to: [email],
            subject: "We received your enquiry! 🚀",
            html: `
              <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #9333EA, #4F46E5); padding: 32px; border-radius: 16px 16px 0 0; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 24px;">Thanks, ${name}! 🎉</h1>
                </div>
                <div style="background: #050510; padding: 32px; border-radius: 0 0 16px 16px; color: rgba(255,255,255,0.85);">
                  <p style="font-size: 16px; line-height: 1.6;">We've received your enquiry about <strong>${marketing_service || "our services"}</strong> and our team will be in touch within 24 hours.</p>
                  <div style="background: rgba(147,51,234,0.1); border: 1px solid rgba(147,51,234,0.3); border-radius: 12px; padding: 20px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 15px;">In the meantime, book a <strong>free strategy session</strong> to speak with our team sooner:</p>
                    <div style="text-align: center; margin-top: 16px;">
                      <a href="https://sitebuildup.co.uk/book-consultation" style="background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700;">
                        Book Free Call →
                      </a>
                    </div>
                  </div>
                  <p style="color: rgba(255,255,255,0.5); font-size: 13px;">Pro Web Services · sitebuildup.co.uk</p>
                </div>
              </div>
            `,
          }),
        });

        // Admin notification
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Leads Bot <hello@sitebuildup.co.uk>",
            to: ["hello@sitebuildup.co.uk"],
            subject: `🔔 New Lead: ${name} (${email})`,
            html: `
              <h2>New Lead Captured</h2>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Company:</strong> ${company || "N/A"}</p>
              <p><strong>Service:</strong> ${marketing_service || "N/A"}</p>
              <p><strong>Message:</strong> ${message || "N/A"}</p>
              <p><strong>Type:</strong> ${waitlist_type}</p>
              <a href="https://sitebuildup.co.uk/admin/leads" style="background: #9333EA; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">View in Admin →</a>
            `,
          }),
        });
      } catch (emailErr) {
        console.error(
          "Email notification failed (non-fatal):",
          emailErr.message,
        );
      }
    }

    return Response.json({
      success: true,
      message: "Successfully joined the waitlist!",
      data: result[0],
    });
  } catch (error) {
    console.error("Error submitting waitlist entry:", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

async function GET() {
  try {
    // Check if we already have sample data
    const existingData =
      await sql`SELECT COUNT(*) as count FROM waitlist_entries`;

    if (parseInt(existingData[0].count) > 0) {
      return Response.json({ message: "Sample data already exists" });
    }

    // Insert sample waitlist entries
    await sql`
      INSERT INTO waitlist_entries (
        name, email, company, marketing_service, message, waitlist_type, status, created_at, updated_at
      ) VALUES 
      ('Sarah Johnson', 'sarah@techstartup.com', 'TechStartup Inc', 'Website Development', 'Looking for a complete website redesign with modern UI/UX', 'digital_agency', 'pending', NOW() - INTERVAL '2 days', NOW()),
      ('Michael Chen', 'michael@retailcorp.com', 'RetailCorp', 'Digital Marketing', 'Need help with our social media strategy and online presence', 'digital_agency', 'contacted', NOW() - INTERVAL '5 days', NOW()),
      ('Emily Rodriguez', 'emily@healthplus.org', 'HealthPlus', 'Brand Design', 'Complete rebrand for our healthcare organization', 'digital_agency', 'pending', NOW() - INTERVAL '1 day', NOW()),
      ('David Park', 'david@financeapp.io', 'FinanceApp', 'Content Marketing', 'Content strategy for our fintech product launch', 'digital_agency', 'pending', NOW() - INTERVAL '3 days', NOW()),
      ('Lisa Wang', 'lisa@ecommerceco.com', 'E-commerce Co', 'Website Development', 'E-commerce platform with advanced features and integrations', 'digital_agency', 'pending', NOW() - INTERVAL '4 hours', NOW())
    `;

    return Response.json({
      success: true,
      message: "Sample data seeded successfully",
    });
  } catch (error) {
    console.error("Error seeding sample data:", error);
    return Response.json(
      { error: "Failed to seed sample data" },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
