// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import {
  createNotification,
  notificationTemplates,
  notifyAdmins,
} from "@/app/api/utils/notifications";

async function GET(request) {
  try {
    const session = await auth();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id, name, email, phone, company, service, budget, 
        message, preferred_date, preferred_time, status, 
        created_at, updated_at
      FROM consultation_bookings
    `;
    let params = [];
    let paramIndex = 1;

    if (status) {
      query += ` WHERE status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const bookings = await sql(query, params);

    // Get total count for pagination
    let countQuery = `SELECT COUNT(*) FROM consultation_bookings`;
    let countParams = [];
    if (status) {
      countQuery += ` WHERE status = $1`;
      countParams.push(status);
    }

    const totalResult = await sql(countQuery, countParams);
    const total = parseInt(totalResult[0].count);

    return Response.json({
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return Response.json(
      { error: "Failed to fetch bookings" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const formData = await request.json();

    const {
      name,
      email,
      phone,
      company,
      service,
      budget,
      message,
      preferredDate,
      preferredTime,
      source = "website",
    } = formData;

    // Validate required fields
    if (!name || !email || !service) {
      return Response.json(
        { error: "Name, email, and service are required" },
        { status: 400 },
      );
    }

    // Check for duplicate booking within 24 hours
    const existingBookings = await sql`
      SELECT id FROM consultation_bookings 
      WHERE email = ${email} 
      AND created_at > NOW() - INTERVAL '24 hours'
      AND status != 'cancelled'
    `;

    if (existingBookings.length > 0) {
      return Response.json(
        {
          error:
            "You already have a pending booking. Please wait 24 hours before booking again.",
        },
        { status: 400 },
      );
    }

    // Insert booking request into database
    const result = await sql`
      INSERT INTO consultation_bookings (
        name, email, phone, company, service, budget, 
        message, preferred_date, preferred_time, status, 
        created_at, updated_at
      ) VALUES (
        ${name}, ${email}, ${phone || null}, ${company || null}, 
        ${service}, ${budget || null}, ${message || null}, 
        ${preferredDate || null}, ${preferredTime || null}, 
        'pending', NOW(), NOW()
      ) RETURNING *
    `;

    const booking = result[0];

    // Create notification for all admins about new booking
    const notification = notificationTemplates.newBooking(booking);
    await notifyAdmins(
      notification.title,
      notification.message,
      notification.type,
      notification.priority,
      notification.actionUrl,
    );

    return Response.json(
      {
        success: true,
        message: "Booking request submitted successfully",
        bookingId: booking.id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error processing booking request:", error);
    return Response.json(
      { error: "Failed to process booking request" },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
