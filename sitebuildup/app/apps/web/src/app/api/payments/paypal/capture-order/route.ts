// @ts-nocheck
import { capturePayPalOrder } from "@/lib/paypal";

// Captures a PayPal order after the buyer approves it and PayPal returns
// them to /bundle-builder?paypal=success&token=<orderID>.
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const orderID = body.orderID || body.token;
    if (!orderID) {
      return Response.json(
        { success: false, error: "orderID is required", code: "MISSING_ORDER_ID" },
        { status: 400 },
      );
    }
    const data = await capturePayPalOrder(orderID);
    return Response.json({
      success: data.status === "COMPLETED",
      status: data.status,
      id: data.id,
      payerEmail: data.payer?.email_address || null,
    });
  } catch (error) {
    console.error("PayPal capture failed:", error?.message || error);
    return Response.json(
      { success: false, error: error?.message || "PayPal capture failed" },
      { status: 500 },
    );
  }
}
