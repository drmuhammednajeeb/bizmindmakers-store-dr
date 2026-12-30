import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../assets/js/store-cart-checkout.js", import.meta.url), "utf8");

function extractFunction(name) {
  const match = source.match(new RegExp("function " + name + "\\([^)]*\\) \\{[\\s\\S]*?\\n    \\}"));
  assert.ok(match, name + " must exist");
  return match[0];
}

test("escapes product names and rejects unsafe image URL schemes", () => {
  const window = {
    location: {
      href: "https://store.example/",
      origin: "https://store.example",
    },
  };
  const helpers = new Function(
    "window",
    [
      extractFunction("bmEscapeStoreHtml"),
      extractFunction("bmSafeStoreImageUrl"),
      "return { bmEscapeStoreHtml, bmSafeStoreImageUrl };",
    ].join("\n"),
  )(window);

  assert.equal(
    helpers.bmEscapeStoreHtml('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
  );
  assert.equal(helpers.bmSafeStoreImageUrl("javascript:alert(1)"), "");
  assert.equal(helpers.bmSafeStoreImageUrl("data:text/html,unsafe"), "");
  assert.equal(helpers.bmSafeStoreImageUrl("https://cdn.example.com/item.webp"), "https://cdn.example.com/item.webp");
});

test("renders catalogue data safely and routes cart actions through event listeners", () => {
  const maliciousName = 'منتج <img src=x onerror="alert(1)">';
  const window = {
    location: {
      href: "https://store.example/",
      origin: "https://store.example",
    },
  };
  let html = "";
  let addHandler = null;
  let addArgs = null;
  const addButton = {
    dataset: { storeAction: "add", productId: "9" },
    addEventListener(event, handler) {
      assert.equal(event, "click");
      addHandler = handler;
    },
  };
  const grid = {
    set innerHTML(value) { html = value; },
    get innerHTML() { return html; },
    querySelectorAll(selector) {
      if (selector === "[data-product-detail]") return [];
      if (selector === "[data-toggle-favorite]") return [];
      if (selector === "[data-store-action]") return [addButton];
      return [];
    },
  };
  const document = { getElementById: id => id === "products-container" ? grid : null };
  const product = {
    id: 9,
    arName: maliciousName,
    enName: "Safe fallback",
    price: 33,
    points: 0.2,
    img: "javascript:alert(1)",
  };
  const translations = { ar: { addCartBtn: "إضافة للسلة", sar: "ر.س" } };
  const dependencies = {
    bmUpdatePublicProductCount() {},
    getProductQtyInCart() { return 0; },
    goToProductDetail() {},
    toggleFavorite() {},
    addToCartDirectWithFlash(...args) { addArgs = args; },
    updateItemQty() {},
  };
  const renderer = new Function(
    "window",
    "document",
    "currentLang",
    "products",
    "translations",
    "favorites",
    "bmUpdatePublicProductCount",
    "getProductQtyInCart",
    "goToProductDetail",
    "toggleFavorite",
    "addToCartDirectWithFlash",
    "updateItemQty",
    [
      extractFunction("bmEscapeStoreHtml"),
      extractFunction("bmSafeStoreImageUrl"),
      extractFunction("renderProducts"),
      "return renderProducts;",
    ].join("\n"),
  )(
    window,
    document,
    "ar",
    [product],
    translations,
    [],
    dependencies.bmUpdatePublicProductCount,
    dependencies.getProductQtyInCart,
    dependencies.goToProductDetail,
    dependencies.toggleFavorite,
    dependencies.addToCartDirectWithFlash,
    dependencies.updateItemQty,
  );

  renderer([product]);
  assert.ok(html.includes("منتج &lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(!html.includes("onclick="));
  assert.equal(typeof addHandler, "function");
  addHandler();
  assert.deepEqual(addArgs, [addButton, maliciousName, 33, "", 9]);
});

test("renders the admin product table without injecting catalogue HTML or image schemes", async () => {
  const adminSource = await readFile(new URL("../assets/js/store-admin-catalog.js", import.meta.url), "utf8");
  const extractAdminFunction = name => {
    const match = adminSource.match(new RegExp("function " + name + "\\([^)]*\\) \\{[\\s\\S]*?\\n    \\}"));
    assert.ok(match, name + " must exist");
    return match[0];
  };
  const window = {
    location: { href: "https://store.example/", origin: "https://store.example" },
  };
  let html = "";
  const tbody = { set innerHTML(value) { html = value; } };
  const total = { textContent: "" };
  const document = {
    getElementById(id) {
      if (id === "adminProductsTableBody") return tbody;
      if (id === "adminTotalProducts") return total;
      return null;
    },
  };
  const renderer = new Function(
    "window",
    "document",
    "products",
    [
      extractFunction("bmEscapeStoreHtml"),
      extractFunction("bmSafeStoreImageUrl"),
      extractAdminFunction("renderAdminProductsTable"),
      "return renderAdminProductsTable;",
    ].join("\\n"),
  )(
    window,
    document,
    [{
      id: 4,
      arName: '<svg onload="alert(1)">',
      name: "fallback",
      price: 12,
      points: 0.5,
      category: '<img src=x onerror="alert(1)">',
      img: "javascript:alert(1)",
    }],
  );

  renderer();
  assert.equal(total.textContent, "1 منتج");
  assert.ok(html.includes("&lt;svg onload=&quot;alert(1)&quot;&gt;"));
  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(html.includes('onclick="editProduct(4)"'));
});
