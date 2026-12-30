import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(
  new URL("../supabase/security/revoke_store_order_sequence_access.sql", import.meta.url),
  "utf8",
);

test("sequence remediation revokes direct API-role access and postgres-owned defaults", () => {
  assert.match(sql, /REVOKE ALL PRIVILEGES[\s\S]*?FROM anon, authenticated/);
  assert.match(sql, /ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public[\s\S]*?REVOKE ALL ON SEQUENCES FROM anon, authenticated/);
  assert.doesNotMatch(sql, /ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin/);
  assert.match(sql, /platform-owned supabase_admin role is a superuser/);
});

test("sequence remediation explicitly preserves service-role trigger access", () => {
  assert.match(sql, /GRANT USAGE ON SEQUENCE public\.store_order_number_seq TO service_role/);
  assert.match(sql, /has_sequence_privilege\('service_role',[\s\S]*?'USAGE'\)/);
  assert.doesNotMatch(sql, /REVOKE ALL PRIVILEGES[\s\S]*?FROM[^;]*service_role/i);
  assert.match(sql, /SECURITY INVOKER/);
});

test("sequence remediation verifies the resulting grants and runs transactionally", () => {
  assert.match(sql, /\bBEGIN;/);
  assert.match(sql, /RAISE EXCEPTION 'anon still has privileges/);
  assert.match(sql, /RAISE EXCEPTION 'authenticated still has privileges/);
  assert.match(sql, /postgres default sequence privileges still include anon or authenticated/);
  assert.match(sql, /COMMIT;\s*$/);
});
