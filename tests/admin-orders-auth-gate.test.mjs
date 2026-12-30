import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../assets/js/store-admin-orders.js", import.meta.url), "utf8");

function functionBody(signature, terminator) {
  const start = source.indexOf(signature);
  assert.notEqual(start, -1, signature + " must exist");
  const end = source.indexOf(terminator, start);
  assert.notEqual(end, -1, "function terminator must exist");
  return source.slice(start, end);
}

test("public storefront initialization does not create or fetch the admin orders panel", () => {
  const init = functionBody("function bmInitializeStore()", "\n        }");
  assert.doesNotMatch(init, /bmEnsureOrdersPanel\s*\(/);
  assert.doesNotMatch(init, /bmRenderOrders\s*\(/);
});

test("admin orders panel is initialized only after the store_admin claim is verified", () => {
  const dashboard = functionBody("window.showAdminDashboard = async function ()", "\n        };");
  const authorization = dashboard.indexOf("user.app_metadata?.store_admin !== true");
  const panel = dashboard.indexOf("bmEnsureOrdersPanel()");
  const orders = dashboard.indexOf("bmRenderOrders()");
  assert.ok(authorization >= 0, "admin app_metadata authorization check must exist");
  assert.ok(panel > authorization, "orders panel must be initialized after authorization");
  assert.ok(orders > authorization, "orders must be fetched only after authorization");
});
