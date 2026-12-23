// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const token = searchParams.get("token");

    if (token) {
      // Public access via token (for client viewing)
      const rows =
        await sql`SELECT * FROM proposals WHERE pdf_url = ${token} OR id::text = ${token} LIMIT 1`;
      if (!rows[0])
        return Response.json({ error: "Proposal not found" }, { status: 404 });
      return Response.json({ proposal: rows[0] });
    }

    if (id) {
      const rows = await sql`SELECT * FROM proposals WHERE id = ${id} LIMIT 1`;
      if (!rows[0])
        return Response.json({ error: "Proposal not found" }, { status: 404 });
      return Response.json({ proposal: rows[0] });
    }

    // List all (admin)
    const session = await auth();
    if (!session?.user?.id)
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    const proposals =
      await sql`SELECT * FROM proposals ORDER BY created_at DESC LIMIT 100`;
    return Response.json({ proposals });
  } catch (err) {
    console.error("GET /api/proposals error:", err);
    return Response.json(
      { error: "Failed to fetch proposals" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const {
      booking_id,
      client_name,
      client_email,
      service_summary,
      items,
      total_amount,
    } = body;

    if (
      !client_name ||
      !client_email ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return Response.json(
        { error: "client_name, client_email and items are required" },
        { status: 400 },
      );
    }

    const total =
      total_amount || items.reduce((sum, i) => sum + (Number(i.price) || 0), 0);
    const token = `prop_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    const rows = await sql`
      INSERT INTO proposals (booking_id, client_name, client_email, service_summary, items, total_amount, status, pdf_url, created_at)
      VALUES (${booking_id || null}, ${client_name}, ${client_email}, ${service_summary || null}, ${JSON.stringify(items)}::jsonb, ${total}, 'sent', ${token}, NOW())
      RETURNING *
    `;

    // Email the proposal to the client
    try {
      const RESEND_API_KEY = process.env.RESEND_API_KEY;
      if (RESEND_API_KEY) {
        const itemsHtml = items
          .map(
            (i) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.8);font-size:14px">${i.name}</td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.6);font-size:13px;text-align:right">${i.qty || 1}×</td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);color:#c084fc;font-size:14px;font-weight:700;text-align:right">£${(Number(i.price) || 0).toLocaleString()}</td>
          </tr>
        `,
          )
          .join("");
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "SiteBuildUp <hello@sitebuildup.co.uk>",
            to: client_email,
            subject: `Your SiteBuildUp proposal — £${Number(total).toLocaleString()}`,
            html: `
              <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
                <div style="background:linear-gradient(135deg,#9333ea,#4f46e5);padding:40px 32px;text-align:center">
                  <h1 style="color:#fff;font-size:26px;font-weight:800;margin:0">Your Proposal Is Ready, ${client_name.split(" ")[0]} 📋</h1>
                </div>
                <div style="padding:32px">
                  <p style="color:rgba(255,255,255,0.8);font-size:15px;line-height:1.7;margin-bottom:24px">${service_summary || "Here's the scope we discussed:"}</p>
                  <table style="width:100%;border-collapse:collapse;margin-bottom:24px">${itemsHtml}</table>
                  <div style="text-align:right;margin-bottom:28px">
                    <span style="font-size:13px;color:rgba(255,255,255,0.5)">Total investment</span>
                    <div style="font-size:32px;font-weight:800;color:#c084fc">£${Number(total).toLocaleString()}</div>
                  </div>
                  <a href="https://sitebuildup.co.uk/proposals/${token}" style="display:inline-block;background:linear-gradient(135deg,#9333ea,#4f46e5);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">View & Accept Proposal →</a>
                  <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
                </div>
              </div>
            `,
          }),
        });
      }
    } catch (emailErr) {
      console.error("Proposal email failed (non-fatal):", emailErr);
    }

    return Response.json({ success: true, proposal: rows[0] });
  } catch (err) {
    console.error("POST /api/proposals error:", err);
    return Response.json(
      { error: "Failed to create proposal" },
      { status: 500 },
    );
  }
}

async function PATCH(request) {
  try {
    const { token, action } = await request.json();
    if (!token || !["accepted", "declined"].includes(action)) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }
    const rows = await sql`
      UPDATE proposals SET status = ${action} WHERE pdf_url = ${token} RETURNING *
    `;
    if (!rows.length)
      return Response.json({ error: "Proposal not found" }, { status: 404 });
    return Response.json({ success: true, proposal: rows[0] });
  } catch (err) {
    console.error("PATCH /api/proposals error:", err);
    return Response.json(
      { error: "Failed to update proposal" },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1PATCH = adaptV1Route(PATCH, (params: {  }) => params);
export { v1PATCH as PATCH };
