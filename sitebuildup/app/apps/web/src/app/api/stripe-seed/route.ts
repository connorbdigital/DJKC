// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
/**
 * POST /api/stripe-seed
 *
 * Automatically creates all products and prices in your Stripe dashboard
 * from the masterServices data file.
 *
 * Call this once after setting your STRIPE_SECRET_KEY.
 * It is idempotent — if a product already exists (matched by metadata.service_id
 * + metadata.tier_name), it will be skipped.
 *
 * Returns:
 *   { created: [...], skipped: [...], errors: [...] }
 */

import { masterServices } from "@/data/masterServices";

const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY;

async function stripeRequest(path, method = "GET", body = null) {
  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
  };
  if (body) {
    opts.body = new URLSearchParams(body).toString();
  }
  const res = await exportFetch(`https://api.stripe.com/v1${path}`, opts);
  return res.json();
}

function encodeParams(obj, prefix = "") {
  const parts = [];
  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}[${key}]` : key;
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      parts.push(...encodeParams(val, fullKey).split("&"));
    } else if (Array.isArray(val)) {
      val.forEach((v, i) =>
        parts.push(`${fullKey}[${i}]=${encodeURIComponent(v)}`),
      );
    } else {
      parts.push(`${fullKey}=${encodeURIComponent(val)}`);
    }
  }
  return parts.join("&");
}

async function POST(req) {
  if (!STRIPE_SECRET) {
    return Response.json(
      { error: "STRIPE_SECRET_KEY is not set" },
      { status: 500 },
    );
  }

  // Check for admin secret header to prevent accidental public calls.
  // ADMIN_SECRET has no default: a hardcoded fallback would let anyone who
  // read the source call this endpoint against a live Stripe account.
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return Response.json(
      { error: "ADMIN_SECRET is not set. Stripe seeding is disabled." },
      { status: 503 },
    );
  }
  const authHeader = req.headers.get("x-admin-secret");
  if (!authHeader || authHeader !== adminSecret) {
    return Response.json(
      { error: "Unauthorized. Pass x-admin-secret header." },
      { status: 401 },
    );
  }

  const created = [];
  const skipped = [];
  const errors = [];

  for (const service of masterServices) {
    for (const tier of service.tiers) {
      const serviceId = service.id;
      const tierName = tier.name;
      const isRecurring = ["month", "/month"].some((s) =>
        (tier.period || "").toLowerCase().includes(s),
      );

      try {
        // 1) Search for existing product by metadata
        const searchRes = await stripeRequest(
          `/products/search?query=metadata%5B%27service_id%27%5D%3A%22${encodeURIComponent(serviceId)}%22+AND+metadata%5B%27tier_name%27%5D%3A%22${encodeURIComponent(tierName)}%22&limit=1`,
        );

        if (searchRes.data && searchRes.data.length > 0) {
          const existing = searchRes.data[0];
          skipped.push({
            service: service.title,
            tier: tierName,
            productId: existing.id,
          });
          continue;
        }

        // 2) Create the product
        const productParams = {
          name: `${service.title} — ${tierName}`,
          description: tier.description || service.description || "",
          "metadata[service_id]": serviceId,
          "metadata[tier_name]": tierName,
          "metadata[category]": service.category || "",
          "metadata[timeline]": tier.timeline || "",
          "metadata[period]": tier.period || "one-time",
        };

        const product = await stripeRequest("/products", "POST", productParams);

        if (product.error) {
          errors.push({
            service: service.title,
            tier: tierName,
            error: product.error.message,
          });
          continue;
        }

        // 3) Create the price
        const priceInPence = Math.round(tier.price * 100);

        const priceBody = {
          product: product.id,
          currency: "gbp",
          unit_amount: String(priceInPence),
          "metadata[service_id]": serviceId,
          "metadata[tier_name]": tierName,
        };

        if (isRecurring) {
          priceBody["recurring[interval]"] = "month";
        }

        const price = await stripeRequest("/prices", "POST", priceBody);

        if (price.error) {
          errors.push({
            service: service.title,
            tier: tierName,
            error: price.error.message,
          });
          continue;
        }

        created.push({
          service: service.title,
          tier: tierName,
          price: tier.priceDisplay || `£${tier.price}`,
          productId: product.id,
          priceId: price.id,
          type: isRecurring ? "recurring/month" : "one-time",
        });
      } catch (err) {
        errors.push({
          service: service.title,
          tier: tierName,
          error: err.message,
        });
      }
    }
  }

  return Response.json(
    {
      summary: {
        created: created.length,
        skipped: skipped.length,
        errors: errors.length,
      },
      created,
      skipped,
      errors,
    },
    { status: 200 },
  );
}

async function GET(req) {
  if (!STRIPE_SECRET) {
    return Response.json(
      { error: "STRIPE_SECRET_KEY is not set" },
      { status: 500 },
    );
  }

  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return Response.json(
      { error: "ADMIN_SECRET is not set. Stripe seeding is disabled." },
      { status: 503 },
    );
  }
  const authHeader = req.headers.get("x-admin-secret");
  if (!authHeader || authHeader !== adminSecret) {
    return Response.json(
      { error: "Unauthorized. Pass x-admin-secret header." },
      { status: 401 },
    );
  }

  const products = await stripeRequest("/products?limit=100&active=true");
  const prices = await stripeRequest("/prices?limit=100&active=true");

  const combined = (products.data || []).map((p) => {
    const productPrices = (prices.data || []).filter(
      (pr) => pr.product === p.id,
    );
    return {
      productId: p.id,
      name: p.name,
      serviceId: p.metadata?.service_id,
      tierName: p.metadata?.tier_name,
      prices: productPrices.map((pr) => ({
        priceId: pr.id,
        amount: `£${(pr.unit_amount / 100).toFixed(2)}`,
        type: pr.recurring ? "recurring" : "one-time",
        interval: pr.recurring?.interval || null,
      })),
    };
  });

  return Response.json({ count: combined.length, products: combined });
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };

import { exportFetch as exportFetch } from "../../../lib/export-server-fetch";
