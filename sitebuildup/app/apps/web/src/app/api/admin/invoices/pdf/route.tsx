// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const url = new URL(request.url);
    const invoiceId = url.searchParams.get("id");

    if (!invoiceId) {
      return new Response("Invoice ID required", { status: 400 });
    }

    // Get invoice
    const invoices = await sql`
      SELECT * FROM invoices WHERE id = ${invoiceId}
    `;

    if (invoices.length === 0) {
      return new Response("Invoice not found", { status: 404 });
    }

    const invoice = invoices[0];

    // Generate simple HTML invoice (in production, use a PDF library like @react-pdf/renderer or puppeteer)
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Invoice ${invoice.invoice_number}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
            .header { margin-bottom: 40px; border-bottom: 3px solid #9333EA; padding-bottom: 20px; }
            .company-name { font-size: 32px; font-weight: bold; color: #9333EA; margin-bottom: 5px; }
            .invoice-title { font-size: 24px; font-weight: bold; margin-top: 20px; }
            .invoice-number { color: #666; }
            .details { display: flex; justify-content: space-between; margin: 30px 0; }
            .section { flex: 1; }
            .section-title { font-weight: bold; color: #9333EA; margin-bottom: 10px; font-size: 14px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            th { background: #f0f0f0; padding: 12px; text-align: left; font-weight: bold; border-bottom: 2px solid #9333EA; }
            td { padding: 12px; border-bottom: 1px solid #ddd; }
            .total-section { margin-top: 40px; display: flex; justify-content: flex-end; }
            .total-table { width: 300px; }
            .total-row { font-size: 18px; font-weight: bold; background: #f9f9f9; }
            .footer { margin-top: 60px; padding-top: 20px; border-top: 2px solid #ddd; text-align: center; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">SiteBuildUp</div>
            <div style="color: #666; font-size: 14px;">
              hello@sitebuildup.co.uk | 07842 630368<br>
              www.sitebuildup.co.uk
            </div>
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-number">#${invoice.invoice_number}</div>
          </div>

          <div class="details">
            <div class="section">
              <div class="section-title">Bill To</div>
              <div><strong>${invoice.client_name}</strong></div>
              <div>${invoice.client_email}</div>
            </div>
            <div class="section" style="text-align: right;">
              <div class="section-title">Invoice Details</div>
              <div><strong>Invoice Date:</strong> ${new Date(invoice.invoice_date).toLocaleDateString("en-GB")}</div>
              <div><strong>Due Date:</strong> ${new Date(invoice.due_date).toLocaleDateString("en-GB")}</div>
              <div style="margin-top: 10px;"><strong>Status:</strong> ${invoice.status.toUpperCase()}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: center; width: 80px;">Quantity</th>
                <th style="text-align: right; width: 120px;">Rate</th>
                <th style="text-align: right; width: 120px;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items
                .map(
                  (item) => `
                <tr>
                  <td>${item.description}</td>
                  <td style="text-align: center;">${item.quantity}</td>
                  <td style="text-align: right;">£${parseFloat(item.rate).toFixed(2)}</td>
                  <td style="text-align: right;">£${(item.quantity * item.rate).toFixed(2)}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>

          <div class="total-section">
            <table class="total-table">
              <tr>
                <td style="text-align: right; border: none;"><strong>Subtotal:</strong></td>
                <td style="text-align: right; border: none; width: 120px;">£${parseFloat(invoice.subtotal).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="text-align: right; border: none;"><strong>VAT (20%):</strong></td>
                <td style="text-align: right; border: none;">£${parseFloat(invoice.tax).toFixed(2)}</td>
              </tr>
              <tr class="total-row">
                <td style="text-align: right; padding: 15px 12px;"><strong>TOTAL DUE:</strong></td>
                <td style="text-align: right; padding: 15px 12px;"><strong>£${parseFloat(invoice.total_amount).toFixed(2)}</strong></td>
              </tr>
            </table>
          </div>

          ${
            invoice.notes
              ? `
            <div style="margin-top: 30px; padding: 20px; background: #f9f9f9; border-left: 4px solid #9333EA;">
              <strong>Notes:</strong><br>
              ${invoice.notes}
            </div>
          `
              : ""
          }

          <div style="margin-top: 40px; padding: 20px; background: #f0f0f0; border-radius: 8px;">
            <div style="font-weight: bold; margin-bottom: 10px;">Payment Information</div>
            <div style="font-size: 14px; color: #666;">
              <strong>Bank:</strong> Metro Bank<br>
              <strong>Account Name:</strong> SiteBuildUp Ltd<br>
              <strong>Sort Code:</strong> 23-05-80<br>
              <strong>Account Number:</strong> 12345678<br>
              <strong>Reference:</strong> ${invoice.invoice_number}
            </div>
          </div>

          <div class="footer">
            <p>Thank you for your business!</p>
            <p style="margin-top: 10px;">
              For any queries regarding this invoice, please contact us at hello@sitebuildup.co.uk or call 07842 630368
            </p>
          </div>
        </body>
      </html>
    `;

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `inline; filename="Invoice-${invoice.invoice_number}.html"`,
      },
    });
  } catch (error) {
    console.error("Error generating invoice PDF:", error);
    return new Response("Failed to generate PDF", { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
