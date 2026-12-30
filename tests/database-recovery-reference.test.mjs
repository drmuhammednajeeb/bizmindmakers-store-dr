import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(
  new URL("../supabase/schema/production-recovery-reference.sql", import.meta.url),
  "utf8",
);

test("database recovery reference enables RLS and preserves product admin authorization", () => {
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.store_products/);
  assert.match(sql, /ALTER TABLE public\.store_products ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /FOR SELECT\s+TO anon, authenticated\s+USING \(true\)/);
  assert.match(sql, /FOR INSERT\s+TO authenticated\s+WITH CHECK/);
  assert.match(sql, /FOR UPDATE\s+TO authenticated\s+USING[\s\S]*WITH CHECK/);
  assert.match(sql, /FOR DELETE\s+TO authenticated\s+USING/);
  assert.match(sql, /app_metadata/);
  assert.match(sql, /store_admin/);
});

test("order number sequence is not granted to public browser roles", () => {
  assert.match(sql, /REVOKE ALL ON SEQUENCE public\.store_order_number_seq FROM anon, authenticated/);
  assert.match(sql, /GRANT USAGE, SELECT ON SEQUENCE public\.store_order_number_seq TO service_role/);
  assert.doesNotMatch(sql, /GRANT ALL ON SEQUENCE public\.store_order_number_seq TO anon/);
  assert.doesNotMatch(sql, /GRANT ALL ON SEQUENCE public\.store_order_number_seq TO authenticated/);
});

test("order runtime reference retains normalized-phone rate limiting and four-digit numbering", () => {
  assert.match(sql, /IMMUTABLE\s+STRICT/);
  assert.match(sql, /pg_advisory_xact_lock/);
  assert.match(sql, /interval '24 hours'/);
  assert.match(sql, /recent_orders >= 10/);
  assert.match(sql, /MAXVALUE 9999/);
  assert.match(sql, /ORDER_RATE_LIMIT/);
  assert.match(sql, /ORDER_NUMBER_CAPACITY_REACHED/);
  assert.match(sql, /BM-' \|\| lpad/);
});

test("reference SQL does not mutate existing product or order records", () => {
  assert.doesNotMatch(sql, /INSERT\s+INTO\s+public\.(store_products|store_orders)/i);
  assert.doesNotMatch(sql, /DELETE\s+FROM\s+public\.(store_products|store_orders)/i);
  assert.doesNotMatch(sql, /UPDATE\s+public\.(store_products|store_orders)/i);
});
