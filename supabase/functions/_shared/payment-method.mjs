export const STORE_PAYMENT_FEATURES = Object.freeze({
  bankTransferEnabled: false,
});

const ACTIVE_PAYMENT_METHODS = Object.freeze(["cash", "whatsapp"]);
const FUTURE_PAYMENT_METHODS = Object.freeze(["transfer"]);

/**
 * Validate an order payment method.
 * Bank transfer is deliberately disabled until the store is licensed.
 * Pass an explicit enabled feature configuration only in a future approved release.
 * Older clients that omit the field retain the legacy WhatsApp fallback.
 */
export function normalizeStorePaymentMethod(value, features = STORE_PAYMENT_FEATURES) {
  if (value === undefined || value === null || value === "") return "whatsapp";
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (ACTIVE_PAYMENT_METHODS.includes(normalized)) return normalized;
  if (FUTURE_PAYMENT_METHODS.includes(normalized) && features?.bankTransferEnabled === true) {
    return normalized;
  }
  return null;
}
