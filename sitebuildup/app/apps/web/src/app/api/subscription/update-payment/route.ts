// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import Stripe from "stripe";

/* Lazy, on purpose: constructing Stripe with no key throws, and Next imports
   every route module while collecting page data — so a module-scope client makes
   the build fail wherever STRIPE_SECRET_KEY is unset (every preview). Built on
   first use instead; a request without the key gets the clear error below. */
let stripeClient: Stripe | undefined;
function getStripe(): Stripe {
  if (!stripeClient) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error(
        "STRIPE_SECRET_KEY is not set — see .env.example. Set it in the host's environment.",
      );
    }
    stripeClient = new Stripe(apiKey);
  }
  return stripeClient;
}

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
    const portalSession = await getStripe().billingPortal.sessions.create({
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
