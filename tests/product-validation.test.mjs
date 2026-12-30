import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PRODUCT_BATCH_SIZE,
  normalizeProductBatch,
  normalizeProductRow,
} from "../supabase/functions/_shared/product-validation.mjs";

const validProduct = (id = 1) => ({
  id,
  arName: "منتج تجريبي",
  enName: "Sample Product",
  category: "care",
  img: "815.webp",
  price: 100,
  points: 1.25,
});

test("normalizes valid product values and returns the central table row shape", () => {
  const row = normalizeProductRow(validProduct(7), 4);
  assert.equal(row.id, 7);
  assert.equal(row.product.id, 7);
  assert.equal(row.product.price, 100);
  assert.equal(row.product.points, 1.25);
  assert.equal(row.sort_order, 4);
  assert.ok(Number.isFinite(Date.parse(row.updated_at)));
});

test("supports wrapped product rows and rejects mismatched row/product ids", () => {
  const row = normalizeProductRow({
    id: 9,
    sort_order: 12,
    product: validProduct(9),
  });
  assert.equal(row.id, 9);
  assert.equal(row.sort_order, 12);
  assert.throws(() => normalizeProductRow({ id: 9, product: validProduct(10) }), /must match/);
});

test("rejects incomplete names, categories, images, prices, and points", () => {
  for (const mutate of [
    p => { p.arName = ""; },
    p => { p.enName = ""; },
    p => { p.category = ""; },
    p => { p.img = ""; },
    p => { p.price = -1; },
    p => { p.price = "not-a-price"; },
    p => { p.points = -0.1; },
    p => { p.points = "not-points"; },
    p => { p.price = "100"; },
    p => { p.points = "1.25"; },
  ]) {
    const product = validProduct();
    mutate(product);
    assert.throws(() => normalizeProductRow(product), TypeError);
  }
});

test("rejects unsafe ids, sort orders, arrays, and oversized product payloads", () => {
  assert.throws(() => normalizeProductRow([]), /object/);
  assert.throws(() => normalizeProductRow({ ...validProduct(), id: 0 }), /positive integer/);
  assert.throws(() => normalizeProductRow({ ...validProduct(), id: "1" }), /positive integer/);
  assert.throws(() => normalizeProductRow({ ...validProduct(), sort_order: -1 }), /sort order/);
  assert.throws(() => normalizeProductRow({ ...validProduct(), sort_order: "2" }), /sort order/);
  assert.throws(() => normalizeProductRow({ ...validProduct(), description: "x".repeat(70_000) }), /64 KB/);
});

test("bulk validation rejects empty, oversized, duplicate, and over-limit batches", () => {
  assert.throws(() => normalizeProductBatch([]), /between 1 and 250/);
  assert.throws(() => normalizeProductBatch(Array.from({ length: MAX_PRODUCT_BATCH_SIZE + 1 }, (_, i) => validProduct(i + 1))), /between 1 and 250/);
  assert.throws(() => normalizeProductBatch([validProduct(1), validProduct(1)]), /duplicate/);
  const oversizedBatch = Array.from({ length: 17 }, (_, i) => ({
    ...validProduct(i + 1),
    description: "x".repeat(60_000),
  }));
  assert.throws(() => normalizeProductBatch(oversizedBatch), /1 MB/);
});

test("bulk validation normalizes all 53 current catalogue ids", () => {
  const rows = normalizeProductBatch(Array.from({ length: 53 }, (_, i) => validProduct(i + 1)));
  assert.equal(rows.length, 53);
  assert.deepEqual(rows.map(row => row.id), Array.from({ length: 53 }, (_, i) => i + 1));
});
