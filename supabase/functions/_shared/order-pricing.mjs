export const VAT_RATE = 0.15;
export const SHIPPING_FEE = 30;

/** @param {number} value */
export function money(value) {
  if (!Number.isFinite(value)) {
    throw new TypeError("Money value must be finite");
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates one cart line using the store's tax-inclusive catalogue prices.
 * @param {number} grossUnitPrice
 * @param {number} quantity
 * @param {number} discountPercent
 */
export function calculateOrderLine(grossUnitPrice, quantity, discountPercent = 0) {
  if (!Number.isFinite(grossUnitPrice) || grossUnitPrice < 0) {
    throw new RangeError("Product price must be a finite non-negative number");
  }
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new RangeError("Product quantity must be an integer from 1 to 99");
  }
  if (discountPercent !== 0 && discountPercent !== 5) {
    throw new RangeError("Unsupported discount percentage");
  }

  const catalogUnitPrice = money(grossUnitPrice);
  const catalogLineTotal = money(catalogUnitPrice * quantity);
  const discountedUnitPrice = money(catalogUnitPrice * (1 - discountPercent / 100));
  const grossLineTotal = money(discountedUnitPrice * quantity);
  const netLineTotal = money(grossLineTotal / (1 + VAT_RATE));
  const lineVat = money(grossLineTotal - netLineTotal);

  return {
    catalogUnitPrice,
    catalogLineTotal,
    discountedUnitPrice,
    grossLineTotal,
    netLineTotal,
    lineVat,
  };
}
