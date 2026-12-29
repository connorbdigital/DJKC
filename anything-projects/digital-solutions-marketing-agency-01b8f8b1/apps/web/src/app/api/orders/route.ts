// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function POST(request) {
  try {
    const session = await auth();
    const body = await request.json();

    const { item, customer, orderType, timestamp } = body;

    // Create order record
    const [orderResult] = await sql`
      INSERT INTO orders (
        user_id,
        order_type,
        customer_data,
        order_data,
        total_amount,
        currency,
        status,
        created_at
      ) VALUES (
        ${session?.user?.id || null},
        ${orderType},
        ${JSON.stringify(customer)},
        ${JSON.stringify(item)},
        ${item.type === "bundle" ? item.pricing.finalPrice : item.price},
        'GBP',
        'pending',
        ${timestamp}
      )
      RETURNING id
    `;

    // If it's a bundle, create individual order items
    if (orderType === "bundle" && item.services) {
      for (const service of item.services) {
        await sql`
          INSERT INTO order_items (
            order_id,
            service_id,
            service_name,
            tier_name,
            price,
            created_at
          ) VALUES (
            ${orderResult.id},
            ${service.serviceId},
            ${service.serviceName},
            ${service.tier},
            ${service.price},
            ${timestamp}
          )
        `;
      }
    } else {
      // Single service order
      await sql`
        INSERT INTO order_items (
          order_id,
          service_id,
          service_name,
          tier_name,
          price,
          created_at
        ) VALUES (
          ${orderResult.id},
          ${item.id || "unknown"},
          ${item.name || item.title},
          ${item.tier || "standard"},
          ${item.price},
          ${timestamp}
        )
      `;
    }

    // Send confirmation email (you would implement this)
    // await sendOrderConfirmationEmail(customer.email, orderResult.id);

    return Response.json({
      success: true,
      orderId: orderResult.id,
      message: "Order created successfully",
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}

async function GET(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = parseInt(searchParams.get("offset") || "0");

    const orders = await sql`
      SELECT 
        o.id,
        o.order_type,
        o.total_amount,
        o.currency,
        o.status,
        o.created_at,
        o.customer_data,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'service_name', oi.service_name,
              'tier_name', oi.tier_name,
              'price', oi.price
            )
          ) FILTER (WHERE oi.id IS NOT NULL), 
          '[]'
        ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = ${session.user.id}
      GROUP BY o.id, o.order_type, o.total_amount, o.currency, o.status, o.created_at, o.customer_data
      ORDER BY o.created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    return Response.json({
      orders,
      pagination: {
        limit,
        offset,
        hasMore: orders.length === limit,
      },
    });
  } catch (error) {
    console.error("Orders fetch error:", error);
    return Response.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
