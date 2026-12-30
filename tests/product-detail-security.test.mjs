import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../assets/js/store-product-detail.js", import.meta.url), "utf8");

function extractFunction(name) {
  const match = source.match(new RegExp("function " + name + "\\([^)]*\\) \\{[\\s\\S]*?\\n    \\}"));
  assert.ok(match, name + " must exist");
  return match[0];
}

function createHelpers() {
  const window = {
    location: {
      href: "https://store.example/products/1",
      origin: "https://store.example",
    },
  };
  return new Function("window", [
    extractFunction("bmEscapeProductHtml"),
    extractFunction("bmSafeProductImageUrl"),
    "return { bmEscapeProductHtml, bmSafeProductImageUrl };",
  ].join("\\n"))(window);
}

test("escapes catalogue text before inserting it into product detail HTML", () => {
  const { bmEscapeProductHtml } = createHelpers();
  assert.equal(
    bmEscapeProductHtml('<img src=x onerror="alert(1)"> & \'test\''),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;test&#39;",
  );
});

test("rejects executable and unsupported product image URL schemes", () => {
  const { bmSafeProductImageUrl } = createHelpers();
  assert.equal(bmSafeProductImageUrl("javascript:alert(1)"), "");
  assert.equal(bmSafeProductImageUrl("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(bmSafeProductImageUrl("https://cdn.example.com/product.webp"), "https://cdn.example.com/product.webp");
  assert.equal(bmSafeProductImageUrl("images/product.webp"), "https://store.example/products/images/product.webp");
});

test("renders untrusted product name as text and wires cart action without inline JavaScript", () => {
  const maliciousName = 'Product </h1><img src=x onerror="alert(1)">';
  let html = "";
  let clickHandler = null;
  let cartArgs = null;
  const host = {
    set innerHTML(value) { html = value; },
    get innerHTML() { return html; },
    querySelector(selector) {
      assert.equal(selector, ".product-detail-buy");
      return { addEventListener(event, handler) {
        assert.equal(event, "click");
        clickHandler = handler;
      }};
    },
  };
  const back = { textContent: "" };
  const document = {
    getElementById(id) {
      if (id === "productDetailContent") return host;
      if (id === "productDetailBackBtn") return back;
      return null;
    },
  };
  const window = {
    location: { href: "https://store.example/products/1", origin: "https://store.example" },
  };
  const membershipDiscountLevels = [];
  const calculateMembershipPrice = () => 0;
  const addToCartDirect = (...args) => { cartArgs = args; };
  const renderer = new Function(
    "window",
    "document",
    "currentLang",
    "membershipDiscountLevels",
    "calculateMembershipPrice",
    "addToCartDirect",
    [
      extractFunction("bmEscapeProductHtml"),
      extractFunction("bmSafeProductImageUrl"),
      extractFunction("renderProductDetailPage"),
      "return renderProductDetailPage;",
    ].join("\\n"),
  )(window, document, "en", membershipDiscountLevels, calculateMembershipPrice, addToCartDirect);

  renderer({
    id: 7,
    arName: "منتج",
    enName: maliciousName,
    price: 25,
    points: 0.1,
    img: "javascript:alert(1)",
  });

  assert.ok(html.includes("Product &lt;/h1&gt;&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(!html.includes('onclick="addToCartDirect'));
  assert.equal(typeof clickHandler, "function");
  clickHandler();
  assert.deepEqual(cartArgs, [maliciousName, 25, ""]);
});
