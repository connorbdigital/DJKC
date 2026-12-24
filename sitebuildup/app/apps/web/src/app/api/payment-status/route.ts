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
    const { sessionId } = await request.json();

    if (!sessionId) {
      return Response.json({ error: "Session ID required" }, { status: 400 });
    }

    // Retrieve the checkout session from Stripe
    const checkoutSession = await getStripe().checkout.sessions.retrieve(sessionId);

    if (!checkoutSession) {
      return Response.json({ error: "Session not found" }, { status: 404 });
    }

    const session = await auth();

    // Check if payment was successful
    if (checkoutSession.payment_status === "paid") {
      let userId = null;

      // Handle guest payment - create user account if needed
      if (
        checkoutSession.metadata?.isGuest === "true" &&
        checkoutSession.metadata?.guestEmail
      ) {
        const guestEmail = checkoutSession.metadata.guestEmail;
        const guestName = checkoutSession.metadata.guestName || "";

        // Check if user already exists
        const [existingUser] = await sql`
          SELECT id, stripe_id FROM auth_users 
          WHERE email = ${guestEmail}
        `;

        if (existingUser) {
          userId = existingUser.id;

          // Update existing user's Stripe customer ID if needed
          if (!existingUser.stripe_id) {
            await sql`
              UPDATE auth_users 
              SET stripe_id = ${checkoutSession.customer}
              WHERE id = ${userId}
            `;
          }
        } else {
          // Create new user account for guest
          const [newUser] = await sql`
            INSERT INTO auth_users (email, name, stripe_id, subscription_status, last_check_subscription_status_at)
            VALUES (${guestEmail}, ${guestName}, ${checkoutSession.customer}, 'active', NOW())
            RETURNING id
          `;
          userId = newUser.id;

          // Create auth account record for password-less login initially
          await sql`
            INSERT INTO auth_accounts (user_id, type, provider, provider_account_id)
            VALUES (${userId}, 'oauth', 'stripe', ${checkoutSession.customer})
          `;
        }
      }
      // Handle authenticated user payment
      else if (session?.user?.email) {
        userId = session.user.id;

        // Update user's payment status in database
        await sql`
          UPDATE auth_users 
          SET subscription_status = 'active',
              last_check_subscription_status_at = NOW(),
              stripe_id = ${checkoutSession.customer}
          WHERE id = ${userId}
        `;
      } else {
        return Response.json(
          { error: "Unable to identify user" },
          { status: 400 },
        );
      }

      // Create payment record for tracking
      await sql`
        INSERT INTO payment_records (
          user_id, 
          stripe_session_id, 
          stripe_customer_id,
          amount, 
          currency,
          status, 
          service_name, 
          product_id,
          payment_method,
          created_at
        ) VALUES (
          ${userId}, 
          ${sessionId}, 
          ${checkoutSession.customer},
          ${checkoutSession.amount_total}, 
          ${checkoutSession.currency || "gbp"},
          'completed', 
          ${checkoutSession.metadata?.serviceName || "Unknown Service"}, 
          ${checkoutSession.metadata?.product || "unknown"},
          ${checkoutSession.payment_method_types?.[0] || "card"},
          NOW()
        )
        ON CONFLICT (stripe_session_id) DO NOTHING
      `;

      return Response.json({
        status: "paid",
        service: checkoutSession.metadata?.serviceName,
        amount: checkoutSession.amount_total,
        currency: checkoutSession.currency,
        userId: userId,
        isNewUser: checkoutSession.metadata?.isGuest === "true",
      });
    }

    return Response.json({
      status: checkoutSession.payment_status,
      service: checkoutSession.metadata?.serviceName,
    });
  } catch (error) {
    console.error("Payment status check error:", error);
    return Response.json(
      { error: "Failed to check payment status" },
      { status: 500 },
    );
  }
};

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
