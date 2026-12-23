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

const GET = async () => {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's Stripe customer ID
    const [user] = await sql`
      SELECT stripe_id, subscription_status FROM auth_users 
      WHERE id = ${userId}
    `;

    if (!user || !user.stripe_id) {
      return Response.json({ 
        subscriptions: [], 
        paymentHistory: [] 
      });
    }

    // Fetch Stripe subscriptions
    let stripeSubscriptions = [];
    try {
      const subscriptions = await getStripe().subscriptions.list({
        customer: user.stripe_id,
        limit: 100,
        expand: ['data.items.data.price.product']
      });
      stripeSubscriptions = subscriptions.data;
    } catch (error) {
      console.error('Error fetching Stripe subscriptions:', error);
    }

    // Transform Stripe subscriptions
    const formattedSubscriptions = stripeSubscriptions.map(sub => ({
      id: sub.id,
      stripe_subscription_id: sub.id,
      service_name: sub.items.data[0]?.price?.product?.name || 'Unknown Service',
      status: sub.status,
      amount: sub.items.data[0]?.price?.unit_amount || 0,
      currency: sub.items.data[0]?.price?.currency || 'gbp',
      interval: sub.items.data[0]?.price?.recurring?.interval || 'month',
      current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
      current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
      next_billing_date: new Date(sub.current_period_end * 1000).toISOString(),
      created_at: new Date(sub.created * 1000).toISOString(),
      cancel_at_period_end: sub.cancel_at_period_end
    }));

    // Get payment history from database
    const paymentHistory = await sql`
      SELECT 
        stripe_session_id,
        service_name,
        amount,
        currency,
        status,
        payment_method,
        created_at,
        metadata
      FROM payment_records 
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 50
    `;

    return Response.json({
      subscriptions: formattedSubscriptions,
      paymentHistory: paymentHistory || []
    });

  } catch (error) {
    console.error('Subscription details error:', error);
    return Response.json(
      { error: "Failed to fetch subscription details" },
      { status: 500 }
    );
  }
};
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
