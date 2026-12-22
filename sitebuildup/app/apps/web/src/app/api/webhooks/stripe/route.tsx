// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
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
  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET environment variable");
    return new Response("Webhook secret not configured", { status: 500 });
  }

  let event;

  try {
    const body = await request.text();
    event = getStripe().webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error(`Webhook signature verification failed:`, err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object);
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response("Success", { status: 200 });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return new Response("Webhook processing failed", { status: 500 });
  }
};

async function handleCheckoutSessionCompleted(session) {
  console.log("Processing checkout session completed:", session.id);

  let userId = null;

  // Handle guest checkout - create user if needed
  if (session.metadata?.isGuest === "true" && session.metadata?.guestEmail) {
    const guestEmail = session.metadata.guestEmail;
    const guestName = session.metadata.guestName || "";

    // Check if user already exists
    const [existingUser] = await sql`
      SELECT id, stripe_id FROM auth_users 
      WHERE email = ${guestEmail}
    `;

    if (existingUser) {
      userId = existingUser.id;

      // Update existing user's Stripe customer ID if needed
      if (!existingUser.stripe_id && session.customer) {
        await sql`
          UPDATE auth_users 
          SET stripe_id = ${session.customer}
          WHERE id = ${userId}
        `;
      }
    } else {
      // Create new user account
      const [newUser] = await sql`
        INSERT INTO auth_users (email, name, stripe_id, subscription_status, last_check_subscription_status_at)
        VALUES (${guestEmail}, ${guestName}, ${session.customer}, 'active', NOW())
        RETURNING id
      `;
      userId = newUser.id;

      // Create auth account record
      await sql`
        INSERT INTO auth_accounts ("userId", type, provider, "providerAccountId")
        VALUES (${userId}, 'oauth', 'stripe', ${session.customer})
      `;
    }
  } else if (session.metadata?.userId) {
    userId = parseInt(session.metadata.userId);

    // Update authenticated user
    await sql`
      UPDATE auth_users 
      SET subscription_status = 'active',
          last_check_subscription_status_at = NOW(),
          stripe_id = COALESCE(stripe_id, ${session.customer})
      WHERE id = ${userId}
    `;
  }

  if (!userId) {
    console.error("Unable to identify user for session:", session.id);
    return;
  }

  // Record payment
  const metadata = {
    sessionId: session.id,
    paymentMode: session.metadata?.paymentMode || "one-time",
    isCartCheckout: session.metadata?.isCartCheckout === "true",
    itemCount: parseInt(session.metadata?.itemCount || "1"),
    subtotal: parseFloat(session.metadata?.subtotal || "0"),
    totalDiscount: parseFloat(session.metadata?.totalDiscount || "0"),
    finalTotal: parseFloat(session.metadata?.finalTotal || "0"),
  };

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
      metadata,
      created_at
    ) VALUES (
      ${userId}, 
      ${session.id}, 
      ${session.customer},
      ${session.amount_total}, 
      ${session.currency || "gbp"},
      'completed', 
      ${session.metadata?.serviceName || "Digital Service"}, 
      ${session.metadata?.product || "unknown"},
      'card',
      ${JSON.stringify(metadata)},
      NOW()
    )
    ON CONFLICT (stripe_session_id) DO UPDATE SET
      status = 'completed',
      updated_at = NOW()
  `;

  // Send payment confirmation email via Resend
  const customerEmail =
    session.customer_details?.email || session.metadata?.guestEmail;
  const customerName =
    session.customer_details?.name ||
    session.metadata?.guestName ||
    "Valued Customer";
  const serviceName = session.metadata?.serviceName || "Digital Service";
  const amountPaid = ((session.amount_total || 0) / 100).toFixed(2);

  if (customerEmail && process.env.RESEND_API_KEY) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Pro Web Services <hello@sitebuildup.co.uk>",
          to: [customerEmail],
          subject: `Payment Confirmed — ${serviceName} 🎉`,
          html: `
            <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #050510; color: white; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #9333EA, #4F46E5); padding: 40px; text-align: center;">
                <h1 style="margin: 0; font-size: 28px; font-weight: 900;">Payment Confirmed! 🎉</h1>
                <p style="margin: 12px 0 0; opacity: 0.9;">Your order has been received and we're getting started</p>
              </div>
              <div style="padding: 40px;">
                <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">Hi ${customerName},</p>
                <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                  Thank you for your payment! We've received your order and will be in touch within 24 hours to get started.
                </p>
                <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 24px; margin: 24px 0;">
                  <h3 style="margin: 0 0 16px; color: white;">Order Summary</h3>
                  <p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Service:</strong> ${serviceName}</p>
                  <p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Amount Paid:</strong> £${amountPaid}</p>
                  <p style="margin: 6px 0; color: rgba(255,255,255,0.7);"><strong style="color:white;">Order ID:</strong> ${session.id}</p>
                </div>
                <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.85);">
                  Our team will reach out to schedule your kickoff call and gather any additional details needed to begin your project.
                </p>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="https://sitebuildup.co.uk/client-portal" style="background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">
                    View Your Client Portal →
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
      console.log("Payment confirmation email sent to:", customerEmail);
    } catch (emailErr) {
      console.error(
        "Payment confirmation email failed (non-fatal):",
        emailErr.message,
      );
    }
  }

  console.log(
    "Payment record created for user:",
    userId,
    "session:",
    session.id,
  );

  // ── Invoice automation: auto-generate invoice after successful payment ──
  try {
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-8)}`;
    const lineItems = [
      {
        name: serviceName,
        description: `Paid via Stripe — Order ${session.id.slice(-12)}`,
        quantity: 1,
        price: amountPaid,
      },
    ];
    await sql`
      INSERT INTO invoices (
        invoice_number, client_name, client_email, invoice_date, due_date,
        subtotal, tax, total_amount, status, items, notes, created_at, updated_at
      ) VALUES (
        ${invoiceNumber},
        ${customerName},
        ${customerEmail || "unknown@sitebuildup.co.uk"},
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '30 days',
        ${amountPaid}, 0, ${amountPaid},
        'paid',
        ${JSON.stringify(lineItems)}::jsonb,
        ${`Auto-generated from Stripe payment ${session.id}`},
        NOW(), NOW()
      )
      ON CONFLICT (invoice_number) DO NOTHING
    `;
    console.log("Invoice auto-generated:", invoiceNumber);
  } catch (invErr) {
    console.error(
      "Invoice auto-generation failed (non-fatal):",
      invErr.message,
    );
  }

  // ── Post-payment onboarding drip email ──
  if (customerEmail) {
    try {
      await fetch("https://sitebuildup.co.uk/api/email-drip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "postpayment",
          email: customerEmail,
          name: customerName,
          service: serviceName,
        }),
      });
    } catch (dripErr) {
      console.error("Post-payment drip failed (non-fatal):", dripErr.message);
    }
  }
}

async function handlePaymentIntentSucceeded(paymentIntent) {
  console.log("Payment intent succeeded:", paymentIntent.id);

  // Update payment record status - match by stripe_session_id stored in metadata
  // checkout.session.completed is the primary handler; this is a fallback
  try {
    await sql`
      UPDATE payment_records 
      SET status = 'completed', updated_at = NOW()
      WHERE stripe_session_id IN (
        SELECT stripe_session_id FROM payment_records 
        WHERE metadata->>'sessionId' IS NOT NULL
        AND status != 'completed'
        AND stripe_customer_id = ${paymentIntent.customer || null}
      )
      AND status != 'completed'
    `;
  } catch (err) {
    console.error(
      "Error updating payment record on payment_intent.succeeded:",
      err.message,
    );
  }
}

async function handleSubscriptionUpdated(subscription) {
  console.log("Subscription updated:", subscription.id);

  const customerId = subscription.customer;
  const status = subscription.status;

  // Update user subscription status
  await sql`
    UPDATE auth_users 
    SET subscription_status = ${status},
        last_check_subscription_status_at = NOW()
    WHERE stripe_id = ${customerId}
  `;
}

async function handleSubscriptionDeleted(subscription) {
  console.log("Subscription deleted:", subscription.id);

  const customerId = subscription.customer;

  // Update user subscription status
  await sql`
    UPDATE auth_users 
    SET subscription_status = 'canceled',
        last_check_subscription_status_at = NOW()
    WHERE stripe_id = ${customerId}
  `;
}

async function handleInvoicePaymentSucceeded(invoice) {
  console.log("Invoice payment succeeded:", invoice.id);

  const customerId = invoice.customer;

  // Record recurring payment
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
      metadata,
      created_at
    ) 
    SELECT 
      u.id,
      ${invoice.id},
      ${customerId},
      ${invoice.amount_paid},
      ${invoice.currency},
      'completed',
      'Subscription Payment',
      'subscription',
      'card',
      ${JSON.stringify({ invoiceId: invoice.id, subscriptionId: invoice.subscription })},
      NOW()
    FROM auth_users u
    WHERE u.stripe_id = ${customerId}
    ON CONFLICT (stripe_session_id) DO NOTHING
  `;

  // Update subscription status
  await sql`
    UPDATE auth_users 
    SET subscription_status = 'active',
        last_check_subscription_status_at = NOW()
    WHERE stripe_id = ${customerId}
  `;
}

async function handleInvoicePaymentFailed(invoice) {
  console.log("Invoice payment failed:", invoice.id);

  const customerId = invoice.customer;

  // Update subscription status
  await sql`
    UPDATE auth_users 
    SET subscription_status = 'past_due',
        last_check_subscription_status_at = NOW()
    WHERE stripe_id = ${customerId}
  `;
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
