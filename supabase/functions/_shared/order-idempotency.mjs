import { money } from "./order-pricing.mjs";

/**
 * Resolve the request idempotency key without coercing non-string JSON values.
 * @param {string | null} headerValue
 * @param {unknown} bodyValue
 * @returns {string}
 */
export function normalizeIdempotencyKey(headerValue, bodyValue) {
  const value = headerValue ?? bodyValue ?? "";
  if (value === "") return "";
  if (typeof value !== "string" || !/^[\\w.:-]{8,120}$/.test(value)) {
    throw new TypeError("Invalid idempotency key");
  }
  return value;
}

/**
 * Produce the exact same response shape for an order found before insert and
 * an order found after a concurrent idempotency-key conflict.
 * @param {Record<string, any>} priorOrder
 */
export function serializeDuplicateOrder(priorOrder) {
  const subtotal = Number(priorOrder.subtotal);
  const vatAmount = Number(priorOrder.vat_amount);
  return {
    success: true,
    duplicate: true,
    order: {
      id: priorOrder.id,
      order_number: priorOrder.order_number,
      subtotal: priorOrder.subtotal,
      vat_amount: priorOrder.vat_amount,
      pricing_option: priorOrder.pricing_option,
      discount_percent: priorOrder.discount_percent,
      discount_amount: priorOrder.discount_amount,
      catalog_products_total: priorOrder.catalog_products_total,
      payment_method: priorOrder.payment_method,
      products_total_incl_vat: money(subtotal + vatAmount),
      shipping_fee: priorOrder.shipping_fee,
      total: priorOrder.total,
      status: priorOrder.status,
      created_at: priorOrder.created_at,
    },
    items: priorOrder.items ?? [],
  };
}
