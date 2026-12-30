import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const handler = await readFile(
  new URL("../supabase/functions/_shared/create-store-order-handler.mjs", import.meta.url),
  "utf8",
);
const entrypoint = await readFile(
  new URL("../supabase/functions/create-store-order/index.ts", import.meta.url),
  "utf8",
);

test("create-store-order entrypoint serves the shared tested handler", () => {
  assert.match(entrypoint, /createStoreOrderHandler/);
  assert.match(entrypoint, /Deno\.serve/);
});

test("shared handler delegates cart validation to the tested parser", () => {
  assert.match(handler, /import \{ normalizeOrderCart \} from "\.\.\/\_shared\/order-cart\.mjs"/);
  assert.match(handler, /cart = normalizeOrderCart\(body\?\.items\)/);
  assert.match(handler, /}, 400, origin\)/);
});
