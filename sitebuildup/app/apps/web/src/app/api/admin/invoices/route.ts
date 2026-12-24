// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import { auth } from "@/auth";
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Create invoices table if not exists
    await sql`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        invoice_number VARCHAR(50) UNIQUE NOT NULL,
        client_name VARCHAR(255) NOT NULL,
        client_email VARCHAR(255) NOT NULL,
        invoice_date DATE NOT NULL,
        due_date DATE NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) DEFAULT 0,
        total_amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'draft',
        items JSONB NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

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
    if (!session?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await request.json();

    // Calculate totals
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.rate,
      0,
    );
    const tax = subtotal * 0.2; // 20% VAT
    const total = subtotal + tax;

    // Generate invoice number
    const count = await sql`SELECT COUNT(*) as count FROM invoices`;
    const invoiceNumber = `INV-${String(parseInt(count[0].count) + 1).padStart(5, "0")}`;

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
