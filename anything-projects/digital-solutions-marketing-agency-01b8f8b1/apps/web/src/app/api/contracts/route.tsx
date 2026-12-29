// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

/**
 * Contract e-signature flow.
 * 1. Admin creates a contract (optionally from a proposal)
 * 2. Client receives a unique link /contracts/sign?token=xxx
 * 3. Client types their name to sign — signature + timestamp recorded
 */

function generateToken() {
  return `ctr_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (token) {
      const rows =
        await sql`SELECT * FROM contracts WHERE token = ${token} LIMIT 1`;
      if (!rows[0])
        return Response.json({ error: "Contract not found" }, { status: 404 });
      return Response.json({ contract: rows[0] });
    }

    const session = await auth();
    if (!session?.user?.id)
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    const contracts =
      await sql`SELECT * FROM contracts ORDER BY created_at DESC LIMIT 100`;
    return Response.json({ contracts });
  } catch (err) {
    console.error("GET /api/contracts error:", err);
    return Response.json(
      { error: "Failed to fetch contracts" },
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
    const { proposal_id, client_name, client_email, contract_text } = body;
    if (!client_name || !client_email || !contract_text) {
      return Response.json(
        { error: "client_name, client_email and contract_text are required" },
        { status: 400 },
      );
    }

    const token = generateToken();
    const rows = await sql`
      INSERT INTO contracts (proposal_id, client_name, client_email, contract_text, token, status, created_at)
      VALUES (${proposal_id || null}, ${client_name}, ${client_email}, ${contract_text}, ${token}, 'awaiting_signature', NOW())
      RETURNING *
    `;

    // Email the contract to the client
    try {
      const RESEND_API_KEY = process.env.RESEND_API_KEY;
      if (RESEND_API_KEY) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "SiteBuildUp <hello@sitebuildup.co.uk>",
            to: client_email,
            subject: "Your SiteBuildUp contract — ready to sign",
            html: `
              <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
                <div style="background:linear-gradient(135deg,#0d9488,#059669);padding:40px 32px;text-align:center">
                  <h1 style="color:#fff;font-size:26px;font-weight:800;margin:0">✍️ Your contract is ready</h1>
                </div>
                <div style="padding:32px">
                  <p style="color:rgba(255,255,255,0.8);font-size:15px;line-height:1.7;margin-bottom:24px">
                    Hi ${client_name.split(" ")[0]}, your project contract is ready to review and sign. It takes less than 2 minutes.
                  </p>
                  <a href="https://sitebuildup.co.uk/contracts/sign?token=${token}" style="display:inline-block;background:linear-gradient(135deg,#0d9488,#059669);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">Review & Sign Contract →</a>
                  <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
                </div>
              </div>
            `,
          }),
        });
      }
    } catch (emailErr) {
      console.error("Contract email failed (non-fatal):", emailErr);
    }

    return Response.json({ success: true, contract: rows[0] });
  } catch (err) {
    console.error("POST /api/contracts error:", err);
    return Response.json(
      { error: "Failed to create contract" },
      { status: 500 },
    );
  }
}

async function PATCH(request) {
  try {
    const { token, signature_name } = await request.json();
    if (!token || !signature_name) {
      return Response.json(
        { error: "Token and signature_name are required" },
        { status: 400 },
      );
    }

    const rows = await sql`
      UPDATE contracts SET
        signature_name = ${signature_name},
        signed_at = NOW(),
        status = 'signed'
      WHERE token = ${token} AND status = 'awaiting_signature'
      RETURNING *
    `;
    if (!rows.length)
      return Response.json(
        { error: "Contract not found or already signed" },
        { status: 404 },
      );

    // Notify admin
    try {
      const RESEND_API_KEY = process.env.RESEND_API_KEY;
      if (RESEND_API_KEY) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "SiteBuildUp <hello@sitebuildup.co.uk>",
            to: "hello@sitebuildup.co.uk",
            subject: `🎉 Contract signed by ${signature_name}`,
            html: `<div style="font-family:sans-serif;padding:20px"><p>Contract signed by <strong>${signature_name}</strong> (${rows[0].client_email}) at ${new Date().toLocaleString("en-GB")}.</p><p><a href="https://sitebuildup.co.uk/admin">View in admin →</a></p></div>`,
          }),
        });
      }
    } catch (e) {
      console.error("Admin notification failed (non-fatal):", e);
    }

    return Response.json({ success: true, contract: rows[0] });
  } catch (err) {
    console.error("PATCH /api/contracts error:", err);
    return Response.json({ error: "Failed to sign contract" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1PATCH = adaptV1Route(PATCH, (params: {  }) => params);
export { v1PATCH as PATCH };
