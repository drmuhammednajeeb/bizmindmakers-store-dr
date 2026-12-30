import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeIdempotencyKey,
  serializeDuplicateOrder,
} from "../supabase/functions/_shared/order-idempotency.mjs";

test("accepts absent idempotency keys for legacy clients", () => {
  assert.equal(normalizeIdempotencyKey(null, undefined), "");
  assert.equal(normalizeIdempotencyKey(null, null), "");
  assert.equal(normalizeIdempotencyKey("", undefined), "");
});

test("accepts bounded string idempotency keys", () => {
  assert.equal(normalizeIdempotencyKey("client-key-0001", undefined), "client-key-0001");
  assert.equal(normalizeIdempotencyKey(null, "checkout:12345678"), "checkout:12345678");
  assert.equal(normalizeIdempotencyKey(null, "a".repeat(120)), "a".repeat(120));
});

test("rejects non-string and malformed idempotency keys without coercion", () => {
  for (const value of [12345678, true, {}, [], "short", "contains spaces", "x".repeat(121)]) {
    assert.throws(() => normalizeIdempotencyKey(null, value), /Invalid idempotency key/);
  }
});

test("header idempotency key takes precedence over body value", () => {
  assert.equal(
    normalizeIdempotencyKey("header-key-123", "body-key-123"),
    "header-key-123",
  );
});

test("duplicate response includes the same pricing metadata regardless of lookup path", () => {
  const stored = {
    id: "order-uuid",
    order_number: "BM-0042",
    subtotal: "100.00",
    vat_amount: "15.00",
    pricing_option: "visitor_5",
    discount_percent: "5.00",
    discount_amount: "5.75",
    catalog_products_total: "115.00",
    payment_method: "cash",
    shipping_fee: "30.00",
    total: "140.00",
    status: "new",
    created_at: "2026-12-30T12:00:00.000Z",
    items: [{ product_id: 7, quantity: 1 }],
  };
  const response = serializeDuplicateOrder(stored);
  assert.equal(response.success, true);
  assert.equal(response.duplicate, true);
  assert.equal(response.order.pricing_option, "visitor_5");
  assert.equal(response.order.discount_percent, "5.00");
  assert.equal(response.order.discount_amount, "5.75");
  assert.equal(response.order.catalog_products_total, "115.00");
  assert.equal(response.order.products_total_incl_vat, 115);
  assert.deepEqual(response.items, stored.items);
});

test("duplicate response safely defaults missing items to an empty array", () => {
  const response = serializeDuplicateOrder({
    id: "order-uuid",
    subtotal: "0",
    vat_amount: "0",
  });
  assert.deepEqual(response.items, []);
});
