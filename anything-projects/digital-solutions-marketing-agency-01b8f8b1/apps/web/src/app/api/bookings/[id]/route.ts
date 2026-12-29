// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const booking = await sql`
      SELECT 
        id, name, email, phone, company, service, budget, 
        message, preferred_date, preferred_time, status, 
        created_at, updated_at
      FROM consultation_bookings 
      WHERE id = ${id}
    `;

    if (booking.length === 0) {
      return Response.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return Response.json(booking[0]);

  } catch (error) {
    console.error("Error fetching booking:", error);
    return Response.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

async function PATCH(request, { params }) {
  try {
    const session = await auth();
    const { id } = params;
    const { status, notes } = await request.json();

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return Response.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    // Update booking
    const result = await sql`
      UPDATE consultation_bookings 
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    // In a real application, you would send status update emails here

    return Response.json({
      success: true,
      message: `Booking ${status} successfully`,
      booking: result[0]
    });

  } catch (error) {
    console.error("Error updating booking:", error);
    return Response.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}

async function DELETE(request, { params }) {
  try {
    const session = await auth();
    const { id } = params;

    const result = await sql`
      DELETE FROM consultation_bookings 
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Booking deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting booking:", error);
    return Response.json(
      { error: "Failed to delete booking" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
const v1PATCH = adaptV1Route(PATCH, (params: { "id": string }) => params);
export { v1PATCH as PATCH };
const v1DELETE = adaptV1Route(DELETE, (params: { "id": string }) => params);
export { v1DELETE as DELETE };
