import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { normalizeStorePaymentMethod } from "../_shared/payment-method.mjs";

const allowedOrigins = new Set([
  "https://bizmindmakers-store-dr.vercel.app",
  "https://drmuhammednajeeb.github.io",
]);
const VAT_RATE = 0.15;
const SHIPPING_FEE = 30;

const corsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin)
    ? origin
    : "https://bizmindmakers-store-dr.vercel.app",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
  "Content-Type": "application/json",
});
const out = (data: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(data), { status, headers: corsHeaders(origin) });

function keyFromEnv(name: string): string | null {
  try {
    const value = JSON.parse(Deno.env.get(name) ?? "{}").default;
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}
function money(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) {
      return out({ error: "Origin not allowed" }, 403, origin);
    }
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") return out({ error: "Method not allowed" }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return out({ error: "Origin not allowed" }, 403, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const publicKey = keyFromEnv("SUPABASE_PUBLISHABLE_KEYS");
  const secretKey = keyFromEnv("SUPABASE_SECRET_KEYS");
  if (!url || !publicKey || !secretKey) return out({ error: "Server configuration error" }, 500, origin);
  if (req.headers.get("apikey") !== publicKey) return out({ error: "Invalid API key" }, 401, origin);

  try {
    const body = await req.json();
    const customer = body?.customer ?? {};
    const name = String(customer.name ?? body.customer_name ?? "").trim().slice(0, 120);
    const phone = String(customer.phone ?? body.customer_phone ?? "").trim().slice(0, 24);
    const email = String(customer.email ?? body.customer_email ?? "").trim().slice(0, 160);
    if (name.length < 2 || phone.replace(/\D/g, "").length < 8) {
      return out({ error: "Customer name and valid phone are required" }, 400, origin);
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return out({ error: "Invalid email" }, 400, origin);
    }

    const pricingOption = body?.pricing_option === "visitor_5" ? "visitor_5" : body?.pricing_option === "catalog" ? "catalog" : null;
    if (!pricingOption) return out({ error: "Please select a valid pricing option" }, 400, origin);
    const discountPercent = pricingOption === "visitor_5" ? 5 : 0;
    const paymentMethod = normalizeStorePaymentMethod(body?.payment_method);
    if (!paymentMethod) return out({ error: "Please select a valid payment method" }, 400, origin);

    const rawItems = body?.items;
    if (!Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > 50) {
      return out({ error: "Invalid cart items" }, 400, origin);
    }
    const cart = new Map<number, number>();
    for (const item of rawItems) {
      const id = Number(item.product_id ?? item.productId ?? item.id);
      const qty = Number(item.quantity ?? item.qty);
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(qty) || qty < 1 || qty > 99) {
        return out({ error: "Invalid product id or quantity" }, 400, origin);
      }
      cart.set(id, (cart.get(id) ?? 0) + qty);
      if (cart.get(id)! > 99) return out({ error: "Quantity limit exceeded" }, 400, origin);
    }

    const dbHeaders = {
      apikey: secretKey,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    };
    const idem = req.headers.get("x-idempotency-key") ?? body.idempotency_key ?? "";
    if (idem && !/^[\w.:-]{8,120}$/.test(idem)) {
      return out({ error: "Invalid idempotency key" }, 400, origin);
    }
    if (idem) {
      const q = new URL(url + "/rest/v1/store_orders");
      q.searchParams.set("select", "id,order_number,total,status,created_at,subtotal,vat_amount,shipping_fee,items,pricing_option,discount_percent,discount_amount,catalog_products_total,payment_method");
      q.searchParams.set("idempotency_key", "eq." + idem);
      const prior = await fetch(q, { headers: dbHeaders });
      if (!prior.ok) return out({ error: "Could not check duplicate order" }, 502, origin);
      const rows = await prior.json();
      if (rows.length) {
        const priorOrder = rows[0];
        return out({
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
            products_total_incl_vat: money(Number(priorOrder.subtotal) + Number(priorOrder.vat_amount)),
            shipping_fee: priorOrder.shipping_fee,
            total: priorOrder.total,
            status: priorOrder.status,
            created_at: priorOrder.created_at,
          },
          items: priorOrder.items ?? [],
        }, 200, origin);
      }
    }

    const ids = [...cart.keys()];
    const productUrl = new URL(url + "/rest/v1/store_products");
    productUrl.searchParams.set("select", "id,product");
    productUrl.searchParams.set("id", "in.(" + ids.join(",") + ")");
    const productResponse = await fetch(productUrl, { headers: { apikey: secretKey } });
    if (!productResponse.ok) return out({ error: "Could not verify products" }, 502, origin);
    const rows = await productResponse.json();
    const byId = new Map(rows.map((r: any) => [Number(r.id), r.product]));
    if (byId.size !== ids.length) {
      return out({ error: "A product is unavailable; refresh your cart" }, 409, origin);
    }

    let subtotal = 0; // قيمة المنتجات قبل الضريبة بعد الخصم
    let vatAmount = 0; // الضريبة المستخرجة من السعر الشامل بعد الخصم
    let productsTotalInclVat = 0;
    let catalogProductsTotal = 0;
    const items = [];
    for (const [id, quantity] of cart) {
      const product: any = byId.get(id);
      const grossUnitPrice = Number(product?.price);
      if (!Number.isFinite(grossUnitPrice) || grossUnitPrice < 0) {
        return out({ error: "Product price is invalid" }, 409, origin);
      }
      const catalogLineTotal = money(grossUnitPrice * quantity);
      const discountedUnitPrice = money(grossUnitPrice * (1 - discountPercent / 100));
      const grossLineTotal = money(discountedUnitPrice * quantity);
      const netLineTotal = money(grossLineTotal / (1 + VAT_RATE));
      const lineVat = money(grossLineTotal - netLineTotal);
      subtotal = money(subtotal + netLineTotal);
      vatAmount = money(vatAmount + lineVat);
      productsTotalInclVat = money(productsTotalInclVat + grossLineTotal);
      catalogProductsTotal = money(catalogProductsTotal + catalogLineTotal);
      items.push({
        product_id: id,
        name: String(product.arName ?? product.name ?? product.enName ?? ("Product " + id)).slice(0, 180),
        quantity,
        catalog_unit_price_incl_vat: money(grossUnitPrice),
        unit_price: discountedUnitPrice,
        unit_price_incl_vat: discountedUnitPrice,
        line_total: grossLineTotal,
        line_total_before_vat: netLineTotal,
        line_vat_amount: lineVat,
        line_total_incl_vat: grossLineTotal,
        points: Number.isFinite(Number(product.points)) ? Number(product.points) : 0,
      });
    }

    // رسوم الشحن ثابتة 30 ريالاً، ولا تدخل ضمن وعاء ضريبة المنتجات.
    const shippingFee = SHIPPING_FEE;
    const total = money(productsTotalInclVat + shippingFee);
    const orderNumber = "PENDING"; // The database trigger assigns the unique BM-0001 style sequence.
    const payload = {
      order_number: orderNumber,
      customer_name: name,
      customer_phone: phone,
      customer_email: email || null,
      delivery_address: String(customer.address ?? body.delivery_address ?? "").slice(0, 500) || null,
      delivery_city: String(customer.city ?? body.delivery_city ?? "").slice(0, 100) || null,
      customer_notes: String(customer.notes ?? body.customer_notes ?? "").slice(0, 1000) || null,
      items,
      subtotal,
      vat_amount: vatAmount,
      pricing_option: pricingOption,
      discount_percent: discountPercent,
      discount_amount: money(catalogProductsTotal - productsTotalInclVat),
      catalog_products_total: catalogProductsTotal,
      shipping_fee: shippingFee,
      total,
      currency: "SAR",
      status: "new",
      payment_method: paymentMethod,
      idempotency_key: idem || null,
    };

    const inserted = await fetch(url + "/rest/v1/store_orders", {
      method: "POST",
      headers: dbHeaders,
      body: JSON.stringify(payload),
    });
    if (!inserted.ok) {
      const detail = await inserted.text();
      console.error("Order insert failed", inserted.status, detail);
      if (detail.includes("ORDER_RATE_LIMIT")) {
        return out({ error: "تم بلوغ الحد المسموح لهذا الرقم: 10 طلبات خلال آخر 24 ساعة. يرجى المحاولة بعد انتهاء فترة الانتظار." }, 429, origin);
      }
      if (detail.includes("ORDER_NUMBER_CAPACITY_REACHED")) {
        return out({ error: "تم الوصول إلى الحد الأعلى لترقيم الطلبات المكون من أربعة أرقام. يرجى التواصل مع إدارة المتجر." }, 503, origin);
      }
      if (inserted.status === 409 && idem) {
        const retryUrl = new URL(url + "/rest/v1/store_orders");
        retryUrl.searchParams.set("select", "id,order_number,total,status,created_at,subtotal,vat_amount,shipping_fee,items,pricing_option,discount_percent,discount_amount,catalog_products_total,payment_method");
        retryUrl.searchParams.set("idempotency_key", "eq." + idem);
        const retry = await fetch(retryUrl, { headers: dbHeaders });
        const retryRows = retry.ok ? await retry.json() : [];
        if (retryRows.length) {
          const priorOrder = retryRows[0];
          return out({
            success: true,
            duplicate: true,
            order: {
              id: priorOrder.id,
              order_number: priorOrder.order_number,
              subtotal: priorOrder.subtotal,
              vat_amount: priorOrder.vat_amount,
              payment_method: priorOrder.payment_method,
              products_total_incl_vat: money(Number(priorOrder.subtotal) + Number(priorOrder.vat_amount)),
              shipping_fee: priorOrder.shipping_fee,
              total: priorOrder.total,
              status: priorOrder.status,
              created_at: priorOrder.created_at,
            },
            items: priorOrder.items ?? [],
          }, 200, origin);
        }
      }
      return out({ error: "Could not save order" }, 502, origin);
    }
    const savedRows = await inserted.json();
    const saved = savedRows[0];
    if (!saved) return out({ error: "Order save was not confirmed" }, 502, origin);
    return out({
      success: true,
      duplicate: false,
      order: {
        id: saved.id,
        order_number: saved.order_number,
        subtotal: saved.subtotal,
        vat_amount: saved.vat_amount,
        pricing_option: saved.pricing_option,
        discount_percent: saved.discount_percent,
        discount_amount: saved.discount_amount,
        catalog_products_total: saved.catalog_products_total,
        payment_method: saved.payment_method,
        products_total_incl_vat: productsTotalInclVat,
        shipping_fee: saved.shipping_fee,
        total: saved.total,
        status: saved.status,
        created_at: saved.created_at,
      },
      items,
    }, 201, origin);
  } catch (error) {
    console.error("create-store-order error", error);
    return out({ error: "Unexpected server error" }, 500, origin);
  }
});