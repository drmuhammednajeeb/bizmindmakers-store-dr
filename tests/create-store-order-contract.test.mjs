import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../supabase/functions/_shared/create-store-order-handler.mjs", import.meta.url),
  "utf8",
);

test("create-store-order uses strict idempotency key normalization", () => {
  assert.match(source, /normalizeIdempotencyKey\(/);
  assert.match(source, /Invalid idempotency key/);
});

test("both idempotency lookup paths serialize the same complete duplicate response", () => {
  assert.match(source, /serializeDuplicateOrder\(priorOrder\)/);
  assert.equal((source.match(/serializeDuplicateOrder\(priorOrder\)/g) || []).length, 2);
  assert.doesNotMatch(source, /duplicate:\s*true/);
});

test("order writes preserve the unique idempotency-key database constraint", async () => {
  const migration = await readFile(
    new URL("../supabase/migrations/20261104195329_create_central_store_orders_with_admin_rls.sql", import.meta.url),
    "utf8",
  );
  assert.match(migration, /create unique index if not exists store_orders_idempotency_key_uidx/);
  assert.match(migration, /where idempotency_key is not null/);
});
