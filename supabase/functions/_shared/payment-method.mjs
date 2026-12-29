export const STORE_PAYMENT_METHODS = Object.freeze(["cash", "transfer", "whatsapp"]);

/**
 * Backward-compatible normalization for order submissions.
 * Older clients that omit the field continue to use the legacy WhatsApp method.
 */
export function normalizeStorePaymentMethod(value) {
  if (value === undefined || value === null || value === "") return "whatsapp";
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return STORE_PAYMENT_METHODS.includes(normalized) ? normalized : null;
}
