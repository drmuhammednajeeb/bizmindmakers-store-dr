import "jsr:@supabase/functions-js/edge-runtime.d.ts";
// Product validation is kept inline so the deployed Edge Function is self-contained.
const MAX_PRODUCT_BATCH_SIZE = 250;
const MAX_PRODUCT_JSON_LENGTH = 65_536;
const MAX_BATCH_JSON_LENGTH = 1_000_000;
function invalid(message: string): never { throw new TypeError(message); }
function jsonByteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}
function normalizeProductRow(input: unknown, fallbackSortOrder = 0) {
  if (!input || typeof input !== "object" || Array.isArray(input)) invalid("Product must be an object");
  const wrapper = input as Record<string, any>;
  const candidate = wrapper.product ?? wrapper;
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) invalid("Product payload must be an object");
  const product = candidate as Record<string, any>;
  const rawId = wrapper.product ? (wrapper.id ?? product.id) : product.id;
  const id = rawId;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) invalid("Every product must have a positive integer id");
  if (product.id != null && (typeof product.id !== "number" || product.id !== id)) invalid("Product id must match its catalogue row id");
  const arNameValue = product.arName ?? product.name;
  const enNameValue = product.enName;
  const categoryValue = product.category;
  const imageValue = product.img ?? product.image ?? "";
  const price = product.price;
  const points = product.points;
  const productCodeValue = product.productCode;
  const productCode = String(productCodeValue ?? '').trim();
  if (!/^\\d{1,10}$/.test(productCode) || Number(productCode) < 1 || !Number.isSafeInteger(Number(productCode))) invalid('Official product SKU / Item# is required and must contain 1 to 10 digits');
  if (typeof arNameValue !== "string" || !arNameValue.trim() || arNameValue.trim().length > 180) invalid("Arabic product name is required and must be at most 180 characters");
  if (typeof enNameValue !== "string" || !enNameValue.trim() || enNameValue.trim().length > 180) invalid("English product name is required and must be at most 180 characters");
  if (typeof categoryValue !== "string" || !categoryValue.trim() || categoryValue.trim().length > 80) invalid("Product category is required and must be at most 80 characters");
  if (typeof imageValue !== "string" || imageValue.trim().length > 2048) invalid("Product image reference must be a string of at most 2048 characters");
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) invalid("Product price must be a finite non-negative number");
  if (typeof points !== "number" || !Number.isFinite(points) || points < 0) invalid("Product points must be a finite non-negative number");
  const arName = arNameValue.trim();
  const enName = enNameValue.trim();
  const category = categoryValue.trim();
  const image = imageValue.trim();
  const sortOrderRaw = wrapper.product ? (wrapper.sort_order ?? product.sort_order ?? fallbackSortOrder) : (product.sort_order ?? fallbackSortOrder);
  const sort_order = sortOrderRaw;
  if (typeof sort_order !== "number" || !Number.isSafeInteger(sort_order) || sort_order < 0) invalid("Product sort order must be a non-negative integer");
  const normalizedProduct = { ...product, id, productCode, arName, name: String(product.name ?? arName), enName, category, img: image, price, points };
  if (jsonByteLength(normalizedProduct) > MAX_PRODUCT_JSON_LENGTH) invalid("Product data exceeds the 64 KB limit");
  return { id, product: normalizedProduct, sort_order, updated_at: new Date().toISOString() };
}
function normalizeProductBatch(products: unknown) {
  if (!Array.isArray(products) || products.length < 1 || products.length > MAX_PRODUCT_BATCH_SIZE) invalid("Product batch must contain between 1 and 250 products");
  if (jsonByteLength(products) > MAX_BATCH_JSON_LENGTH) invalid("Product batch exceeds the 1 MB limit");
  const rows = products.map((item, index) => normalizeProductRow(item, index));
  const ids = new Set<number>();
  const skus = new Set<string>();
  const arabicNames = new Set<string>();
  const englishNames = new Set<string>();
  const normalizeName = (value: unknown) => String(value ?? "").normalize("NFKC").toLocaleLowerCase()
    .replace(/[\\u064B-\\u065F\\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي")
    .replace(/[^\\p{L}\\p{N}]/gu, "");
  for (const row of rows) {
    if (ids.has(row.id)) invalid("Product batch contains duplicate product ids");
    ids.add(row.id);
    const sku = String(Number(row.product.productCode));
    if (skus.has(sku)) invalid("Product batch contains duplicate SKU / Item# values");
    skus.add(sku);
    const ar = normalizeName(row.product.arName);
    const en = normalizeName(row.product.enName);
    if (arabicNames.has(ar) || englishNames.has(en)) invalid("Product batch contains a duplicate Arabic or English product name");
    arabicNames.add(ar);
    englishNames.add(en);
  }
  return rows;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL");
  const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  const secretRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!url || !publishableRaw) return json({ error: "Server configuration is incomplete" }, 500);

  let publishableKey: string;
  try { publishableKey = JSON.parse(publishableRaw).default; }
  catch { return json({ error: "Publishable key configuration is invalid" }, 500); }
  if (!publishableKey) return json({ error: "Publishable key is missing" }, 500);

  try {
    if (req.method === "GET") {
      const response = await fetch(
        `${url}/rest/v1/store_products?select=id,product,sort_order,updated_at&order=sort_order.asc,id.asc`,
        { headers: { apikey: publishableKey } },
      );
      const rows = await response.json();
      if (!response.ok) return json({ error: rows?.message || "Unable to load products" }, response.status);
      return json({ products: Array.isArray(rows) ? rows.map((row: any) => row.product) : [] });
    }
    if (req.method !== "POST" && req.method !== "DELETE") return json({ error: "Method not allowed" }, 405);

    const match = (req.headers.get("Authorization") ?? "").match(/^Bearer\s+(.+)$/i);
    if (!match) return json({ error: "Sign-in required" }, 401);
    const userResponse = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: publishableKey, Authorization: `Bearer ${match[1]}` },
    });
    if (!userResponse.ok) return json({ error: "Invalid or expired session" }, 401);
    const user = await userResponse.json();
    if (user?.app_metadata?.store_admin !== true) return json({ error: "Administrator permission required" }, 403);

    let secretKey: string;
    try { secretKey = JSON.parse(secretRaw ?? "{}").default; }
    catch { return json({ error: "Secret key configuration is invalid" }, 500); }
    if (!secretKey) return json({ error: "Server secret key is missing" }, 500);

    // New Supabase secret keys are sent as apikey, never as a Bearer JWT.
    const dbHeaders = {
      apikey: secretKey,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    };

    if (req.method === "POST") {
      const body = await req.json();
      if (body?.action === "bulk_upsert") {
        if (!Array.isArray(body.products)) return json({ error: "products must be an array" }, 400);
        let rows;
        try {
          rows = normalizeProductBatch(body.products);
        } catch (error) {
          return json({ error: error instanceof Error ? error.message : "Invalid product batch" }, 400);
        }
        const response = await fetch(`${url}/rest/v1/store_products?on_conflict=id`, {
          method: "POST",
          headers: { ...dbHeaders, Prefer: "resolution=merge-duplicates,return=representation" },
          body: JSON.stringify(rows),
        });
        const data = await response.json();
        return json(data, response.status);
      }

      if (body?.action === "create") {
        let row;
        try {
          row = normalizeProductRow(body.product ?? body);
        } catch (error) {
          return json({ error: error instanceof Error ? error.message : "Invalid product" }, 400);
        }
        const response = await fetch(`${url}/rest/v1/store_products`, {
          method: "POST",
          headers: { ...dbHeaders, Prefer: "return=representation" },
          body: JSON.stringify(row),
        });
        const data = await response.json();
        if (response.status === 409) {
          return json({ error: "تم منع إضافة المنتج: رقم SKU أو الاسم مسجل مسبقاً. حدّث الكتالوج وتحقق من المنتج الموجود." }, 409);
        }
        return json(data, response.status);
      }

      let row;
      try {
        row = normalizeProductRow(body?.product ?? body);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : "Invalid product" }, 400);
      }
      const response = await fetch(`${url}/rest/v1/store_products?on_conflict=id`, {
        method: "POST",
        headers: { ...dbHeaders, Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify(row),
      });
      const data = await response.json();
      return json(data, response.status);
    }

    const body = await req.json().catch(() => ({}));
    const id = Number(body?.id ?? new URL(req.url).searchParams.get("id"));
    if (!Number.isSafeInteger(id) || id < 1) return json({ error: "A valid product id is required" }, 400);
    const response = await fetch(`${url}/rest/v1/store_products?id=eq.${id}`, {
      method: "DELETE",
      headers: { ...dbHeaders, Prefer: "return=representation" },
    });
    const deletedRows = response.ok ? await response.json() : null;
    if (!response.ok) return json(await response.json(), response.status);
    if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
      return json({ error: "Product not found" }, 404);
    }
    return json({ success: true, id });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected server error" }, 500);
  }
});
