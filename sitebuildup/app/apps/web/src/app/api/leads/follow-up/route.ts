// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

// Email sequence templates for multi-touch follow-up
const emailSequences = {
  "audit-request": [
    {
      day: 0,
      subject: "Your Free Website Audit is Ready! 🎉",
      template: "audit-results",
    },
    {
      day: 1,
      subject: "3 Quick Wins to Boost Your Website Performance",
      template: "quick-wins",
    },
    {
      day: 3,
      subject: "What a conversion-focused rebuild actually includes",
      template: "case-study",
    },
    {
      day: 7,
      subject: "Limited Time: Free Strategy Session",
      template: "consultation-offer",
    },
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
    {
      day: 0,
      subject: "Your Custom Quote + Payment Options",
      template: "quote-delivery",
    },
    {
      day: 2,
      subject: "Payment Plans Available - Make It Easy",
      template: "payment-plans",
    },
    {
      day: 5,
      subject: "3 Spots Left This Month - Secure Yours",
      template: "urgency",
    },
    {
      day: 7,
      subject: "Final Reminder: Your Quote Expires Soon",
      template: "quote-expiry",
    },
  ],
};

// Value-based content for each template
const emailContent = {
  "quick-wins": {
    content: `Here are 3 quick wins you can implement today to boost your website:

1. **Add Live Chat**: Increase conversions by 30% on average
2. **Speed Optimization**: Every second faster = 7% more conversions
3. **Mobile Optimization**: 60% of traffic is mobile - are you ready?

Want us to implement these for you? Book a free consultation.`,
    cta: "Book Free Consultation",
    ctaLink: "/book-consultation",
  },
  "case-study": {
    content: `Client Success Story:

**The Challenge**: Local retailer with outdated website, 1.2% conversion rate

**Our Solution**:
• Modern responsive design
• SEO optimization
• Conversion funnel optimization
• Live chat integration

**How we'd approach yours**:
• Baseline first: agree the number that matters before building
• Fixed price for the build, agreed upfront
• Report against that baseline after launch

No invented case-study numbers — when we publish results, they'll be named, dated and measured.`,
    cta: "See How We Can Help You",
    ctaLink: "/book-consultation",
  },
  "payment-plans": {
    content: `Making Your Investment Easy:

We understand cash flow matters. That's why we offer:

💳 **0% Interest Payment Plans**
• Split into 3, 6, or 12 monthly payments
• No credit check required
• Start your project immediately

💰 **Upfront Payment Discounts**
• Pay 6 months upfront: Save 10%
• Pay 12 months upfront: Save 20%

🎯 **Custom Financing**
• Enterprise clients: Custom terms available
• Performance-based pricing options

Ready to get started?`,
    cta: "Choose Your Payment Plan",
    ctaLink: "/services",
  },
};

async function POST(request) {
  try {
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
          '{followUpSequence}',
          to_jsonb(${sequenceType}::text)
        ),
        updated_at = NOW()
      WHERE id = ${leadId}
    `;

    // In a real app, you'd integrate with an email service like SendGrid, Mailchimp, etc.
    // For now, we'll just log the sequence
    console.log(
      `Started ${sequenceType} follow-up sequence for lead ${leadId}`,
    );
    console.log(
      `Will send ${sequence.length} emails over ${sequence[sequence.length - 1].day} days`,
    );

    return Response.json({
      success: true,
      message: `Follow-up sequence started for ${lead.email}`,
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
