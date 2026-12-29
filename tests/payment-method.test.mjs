import test from "node:test";
import assert from "node:assert/strict";
import { normalizeStorePaymentMethod } from "../supabase/functions/_shared/payment-method.mjs";

test("accepts cash on delivery", () => {
  assert.equal(normalizeStorePaymentMethod("cash"), "cash");
});

test("accepts bank transfer", () => {
  assert.equal(normalizeStorePaymentMethod("transfer"), "transfer");
});

test("keeps legacy WhatsApp behavior when older clients omit the field", () => {
  assert.equal(normalizeStorePaymentMethod(undefined), "whatsapp");
  assert.equal(normalizeStorePaymentMethod(null), "whatsapp");
});

test("normalizes case and surrounding whitespace", () => {
  assert.equal(normalizeStorePaymentMethod(" CASH "), "cash");
});

test("rejects unsupported payment methods and non-string values", () => {
  assert.equal(normalizeStorePaymentMethod("card"), null);
  assert.equal(normalizeStorePaymentMethod(12), null);
});
