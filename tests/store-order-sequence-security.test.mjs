import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(
  new URL("../supabase/security/revoke_store_order_sequence_access.sql", import.meta.url),
  "utf8",
);

test("sequence remediation revokes all direct API-role sequence privileges", () => {
  assert.match(sql, /REVOKE ALL PRIVILEGES[\s\S]*?FROM anon, authenticated/);
  assert.match(sql, /ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public[\s\S]*?REVOKE ALL ON SEQUENCES FROM anon, authenticated/);
});

test("sequence remediation retains the permission required by the service-role insert trigger", () => {
  assert.match(sql, /has_sequence_privilege\('service_role',[\s\S]*?'USAGE'\)/);
  assert.doesNotMatch(sql, /REVOKE ALL PRIVILEGES[\s\S]*?FROM[^;]*service_role/i);
  assert.match(sql, /SECURITY INVOKER/);
});

test("sequence remediation verifies the resulting grants and runs transactionally", () => {
  assert.match(sql, /\bBEGIN;/);
  assert.match(sql, /RAISE EXCEPTION 'anon still has privileges/);
  assert.match(sql, /RAISE EXCEPTION 'authenticated still has privileges/);
  assert.match(sql, /COMMIT;\s*$/);
});
