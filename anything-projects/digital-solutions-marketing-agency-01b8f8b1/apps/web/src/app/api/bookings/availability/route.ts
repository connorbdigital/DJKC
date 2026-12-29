// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    if (!date) {
      return Response.json(
        { error: "Date parameter is required" },
        { status: 400 }
      );
    }

    // Define business hours and available slots
    const businessHours = [
      "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
      "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
      "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM"
    ];

    // Get existing bookings for the date
    const existingBookings = await sql`
      SELECT preferred_time 
      FROM consultation_bookings 
      WHERE preferred_date = ${date} 
      AND status IN ('pending', 'confirmed')
      AND preferred_time IS NOT NULL
    `;

    const bookedTimes = existingBookings.map(booking => booking.preferred_time);

    // Filter out booked times
    const availableSlots = businessHours.filter(time => !bookedTimes.includes(time));

    // Check if the date is in the past or weekend
    const requestedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isWeekend = requestedDate.getDay() === 0 || requestedDate.getDay() === 6;
    const isPast = requestedDate < today;

    return Response.json({
      date,
      availableSlots: isPast || isWeekend ? [] : availableSlots,
      isWeekend,
      isPast,
      businessHours
    });

  } catch (error) {
    console.error("Error fetching availability:", error);
    return Response.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}

async function POST(request) {
  try {
    const { date, timeSlots, reason = "Blocked by admin" } = await request.json();

    if (!date || !timeSlots || !Array.isArray(timeSlots)) {
      return Response.json(
        { error: "Date and timeSlots array are required" },
        { status: 400 }
      );
    }

    // Create blocked bookings for each time slot
    const blockings = timeSlots.map(time => ({
      name: "BLOCKED",
      email: "admin@system.com",
      service: "BLOCKED_SLOT",
      preferred_date: date,
      preferred_time: time,
      status: "confirmed",
      message: reason
    }));

    for (const blocking of blockings) {
      await sql`
        INSERT INTO consultation_bookings (
          name, email, service, preferred_date, preferred_time, 
          status, message, created_at, updated_at
        ) VALUES (
          ${blocking.name}, ${blocking.email}, ${blocking.service},
          ${blocking.preferred_date}, ${blocking.preferred_time},
          ${blocking.status}, ${blocking.message}, NOW(), NOW()
        )
      `;
    }

    return Response.json({
      success: true,
      message: `Blocked ${timeSlots.length} time slots for ${date}`
    });

  } catch (error) {
    console.error("Error blocking time slots:", error);
    return Response.json(
      { error: "Failed to block time slots" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
