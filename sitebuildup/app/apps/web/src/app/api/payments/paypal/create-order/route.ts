// @ts-nocheck
import { createPayPalOrder } from "@/lib/paypal";
import {
  normalizeCurrencyCode,
  convertFromGBP,
  ZERO_DECIMAL_CURRENCIES,
} from "@/lib/currency";

// Creates a PayPal order for a GBP-canonical amount, charged in the
// visitor's currency. Amounts arrive as GBP numbers (the price list);
// conversion uses the same table the display and Stripe checkout use.
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const amount = Number(body.amount);
    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return Response.json(
        { success: false, error: "Valid amount is required", code: "INVALID_AMOUNT" },
        { status: 400 },
      );
    }
    const currencyCode = normalizeCurrencyCode(body.currency) || "GBP";
    const converted = convertFromGBP(amount, currencyCode);
    const value = converted.toFixed(ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 0 : 2);

    const origin =
      process.env.PAYPAL_RETURN_ORIGIN ||
      process.env.APP_URL ||
      new URL(req.url).origin;

    const order = await createPayPalOrder({
      value,
      currencyCode,
      description: body.description || "SiteBuildUp services",
      returnUrl: `${origin}/bundle-builder?paypal=success`,
      cancelUrl: `${origin}/bundle-builder?paypal=cancelled`,
    });

    const approveUrl =
      order.links?.find((link) => link.rel === "approve")?.href || null;
    if (!order.id || !approveUrl) {
      throw new Error("PayPal did not return an approval link");
    }
    return Response.json({
      success: true,
      id: order.id,
      approveUrl,
      currency: currencyCode,
      value,
    });
  } catch (error) {
    console.error("PayPal create-order failed:", error?.message || error);
    return Response.json(
      { success: false, error: error?.message || "PayPal checkout failed to start" },
      { status: 500 },
    );
  }
}
