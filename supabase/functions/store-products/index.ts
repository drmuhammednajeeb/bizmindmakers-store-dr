import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { normalizeProductRow, normalizeProductBatch } from "../_shared/product-validation.mjs";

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
          return json({ error: "Product ID already exists. Refresh the catalogue and retry." }, 409);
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
