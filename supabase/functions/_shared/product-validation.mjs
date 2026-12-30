export const MAX_PRODUCT_BATCH_SIZE = 250;
export const MAX_PRODUCT_JSON_LENGTH = 65_536;
export const MAX_BATCH_JSON_LENGTH = 1_000_000;

function invalid(message) {
  throw new TypeError(message);
}

function jsonByteLength(value) {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

/**
 * Validates and normalizes one product row before it is written to Postgres.
 * Accepts either a product object or a { id, product, sort_order } wrapper.
 * @param {unknown} input
 * @param {number} fallbackSortOrder
 */
export function normalizeProductRow(input, fallbackSortOrder = 0) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    invalid("Product must be an object");
  }

  const wrapper = /** @type {Record<string, any>} */ (input);
  const candidate = wrapper.product ?? wrapper;
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    invalid("Product payload must be an object");
  }

  const product = /** @type {Record<string, any>} */ (candidate);
  const rawId = wrapper.product ? (wrapper.id ?? product.id) : product.id;
  const id = rawId;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) {
    invalid("Every product must have a positive integer id");
  }
  if (product.id != null && (typeof product.id !== "number" || product.id !== id)) {
    invalid("Product id must match its catalogue row id");
  }

  const arNameValue = product.arName ?? product.name;
  const enNameValue = product.enName;
  const categoryValue = product.category;
  const imageValue = product.img ?? product.image;
  const price = product.price;
  const points = product.points;

  if (typeof arNameValue !== "string" || !arNameValue.trim() || arNameValue.trim().length > 180) invalid("Arabic product name is required and must be at most 180 characters");
  if (typeof enNameValue !== "string" || !enNameValue.trim() || enNameValue.trim().length > 180) invalid("English product name is required and must be at most 180 characters");
  if (typeof categoryValue !== "string" || !categoryValue.trim() || categoryValue.trim().length > 80) invalid("Product category is required and must be at most 80 characters");
  if (typeof imageValue !== "string" || !imageValue.trim() || imageValue.trim().length > 2048) invalid("Product image reference is required and must be at most 2048 characters");
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) invalid("Product price must be a finite non-negative number");
  if (typeof points !== "number" || !Number.isFinite(points) || points < 0) invalid("Product points must be a finite non-negative number");

  const arName = arNameValue.trim();
  const enName = enNameValue.trim();
  const category = categoryValue.trim();
  const image = imageValue.trim();

  const sortOrderRaw = wrapper.product
    ? (wrapper.sort_order ?? product.sort_order ?? fallbackSortOrder)
    : (product.sort_order ?? fallbackSortOrder);
  const sort_order = sortOrderRaw;
  if (typeof sort_order !== "number" || !Number.isSafeInteger(sort_order) || sort_order < 0) {
    invalid("Product sort order must be a non-negative integer");
  }

  const normalizedProduct = {
    ...product,
    id,
    arName,
    name: String(product.name ?? arName),
    enName,
    category,
    img: image,
    price,
    points,
  };
  if (jsonByteLength(normalizedProduct) > MAX_PRODUCT_JSON_LENGTH) {
    invalid("Product data exceeds the 64 KB limit");
  }

  return {
    id,
    product: normalizedProduct,
    sort_order,
    updated_at: new Date().toISOString(),
  };
}

/**
 * @param {unknown} products
 */
export function normalizeProductBatch(products) {
  if (!Array.isArray(products) || products.length < 1 || products.length > MAX_PRODUCT_BATCH_SIZE) {
    invalid("Product batch must contain between 1 and 250 products");
  }
  if (jsonByteLength(products) > MAX_BATCH_JSON_LENGTH) {
    invalid("Product batch exceeds the 1 MB limit");
  }

  const rows = products.map((item, index) => normalizeProductRow(item, index));
  const ids = new Set();
  for (const row of rows) {
    if (ids.has(row.id)) invalid("Product batch contains duplicate product ids");
    ids.add(row.id);
  }
  return rows;
}
