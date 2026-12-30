import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const migrationDir = new URL("../supabase/migrations/", import.meta.url);
const names = (await readdir(migrationDir)).filter((name) => name.endsWith(".sql"));

function oneMigration(suffix) {
  const matches = names.filter((name) => name.endsWith(suffix));
  assert.equal(matches.length, 1, "expected exactly one migration ending in " + suffix);
  return matches[0];
}

test("store schema recovery migrations have unique ordered CLI timestamps", () => {
  const products = oneMigration("_create_store_products_table.sql");
  const numbering = oneMigration("_restore_store_order_numbering_and_rate_limit.sql");
  const sequence = oneMigration("_restrict_store_order_sequence_access.sql");
  const versions = [products, numbering, sequence].map((name) => name.slice(0, 14));
  assert.ok(versions.every((version) => /^\d{14}$/.test(version)));
  assert.equal(new Set(versions).size, 3, "migration versions must be unique");
  assert.deepEqual([...versions].sort(), versions, "migration dependencies must be ordered");
});

test("store_products migration recreates the observed RLS and Data API access model", async () => {
  const source = await readFile(new URL(oneMigration("_create_store_products_table.sql"), migrationDir), "utf8");
  assert.match(source, /CREATE TABLE IF NOT EXISTS public\.store_products/);
  assert.match(source, /ALTER TABLE public\.store_products ENABLE ROW LEVEL SECURITY/);
  assert.match(source, /GRANT SELECT ON TABLE public\.store_products TO anon/);
  assert.match(source, /GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public\.store_products TO authenticated/);
  assert.match(source, /app_metadata.*store_admin/);
  assert.match(source, /FOR INSERT[\s\S]*WITH CHECK/);
  assert.match(source, /FOR UPDATE[\s\S]*USING[\s\S]*WITH CHECK/);
  assert.match(source, /FOR DELETE[\s\S]*USING/);
  assert.doesNotMatch(source, /INSERT INTO public\.store_products/i);
});

test("order numbering migration creates the sequence and invoker trigger before ACL hardening", async () => {
  const source = await readFile(new URL(oneMigration("_restore_store_order_numbering_and_rate_limit.sql"), migrationDir), "utf8");
  assert.match(source, /CREATE SEQUENCE IF NOT EXISTS public\.store_order_number_seq/);
  assert.match(source, /CREATE OR REPLACE FUNCTION public\.bm_normalize_order_phone/);
  assert.match(source, /CREATE OR REPLACE FUNCTION public\.bm_enforce_order_limits_and_number/);
  assert.match(source, /recent_orders >= 10/);
  assert.match(source, /nextval\('public\.store_order_number_seq'\)/);
  assert.match(source, /CREATE TRIGGER bm_store_orders_limits_and_number/);
  assert.doesNotMatch(source, /SECURITY DEFINER/i);
});

test("sequence hardening revokes public roles and preserves service_role trigger access", async () => {
  const source = await readFile(new URL(oneMigration("_restrict_store_order_sequence_access.sql"), migrationDir), "utf8");
  assert.match(source, /REVOKE ALL PRIVILEGES[\s\S]*FROM anon, authenticated/);
  assert.match(source, /ALTER DEFAULT PRIVILEGES FOR ROLE postgres/);
  assert.doesNotMatch(source, /ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin/);
  assert.match(source, /platform-owned supabase_admin role is a superuser/);
  assert.match(source, /GRANT USAGE ON SEQUENCE public\.store_order_number_seq TO service_role/);
  assert.match(source, /has_sequence_privilege\('service_role',[\s\S]*'USAGE'\)/);
});
