import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../assets/js/store-admin-orders.js", import.meta.url),
  "utf8",
);

test("admin mutation reports persistence separately from catalogue refresh", () => {
  assert.match(source, /if \(!response\.ok\) throw new Error/);
  assert.match(source, /catalogueRefreshed: true/);
  assert.match(source, /catalogueRefreshed: false/);
  assert.match(source, /تم حفظ المنتج في قاعدة البيانات، لكن تعذر تحديث القائمة/);
  assert.match(source, /تم حذف المنتج من قاعدة البيانات، لكن تعذر تحديث القائمة/);
});

test("catalogue refresh failure is logged but does not convert a successful write into a failed save", () => {
  const mutationStart = source.indexOf("async function bmCloudMutation");
  const mutationEnd = source.indexOf("\n        let bmProductsRealtimeChannel", mutationStart);
  assert.ok(mutationStart >= 0 && mutationEnd > mutationStart);
  const mutation = source.slice(mutationStart, mutationEnd);
  assert.match(mutation, /if \(!response\.ok\) throw/);
  assert.match(mutation, /try \{\s*await bmLoadCloudProducts\(\)/);
  assert.match(mutation, /catch \(refreshError\)/);
  assert.match(mutation, /catalogueRefreshed: false/);
});
