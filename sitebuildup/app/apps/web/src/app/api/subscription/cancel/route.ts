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

    const { subscriptionId } = await request.json();

    if (!subscriptionId) {
      return Response.json({ error: "Subscription ID required" }, { status: 400 });
    }

    const userId = session.user.id;

    // Get user's Stripe customer ID to verify ownership
    const [user] = await sql`
      SELECT stripe_id FROM auth_users 
      WHERE id = ${userId}
    `;

    if (!user?.stripe_id) {
      return Response.json({ error: "No payment account found" }, { status: 404 });
    }

    // Verify subscription belongs to user
    const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
    
    if (subscription.customer !== user.stripe_id) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Cancel the subscription at the end of the current period
    const canceledSubscription = await getStripe().subscriptions.update(subscriptionId, {
      cancel_at_period_end: true
    });

    // Update user subscription status
    await sql`
      UPDATE auth_users 
      SET subscription_status = 'canceling',
          last_check_subscription_status_at = NOW()
      WHERE id = ${userId}
    `;

    return Response.json({
      success: true,
      subscription: {
        id: canceledSubscription.id,
        status: canceledSubscription.status,
        cancel_at_period_end: canceledSubscription.cancel_at_period_end,
        current_period_end: new Date(canceledSubscription.current_period_end * 1000).toISOString()
      }
    });

  } catch (error) {
    console.error('Subscription cancellation error:', error);
    return Response.json(
      { error: "Failed to cancel subscription" },
      { status: 500 }
    );
  }
};
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
