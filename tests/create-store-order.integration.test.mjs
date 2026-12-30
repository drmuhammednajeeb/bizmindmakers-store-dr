import test from "node:test";
import assert from "node:assert/strict";
import { createStoreOrderHandler } from "../supabase/functions/_shared/create-store-order-handler.mjs";

const origin = "https://drmuhammednajeeb.github.io";
const baseEnv = {
  SUPABASE_URL: "https://project-ref.supabase.co",
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: "public-key" }),
  SUPABASE_SECRET_KEYS: JSON.stringify({ default: "secret-key" }),
};

function makeHandler(fetchImpl, env = baseEnv) {
  return createStoreOrderHandler({
    env: (name) => env[name],
    fetchImpl,
    logger: { error() {} },
  });
}

function makeRequest(body, headers = {}) {
  return new Request("https://edge.example/create-store-order", {
    method: "POST",
    headers: {
      origin,
      apikey: "public-key",
      "content-type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

function orderBody(overrides = {}) {
  return {
    customer: { name: "Test Customer", phone: "0551234567" },
    pricing_option: "catalog",
    payment_method: "cash",
    items: [{ product_id: 7, quantity: 2 }],
    ...overrides,
  };
}

function savedOrder(overrides = {}) {
  return {
    id: "order-uuid",
    order_number: "BM-0042",
    subtotal: "200.00",
    vat_amount: "30.00",
    pricing_option: "visitor_5",
    discount_percent: "5.00",
    discount_amount: "11.50",
    catalog_products_total: "230.00",
    payment_method: "cash",
    shipping_fee: "30.00",
    total: "248.50",
    status: "new",
    created_at: "2026-12-30T12:00:00.000Z",
    items: [{ product_id: 7, quantity: 2 }],
    ...overrides,
  };
}

test("rejects a disallowed origin before making database requests", async () => {
  let calls = 0;
  const handler = makeHandler(async () => { calls++; return new Response("[]"); });
  const response = await handler(makeRequest(orderBody(), { origin: "https://evil.example" }));
  assert.equal(response.status, 403);
  assert.equal(calls, 0);
});

test("rejects an invalid public API key before database requests", async () => {
  let calls = 0;
  const handler = makeHandler(async () => { calls++; return new Response("[]"); });
  const response = await handler(makeRequest(orderBody(), { apikey: "wrong-key" }));
  assert.equal(response.status, 401);
  assert.equal(calls, 0);
});

test("returns HTTP 400 for a null cart row instead of a generic server error", async () => {
  let calls = 0;
  const handler = makeHandler(async () => { calls++; return new Response("[]"); });
  const response = await handler(makeRequest(orderBody({ items: [null] })));
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid product id or quantity/);
  assert.equal(calls, 0);
});

test("creates an order using server-side product prices and tax-inclusive arithmetic", async () => {
  let insertedPayload;
  const handler = makeHandler(async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/rest/v1/store_products")) {
      assert.equal(init.headers.apikey, "secret-key");
      return new Response(JSON.stringify([
        { id: 7, product: { id: 7, price: 115, arName: "منتج تجريبي", points: 0.25 } },
      ]), { status: 200 });
    }
    if (url.pathname.endsWith("/rest/v1/store_orders") && init.method === "POST") {
      insertedPayload = JSON.parse(init.body);
      return new Response(JSON.stringify([{
        id: "order-uuid",
        order_number: "BM-0001",
        subtotal: insertedPayload.subtotal,
        vat_amount: insertedPayload.vat_amount,
        pricing_option: insertedPayload.pricing_option,
        discount_percent: insertedPayload.discount_percent,
        discount_amount: insertedPayload.discount_amount,
        catalog_products_total: insertedPayload.catalog_products_total,
        payment_method: insertedPayload.payment_method,
        shipping_fee: insertedPayload.shipping_fee,
        total: insertedPayload.total,
        status: "new",
        created_at: "2026-12-30T12:00:00.000Z",
      }]), { status: 201 });
    }
    throw new Error("Unexpected mocked fetch: " + url);
  });

  const response = await handler(makeRequest(orderBody()));
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.success, true);
  assert.equal(result.duplicate, false);
  assert.equal(insertedPayload.subtotal, 200);
  assert.equal(insertedPayload.vat_amount, 30);
  assert.equal(insertedPayload.catalog_products_total, 230);
  assert.equal(insertedPayload.shipping_fee, 30);
  assert.equal(insertedPayload.total, 260);
  assert.equal(insertedPayload.order_number, "PENDING");
  assert.equal(result.order.order_number, "BM-0001");
  assert.equal(result.items[0].points, 0.25);
});

test("returns a prior order without reading products or inserting again", async () => {
  const prior = savedOrder();
  let calls = 0;
  const handler = makeHandler(async (input) => {
    calls++;
    const url = new URL(String(input));
    assert.ok(url.pathname.endsWith("/rest/v1/store_orders"));
    assert.equal(url.searchParams.get("idempotency_key"), "eq.checkout-key-123");
    return new Response(JSON.stringify([prior]), { status: 200 });
  });
  const response = await handler(makeRequest(orderBody(), {
    "x-idempotency-key": "checkout-key-123",
  }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.duplicate, true);
  assert.equal(result.order.discount_percent, "5.00");
  assert.equal(result.order.discount_amount, "11.50");
  assert.equal(result.order.catalog_products_total, "230.00");
  assert.equal(result.order.products_total_incl_vat, 230);
  assert.equal(calls, 1);
});

test("recovers a concurrent idempotency conflict with the same complete response", async () => {
  const prior = savedOrder();
  let priorLookups = 0;
  let productLookups = 0;
  let inserts = 0;
  const handler = makeHandler(async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/rest/v1/store_orders") && !init.method) {
      priorLookups++;
      return new Response(JSON.stringify(priorLookups === 1 ? [] : [prior]), { status: 200 });
    }
    if (url.pathname.endsWith("/rest/v1/store_products")) {
      productLookups++;
      return new Response(JSON.stringify([
        { id: 7, product: { id: 7, price: 115, arName: "منتج", points: 0 } },
      ]), { status: 200 });
    }
    if (url.pathname.endsWith("/rest/v1/store_orders") && init.method === "POST") {
      inserts++;
      return new Response(JSON.stringify({ code: "23505" }), { status: 409 });
    }
    throw new Error("Unexpected mocked fetch: " + url);
  });
  const response = await handler(makeRequest(orderBody(), {
    "x-idempotency-key": "checkout-key-123",
  }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.duplicate, true);
  assert.equal(result.order.pricing_option, "visitor_5");
  assert.equal(result.order.discount_percent, "5.00");
  assert.equal(result.order.discount_amount, "11.50");
  assert.equal(result.order.catalog_products_total, "230.00");
  assert.equal(productLookups, 1);
  assert.equal(inserts, 1);
  assert.equal(priorLookups, 2);
});

test("maps the database phone-rate-limit exception to HTTP 429", async () => {
  const handler = makeHandler(async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/rest/v1/store_products")) {
      return new Response(JSON.stringify([
        { id: 7, product: { id: 7, price: 10, arName: "منتج", points: 0 } },
      ]), { status: 200 });
    }
    if (url.pathname.endsWith("/rest/v1/store_orders") && init.method === "POST") {
      return new Response("ORDER_RATE_LIMIT", { status: 400 });
    }
    throw new Error("Unexpected mocked fetch: " + url);
  });
  const response = await handler(makeRequest(orderBody()));
  assert.equal(response.status, 429);
  assert.match((await response.json()).error, /10/);
});
