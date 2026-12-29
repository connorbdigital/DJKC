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
      businessSize,
      biggestChallenge,
      interestedIn = [],
    } = body;

    // Validate required fields
    if (!name || !email || !businessSize || !biggestChallenge) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Store in waitlist_entries table with additional metadata
    const result = await sql`
      INSERT INTO waitlist_entries (
        name,
        email,
        company,
        business_size,
        message,
        metadata,
        waitlist_type,
        status
      )
      VALUES (
        ${name},
        ${email},
        ${company || null},
        ${businessSize},
        ${biggestChallenge},
        ${JSON.stringify({
          interestedIn,
          source: "free_assessment_form",
          submittedAt: new Date().toISOString(),
        })},
        'free_assessment',
        'pending'
      )
      RETURNING id, email
    `;

    const lead = result[0];

    // TODO: Send automated email with assessment
    // This would integrate with your email service
    // For now, we'll just log it
    console.log("New free assessment request:", {
      leadId: lead.id,
      email: lead.email,
      businessSize,
      challenge: biggestChallenge,
      interests: interestedIn,
    });

    // TODO: Add to email automation sequence
    // Day 1: Send assessment PDF
    // Day 3: Follow-up with case study
    // Day 7: Offer free consultation
    // Day 14: Special limited-time discount

    return Response.json({
      success: true,
      message: "Assessment request received",
      leadId: lead.id,
    });
  } catch (error) {
    console.error("Error processing free assessment:", error);
    return Response.json(
      { error: "Failed to process request" },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
