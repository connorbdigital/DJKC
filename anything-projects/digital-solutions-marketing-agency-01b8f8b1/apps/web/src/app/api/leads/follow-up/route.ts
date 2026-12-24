// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { isAdminRequest } from "@/utils/adminAccess";

// Email sequence templates for multi-touch follow-up
const emailSequences = {
  "audit-request": [
    { day: 0, subject: "Your website audit request", template: "audit-results" },
    { day: 2, subject: "A few practical observations", template: "quick-wins" },
    { day: 7, subject: "Would you like to discuss next steps?", template: "consultation-offer" },
  ],
  "consultation-booked": [
    {
      day: 0,
      subject: "Consultation Confirmed - Here's What to Expect",
      template: "consultation-prep",
    },
    {
      day: -1, // 1 day before
      subject: "Tomorrow: Your Strategy Session with SiteBuildUp",
      template: "consultation-reminder",
    },
    {
      day: 1, // 1 day after
      subject: "Thank You + Your Custom Proposal Inside",
      template: "post-consultation",
    },
    {
      day: 3,
      subject: "Questions About Your Proposal?",
      template: "proposal-follow-up",
    },
  ],
  "quote-requested": [
    { day: 0, subject: "Your project quote", template: "quote-delivery" },
    { day: 3, subject: "Questions about your project quote?", template: "payment-plans" },
    { day: 7, subject: "Would you like to continue with the proposal?", template: "proposal-follow-up" },
  ],
};

// Value-based content for each template
const emailContent = {
  "quick-wins": {
    content: `A useful first review is to check that the main page clearly explains the service, that contact details work, that the layout is usable on mobile, and that pages load reliably. The right next step depends on your goals and the evidence from your site.`,
    cta: "Discuss your website",
    ctaLink: "/book-consultation",
  },
  "payment-plans": {
    content: `If you have questions about the quote or payment schedule, reply and we can clarify the options for this specific project. Any payment terms will be confirmed in writing before work begins.`,
    cta: "Review services",
    ctaLink: "/services",
  },
};

async function POST(request) {
  try {
    if (!(await isAdminRequest())) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { leadId, sequenceType } = await request.json();

    if (!leadId || !sequenceType) {
      return Response.json(
        { error: "Lead ID and sequence type required" },
        { status: 400 },
      );
    }

    // Get lead details
    const [lead] = await sql`
      SELECT * FROM waitlist_entries 
      WHERE id = ${leadId}
    `;

    if (!lead) {
      return Response.json({ error: "Lead not found" }, { status: 404 });
    }

    // Get the email sequence for this type
    const sequence = emailSequences[sequenceType];

    if (!sequence) {
      return Response.json({ error: "Invalid sequence type" }, { status: 400 });
    }

    // Log that we're starting the follow-up sequence
    await sql`
      UPDATE waitlist_entries 
      SET 
        metadata = jsonb_set(
          COALESCE(metadata, '{}'::jsonb),
          '{followUpDraft}',
          to_jsonb(${sequenceType}::text)
        ),
        updated_at = NOW()
      WHERE id = ${leadId}
    `;

    // No email provider or scheduler is wired to this route. Save a draft only;
    // never imply that messages were queued or sent.
    console.log(`Prepared ${sequenceType} follow-up draft for lead ${leadId}`);

    return Response.json({
      success: true,
      message: `Follow-up draft prepared for ${lead.email}. No email was sent.`,
      sent: false,
      sequence: sequence.map((s) => ({
        day: s.day,
        subject: s.subject,
      })),
    });
  } catch (error) {
    console.error("Follow-up error:", error);
    return Response.json(
      { error: "Failed to start follow-up sequence" },
      { status: 500 },
    );
  }
}

async function GET(request) {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const template = searchParams.get("template");

  if (!template) {
    return Response.json({ error: "Template name required" }, { status: 400 });
  }

  const content = emailContent[template];

  if (!content) {
    return Response.json({ error: "Template not found" }, { status: 404 });
  }

  return Response.json(content);
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
