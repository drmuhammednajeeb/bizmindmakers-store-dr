import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../assets/js/store-cart-checkout.js", import.meta.url),
  "utf8",
);

function extractFunction(name) {
  const match = source.match(new RegExp("function " + name + "\\([^)]*\\) \\{[\\s\\S]*?\\n    \\}"));
  assert.ok(match, name + " must exist");
  return match[0];
}

test("cart renderer escapes persisted product names and rejects unsafe image schemes", () => {
  const maliciousName = '<img src=x onerror="alert(1)">';
  const handlers = [];
  const actions = [
    {
      dataset: { cartAction: "qty", cartIndex: "0", nextQty: "1" },
      addEventListener(event, handler) { assert.equal(event, "click"); handlers.push(handler); },
    },
    {
      dataset: { cartAction: "remove", cartIndex: "0" },
      addEventListener(event, handler) { assert.equal(event, "click"); handlers.push(handler); },
    },
  ];
  let html = "";
  let totalHtml = "";
  const cartTableContainer = {
    set innerHTML(value) { html = value; },
    querySelectorAll(selector) {
      assert.equal(selector, "[data-cart-action]");
      return actions;
    },
  };
  const nodes = {
    "cart-count": { textContent: "" },
    cartTableContainer,
    cartTotal: { set innerHTML(value) { totalHtml = value; }, set textContent(value) { totalHtml = value; } },
    whatsappCheckoutBtn: { style: {}, textContent: "" },
  };
  const document = {
    getElementById(id) { return nodes[id] || null; },
    createElement() { return { style: {}, set textContent(value) { this.text = value; } }; },
  };
  const cart = [{
    product_id: 3,
    name: maliciousName,
    price: 12,
    img: "javascript:alert(1)",
    qty: 2,
  }];
  let updateArgs = null;
  let removedIndex = null;
  const window = {
    location: { href: "https://store.example/cart", origin: "https://store.example" },
  };
  const render = new Function(
    "window", "document", "cart", "translations", "currentLang",
    "removeFromCart", "updateItemQty",
    [
      extractFunction("bmEscapeStoreHtml"),
      extractFunction("bmSafeStoreImageUrl"),
      extractFunction("updateCartUI"),
      "return updateCartUI;",
    ].join("\\n"),
  )(
    window,
    document,
    cart,
    { ar: {
      cartEmpty: "السلة فارغة", total: "الإجمالي", sar: "ر.س",
      thProduct: "المنتج", thPrice: "السعر", thQty: "الكمية",
      thTotal: "المجموع", thAction: "الإجراء", deleteBtn: "حذف",
      whatsappCheckout: "إتمام الطلب",
    } },
    "ar",
    index => { removedIndex = index; },
    (...args) => { updateArgs = args; },
  );

  render();

  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes("<img src=x"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(!html.includes("onclick="));
  assert.ok(html.includes('data-cart-action="qty"'));
  assert.ok(totalHtml.includes("الإجمالي النهائي"));
  assert.equal(nodes["cart-count"].textContent, "2");
  assert.equal(nodes.whatsappCheckoutBtn.style.display, "block");

  handlers[0]();
  assert.deepEqual(updateArgs, [maliciousName, 12, "", 1, 3]);
  handlers[1]();
  assert.equal(removedIndex, 0);
});

test("cart image URL helper permits HTTPS and same-origin URLs only", () => {
  const window = {
    location: { href: "https://store.example/cart", origin: "https://store.example" },
  };
  const helper = new Function(
    "window",
    extractFunction("bmSafeStoreImageUrl") + "\\nreturn bmSafeStoreImageUrl;",
  )(window);
  assert.equal(helper("javascript:alert(1)"), "");
  assert.equal(helper("data:text/html,unsafe"), "");
  assert.equal(helper("https://cdn.example/item.webp"), "https://cdn.example/item.webp");
  assert.equal(helper("/assets/item.webp"), "https://store.example/assets/item.webp");
});
