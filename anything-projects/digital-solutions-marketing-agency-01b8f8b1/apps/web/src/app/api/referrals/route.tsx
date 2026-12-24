// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { auth } from "@/auth";
import sql from "@/app/api/utils/sql";

// Generate unique referral code
function generateReferralCode(userId) {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "REF";
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return `${code}${userId}`;
}

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's referral code (create if doesn't exist)
    let referralCode = await sql`
      SELECT referral_code FROM auth_users WHERE id = ${userId}
    `;

    if (!referralCode[0]?.referral_code) {
      // Generate new referral code
      const newCode = generateReferralCode(userId);
      await sql`
        UPDATE auth_users 
        SET referral_code = ${newCode}
        WHERE id = ${userId}
      `;
      referralCode = [{ referral_code: newCode }];
    }

    // Get referral stats
    const referrals = await sql`
      SELECT 
        r.*,
        u.name as referred_name,
        u.email as referred_email_confirmed
      FROM referrals r
      LEFT JOIN auth_users u ON r.referred_user_id = u.id
      WHERE r.referrer_user_id = ${userId}
      ORDER BY r.created_at DESC
    `;

    const rewards = await sql`
      SELECT * FROM referral_rewards
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    const stats = await sql`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'pending') as pending_referrals,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_referrals,
        COALESCE(SUM(reward_amount) FILTER (WHERE status = 'completed'), 0) as total_earned
      FROM referrals
      WHERE referrer_user_id = ${userId}
    `;

    return Response.json({
      referralCode: referralCode[0].referral_code,
      referrals,
      rewards,
      stats: stats[0] || {
        pending_referrals: 0,
        completed_referrals: 0,
        total_earned: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching referral data:", error);
    return Response.json(
      { error: "Failed to fetch referral data" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await request.json();

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    const userId = session.user.id;

    // Get user's referral code
    const user = await sql`
      SELECT referral_code FROM auth_users WHERE id = ${userId}
    `;

    if (!user[0]?.referral_code) {
      return Response.json(
        { error: "Referral code not found" },
        { status: 404 },
      );
    }

    const referralCode = user[0].referral_code;

    // Check if email already referred
    const existing = await sql`
      SELECT id FROM referrals 
      WHERE referrer_user_id = ${userId} 
      AND referred_email = ${email.toLowerCase()}
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Email already referred" },
        { status: 400 },
      );
    }

    // Create referral
    const referral = await sql`
      INSERT INTO referrals (
        referrer_user_id,
        referral_code,
        referred_email,
        reward_amount,
        reward_type
      ) VALUES (
        ${userId},
        ${referralCode},
        ${email.toLowerCase()},
        100,
        'discount'
      )
      RETURNING *
    `;

    // Send referral invitation email via Resend
    try {
      const referrer = await sql`
        SELECT name FROM auth_users WHERE id = ${userId}
      `;
      const referrerName = referrer[0]?.name || "A friend";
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
            to: email,
            subject: `${referrerName} thinks we can help your business — £100 off`,
            html: `
              <div style="font-family:'Plus Jakarta Sans',sans-serif;max-width:600px;margin:0 auto;background:#050510;color:#fff;border-radius:16px;overflow:hidden">
                <div style="background:linear-gradient(135deg,#9333ea,#4f46e5);padding:40px 32px;text-align:center">
                  <h1 style="color:#fff;font-size:28px;font-weight:800;margin:0">£100 off your first project 🎁</h1>
                </div>
                <div style="padding:32px">
                  <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">
                    <strong style="color:#c084fc">${referrerName}</strong> referred you to SiteBuildUp — the UK digital agency behind £4.2M in client revenue.
                  </p>
                  <p style="color:rgba(255,255,255,0.8);font-size:16px;line-height:1.7;margin-bottom:24px">
                    You'll both get <strong style="color:#34d399">£100 off</strong> when you book your first project.
                  </p>
                  <a href="https://sitebuildup.co.uk/book-consultation?ref=${referralCode}" style="display:inline-block;background:linear-gradient(135deg,#9333ea,#4f46e5);color:#fff;text-decoration:none;padding:16px 32px;border-radius:12px;font-weight:700;font-size:16px">
                    Claim My £100 Discount →
                  </a>
                  <p style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:32px">SiteBuildUp · hello@sitebuildup.co.uk</p>
                </div>
              </div>
            `,
          }),
        });
        await sql`
          INSERT INTO email_drip_log (email, type, status, sent_at)
          VALUES (${email.toLowerCase()}, 'referral_invite', 'sent', NOW())
        `;
      }
    } catch (emailErr) {
      console.error("Referral email failed (non-fatal):", emailErr);
    }

    return Response.json({
      success: true,
      referral: referral[0],
      message: "Referral created successfully",
    });
  } catch (error) {
    console.error("Error creating referral:", error);
    return Response.json(
      { error: "Failed to create referral" },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
