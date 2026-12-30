import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../assets/js/store-state-preferences.js", import.meta.url),
  "utf8",
);
const match = source.match(/let products = (\[[\s\S]*?\n    \]);/);
assert.ok(match, "fallback product catalogue must exist");
const products = new Function("return " + match[1])();

test("offline fallback catalogue mirrors all 53 central product IDs", () => {
  assert.equal(products.length, 53);
  assert.deepEqual(products.map(product => product.id), Array.from({ length: 53 }, (_, index) => index + 1));
});

test("offline fallback catalogue has complete names, images, prices, and numeric points", () => {
  for (const product of products) {
    assert.equal(typeof product.arName, "string", "Arabic name is required for product " + product.id);
    assert.equal(typeof product.enName, "string", "English name is required for product " + product.id);
    assert.equal(typeof product.img, "string", "Image reference is required for product " + product.id);
    assert.ok(Number.isFinite(product.price) && product.price >= 0, "Price must be valid for product " + product.id);
    assert.ok(Number.isFinite(product.points) && product.points >= 0, "Points must be valid for product " + product.id);
  }
});

test("fallback catalogue refreshes old saved browser catalogues once", () => {
  assert.match(source, /const PRODUCT_CATALOG_VERSION = '2026-12-30-v2';/);
  assert.equal(products.find(product => product.id === 1)?.fixedPrice, true);
});
