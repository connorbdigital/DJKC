// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import Stripe from "stripe";
import { auth } from "@/auth";
import { normalizeCurrencyCode, toMinorUnits } from "@/lib/currency";

// Initialize Stripe with error checking
let stripe;
try {
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error(
      "❌ CRITICAL: STRIPE_SECRET_KEY environment variable is not set!",
    );
    throw new Error("Stripe configuration missing");
  }
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2023-10-16",
  });
  console.log("✅ Stripe initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize Stripe:", error.message);
}

async function POST(req) {
  try {
    // Parse request body
    const body = await req.json();

    // Extract data with fallbacks
    const {
      serviceName,
      price,
      guestEmail,
      guestName,
      description,
      features,
      timeline,
      metadata,
      product,
      tier,
      currency: requestedCurrency,
    } = body;

    // Validate Stripe is initialized
    if (!stripe) {
      console.error("❌ Stripe not initialized");
      return Response.json(
        {
          success: false,
          error: "Payment system not configured. Please contact support.",
          code: "STRIPE_NOT_CONFIGURED",
        },
        { status: 500 },
      );
    }

    // Validate required fields
    if (!serviceName || serviceName.trim() === "") {
      console.error("❌ Missing serviceName");
      return Response.json(
        {
          success: false,
          error: "Service name is required",
          code: "MISSING_SERVICE_NAME",
        },
        { status: 400 },
      );
    }

    if (!price || typeof price !== "number" || price <= 0) {
      console.error("❌ Invalid price:", price);
      return Response.json(
        {
          success: false,
          error: "Valid price is required (must be a positive number)",
          code: "INVALID_PRICE",
          receivedPrice: price,
        },
        { status: 400 },
      );
    }

    // Price arrives in GBP (canonical). Charge in the visitor's currency
    // when one is supplied, converted with the shared indicative rates.
    const chargeCurrency = normalizeCurrencyCode(requestedCurrency) || "GBP";
    const priceInPence = toMinorUnits(price, chargeCurrency);
    if (priceInPence < 50) {
      console.error("❌ Price too low:", priceInPence, "pence");
      return Response.json(
        {
          success: false,
          error: "Price is below the minimum charge amount",
          code: "PRICE_TOO_LOW",
          minimumMinorUnits: 50,
          receivedPrice: price,
        },
        { status: 400 },
      );
    }

    // Get app URL
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      "https://www.sitebuildup.co.uk";

    // Build product description
    const productDescription =
      description ||
      `Professional ${serviceName} service` +
        (timeline ? ` - ${timeline}` : "");

    // Create line items
    const lineItems = [
      {
        price_data: {
          currency: chargeCurrency.toLowerCase(),
          product_data: {
            name: serviceName,
            description: productDescription,
            metadata: {
              tier: tier || "standard",
              timeline: timeline || "Standard delivery",
              ...(metadata || {}),
            },
          },
          unit_amount: priceInPence,
        },
        quantity: 1,
      },
    ];

    // Get authenticated user if available
    const session = await auth();
    const userId = session?.user?.id || null;

    // Build checkout session configuration
    const sessionConfig = {
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${appUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${appUrl}/services?cancelled=true`,
      metadata: {
        serviceName: serviceName,
        price: price.toString(),
        tier: tier || "standard",
        timeline: timeline || "Standard delivery",
        product: product || serviceName,
        // User identification for webhook processing
        ...(userId
          ? { userId: userId.toString() }
          : {
              isGuest: "true",
              guestEmail: (guestEmail || "").trim(),
              guestName: (guestName || "").trim(),
            }),
        ...(metadata || {}),
      },
      billing_address_collection: "required",
      phone_number_collection: {
        enabled: true,
      },
    };

    // Add customer email if provided (guest) or from session
    const customerEmail = guestEmail?.trim() || session?.user?.email;
    if (customerEmail) {
      sessionConfig.customer_email = customerEmail;
    }

    // Create checkout session. The session config contains customer PII
    // (email, name) and must never be logged.
    const stripeSession = await stripe.checkout.sessions.create(sessionConfig);

    console.log("✅ Stripe checkout session created:", {
      sessionId: stripeSession.id,
      amount: stripeSession.amount_total,
      currency: stripeSession.currency,
      hasCustomer: !!stripeSession.customer_email,
    });

    return Response.json({
      success: true,
      url: stripeSession.url,
      sessionId: stripeSession.id,
      amount: (stripeSession.amount_total || 0) / 100,
      currency: (stripeSession.currency || "gbp").toUpperCase(),
    });
  } catch (error) {
    console.error("❌ Checkout session creation failed:", {
      type: error.type,
      code: error.code,
      message: error.message,
    });

    // Determine error type and return appropriate response
    let errorMessage = "Failed to create checkout session";
    let errorCode = "CHECKOUT_FAILED";

    if (error.type === "StripeInvalidRequestError") {
      errorMessage = "Invalid payment request";
      errorCode = "INVALID_REQUEST";
    } else if (error.type === "StripeAuthenticationError") {
      errorMessage = "Payment authentication failed";
      errorCode = "AUTH_FAILED";
    } else if (error.code === "amount_too_small") {
      errorMessage = "Amount too small - minimum is £0.50";
      errorCode = "AMOUNT_TOO_SMALL";
    }

    return Response.json(
      {
        success: false,
        error: errorMessage,
        code: errorCode,
        details: error.message,
        type: error.type,
        stripeCode: error.code,
        help: "Please check your payment details and try again. If the problem persists, contact support.",
      },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
