// @ts-nocheck
// PayPal Orders v2 client (server-side only).
//
// Built lazily like the Stripe client: nothing here runs at import, so the
// site builds and serves with no PayPal env set. Set PAYPAL_CLIENT_ID and
// PAYPAL_CLIENT_SECRET (developer.paypal.com -> your app) and it works;
// PAYPAL_BASE_URL points at the sandbox until you flip it to live
// (https://api-m.paypal.com).

function payPalBaseUrl() {
  return (
    process.env.PAYPAL_BASE_URL ||
    (process.env.PAYPAL_MODE === "live"
      ? "https://api-m.paypal.com"
      : "https://api-m.sandbox.paypal.com")
  );
}

let tokenCache: { token: string; expiresAt: number } | null = null;

export async function getPayPalAccessToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30000) {
    return tokenCache.token;
  }
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      "PayPal is not configured: set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in the server environment.",
    );
  }
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(`${payPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    throw new Error(`PayPal token request failed (${res.status})`);
  }
  const data = await res.json();
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 32400) * 1000,
  };
  return tokenCache.token;
}

export async function createPayPalOrder({ value, currencyCode, description, returnUrl, cancelUrl }) {
  const token = await getPayPalAccessToken();
  const res = await fetch(`${payPalBaseUrl()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      application_context: {
        return_url: returnUrl,
        cancel_url: cancelUrl,
        brand_name: "SiteBuildUp",
        user_action: "PAY_NOW",
      },
      purchase_units: [
        {
          description: description || "SiteBuildUp services",
          amount: { currency_code: currencyCode, value },
        },
      ],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `PayPal order creation failed (${res.status})`);
  }
  return data;
}

export async function capturePayPalOrder(orderID) {
  const token = await getPayPalAccessToken();
  const res = await fetch(
    `${payPalBaseUrl()}/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `PayPal capture failed (${res.status})`);
  }
  return data;
}
