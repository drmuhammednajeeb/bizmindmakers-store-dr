import test from "node:test";
import assert from "node:assert/strict";
import { normalizeStorePaymentMethod, STORE_PAYMENT_FEATURES } from "../supabase/functions/_shared/payment-method.mjs";

test("accepts cash on delivery", () => {
  assert.equal(normalizeStorePaymentMethod("cash"), "cash");
});

test("keeps legacy WhatsApp behavior when older clients omit the field", () => {
  assert.equal(normalizeStorePaymentMethod(undefined), "whatsapp");
  assert.equal(normalizeStorePaymentMethod(null), "whatsapp");
});

test("normalizes case and surrounding whitespace", () => {
  assert.equal(normalizeStorePaymentMethod(" CASH "), "cash");
});

test("rejects bank transfer while the licensing feature flag is disabled", () => {
  assert.equal(STORE_PAYMENT_FEATURES.bankTransferEnabled, false);
  assert.equal(normalizeStorePaymentMethod("transfer"), null);
});

test("allows bank transfer only when an explicit future feature configuration enables it", () => {
  assert.equal(normalizeStorePaymentMethod("transfer", { bankTransferEnabled: true }), "transfer");
});

test("rejects unsupported payment methods and non-string values", () => {
  assert.equal(normalizeStorePaymentMethod("card"), null);
  assert.equal(normalizeStorePaymentMethod(12), null);
});
