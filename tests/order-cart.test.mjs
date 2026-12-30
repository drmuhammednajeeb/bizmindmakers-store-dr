import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOrderCart } from "../supabase/functions/_shared/order-cart.mjs";

test("accepts valid cart rows and supports legacy field aliases", () => {
  const cart = normalizeOrderCart([
    { product_id: 12, quantity: 2 },
    { productId: 13, qty: 3 },
    { id: 14, quantity: 1 },
  ]);
  assert.deepEqual([...cart.entries()], [[12, 2], [13, 3], [14, 1]]);
});

test("combines repeated product rows before server-side pricing", () => {
  const cart = normalizeOrderCart([
    { id: 4, quantity: 2 },
    { product_id: 4, qty: 3 },
  ]);
  assert.deepEqual([...cart.entries()], [[4, 5]]);
});

test("rejects absent, empty, and oversized carts", () => {
  for (const value of [undefined, null, {}, [], Array.from({ length: 51 }, (_, i) => ({ id: i + 1, quantity: 1 }))]) {
    assert.throws(() => normalizeOrderCart(value), /Invalid cart items/);
  }
});

test("rejects null, array, and primitive cart rows with a client validation error", () => {
  for (const item of [null, [], "product", 7, true]) {
    assert.throws(() => normalizeOrderCart([item]), /Invalid product id or quantity/);
  }
});

test("rejects invalid IDs and quantities", () => {
  const invalidRows = [
    { id: 0, quantity: 1 },
    { id: -1, quantity: 1 },
    { id: 1.5, quantity: 1 },
    { id: "not-an-id", quantity: 1 },
    { id: 1, quantity: 0 },
    { id: 1, quantity: 1.5 },
    { id: 1, quantity: 100 },
  ];
  for (const row of invalidRows) {
    assert.throws(() => normalizeOrderCart([row]), /Invalid product id or quantity/);
  }
});

test("rejects duplicate rows whose combined quantity exceeds 99", () => {
  assert.throws(
    () => normalizeOrderCart([{ id: 2, quantity: 60 }, { id: 2, quantity: 40 }]),
    /Quantity limit exceeded/,
  );
});

test("accepts a combined quantity of exactly 99", () => {
  const cart = normalizeOrderCart([{ id: 2, quantity: 60 }, { id: 2, quantity: 39 }]);
  assert.equal(cart.get(2), 99);
});
