
    function getProductInCart(productName) {
        return cart.find(i => i.name === productName);
    }

    function getProductQtyInCart(productName) {
        const item = getProductInCart(productName);
        return item ? item.qty : 0;
    }

    function bmUpdatePublicProductCount() {
        const total = Array.isArray(window.products)
            ? window.products.length
            : (Array.isArray(products) ? products.length : 0);
        const count = document.getElementById('public-product-count');
        const button = document.getElementById('allProductsCountBtn');
        if (count) {
            count.textContent = currentLang === 'en'
                ? total + (total === 1 ? ' product available' : ' products available')
                : total + ' منتج متاح';
        }
        if (button) {
            button.setAttribute('aria-label', currentLang === 'en'
                ? 'View all ' + total + ' available products'
                : 'عرض جميع المنتجات وعددها ' + total);
        }
    }

    function renderProducts(productsArray = products) {
        const grid = document.getElementById('products-container');
        if (!grid) return;
        if (!Array.isArray(productsArray)) productsArray = products;

        const t = translations[currentLang];
        bmUpdatePublicProductCount();

        if (productsArray.length === 0) {
            grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #777; padding: 20px;">${currentLang === 'ar' ? 'عذراً، لم يتم العثور على منتجات مطابقة.' : 'Sorry, no matching products found.'}</p>`;
            return;
        }

        let html = '';
        productsArray.forEach(p => {
            const name = currentLang === 'ar' ? p.arName : p.enName;
            const safeName = name.replace(/'/g, "\\'");
            const imgTag = p.img ? `<img src="${p.img}" alt="${name}" loading="lazy" onclick="goToProductDetail(${p.id})" title="عرض تفاصيل المنتج">` : `<div style="height:150px; display:flex; align-items:center; justify-content:center; background:#f0f4f8; border-radius:8px; font-size:35px; margin-bottom:12px; cursor:pointer;" onclick="goToProductDetail(${p.id})">📦</div>`;

            const qtyInCart = getProductQtyInCart(name);

            let actionArea = '';
            if (qtyInCart === 0) {
                actionArea = `<button class="btn-add-cart" id="btn-add-${p.id}" onclick="addToCartDirectWithFlash(this, '${safeName}', ${p.price}, '${p.img}')">${t.addCartBtn}</button>`;
            } else {
                actionArea = `
                        <div class="product-qty-stepper">
                            <button class="stepper-btn" onclick="updateItemQty('${safeName}', ${p.price}, '${p.img}', ${qtyInCart - 1})">-</button>
                            <input type="text" class="stepper-input" value="${qtyInCart}" readonly>
                            <button class="stepper-btn" onclick="updateItemQty('${safeName}', ${p.price}, '${p.img}', ${qtyInCart + 1})">+</button>
                        </div>
                    `;
            }

            const isFavorite = favorites.includes(Number(p.id));
            const points = Number(p.points) || 0;
            const favoriteLabel = currentLang === 'ar'
                ? (isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة')
                : (isFavorite ? 'Remove from favorites' : 'Add to favorites');
            html += `
                    <div class="product-card dark:bg-gray-800 dark:border-gray-700">
                        <div class="product-card-topline">
                            <button type="button" class="favorite-btn ${isFavorite ? 'is-favorite' : ''}" aria-label="${favoriteLabel}" title="${favoriteLabel}" aria-pressed="${isFavorite}" onclick="toggleFavorite(${Number(p.id)})">${isFavorite ? '♥' : '♡'}</button>
                        </div>
                        ${imgTag}
                        <div>
                            <h3 onclick="goToProductDetail(${p.id})" title="عرض تفاصيل المنتج" class="dark:text-gray-200">${name}</h3>
                            <div class="price dark:text-emerald-400">${Number(p.price).toFixed(2)} ${t.sar}</div>
                            <div class="product-points" title="${currentLang === 'ar' ? 'نقاط المنتج' : 'Product points'}">★ ${currentLang === 'ar' ? 'النقاط' : 'Points'}: ${points.toFixed(3)} CC</div>
                        </div>
                        <div class="product-card-actions">
                            ${actionArea}
                            <button type="button" class="btn-view-discounts" onclick="goToProductDetail(${Number(p.id)})">${currentLang === 'ar' ? 'عرض أسعار الخصومات' : 'View discount prices'}</button>
                        </div>
                    </div>
                `;
        });
        grid.innerHTML = html;
    }

    function toggleFavorite(productId) {
        const id = Number(productId);
        if (!Number.isFinite(id)) return;
        if (favorites.includes(id)) {
            favorites = favorites.filter(favoriteId => favoriteId !== id);
            showToast(currentLang === 'ar' ? 'تمت إزالة المنتج من المفضلة' : 'Removed from favorites');
        } else {
            favorites.push(id);
            showToast(currentLang === 'ar' ? 'تم حفظ المنتج في المفضلة' : 'Product saved to favorites');
        }
        localStorage.setItem('forever_favorites', JSON.stringify(favorites));
        updateFavoritesCount();
        renderProducts(getCurrentActiveFilteredProducts());
        const favoritesPage = document.getElementById('favoritesPageContainer');
        if (favoritesPage && favoritesPage.classList.contains('active')) renderFavoriteProducts();
    }

    function addToCartDirectWithFlash(buttonElem, productName, price, img) {
        if (buttonElem) {
            buttonElem.classList.add('white-active');
        }

        setTimeout(() => {
            addToCartDirect(productName, price, img);
        }, 180);
    }

    function addToCartDirect(productName, price, img) {
        const existingItem = cart.find(item => item.name === productName);
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({name: productName, price: price, img: img, qty: 1});
        }

        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
        showToast(translations[currentLang].toastAdded);
    }

    function updateItemQty(productName, price, img, newQty) {
        const index = cart.findIndex(item => item.name === productName);
        if (index !== -1) {
            if (newQty <= 0) {
                cart.splice(index, 1);
            } else {
                cart[index].qty = newQty;
            }
        } else if (newQty > 0) {
            cart.push({name: productName, price: price, img: img, qty: newQty});
        }

        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function filterByCategory(category) {
        showMainShop();
        document.querySelectorAll('.sub-nav a').forEach(el => el.classList.remove('active-cat'));

        if (category === 'all') {
            const el = document.getElementById('cat-all');
            if (el) el.classList.add('active-cat');
            renderProducts(products);
        } else if (category === 'drinks') {
            const el = document.getElementById('cat-drinks');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'drinks'));
        } else if (category === 'supplements') {
            const el = document.getElementById('cat-supplements');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'supplements'));
        } else if (category === 'care') {
            const el = document.getElementById('cat-care');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'care'));
        } else if (category === 'personal-care') {
            const el = document.getElementById('cat-personal-care');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'personal-care'));
        } else if (category === 'weight') {
            const el = document.getElementById('cat-weight');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'weight'));
        } else if (category === 'packs') {
            const el = document.getElementById('cat-packs');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'packs'));
        }

        const targetSection = document.getElementById('products-grid');
        if (targetSection) {
            targetSection.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function filterByProductSearch(keyword) {
        showMainShop();
        const filtered = products.filter(p => {
            return p.arName.toLowerCase().includes(keyword.toLowerCase()) ||
                p.enName.toLowerCase().includes(keyword.toLowerCase()) ||
                (p.keywords && p.keywords.some(kw => kw.toLowerCase().includes(keyword.toLowerCase())));
        });
        renderProducts(filtered);

        const targetSection = document.getElementById('products-grid');
        if (targetSection) {
            targetSection.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function filterProducts() {
        const query = document.getElementById('search-input').value.trim().toLowerCase();
        if (!query) {
            renderProducts(products);
            return;
        }

        showMainShop();
        const queryTerms = query.split(/\s+/);

        const filtered = products.filter(p => {
            const arName = p.arName.toLowerCase();
            const enName = p.enName.toLowerCase();
            const category = p.category.toLowerCase();
            const keywords = p.keywords || [];

            return queryTerms.every(term => {
                return arName.includes(term) ||
                    enName.includes(term) ||
                    category.includes(term) ||
                    keywords.some(kw => kw.toLowerCase().includes(term));
            });
        });

        renderProducts(filtered);
    }

    function getCurrentActiveFilteredProducts() {
        const searchVal = document.getElementById('search-input').value.trim().toLowerCase();
        if (searchVal) {
            const queryTerms = searchVal.split(/\s+/);
            return products.filter(p => {
                const arName = p.arName.toLowerCase();
                const enName = p.enName.toLowerCase();
                const category = p.category.toLowerCase();
                const keywords = p.keywords || [];
                return queryTerms.every(term => arName.includes(term) || enName.includes(term) || category.includes(term) || keywords.some(kw => kw.toLowerCase().includes(term)));
            });
        }

        const activeCatEl = document.querySelector('.sub-nav a.active-cat');
        if (activeCatEl) {
            const id = activeCatEl.id;
            if (id === 'cat-drinks') return products.filter(p => p.category === 'drinks');
            if (id === 'cat-supplements') return products.filter(p => p.category === 'supplements');
            if (id === 'cat-care') return products.filter(p => p.category === 'care');
            if (id === 'cat-personal-care') return products.filter(p => p.category === 'personal-care');
            if (id === 'cat-weight') return products.filter(p => p.category === 'weight');
            if (id === 'cat-packs') return products.filter(p => p.category === 'packs');
        }
        return products;
    }

    function showToast(message) {
        const toast = document.getElementById('toastNotification');
        const toastText = document.getElementById('toastText');
        if (!toast || !toastText) return;

        toastText.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    function saveCart() {
        localStorage.setItem('forever_cart', JSON.stringify(cart));
        updateCartUI();
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function clearCart() {
        cart = [];
        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function updateCartUI() {
        const cartCount = document.getElementById('cart-count');
        const cartTableContainer = document.getElementById('cartTableContainer');
        const cartTotal = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('whatsappCheckoutBtn');
        const t = translations[currentLang];

        if (!cartCount || !cartTableContainer || !cartTotal || !checkoutBtn) return;

        let totalCount = 0;
        let subtotalWithVat = 0; // المجموع الشامل للضريبة (كما يظهر للعميل)

        if (cart.length === 0) {
            cartTableContainer.innerHTML = `<p style="text-align: center; color: #888; padding: 35px;">${t.cartEmpty}</p>`;
            checkoutBtn.style.display = 'none';
            cartCount.textContent = '0';
            cartTotal.innerHTML = `${t.total}: 0.00 ${t.sar}`;
            return;
        }

        let tableHtml = `
        <table class="cart-table dark:text-gray-200">
            <thead>
                <tr>
                    <th>${t.thProduct}</th>
                    <th>${t.thPrice}</th>
                    <th>${t.thQty}</th>
                    <th>${t.thTotal}</th>
                    <th>${t.thAction}</th>
                </tr>
            </thead>
            <tbody>
    `;

        cart.forEach((item, index) => {
            totalCount += item.qty;
            let itemTotal = item.price * item.qty;
            subtotalWithVat += itemTotal;

            const safeName = item.name.replace(/'/g, "\\'");
            const imgTag = item.img ? `<img src="${item.img}" class="cart-product-img" alt="${item.name}">` : `<div style="width:45px;height:45px;display:flex;align-items:center;justify-content:center;background:#eee;border-radius:6px;font-size:20px;">📦</div>`;

            tableHtml += `
            <tr>
                <td>
                    <div class="cart-product-cell">
                        ${imgTag}
                        <b>${item.name}</b>
                    </div>
                </td>
                <td>${item.price} ${t.sar}</td>
                <td>
                    <div class="cart-table-stepper dark:bg-gray-700 dark:border-gray-600">
                        <button onclick="updateItemQty('${safeName}', ${item.price}, '${item.img}', ${item.qty - 1})">-</button>
                        <span>${item.qty}</span>
                        <button onclick="updateItemQty('${safeName}', ${item.price}, '${item.img}', ${item.qty + 1})">+</button>
                    </div>
                </td>
                <td><b>${itemTotal.toFixed(2)} ${t.sar}</b></td>
                <td><button class="btn-remove" onclick="removeFromCart(${index})">${t.deleteBtn}</button></td>
            </tr>
        `;
        });

        tableHtml += `</tbody></table>`;
        cartTableContainer.innerHTML = tableHtml;
        checkoutBtn.style.display = 'block';

        // استخراج قيمة المنتج الصافية وقيمة الضريبة المضمنة (15%)
        const netSubtotal = subtotalWithVat / 1.15;
        const vatAmount = subtotalWithVat - netSubtotal;

        // رسوم الشحن الثابتة (30 ريال)
        const shippingFee = subtotalWithVat > 0 ? 30 : 0;

        // المجموع الإجمالي النهائي (المجموع شامل الضريبة + رسوم الشحن)
        const finalTotal = subtotalWithVat + shippingFee;

        // تحديث تفاصيل الأسعار في واجهة السلة بشكل واضح ومفصل
        if (currentLang === 'ar') {
            cartTotal.innerHTML = `
            <div style="font-size: 13px; color: #;">قيمة المنتجات قبل الضريبة: ${netSubtotal.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">ضريبة القيمة المضافة (15% مشمولة): ${vatAmount.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">قيمة المنتجات بعد الضريبة: ${subtotalWithVat.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">رسوم الشحن الثابتة (غير خاضعة للضريبة): ${shippingFee.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 16px; font-weight: 800; color: #e74c3c; margin-top: 8px;">الإجمالي النهائي: ${finalTotal.toFixed(2)} ${t.sar}</div>
        `;
        } else {
            cartTotal.innerHTML = `
            <div style="font-size: 13px; color: #;">Products before VAT: ${netSubtotal.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">VAT (15% included): ${vatAmount.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">Products including VAT: ${subtotalWithVat.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">Fixed shipping (not subject to VAT): ${shippingFee.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 16px; font-weight: 800; color: #e74c3c; margin-top: 8px;">Final Total: ${finalTotal.toFixed(2)} ${t.sar}</div>
        `;
        }

        // إعداد رسالة واتساب الاحترافية والمفصلة للطلب
        let rawMessage = currentLang === 'ar' ? "السلام عليكم، أرغب في طلب المنتجات التالية:\n\n" : "Hello, I would like to order the following products:\n\n";

        cart.forEach((item, index) => {
            rawMessage += (index + 1) + ". " + item.name + " (الكمية: " + item.qty + " - السعر: " + (item.price * item.qty).toFixed(2) + " " + t.sar + ")\n";
        });

        rawMessage += "\n-------------------";
        rawMessage += "\n" + (currentLang === 'ar' ? `المجموع الفرعي: ${subtotalWithVat.toFixed(2)} ${t.sar}` : `Subtotal: ${subtotalWithVat.toFixed(2)} ${t.sar}`);
        rawMessage += "\n" + (currentLang === 'ar' ? `(مضمنة ضريبة القيمة المضافة 15%: ${vatAmount.toFixed(2)} ${t.sar})` : `(Includes 15% VAT: ${vatAmount.toFixed(2)} ${t.sar})`);
        rawMessage += "\n" + (currentLang === 'ar' ? `رسوم الشحن: ${shippingFee.toFixed(2)} ${t.sar}` : `Shipping Fee: ${shippingFee.toFixed(2)} ${t.sar}`);
        rawMessage += "\n" + (currentLang === 'ar' ? `الإجمالي النهائي: ${finalTotal.toFixed(2)} ${t.sar}` : `Final Total: ${finalTotal.toFixed(2)} ${t.sar}`);

        const phone = "966546723820";
        checkoutBtn.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(rawMessage);
        checkoutBtn.textContent = t.whatsappCheckout;
        cartCount.textContent = totalCount;
    }


    // Central checkout: create the order in Supabase before opening WhatsApp.
    window.bmOpenCheckoutModal = function () {
        if (!Array.isArray(cart) || cart.length === 0) {
            alert(currentLang === 'ar' ? 'السلة فارغة.' : 'Your cart is empty.');
            return;
        }
        let modal = document.getElementById('bmCheckoutModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'bmCheckoutModal';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;';
            modal.innerHTML = `
              <form id="bmCheckoutForm" style="background:var(--card-bg,#fff);color:var(--text-color,#222);width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:16px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.25);direction:rtl;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;">
                  <h3 style="font-size:20px;font-weight:800;margin:0;">بيانات إتمام الطلب</h3>
                  <button type="button" id="bmCheckoutClose" aria-label="إغلاق" style="font-size:25px;border:0;background:transparent;cursor:pointer;">×</button>
                </div>
                <label style="display:block;margin:10px 0 5px;">الاسم الكامل *</label>
                <input name="name" required maxlength="120" autocomplete="name" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">رقم الجوال *</label>
                <input name="phone" required maxlength="24" autocomplete="tel" inputmode="tel" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">البريد الإلكتروني (اختياري)</label>
                <input name="email" type="email" maxlength="160" autocomplete="email" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">المدينة *</label>
                <input name="city" required maxlength="100" autocomplete="address-level2" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">العنوان بالتفصيل *</label>
                <textarea name="address" required maxlength="500" rows="2" autocomplete="street-address" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;resize:vertical;"></textarea>
                <fieldset style="border:1px solid #d8e2dc;border-radius:12px;padding:14px;margin:16px 0;background:#f8fbf8;">
                  <legend style="font-weight:900;padding:0 6px;">اختر طريقة التسعير</legend>
                  <label class="bm-pricing-choice" for="bmPricingVisitor" style="display:flex;gap:10px;align-items:flex-start;padding:12px;border:2px solid #176b45;border-radius:10px;background:#eef8f1;margin:8px 0;cursor:pointer;">
                    <input id="bmPricingVisitor" type="radio" name="pricing_option" value="visitor_5" checked style="margin-top:4px;accent-color:#176b45;">
                    <span style="display:block;flex:1;"><strong style="display:block;">خصم خاص للزوار 5%</strong><small style="display:block;color:#53645a;margin-top:4px;">خصم تلقائي 5% على المنتجات، دون الحاجة إلى رقم عضوية.</small></span>
                    <strong style="color:#176b45;white-space:nowrap;">−5%</strong>
                  </label>
                  <label class="bm-pricing-choice" for="bmPricingCatalog" style="display:flex;gap:10px;align-items:flex-start;padding:12px;border:1px solid #d8e2dc;border-radius:10px;background:#fff;margin:8px 0;cursor:pointer;">
                    <input id="bmPricingCatalog" type="radio" name="pricing_option" value="catalog" style="margin-top:4px;accent-color:#176b45;">
                    <span style="display:block;flex:1;"><strong style="display:block;">سعر الكتالوج الرسمي (Retail Price)</strong><small style="display:block;color:#53645a;margin-top:4px;">السعر الرسمي دون خصم الزائر.</small></span>
                  </label>
                  <div id="bmPricingPreview" aria-live="polite" style="border-top:1px solid #d8e2dc;padding-top:10px;margin-top:10px;font-size:13px;line-height:1.9;"></div>
                </fieldset>
                <label style="display:block;margin:10px 0 5px;">ملاحظات (اختياري)</label>
                <textarea name="notes" maxlength="1000" rows="2" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;resize:vertical;"></textarea>
                <p style="font-size:12px;color:#777;margin:12px 0;">سيتم احتساب الخصم والشحن والضريبة تلقائياً. بعد حفظ الطلب ستظهر لك صفحة تأكيد تحتوي رقم الطلب والإجمالي، ومنها يمكنك إرسال التفاصيل عبر واتساب.</p>
                <button id="bmCheckoutSubmit" type="submit" style="width:100%;padding:14px;border:0;border-radius:9px;background:#176b45;color:white;font-weight:800;cursor:pointer;">تأكيد الطلب وحفظه</button>
                <p id="bmCheckoutError" role="alert" style="color:#c0392b;font-size:13px;margin:10px 0 0;display:none;"></p>
              </form>`;
            document.body.appendChild(modal);
            modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
            modal.querySelector('#bmCheckoutClose').addEventListener('click', () => modal.remove());
            modal.querySelector('#bmCheckoutForm').addEventListener('submit', window.bmSubmitCentralOrder);
            modal.querySelectorAll('input[name="pricing_option"]').forEach(input => input.addEventListener('change', window.bmUpdateCheckoutPricePreview));
        }
        const checkoutForm = modal.querySelector('#bmCheckoutForm');
        if (!checkoutForm.dataset.idempotencyKey) {
            checkoutForm.dataset.idempotencyKey = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : 'bm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
        }
        modal.style.display = 'flex';
        window.bmUpdateCheckoutPricePreview();
    };

    window.bmUpdateCheckoutPricePreview = function () {
        const modal = document.getElementById('bmCheckoutModal');
        if (!modal) return;
        const selected = modal.querySelector('input[name="pricing_option"]:checked')?.value || 'visitor_5';
        const catalogTotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
        const discount = selected === 'visitor_5' ? Math.round(catalogTotal * 0.05 * 100) / 100 : 0;
        const productsTotal = Math.round((catalogTotal - discount) * 100) / 100;
        const shipping = catalogTotal > 0 ? 30 : 0;
        const preview = modal.querySelector('#bmPricingPreview');
        if (preview) preview.innerHTML = selected === 'visitor_5'
            ? '<div>قيمة المنتجات بسعر الكتالوج: <strong>' + catalogTotal.toFixed(2) + ' ر.س</strong></div><div style="color:#176b45;">خصم الزائر 5%: <strong>−' + discount.toFixed(2) + ' ر.س</strong></div><div>قيمة المنتجات بعد الخصم: <strong>' + productsTotal.toFixed(2) + ' ر.س</strong></div><div>الشحن: <strong>' + shipping.toFixed(2) + ' ر.س</strong></div><div style="font-size:16px;font-weight:900;margin-top:5px;">الإجمالي التقديري شامل الضريبة: ' + (productsTotal + shipping).toFixed(2) + ' ر.س</div>'
            : '<div>قيمة المنتجات بسعر الكتالوج: <strong>' + catalogTotal.toFixed(2) + ' ر.س</strong></div><div>الخصم: <strong>0.00 ر.س</strong></div><div>الشحن: <strong>' + shipping.toFixed(2) + ' ر.س</strong></div><div style="font-size:16px;font-weight:900;margin-top:5px;">الإجمالي التقديري شامل الضريبة: ' + (catalogTotal + shipping).toFixed(2) + ' ر.س</div>';
    };

    window.bmSubmitCentralOrder = async function (event) {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('#bmCheckoutSubmit');
        const errorBox = form.querySelector('#bmCheckoutError');
        if (form.dataset.submitting === 'true') return;
        form.dataset.submitting = 'true';
        const values = Object.fromEntries(new FormData(form).entries());
        submit.disabled = true;
        submit.textContent = 'جارٍ حفظ الطلب...';
        errorBox.style.display = 'none';
        try {
            const orderItems = cart.map(item => {
                const product = products.find(p =>
                    String(p.arName || p.name || '') === String(item.name) ||
                    String(p.enName || '') === String(item.name)
                ) || products.find(p => String(p.img || '') === String(item.img || '') && Number(p.price) === Number(item.price));
                if (!product || !Number.isSafeInteger(Number(product.id))) {
                    throw new Error('تعذر مطابقة أحد المنتجات مع الكتالوج. حدّث الصفحة ثم أعد المحاولة.');
                }
                return { product_id: Number(product.id), quantity: Number(item.qty) };
            });
            const idempotencyKey = form.dataset.idempotencyKey;
            const response = await fetch('https://cvdgsdqlwlaoipwbscrz.supabase.co/functions/v1/create-store-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': 'sb_publishable_r-r-x_NGZ7vASqIQNIlVNA_GUjqV3Dx',
                    'x-idempotency-key': idempotencyKey
                },
                body: JSON.stringify({
                    customer: {
                        name: values.name,
                        phone: values.phone,
                        email: values.email,
                        city: values.city,
                        address: values.address,
                        notes: values.notes
                    },
                    items: orderItems,
                    pricing_option: values.pricing_option,
                    idempotency_key: idempotencyKey
                })
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success || !result.order) {
                throw new Error(result.error || 'لم يتم تأكيد حفظ الطلب. لم يتم تحويلك إلى واتساب.');
            }
            const order = result.order;
            const isEnglish = currentLang === 'en';
            const money = value => (Number(value) || 0).toFixed(2) + (isEnglish ? ' SAR' : ' ر.س');
            const visitorDiscount = Number(order.discount_amount) || 0;
            // Normalize customer-entered address to prevent city repetition.
            const normalizeAddressParts = (raw, city) => {
                const cityKey = String(city || '').trim().toLocaleLowerCase();
                const seen = new Set();
                return String(raw || '')
                    .split(/[\n\r،,]+/)
                    .map(part => part.trim().replace(/\s+/g, ' '))
                    .filter(Boolean)
                    .filter(part => {
                        const key = part.toLocaleLowerCase();
                        if (!key || key === cityKey || seen.has(key)) return false;
                        seen.add(key);
                        return true;
                    });
            };
            const city = String(values.city || '').trim().replace(/\s+/g, ' ');
            // Display malformed local Saudi numbers as entered, without a leading + before 05.
            // Keep valid international numbers (for example +9665XXXXXXXX) unchanged.
            const displayPhone = String(values.phone || '').trim().replace(/^\+(?=0\d{9}$)/, '');
            const addressParts = normalizeAddressParts(values.address, city);
            const addressBlockAr = [
                city ? 'المدينة: ' + city : '',
                addressParts.length ? 'العنوان التفصيلي: ' + addressParts.join('، ') : ''
            ].filter(Boolean);
            const addressBlockEn = [
                city ? 'City: ' + city : '',
                addressParts.length ? 'Address: ' + addressParts.join(', ') : ''
            ].filter(Boolean);
            const productLines = result.items.map((item, i) =>
                (i + 1) + '. ' + item.name + ' × ' + item.quantity + ' — ' + money(item.line_total_incl_vat)
            );
            const signatureAr = [
                '',
                '━━━━━━━━━━━━━━━━━━',
                'BizMindMakers',
                'متجر ذكي لتجربة تسوق أفضل.'
            ].join('\n');
            const signatureEn = [
                '',
                '━━━━━━━━━━━━━━━━━━',
                'BizMindMakers',
                'SMARTER CHOICES. BETTER LIVING.'
            ].join('\n');
            const message = isEnglish ? [
                'New Order',
                '',
                'Order created from BizMindMakers Store.',
                '',
                '━━━━━━━━━━━━ ORDER DETAILS ━━━━━━━━━━━━',
                'Order: ' + order.order_number,
                'Name: ' + values.name,
                'Mobile: ' + displayPhone,
                ...addressBlockEn,
                '',
                '━━━━━━━━━━━━ ORDER ITEMS ━━━━━━━━━━━━',
                ...productLines,
                '',
                '━━━━━━━━━━━━ INVOICE SUMMARY ━━━━━━━━━━━━',
                'Pricing: ' + (order.pricing_option === 'visitor_5' ? 'Visitor discount (5%)' : 'Official catalog price'),
                ...(visitorDiscount > 0 ? ['Catalog price: ' + money(order.catalog_products_total), 'Visitor discount (5%): −' + money(visitorDiscount)] : []),
                'Products total (incl. 15% VAT): ' + money(order.products_total_incl_vat),
                'Shipping (no VAT): ' + money(order.shipping_fee),
                'Payment method: To be confirmed via WhatsApp',
                'TOTAL DUE: ' + money(order.total),
                values.notes ? 'Notes: ' + values.notes : '',
                '',
                'Please confirm the order and send the payment details.'
            ].filter(Boolean).join('\n') + signatureEn : [
                'طلب جديد',
                '',
                'تم إنشاء الطلب من متجر BizMindMakers.',
                '',
                '━━━━━━━━━━━━ بيانات الطلب ━━━━━━━━━━━━',
                'رقم الطلب: ' + order.order_number,
                'الاسم: ' + values.name,
                'الجوال: ' + displayPhone,
                ...addressBlockAr,
                '',
                '━━━━━━━━━━━━ المنتجات المطلوبة ━━━━━━━━━━━━',
                ...productLines,
                '',
                '━━━━━━━━━━━━ ملخص الفاتورة ━━━━━━━━━━━━',
                'طريقة التسعير: ' + (order.pricing_option === 'visitor_5' ? 'خصم الزوار 5%' : 'سعر الكتالوج الرسمي'),
                ...(visitorDiscount > 0 ? ['سعر الكتالوج: ' + money(order.catalog_products_total), 'خصم الزائر (5%): ' + money(visitorDiscount)] : []),
                'قيمة المنتجات (شاملة ضريبة 15%): ' + money(order.products_total_incl_vat),
                'الشحن (غير خاضع للضريبة): ' + money(order.shipping_fee),
                'طريقة الدفع: يتم تأكيدها عبر واتساب',
                'الإجمالي المستحق: ' + money(order.total),
                values.notes ? 'ملاحظات: ' + values.notes : '',
                '',
                'يرجى تأكيد الطلب وإرسال تفاصيل الدفع.'
            ].filter(Boolean).join('\n') + signatureAr;
            const waUrl = 'https://wa.me/966546723820?text=' + encodeURIComponent(message);
            const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            }[char]));
            const modal = document.getElementById('bmCheckoutModal');
            // The order is now persisted; clear the local cart to prevent accidental resubmission.
            cart = [];
            saveCart();
            renderProducts(getCurrentActiveFilteredProducts());
            const savedOrderNumber = escapeHtml(order.order_number || '');
            const savedTotal = escapeHtml(money(order.total));
            form.innerHTML = `
                <div style="text-align:center;padding:12px 4px 8px;">
                    <div style="width:66px;height:66px;margin:0 auto 14px;border-radius:50%;background:#e9f8ef;color:#16834b;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;">✓</div>
                    <p style="font-size:13px;font-weight:800;color:#16834b;margin:0 0 7px;">تم حفظ طلبك بنجاح</p>
                    <h3 style="font-size:23px;font-weight:900;margin:0 0 8px;">طلبك أصبح مسجلاً لدينا 🎉</h3>
                    <p style="font-size:13px;color:#667085;line-height:1.8;margin:0 0 18px;">تم تسجيل الطلب في المتجر. أرسل تفاصيله عبر واتساب لاستكمال التواصل وتأكيد الترتيبات.</p>
                    <div style="background:#f7f8f6;border:1px solid #e4e7e2;border-radius:13px;padding:15px;margin:0 0 18px;text-align:right;">
                        <div style="font-size:12px;color:#667085;margin-bottom:5px;">رقم الطلب</div>
                        <div style="font-size:21px;font-weight:900;letter-spacing:.4px;direction:ltr;text-align:right;">${savedOrderNumber}</div>
                        <div style="height:1px;background:#e4e7e2;margin:12px 0;"></div>
                        <div style="font-size:12px;color:#667085;margin-bottom:5px;">الإجمالي المستحق</div>
                        <div style="font-size:22px;font-weight:900;color:#176b45;">${savedTotal}</div>
                    </div>
                    <button type="button" id="bmSendWhatsAppNow" style="width:100%;padding:14px;border:0;border-radius:10px;background:#20bd5a;color:#fff;font-weight:900;font-size:15px;cursor:pointer;">إرسال تفاصيل الطلب عبر واتساب</button>
                    <button type="button" id="bmCheckoutDone" style="width:100%;padding:12px;margin-top:9px;border:1px solid #cfd5d0;border-radius:10px;background:transparent;color:inherit;font-weight:800;cursor:pointer;">العودة إلى المتجر</button>
                    <p style="font-size:11px;color:#89918b;line-height:1.7;margin:12px 0 0;">ملاحظة: تم حفظ الطلب بالفعل. إرسال رسالة واتساب خطوة إضافية للتواصل، ولا يؤدي الضغط عليها إلى إنشاء طلب جديد.</p>
                </div>`;
            const sendWhatsAppButton = form.querySelector('#bmSendWhatsAppNow');
            sendWhatsAppButton.addEventListener('click', () => {
                if (sendWhatsAppButton.dataset.opened === 'true') return;
                sendWhatsAppButton.dataset.opened = 'true';
                sendWhatsAppButton.disabled = true;
                sendWhatsAppButton.textContent = 'جارٍ فتح واتساب...';
                const whatsappWindow = window.open(waUrl, '_blank');
                if (whatsappWindow) whatsappWindow.opener = null;
                else window.location.href = waUrl;
            });
            form.querySelector('#bmCheckoutDone').addEventListener('click', () => {
                if (modal) modal.remove();
                if (typeof showToast === 'function') showToast('تم حفظ الطلب بنجاح');
            });
        } catch (error) {
            errorBox.textContent = error.message || 'حدث خطأ أثناء حفظ الطلب.';
            errorBox.style.display = 'block';
            form.dataset.submitting = 'false';
            submit.disabled = false;
            submit.textContent = 'إعادة المحاولة';
        }
    };

