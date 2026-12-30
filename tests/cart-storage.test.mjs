import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../assets/js/store-state-preferences.js", import.meta.url), "utf8");
const match = source.match(/function bmLoadPersistedCart\(\) \{[\s\S]*?\n    \}/);
assert.ok(match, "persisted cart loader must exist");

function loadCart(rawValue) {
  const warnings = [];
  const localStorage = {
    getItem(key) {
      assert.equal(key, "forever_cart");
      return rawValue;
    },
  };
  const fn = new Function(
    "localStorage",
    "console",
    match[0] + "\nreturn bmLoadPersistedCart;"
  )(localStorage, { warn: (...args) => warnings.push(args) });
  return { cart: fn(), warnings };
}

test("restores valid cart items and preserves stable product IDs", () => {
  const { cart } = loadCart(JSON.stringify([
    { product_id: 42, name: "Aloe Gel", price: 99, img: "gel.webp", qty: 2 },
    { name: "Legacy Product", price: 50, img: "", qty: 1 },
  ]));
  assert.deepEqual(cart, [
    { product_id: 42, name: "Aloe Gel", price: 99, img: "gel.webp", qty: 2 },
    { name: "Legacy Product", price: 50, img: "", qty: 1 },
  ]);
});

test("filters invalid records and out-of-range quantities", () => {
  const { cart } = loadCart(JSON.stringify([
    { product_id: 1, name: "Valid", price: 10, qty: 1 },
    { product_id: 2, name: "Zero quantity", price: 10, qty: 0 },
    { product_id: 3, name: "Too many", price: 10, qty: 100 },
    { product_id: 4, name: "Bad price", price: -1, qty: 1 },
    null,
    "invalid",
  ]));
  assert.deepEqual(cart, [
    { product_id: 1, name: "Valid", price: 10, img: "", qty: 1 },
  ]);
});

test("malformed JSON returns an empty cart without modifying stored data", () => {
  const raw = "{broken-json";
  const { cart, warnings } = loadCart(raw);
  assert.deepEqual(cart, []);
  assert.equal(warnings.length, 1);
  assert.equal(raw, "{broken-json");
});

test("non-array persisted values are rejected safely", () => {
  const { cart, warnings } = loadCart(JSON.stringify({ product_id: 1 }));
  assert.deepEqual(cart, []);
  assert.equal(warnings.length, 1);
});
