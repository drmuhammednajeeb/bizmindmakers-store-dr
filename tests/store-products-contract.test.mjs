import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../supabase/functions/store-products/index.ts", import.meta.url),
  "utf8",
);

test("store-products exposes the expected read and mutation methods", () => {
  assert.match(source, /req\.method === "GET"/);
  assert.match(source, /req\.method !== "POST" && req\.method !== "DELETE"/);
  assert.match(source, /req\.method === "POST"/);
  assert.match(source, /Access-Control-Allow-Methods/);
});

test("store-products requires the server-side store_admin app metadata claim for writes", () => {
  assert.match(source, /Authorization/);
  assert.match(source, /\/auth\/v1\/user/);
  assert.match(source, /user\?\.app_metadata\?\.store_admin !== true/);
});

test("store-products supports both single and bulk upserts", () => {
  assert.match(source, /body\?\.action === "bulk_upsert"/);
  assert.match(source, /on_conflict=id/);
  assert.match(source, /resolution=merge-duplicates/);
  assert.match(source, /normalizeProductBatch/);
  assert.match(source, /normalizeProductRow/);
  assert.match(source, /body\?\.action === "create"/);
  assert.match(source, /Prefer: "return=representation"/);
  assert.match(source, /Product ID already exists/);
  assert.match(source, /store_products\?select=id,product,sort_order,updated_at/);
});

test("store-products deletes only a validated positive product id", () => {
  assert.match(source, /Number\.isSafeInteger\(id\) \|\| id < 1/);
  assert.match(source, /method: "DELETE"/);
  assert.match(source, /Prefer: "return=representation"/);
  assert.match(source, /Product not found/);
  assert.match(source, /deletedRows\.length === 0/);
});


test("admin product creation uses insert-only mode while edits use upsert", async () => {
  const adminSource = await readFile(
    new URL("../assets/js/store-admin-orders.js", import.meta.url),
    "utf8",
  );
  assert.match(adminSource, /id === "" \? \{action:"create", product\} : \{product\}/);
});
