// @ts-nocheck
import { capturePayPalOrder } from "@/lib/paypal";
import { ZERO_DECIMAL_CURRENCIES } from "@/lib/currency";
import sql from "@/app/api/utils/sql";

// Captures a PayPal order after the buyer approves it and PayPal returns
// them to /bundle-builder?paypal=success&token=<orderID>, then records the
// sale in the same payment_records ledger the Stripe webhook writes to, so
// PayPal sales show up in admin alongside card sales.
//
// Recording is best-effort and non-fatal: the buyer has already paid by the
// time capture runs, so a database problem must never turn a completed
// payment into an error on screen. Failures are logged and reported back as
// recorded: false. The PayPal order id is stored in stripe_session_id with a
// "paypal:" prefix - that column is the ledger's unique payment reference
// (Stripe cs_ ids and PayPal order ids can never collide), and the real
// provider, capture id and payer live in metadata.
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
    const completed = data.status === "COMPLETED";
    let recorded = false;
    if (completed) {
      try {
        recorded = await recordPayPalSale(data, body);
      } catch (recordErr) {
        console.error(
          "PayPal sale recording failed (non-fatal):",
          recordErr?.message || recordErr,
        );
      }
    }
    return Response.json({
      success: completed,
      status: data.status,
      id: data.id,
      payerEmail: data.payer?.email_address || null,
      recorded,
    });
  } catch (error) {
    console.error("PayPal capture failed:", error?.message || error);
    return Response.json(
      { success: false, error: error?.message || "PayPal capture failed" },
      { status: 500 },
    );
  }
}

async function recordPayPalSale(data, body) {
  const payerEmail = data.payer?.email_address || body.email || null;
  if (!payerEmail) {
    // payment_records rows belong to a user; without an email there is
    // nobody to attach the sale to (same rule as the Stripe guest flow).
    console.warn("PayPal capture completed without a payer email; sale not recorded:", data.id);
    return false;
  }

  const unit = data.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  const amountValue = capture?.amount?.value;
  const currencyCode = (capture?.amount?.currency_code || "GBP").toUpperCase();
  const amountMinor =
    amountValue == null
      ? null
      : Math.round(
          parseFloat(amountValue) *
            (ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 1 : 100),
        );

  const payerName =
    [data.payer?.name?.given_name, data.payer?.name?.surname]
      .filter(Boolean)
      .join(" ") || body.name || "";

  // Find or create the buyer, mirroring the Stripe guest-checkout flow.
  const [existingUser] = await sql`
    SELECT id FROM auth_users WHERE email = ${payerEmail}
  `;
  let userId;
  if (existingUser) {
    userId = existingUser.id;
  } else {
    const [newUser] = await sql`
      INSERT INTO auth_users (email, name, subscription_status, last_check_subscription_status_at)
      VALUES (${payerEmail}, ${payerName}, 'active', NOW())
      RETURNING id
    `;
    userId = newUser.id;
    await sql`
      INSERT INTO auth_accounts ("userId", type, provider, "providerAccountId")
      VALUES (${userId}, 'oauth', 'paypal', ${data.payer?.payer_id || data.id})
    `;
  }

  const metadata = {
    provider: "paypal",
    paypalOrderId: data.id,
    captureId: capture?.id || null,
    captureStatus: capture?.status || null,
    payerEmail,
    payerId: data.payer?.payer_id || null,
    description: unit?.description || body.description || "SiteBuildUp services",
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
      ${`paypal:${data.id}`},
      ${data.payer?.payer_id || null},
      ${amountMinor},
      ${currencyCode.toLowerCase()},
      'completed',
      ${metadata.description},
      'paypal',
      'paypal',
      ${JSON.stringify(metadata)},
      NOW()
    )
    ON CONFLICT (stripe_session_id) DO UPDATE SET
      status = 'completed',
      updated_at = NOW()
  `;
  return true;
}
