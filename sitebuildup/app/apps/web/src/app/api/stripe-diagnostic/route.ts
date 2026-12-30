// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import Stripe from "stripe";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET(req) {
  // This endpoint validates the configured Stripe secret and calls the
  // Stripe API, so it must never be public. Admins still get the detailed
  // diagnostics, but no key fragments are returned or logged.
  const session = await auth();
  const denied = requireAdmin(session);
  if (denied) return denied;

  console.log("\n🔍 ========== STRIPE DIAGNOSTIC ==========");

  const key = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!key) {
    return Response.json({
      status: "❌ MISSING",
      message: "STRIPE_SECRET_KEY environment variable is not set",
      fix: "Go to Secrets tab and add STRIPE_SECRET_KEY",
    });
  }

  // Analyze the key internally; never return or log any part of it.
  const keyLength = key.length;
  const hasWhitespace = /\s/.test(key);
  const hasNewlines = /\n/.test(key);
  const isTestKey = key.startsWith("sk_test_");
  const isLiveKey = key.startsWith("sk_live_");
  const isValidFormat = isTestKey || isLiveKey;

  const issues = [];
  const warnings = [];

  // Check for issues
  if (hasWhitespace) {
    issues.push("❌ Key contains spaces - remove all whitespace");
  }
  if (hasNewlines) {
    issues.push("❌ Key contains line breaks - should be single line");
  }
  if (!isValidFormat) {
    issues.push(
      "❌ Key doesn't start with 'sk_test_' or 'sk_live_'",
    );
  }
  if (keyLength < 50) {
    issues.push(
      "❌ Key is unexpectedly short - Stripe keys are ~100+ chars",
    );
  }
  if (keyLength > 150) {
    warnings.push(
      "⚠️ Key is unusually long - it might have extra content",
    );
  }

  const result = {
    status: issues.length === 0 ? "✅ FORMAT OK" : "❌ FORMAT ISSUES",
    keyInfo: {
      type: isTestKey
        ? "🧪 TEST MODE"
        : isLiveKey
          ? "🔴 LIVE MODE"
          : "❓ UNKNOWN",
      expectedLength: "~107 characters",
    },
    issues: issues.length > 0 ? issues : undefined,
    warnings: warnings.length > 0 ? warnings : undefined,
    webhookSecretSet: webhookSecret
      ? "✅ Configured"
      : "⚠️ Not set (required for webhooks)",
  };

  // If format is OK, test the actual API
  if (issues.length === 0) {
    console.log("🔌 Testing Stripe API connection...");

    try {
      const stripe = new Stripe(key, {
        apiVersion: "2023-10-16",
      });

      // Test 1: Retrieve account/balance
      const balance = await stripe.balance.retrieve();

      // Test 2: List recent products (or try to create a test product)
      const products = await stripe.products.list({ limit: 3 });

      result.apiTest = {
        status: "✅ API KEY WORKS!",
        accountCurrency:
          balance.available?.[0]?.currency?.toUpperCase() || "GBP",
        productsCount: products.data.length,
        message: "Successfully connected to Stripe API",
        tested: [
          "✅ Account balance retrieved",
          "✅ Products list accessed",
          "✅ Authentication successful",
        ],
      };

      result.status = "✅ FULLY WORKING";
      result.ready = "🚀 Your Stripe integration is ready to use!";

      console.log("✅ Stripe API test successful!");
    } catch (apiError) {
      console.error("❌ Stripe API test failed:", {
        type: apiError.type,
        code: apiError.code,
        message: apiError.message,
      });

      result.apiTest = {
        status: "❌ API KEY INVALID",
        error: apiError.message,
        type: apiError.type,
        code: apiError.code,
        message:
          apiError.type === "StripeAuthenticationError"
            ? "The key is properly formatted but rejected by Stripe - it may be revoked or invalid"
            : "API error occurred - see details below",
      };

      result.status = "⚠️ FORMAT OK BUT API FAILED";

      if (apiError.type === "StripeAuthenticationError") {
        result.fix = [
          "The key format is correct but Stripe rejected it.",
          "This usually means the key was revoked, deleted, or copied incorrectly.",
          "",
          "To fix:",
          "1. Go to https://dashboard.stripe.com/apikeys",
          `2. Toggle to '${isTestKey ? "Test" : "Live"}' mode (top right)`,
          "3. Click 'Create secret key' to generate a NEW key",
          "4. Copy the ENTIRE key carefully",
          "5. Update STRIPE_SECRET_KEY in Anything Secrets",
          "6. Wait 30 seconds and test again",
        ];
      }
    }
  } else {
    result.nextStep = "Fix the format issues above, then test again";
    result.howToFix = [
      "1. Go to https://dashboard.stripe.com/apikeys",
      "2. Toggle to 'Test mode' (top right)",
      "3. Click 'Reveal test key' under 'Secret key'",
      "4. Copy the ENTIRE key (should be ~107 chars)",
      "5. In Anything: Secrets tab → STRIPE_SECRET_KEY → Paste",
      "6. Wait 30 seconds for reload",
      "7. Test again at /test-stripe or /api/stripe-diagnostic",
    ];
  }

  console.log("Stripe diagnostic completed:", result.status);
  console.log("========================================\n");

  return Response.json(result, { status: 200 });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
