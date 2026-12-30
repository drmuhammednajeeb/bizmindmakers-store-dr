/**
 * Validate and consolidate client cart rows before product lookup.
 * @param {unknown} rawItems
 * @returns {Map<number, number>}
 */
export function normalizeOrderCart(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > 50) {
    throw new TypeError("Invalid cart items");
  }

  const cart = new Map();
  for (const item of rawItems) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new TypeError("Invalid product id or quantity");
    }

    const id = Number(item.product_id ?? item.productId ?? item.id);
    const quantity = Number(item.quantity ?? item.qty);
    if (!Number.isSafeInteger(id) || id < 1 ||
        !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new TypeError("Invalid product id or quantity");
    }

    const combinedQuantity = (cart.get(id) ?? 0) + quantity;
    if (combinedQuantity > 99) {
      throw new TypeError("Quantity limit exceeded");
    }
    cart.set(id, combinedQuantity);
  }
  return cart;
}
