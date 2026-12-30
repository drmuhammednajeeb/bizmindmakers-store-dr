import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateOrderLine,
  money,
  SHIPPING_FEE,
  VAT_RATE,
} from "../supabase/functions/_shared/order-pricing.mjs";

test("catalog pricing extracts VAT from tax-inclusive prices", () => {
  const line = calculateOrderLine(115, 1, 0);
  assert.deepEqual(line, {
    catalogUnitPrice: 115,
    catalogLineTotal: 115,
    discountedUnitPrice: 115,
    grossLineTotal: 115,
    netLineTotal: 100,
    lineVat: 15,
  });
});

test("visitor discount is applied to tax-inclusive unit price before VAT extraction", () => {
  const line = calculateOrderLine(115, 2, 5);
  assert.equal(line.catalogLineTotal, 230);
  assert.equal(line.discountedUnitPrice, 109.25);
  assert.equal(line.grossLineTotal, 218.5);
  assert.equal(line.netLineTotal, 190);
  assert.equal(line.lineVat, 28.5);
  assert.equal(money(line.netLineTotal + line.lineVat), line.grossLineTotal);
});

test("shipping remains a fixed fee outside product VAT", () => {
  assert.equal(VAT_RATE, 0.15);
  assert.equal(SHIPPING_FEE, 30);
  const line = calculateOrderLine(57.5, 2, 0);
  const finalTotal = money(line.grossLineTotal + SHIPPING_FEE);
  assert.equal(line.lineVat, 15);
  assert.equal(finalTotal, 145);
});

test("rounding is stable and preserves the existing line-level rounding order", () => {
  assert.equal(money(1.005), 1.01);
  assert.equal(money(10.999), 11);
  const line = calculateOrderLine(1.005, 3, 0);
  assert.equal(line.catalogUnitPrice, 1.01);
  assert.equal(line.catalogLineTotal, 3.01);
  assert.equal(line.discountedUnitPrice, 1.01);
});

test("rejects invalid price, quantity, and unsupported discount values", () => {
  assert.throws(() => calculateOrderLine(-1, 1, 0), RangeError);
  assert.throws(() => calculateOrderLine(Number.NaN, 1, 0), RangeError);
  assert.throws(() => calculateOrderLine(10, 0, 0), RangeError);
  assert.throws(() => calculateOrderLine(10, 100, 0), RangeError);
  assert.throws(() => calculateOrderLine(10, 1, 10), RangeError);
  assert.throws(() => money(Number.POSITIVE_INFINITY), TypeError);
});
