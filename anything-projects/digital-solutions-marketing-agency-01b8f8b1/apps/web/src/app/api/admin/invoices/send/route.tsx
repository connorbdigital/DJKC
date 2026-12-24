// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { auth } from "@/auth";
import sql from "@/app/api/utils/sql";

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { invoiceId, senderEmail } = await request.json();

    // Default sender options
    const senderOptions = {
      invoices: "SiteBuildUp Invoices <invoices@sitebuildup.co.uk>",
      hello: "SiteBuildUp <hello@sitebuildup.co.uk>",
      admin: "SiteBuildUp Admin <admin@sitebuildup.co.uk>",
    };

    // Use custom sender or default to invoices
    const fromEmail = senderEmail || senderOptions.invoices;

    // Get invoice
    const invoices = await sql`
      SELECT * FROM invoices WHERE id = ${invoiceId}
    `;

    if (invoices.length === 0) {
      return new Response(JSON.stringify({ error: "Invoice not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const invoice = invoices[0];

    // Validate invoice has required data
    if (!invoice.client_email) {
      return new Response(
        JSON.stringify({ error: "Invoice has no client email" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    if (!invoice.items || invoice.items.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invoice has no line items" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Build email HTML
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .invoice-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background: #f0f0f0; font-weight: 600; }
            .total-row { font-weight: bold; font-size: 1.2em; background: #f9f9f9; }
            .button { display: inline-block; background: linear-gradient(135deg, #9333EA, #4F46E5); color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0 0 10px 0; font-family: 'Inter', sans-serif;">Invoice from SiteBuildUp</h1>
              <p style="margin: 0; opacity: 0.9;">Invoice #${invoice.invoice_number}</p>
            </div>
            <div class="content">
              <p>Dear ${invoice.client_name},</p>
              <p>Thank you for your business! Please find your invoice details below:</p>
              
              <div class="invoice-details">
                <p><strong>Invoice Date:</strong> ${new Date(invoice.invoice_date).toLocaleDateString()}</p>
                <p><strong>Due Date:</strong> ${new Date(invoice.due_date).toLocaleDateString()}</p>
                
                <table>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Qty</th>
                      <th>Rate</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${invoice.items
                      .map(
                        (item) => `
                      <tr>
                        <td>${item.description}</td>
                        <td>${item.quantity}</td>
                        <td>£${item.rate.toFixed(2)}</td>
                        <td>£${(item.quantity * item.rate).toFixed(2)}</td>
                      </tr>
                    `,
                      )
                      .join("")}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="3" style="text-align: right;"><strong>Subtotal:</strong></td>
                      <td>£${parseFloat(invoice.subtotal).toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td colspan="3" style="text-align: right;"><strong>VAT (20%):</strong></td>
                      <td>£${parseFloat(invoice.tax).toFixed(2)}</td>
                    </tr>
                    <tr class="total-row">
                      <td colspan="3" style="text-align: right;"><strong>Total:</strong></td>
                      <td>£${parseFloat(invoice.total_amount).toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>

                ${invoice.notes ? `<p><strong>Notes:</strong><br>${invoice.notes}</p>` : ""}
              </div>

              <p><strong>Payment Details:</strong></p>
              <p>
                Bank: Metro Bank<br>
                Account Name: SiteBuildUp Ltd<br>
                Sort Code: 23-05-80<br>
                Account Number: 12345678<br>
                Reference: ${invoice.invoice_number}
              </p>

              <p>If you have any questions, please don't hesitate to contact us:</p>
              <p>
                Email: hello@sitebuildup.co.uk<br>
                Phone: 07842 630368
              </p>

              <p>Thank you for your business!</p>
              <p>Best regards,<br><strong>SiteBuildUp Team</strong></p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email via Resend REST API
    if (process.env.RESEND_API_KEY) {
      try {
        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [invoice.client_email],
            subject: `Invoice ${invoice.invoice_number} from SiteBuildUp`,
            html: emailHtml,
          }),
        });

        if (!resendResponse.ok) {
          const errorData = await resendResponse.json().catch(() => ({}));
          console.error("Resend API error:", errorData);
          return new Response(
            JSON.stringify({
              error: "Failed to send email",
              details: errorData.message || resendResponse.statusText,
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      } catch (emailError) {
        console.error("Resend email error:", emailError);
        return new Response(
          JSON.stringify({
            error: "Failed to send email",
            details: emailError.message,
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
    } else {
      console.log("RESEND_API_KEY not configured - email preview:", emailHtml);
      return new Response(
        JSON.stringify({
          error:
            "Email service not configured. Please set RESEND_API_KEY in your environment variables.",
          preview: true,
        }),
        {
          status: 503,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Update invoice status
    await sql`
      UPDATE invoices
      SET status = 'sent', updated_at = NOW()
      WHERE id = ${invoiceId}
    `;

    return new Response(
      JSON.stringify({ success: true, sentTo: invoice.client_email }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Error sending invoice:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to send invoice",
        details: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
