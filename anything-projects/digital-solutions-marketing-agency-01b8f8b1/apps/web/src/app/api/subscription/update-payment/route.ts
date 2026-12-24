// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const POST = async (request) => {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's Stripe customer ID
    const [user] = await sql`
      SELECT stripe_id, email FROM auth_users 
      WHERE id = ${userId}
    `;

    if (!user?.stripe_id) {
      return Response.json({ error: "No payment account found" }, { status: 404 });
    }

    // Create a customer portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripe_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/subscription`,
    });

    return Response.json({
      url: portalSession.url
    });

  } catch (error) {
    console.error('Update payment method error:', error);
    return Response.json(
      { error: "Failed to create payment update session" },
      { status: 500 }
    );
  }
};
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
