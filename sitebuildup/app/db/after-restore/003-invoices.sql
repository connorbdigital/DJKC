-- Admin invoices table and its invoice-number sequence.
--
-- The API used to create this table on every request (a CREATE TABLE IF NOT
-- EXISTS inside the GET handler). Running it here keeps DDL out of the
-- request path. Safe to run more than once.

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
);

-- Invoice numbers are handed out by this sequence rather than COUNT(*)+1,
-- which could hand out the same number to two concurrent requests.
CREATE SEQUENCE IF NOT EXISTS invoice_number_seq START WITH 1;

-- Existing admin invoices use INV-00001, INV-00002, ... Advance (never rewind)
-- the sequence past the highest existing number so the first invoice created
-- after this migration cannot collide with the UNIQUE constraint. The
-- anchored pattern excludes Stripe-generated numbers such as
-- INV-2026-12345678. Safe to run more than once.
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
WHERE invoice_number ~ '^INV-[0-9]+$';
