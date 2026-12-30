import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../supabase/functions/create-store-order/index.ts", import.meta.url),
  "utf8",
);

test("create-store-order delegates cart validation to the shared tested parser", () => {
  assert.match(source, /import \{ normalizeOrderCart \} from "\.\.\/\_shared\/order-cart\.mjs"/);
  assert.match(source, /cart = normalizeOrderCart\(body\?\.items\)/);
  assert.match(source, /}, 400, origin\)/);
});
