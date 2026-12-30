// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";
import { ensureInvoicesSchema, nextInvoiceNumber } from "@/lib/invoices-schema";
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    // Ensured once per process as a compatibility fallback; the canonical
    // schema is applied by db/after-restore/003-invoices.sql.
    await ensureInvoicesSchema();

    const invoices = await sql`
      SELECT * FROM invoices
      ORDER BY created_at DESC
    `;

    return new Response(JSON.stringify({ invoices }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch invoices" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const data = await request.json();

    // Validate the invoice payload before any DB write.
    const isNonEmptyString = (value: unknown) =>
      typeof value === 'string' && value.trim().length > 0;
    const isValidDate = (value: unknown) =>
      typeof value === 'string' && !Number.isNaN(Date.parse(value));

    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      !Array.isArray(data.items) ||
      data.items.length === 0 ||
      !isNonEmptyString(data.client_name) ||
      !isNonEmptyString(data.client_email) ||
      !data.client_email.includes('@') ||
      !isValidDate(data.invoice_date) ||
      !isValidDate(data.due_date) ||
      (data.notes !== undefined && typeof data.notes !== 'string')
    ) {
      return new Response(
        JSON.stringify({
          error:
            'Invalid invoice: client_name, client_email, invoice_date, due_date and a non-empty items array are required.',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }
    for (const item of data.items) {
      if (
        !item ||
        typeof item !== 'object' ||
        Array.isArray(item) ||
        typeof item.quantity !== 'number' ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0 ||
        typeof item.rate !== 'number' ||
        !Number.isFinite(item.rate) ||
        item.rate < 0 ||
        (item.description !== undefined &&
          item.description !== null &&
          typeof item.description !== 'string')
      ) {
        return new Response(
          JSON.stringify({
            error:
              'Invalid invoice: each item needs a positive quantity and a non-negative rate.',
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } },
        );
      }
    }

    // Calculate totals
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.rate,
      0,
    );
    const tax = subtotal * 0.2; // 20% VAT
    const total = subtotal + tax;
    if (
      !Number.isFinite(subtotal) ||
      !Number.isFinite(total) ||
      subtotal > 99999999.99 ||
      tax > 99999999.99 ||
      total > 99999999.99
    ) {
      return new Response(
        JSON.stringify({ error: 'Invalid invoice: totals are out of range.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Generate a unique, race-free invoice number from a Postgres sequence
    // (avoiding the COUNT(*)+1 collision under concurrency).
    const invoiceNumber = await nextInvoiceNumber();

    // Insert invoice
    const result = await sql`
      INSERT INTO invoices (
        invoice_number, client_name, client_email,
        invoice_date, due_date, subtotal, tax,
        total_amount, items, notes, status
      ) VALUES (
        ${invoiceNumber},
        ${data.client_name},
        ${data.client_email},
        ${data.invoice_date},
        ${data.due_date},
        ${subtotal},
        ${tax},
        ${total},
        ${JSON.stringify(data.items)},
        ${data.notes || ""},
        'draft'
      )
      RETURNING *
    `;

    return new Response(JSON.stringify({ invoice: result[0] }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return new Response(JSON.stringify({ error: "Failed to create invoice" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
