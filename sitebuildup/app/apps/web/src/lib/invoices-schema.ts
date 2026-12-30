import sql from "@/app/api/utils/sql";

// Schema for the admin invoices feature.
//
// Previously the GET /api/admin/invoices handler ran
// `CREATE TABLE IF NOT EXISTS invoices (...)` on *every* request. That put a
// DDL statement (and a write lock) on the hot path of a read endpoint, and it
// made the schema impossible to review or roll back.
//
// The table and its invoice-number sequence now live in
// `sitebuildup/app/db/after-restore/003-invoices.sql` and are applied once
// when a database is set up or restored. `ensureInvoicesSchema()` below is a
// safety net for databases that were created before this migration existed:
// it runs the same idempotent DDL at most once per server process, instead of
// on every request.

const INVOICES_TABLE_DDL = `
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

const INVOICE_SEQUENCE_DDL =
  'CREATE SEQUENCE IF NOT EXISTS invoice_number_seq START WITH 1';

// Existing admin invoices use INV-00001, INV-00002, ... Advance (never rewind)
// the sequence past the highest existing number so enabling the sequence on a
// populated database cannot collide with the UNIQUE constraint.
const INVOICE_SEQUENCE_SYNC_SQL = `
  SELECT setval(
    'invoice_number_seq',
    GREATEST(
      COALESCE(
        MAX(CAST(regexp_replace(invoice_number, '^INV-', '') AS bigint)) + 1,
        1
      ),
      (
        SELECT CASE WHEN is_called THEN last_value + 1 ELSE last_value END
        FROM invoice_number_seq
      )
    ),
    false
  )
  FROM invoices
  WHERE invoice_number ~ '^INV-[0-9]+$'
`;

let ready: Promise<void> | null = null;

/**
 * Ensures the invoices table and invoice-number sequence exist.
 * Safe to call concurrently: the work happens once per process.
 */
export function ensureInvoicesSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      // sql(string) runs the DDL as raw SQL.
      await sql(INVOICES_TABLE_DDL);
      await sql(INVOICE_SEQUENCE_DDL);
      await sql(INVOICE_SEQUENCE_SYNC_SQL);
    })().catch((error) => {
      // Let the next request retry instead of caching a failure forever.
      ready = null;
      throw error;
    });
  }
  return ready;
}

/**
 * Returns the next invoice number. Uses a Postgres sequence so concurrent
 * requests cannot produce the same number (the previous COUNT(*)+1 approach
 * could hand out duplicates and fail the UNIQUE constraint).
 */
export async function nextInvoiceNumber(): Promise<string> {
  await ensureInvoicesSchema();
  const rows = await sql`SELECT nextval('invoice_number_seq')::int AS nextval`;
  const value = Number(rows?.[0]?.nextval ?? 0);
  return `INV-${String(value).padStart(5, '0')}`;
}
