import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createStoreOrderHandler } from "../_shared/create-store-order-handler.mjs";

Deno.serve(createStoreOrderHandler({
  env: (name: string) => Deno.env.get(name),
  fetchImpl: fetch,
  logger: console,
}));
