-- Proposed persistence model. Apply only on the real app backend after auth exists.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY, auth_subject TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS invoices (
  ref TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id),
  package_code TEXT NOT NULL, currency TEXT NOT NULL CHECK(currency IN ('ETB','USD')),
  amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
  mode TEXT NOT NULL CHECK(mode IN ('sandbox','live')),
  status TEXT NOT NULL CHECK(status IN ('created','pending','verified','failed','expired')),
  cycle_start TEXT, cycle_end TEXT, created_at TEXT NOT NULL, verified_at TEXT,
  CHECK(cycle_end IS NULL OR cycle_end > cycle_start)
);
CREATE INDEX IF NOT EXISTS invoices_by_client ON invoices(client_id, created_at);
-- Never renew or deliver on a frontend redirect alone. For a verified provider
-- result, conditionally update by ref, mode and status, then create entitlement
-- in the same DB transaction; the unique invoice reference prevents duplication.
CREATE TABLE IF NOT EXISTS service_periods (
  invoice_ref TEXT PRIMARY KEY REFERENCES invoices(ref), client_id TEXT NOT NULL REFERENCES clients(id),
  package_code TEXT NOT NULL, starts_at TEXT NOT NULL, ends_at TEXT NOT NULL,
  CHECK(ends_at > starts_at)
);
