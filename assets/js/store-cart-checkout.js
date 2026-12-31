
    function getProductInCart(productName, productId = null) {
        const id = Number(productId);
        if (Number.isSafeInteger(id) && id > 0) {
            const byId = cart.find(item => Number(item.product_id) === id);
            if (byId) return byId;
            const legacy = cart.find(item => !item.product_id && item.name === productName);
            if (legacy) {
                legacy.product_id = id;
                return legacy;
            }
            return undefined;
        }
        return cart.find(item => item.name === productName);
    }

    function getProductQtyInCart(productName, productId = null) {
        const item = getProductInCart(productName, productId);
        return item ? item.qty : 0;
    }

    function bmUpdatePublicProductCount() {
        const total = Array.isArray(window.products)
            ? window.products.length
            : (Array.isArray(products) ? products.length : 0);
        const count = document.getElementById('public-product-count');
        const button = document.getElementById('allProductsCountBtn');
        const adminCount = document.getElementById('adminTotalProducts');
        if (adminCount) {
            adminCount.textContent = currentLang === 'en'
                ? total + (total === 1 ? ' product' : ' products')
                : total + ' منتج';
        }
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

    function bmEscapeStoreHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    function bmSafeStoreImageUrl(value) {
        const raw = String(value == null ? '' : value).trim();
        if (!raw) return '';
        try {
            const parsed = new URL(raw, window.location.href);
            if (parsed.protocol !== 'https:' && parsed.origin !== window.location.origin) return '';
            if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
            return parsed.href;
        } catch (_) {
            return '';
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
            const id = Number(p?.id);
            if (!Number.isSafeInteger(id) || id < 1) return;
            const name = String((currentLang === 'ar' ? p.arName : p.enName) || '');
            const safeName = bmEscapeStoreHtml(name);
            const safeImage = bmEscapeStoreHtml(bmSafeStoreImageUrl(p.img));
            const priceValue = Number(p.price);
            const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
            const qtyInCart = getProductQtyInCart(name, id);
            const isFavorite = favorites.includes(id);
            const pointsValue = Number(p.points);
            const points = Number.isFinite(pointsValue) && pointsValue >= 0 ? pointsValue : 0;
            const favoriteLabel = currentLang === 'ar'
                ? (isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة')
                : (isFavorite ? 'Remove from favorites' : 'Add to favorites');
            const imgTag = safeImage
                ? `<img src="${safeImage}" alt="${safeName}" loading="lazy" data-product-detail="${id}" title="${currentLang === 'ar' ? 'عرض تفاصيل المنتج' : 'View product details'}">`
                : `<div class="product-image-placeholder" data-product-detail="${id}" style="height:150px;display:flex;align-items:center;justify-content:center;background:#f0f4f8;border-radius:8px;font-size:35px;margin-bottom:12px;cursor:pointer;">📦</div>`;

            let actionArea = '';
            if (qtyInCart === 0) {
                actionArea = `<button class="btn-add-cart" type="button" data-store-action="add" data-product-id="${id}">${t.addCartBtn}</button>`;
            } else {
                actionArea = `
                    <div class="product-qty-stepper">
                        <button class="stepper-btn" type="button" data-store-action="qty" data-product-id="${id}" data-next-qty="${qtyInCart - 1}">-</button>
                        <input type="text" class="stepper-input" value="${qtyInCart}" readonly aria-label="${currentLang === 'ar' ? 'الكمية في السلة' : 'Quantity in cart'}">
                        <button class="stepper-btn" type="button" data-store-action="qty" data-product-id="${id}" data-next-qty="${qtyInCart + 1}">+</button>
                    </div>
                `;
            }

            html += `
                <div class="product-card dark:bg-gray-800 dark:border-gray-700">
                    <div class="product-card-topline">
                        <button type="button" class="favorite-btn ${isFavorite ? 'is-favorite' : ''}" aria-label="${favoriteLabel}" title="${favoriteLabel}" aria-pressed="${isFavorite}" data-toggle-favorite="${id}">${isFavorite ? '♥' : '♡'}</button>
                    </div>
                    ${imgTag}
                    <div>
                        <h3 data-product-detail="${id}" title="${currentLang === 'ar' ? 'عرض تفاصيل المنتج' : 'View product details'}" class="dark:text-gray-200">${safeName}</h3>
                        <div class="price dark:text-emerald-400">${price.toFixed(2)} ${t.sar}</div>
                        <div class="product-points" title="${currentLang === 'ar' ? 'نقاط المنتج' : 'Product points'}">★ ${currentLang === 'ar' ? 'النقاط' : 'Points'}: ${points > 0 ? points.toFixed(3) + ' CC' : (currentLang === 'ar' ? 'قيد التحقق' : 'Pending verification')}</div>
                    </div>
                    <div class="product-card-actions">
                        ${actionArea}
                        <button type="button" class="btn-view-discounts" data-product-detail="${id}">${currentLang === 'ar' ? 'عرض أسعار الخصومات' : 'View discount prices'}</button>
                    </div>
                </div>
            `;
        });
        grid.innerHTML = html;

        grid.querySelectorAll('[data-product-detail]').forEach(element => {
            element.addEventListener('click', () => goToProductDetail(Number(element.dataset.productDetail)));
        });
        grid.querySelectorAll('[data-toggle-favorite]').forEach(button => {
            button.addEventListener('click', () => toggleFavorite(Number(button.dataset.toggleFavorite)));
        });
        grid.querySelectorAll('[data-store-action]').forEach(button => {
            button.addEventListener('click', () => {
                const id = Number(button.dataset.productId);
                const product = productsArray.find(item => Number(item.id) === id);
                if (!product) return;
                const name = String((currentLang === 'ar' ? product.arName : product.enName) || '');
                const priceValue = Number(product.price);
                const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
                const image = bmSafeStoreImageUrl(product.img);
                if (button.dataset.storeAction === 'add') {
                    addToCartDirectWithFlash(button, name, price, image, id);
                } else if (button.dataset.storeAction === 'qty') {
                    const nextQty = Number(button.dataset.nextQty);
                    if (Number.isSafeInteger(nextQty) && nextQty >= 0 && nextQty <= 99) {
                        updateItemQty(name, price, image, nextQty, id);
                    }
                }
            });
        });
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

    function addToCartDirectWithFlash(buttonElem, productName, price, img, productId = null) {
        if (buttonElem) buttonElem.classList.add('white-active');
        setTimeout(() => addToCartDirect(productName, price, img, productId), 180);
    }

    function addToCartDirect(productName, price, img, productId = null) {
        const matchedProduct = Array.isArray(products) ? products.find(p => String(p.arName || p.name || '') === String(productName) || String(p.enName || '') === String(productName)) : null;
        const id = Number(productId ?? matchedProduct?.id);
        const existingItem = Number.isSafeInteger(id) && id > 0
            ? getProductInCart(productName, id)
            : cart.find(item => item.name === productName);
        if (existingItem) {
            existingItem.qty += 1;
            if (Number.isSafeInteger(id) && id > 0) existingItem.product_id = id;
        } else {
            cart.push({
                ...(Number.isSafeInteger(id) && id > 0 ? {product_id: id} : {}),
                name: productName, price: Number(price), img: img, qty: 1
            });
        }
        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
        showToast(translations[currentLang].toastAdded);
    }

    function updateItemQty(productName, price, img, newQty, productId = null) {
        const matchedProduct = Array.isArray(products) ? products.find(p => String(p.arName || p.name || '') === String(productName) || String(p.enName || '') === String(productName)) : null;
        const id = Number(productId ?? matchedProduct?.id);
        const index = Number.isSafeInteger(id) && id > 0
            ? cart.findIndex(item => Number(item.product_id) === id)
            : cart.findIndex(item => item.name === productName);
        if (index !== -1) {
            if (newQty <= 0) cart.splice(index, 1);
            else {
                cart[index].qty = newQty;
                if (Number.isSafeInteger(id) && id > 0) cart[index].product_id = id;
            }
        } else if (newQty > 0) {
            cart.push({
                ...(Number.isSafeInteger(id) && id > 0 ? {product_id: id} : {}),
                name: productName, price: Number(price), img: img, qty: newQty
            });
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
        let subtotalWithVat = 0;
        let totalCaseCredits = 0;
        let unverifiedPointsItems = 0;
        const findCartProduct = item => Array.isArray(products) ? products.find(p =>
            Number(p.id) === Number(item?.product_id) ||
            String(p.arName || p.name || '') === String(item?.name || '') ||
            String(p.enName || '') === String(item?.name || '')
        ) : null;

        if (!Array.isArray(cart) || cart.length === 0) {
            cartTableContainer.textContent = '';
            const emptyMessage = document.createElement('p');
            emptyMessage.style.cssText = 'text-align:center;color:#888;padding:35px;';
            emptyMessage.textContent = t.cartEmpty;
            cartTableContainer.appendChild(emptyMessage);
            checkoutBtn.style.display = 'none';
            cartCount.textContent = '0';
            cartTotal.textContent = t.total + ': 0.00 ' + t.sar;
            return;
        }

        let tableHtml = `
        <table class="cart-table dark:text-gray-200">
            <thead>
                <tr>
                    <th>${bmEscapeStoreHtml(t.thProduct)}</th>
                    <th>${bmEscapeStoreHtml(t.thPrice)}</th>
                    <th>${bmEscapeStoreHtml(currentLang === 'ar' ? 'نقاط CC' : 'CC Points')}</th>
                    <th>${bmEscapeStoreHtml(t.thQty)}</th>
                    <th>${bmEscapeStoreHtml(t.thTotal)}</th>
                    <th>${bmEscapeStoreHtml(t.thAction)}</th>
                </tr>
            </thead>
            <tbody>`;

        cart.forEach((item, index) => {
            const name = String(item?.name == null ? '' : item.name);
            const safeName = bmEscapeStoreHtml(name);
            const priceValue = Number(item?.price);
            const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
            const qtyValue = Number(item?.qty);
            const qty = Number.isSafeInteger(qtyValue) && qtyValue > 0 ? Math.min(qtyValue, 99) : 1;
            const itemTotal = price * qty;
            const matchedProduct = findCartProduct(item);
            const unitPointsValue = Number(matchedProduct?.points ?? item?.points);
            const hasVerifiedPoints = Number.isFinite(unitPointsValue) && unitPointsValue > 0;
            const unitPoints = hasVerifiedPoints ? unitPointsValue : 0;
            const linePoints = unitPoints * qty;
            if (hasVerifiedPoints) totalCaseCredits += linePoints;
            else unverifiedPointsItems += 1;
            const pointsCell = hasVerifiedPoints
                ? '<bdi>' + unitPoints.toFixed(3) + '</bdi> × ' + qty + ' = <strong>' + linePoints.toFixed(3) + ' CC</strong>'
                : (currentLang === 'ar' ? 'قيد التحقق' : 'Pending');
            const imageUrl = bmSafeStoreImageUrl(item?.img);
            const safeImage = bmEscapeStoreHtml(imageUrl);
            totalCount += qty;
            subtotalWithVat += itemTotal;

            const imgTag = safeImage
                ? `<img src="${safeImage}" class="cart-product-img" alt="${safeName}" loading="lazy">`
                : '<div style="width:45px;height:45px;display:flex;align-items:center;justify-content:center;background:#eee;border-radius:6px;font-size:20px;">📦</div>';

            tableHtml += `
            <tr>
                <td>
                    <div class="cart-product-cell">
                        ${imgTag}
                        <b>${safeName}</b>
                    </div>
                </td>
                <td>${price.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</td>
                <td class="cart-points-cell">${pointsCell}</td>
                <td>
                    <div class="cart-table-stepper dark:bg-gray-700 dark:border-gray-600">
                        <button type="button" data-cart-action="qty" data-cart-index="${index}" data-next-qty="${Math.max(0, qty - 1)}" aria-label="تقليل الكمية">-</button>
                        <span>${qty}</span>
                        <button type="button" data-cart-action="qty" data-cart-index="${index}" data-next-qty="${Math.min(99, qty + 1)}" ${qty >= 99 ? 'disabled' : ''} aria-label="زيادة الكمية">+</button>
                    </div>
                </td>
                <td><b>${itemTotal.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</b></td>
                <td><button type="button" class="btn-remove" data-cart-action="remove" data-cart-index="${index}">${bmEscapeStoreHtml(t.deleteBtn)}</button></td>
            </tr>`;
        });

        tableHtml += '</tbody></table>';
        cartTableContainer.innerHTML = tableHtml;
        checkoutBtn.style.display = 'block';

        cartTableContainer.querySelectorAll('[data-cart-action]').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.dataset.cartIndex);
                if (!Number.isSafeInteger(index) || index < 0 || index >= cart.length) return;
                if (button.dataset.cartAction === 'remove') {
                    removeFromCart(index);
                    return;
                }
                if (button.dataset.cartAction === 'qty') {
                    const nextQty = Number(button.dataset.nextQty);
                    if (!Number.isSafeInteger(nextQty) || nextQty < 0 || nextQty > 99) return;
                    const item = cart[index];
                    updateItemQty(
                        String(item.name == null ? '' : item.name),
                        Number(item.price) || 0,
                        bmSafeStoreImageUrl(item.img),
                        nextQty,
                        Number(item.product_id) || null
                    );
                }
            });
        });

        const netSubtotal = subtotalWithVat / 1.15;
        const vatAmount = subtotalWithVat - netSubtotal;
        const shippingFee = subtotalWithVat > 0 ? 30 : 0;
        const finalTotal = subtotalWithVat + shippingFee;

        if (currentLang === 'ar') {
            cartTotal.innerHTML = `
            <div style="font-size:13px;">قيمة المنتجات قبل الضريبة: ${netSubtotal.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:13px;">ضريبة القيمة المضافة (15% مشمولة): ${vatAmount.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:13px;">قيمة المنتجات بعد الضريبة: ${subtotalWithVat.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:14px;font-weight:800;color:#176b45;margin-top:7px;">إجمالي نقاط CC: ${totalCaseCredits.toFixed(3)} CC</div>
            ${unverifiedPointsItems ? '<div style="font-size:11px;color:#a16207;">تنبيه: ' + unverifiedPointsItems + ' صنف/أصناف تحتاج توثيق CC قبل اعتماد الإجمالي النهائي.</div>' : ''}
            <div style="font-size:13px;">رسوم الشحن الثابتة (غير خاضعة للضريبة): ${shippingFee.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:16px;font-weight:800;color:#e74c3c;margin-top:8px;">الإجمالي النهائي: ${finalTotal.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>`;
        } else {
            cartTotal.innerHTML = `
            <div style="font-size:13px;">Products before VAT: ${netSubtotal.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:13px;">VAT (15% included): ${vatAmount.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:13px;">Products including VAT: ${subtotalWithVat.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:14px;font-weight:800;color:#176b45;margin-top:7px;">Total CC Points: ${totalCaseCredits.toFixed(3)} CC</div>
            ${unverifiedPointsItems ? '<div style="font-size:11px;color:#a16207;">Notice: ' + unverifiedPointsItems + ' item(s) still need CC verification.</div>' : ''}
            <div style="font-size:13px;">Fixed shipping (not subject to VAT): ${shippingFee.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>
            <div style="font-size:16px;font-weight:800;color:#e74c3c;margin-top:8px;">Final Total: ${finalTotal.toFixed(2)} ${bmEscapeStoreHtml(t.sar)}</div>`;
        }

        checkoutBtn.textContent = t.whatsappCheckout;
        cartCount.textContent = String(totalCount);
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
                <fieldset style="border:1px solid #d8e2dc;border-radius:12px;padding:14px;margin:16px 0;background:#f8fbf8;">
                  <legend style="font-weight:900;padding:0 6px;">اختر طريقة الدفع</legend>
                  <label style="display:flex;gap:10px;align-items:center;padding:12px;border:2px solid #176b45;border-radius:10px;background:#eef8f1;margin:8px 0;cursor:pointer;">
                    <input type="radio" name="payment_method" value="cash" checked required style="accent-color:#176b45;">
                    <span><strong>كاش عند الاستلام</strong></span>
                  </label>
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
                const product = products.find(p => Number(p.id) === Number(item.product_id)) || products.find(p =>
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
                    payment_method: values.payment_method,
                    idempotency_key: idempotencyKey
                })
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success || !result.order) {
                throw new Error(result.error || 'لم يتم تأكيد حفظ الطلب. لم يتم تحويلك إلى واتساب.');
            }
            const order = result.order;
            const isEnglish = currentLang === 'en';
            const orderCaseCredits = cart.reduce((sum, cartItem) => {
                const matched = products.find(p =>
                    Number(p.id) === Number(cartItem?.product_id) ||
                    String(p.arName || p.name || '') === String(cartItem?.name || '') ||
                    String(p.enName || '') === String(cartItem?.name || '')
                );
                const points = Number(matched?.points ?? cartItem?.points);
                const qty = Number(cartItem?.qty);
                return sum + (Number.isFinite(points) && points > 0 && Number.isSafeInteger(qty) && qty > 0 ? points * qty : 0);
            }, 0);
            const money = value => (Number(value) || 0).toFixed(2) + (isEnglish ? ' SAR' : ' ر.س');
            const visitorDiscount = Number(order.discount_amount) || 0;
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
            const orderItemsForMessage = Array.isArray(result.items) ? result.items : [];
            const productLines = orderItemsForMessage.map(item => {
                const matched = products.find(p => Number(p.id) === Number(item.product_id)) ||
                    products.find(p => String(p.arName || p.name || '') === String(item.name || '') ||
                        String(p.enName || '') === String(item.name || ''));
                const unitCC = Number(matched?.points);
                const qty = Number(item.quantity || 0);
                const ccText = Number.isFinite(unitCC) && unitCC > 0
                    ? ' | ' + unitCC.toFixed(3) + ' × ' + qty + ' = ' + (unitCC * qty).toFixed(3) + ' CC'
                    : ' | CC قيد التحقق';
                return '• ' + String(item.name || 'منتج') + ' × ' + qty +
                    ' = ' + money(item.line_total_incl_vat ?? item.line_total) + ccText;
            }).join('\\n');
            const discountPercent = Number(order.discount_percent) || 0;
            const shippingAmount = Number(order.shipping_fee) || 0;
            const orderLabelEmoji = String.fromCodePoint(0x1F6D2);
            const productsLabelEmoji = String.fromCodePoint(0x1F4E6);
            const whatsappMessage = [
                orderLabelEmoji + ' طلب جديد',
                '',
                'رقم الطلب: ' + (order.order_number || ''),
                'الاسم: ' + values.name,
                'الجوال: ' + values.phone,
                'المدينة: ' + values.city,
                'العنوان: ' + values.address,
                '',
                productsLabelEmoji + ' المنتجات:',
                productLines,
                (isEnglish ? 'Total CC points: ' : 'إجمالي نقاط CC: ') + orderCaseCredits.toFixed(3) + ' CC',
                '',
                'الخصم: ' + discountPercent + '%',
                'الشحن: ' + (shippingAmount === 0 ? 'مجاني 🎉' : money(shippingAmount)),
                'طريقة الدفع: ' + (values.payment_method === 'cash' ? 'كاش عند الاستلام' : values.payment_method === 'transfer' ? 'تحويل بنكي' : 'غير محدد'),
                '💰 الإجمالي: ' + money(order.total)
            ].join('\n');
            const whatsappUrl = 'https://wa.me/966546723820?text=' + encodeURIComponent(whatsappMessage);
            form.innerHTML = `
                <div style="text-align:center;padding:12px 4px 8px;">
                    <div style="width:66px;height:66px;margin:0 auto 14px;border-radius:50%;background:#e9f8ef;color:#16834b;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;">✓</div>
                    <p style="font-size:13px;font-weight:800;color:#16834b;margin:0 0 7px;">تم حفظ طلبك بنجاح</p>
                    <h3 style="font-size:23px;font-weight:900;margin:0 0 8px;">طلبك أصبح مسجلاً لدينا 🎉</h3>
                    <p style="font-size:13px;color:#667085;line-height:1.8;margin:0 0 18px;">تم حفظ طلبك بنجاح.</p>
                    <div style="background:#f7f8f6;border:1px solid #e4e7e2;border-radius:13px;padding:15px;margin:0 0 18px;text-align:right;">
                        <div style="font-size:12px;color:#667085;margin-bottom:5px;">رقم الطلب</div>
                        <div style="font-size:21px;font-weight:900;letter-spacing:.4px;direction:ltr;text-align:right;">${savedOrderNumber}</div>
                        <div style="height:1px;background:#e4e7e2;margin:12px 0;"></div>
                        <div style="font-size:12px;color:#667085;margin-bottom:5px;">الإجمالي المستحق</div>
                        <div style="font-size:22px;font-weight:900;color:#176b45;">${savedTotal}</div>
                    </div>
                    <a id="bmSendOrderWhatsApp" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" style="display:block;width:100%;padding:13px;margin-top:9px;border-radius:10px;background:#176b45;color:#fff;text-decoration:none;font-weight:900;cursor:pointer;">إرسال تفاصيل الطلب عبر واتساب</a>
                    <button type="button" id="bmCheckoutDone" style="width:100%;padding:12px;margin-top:9px;border:1px solid #cfd5d0;border-radius:10px;background:transparent;color:inherit;font-weight:800;cursor:pointer;">العودة إلى المتجر</button>
                    <p style="font-size:11px;color:#89918b;line-height:1.7;margin:12px 0 0;">تم حفظ الطلب بالفعل؛ إرسال واتساب لا ينشئ طلباً جديداً.</p>
                </div>`;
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

/* Independent pricing quote: display-only, never changes cart or checkout pricing. */
window.bmOpenPricingQuote = function () {
    if (!Array.isArray(cart) || cart.length === 0) {
        alert(currentLang === 'ar' ? 'أضف المنتجات إلى السلة أولاً لعرض التسعيرة.' : 'Add products to your cart to view pricing.');
        return;
    }

    const catalogGross = cart.reduce((sum, item) => {
        const price = Number(item.price);
        const qty = Number(item.qty);
        return sum + (Number.isFinite(price) && price > 0 ? price : 0) *
            (Number.isSafeInteger(qty) && qty > 0 ? qty : 0);
    }, 0);
    const shipping = catalogGross > 0 ? 30 : 0;
    const quotePoints = cart.reduce((sum, item) => {
        const product = Array.isArray(products) ? products.find(p =>
            Number(p.id) === Number(item?.product_id) ||
            String(p.arName || p.name || '') === String(item?.name || '') ||
            String(p.enName || '') === String(item?.name || '')
        ) : null;
        const points = Number(product?.points ?? item?.points);
        const qty = Number(item?.qty);
        return sum + (Number.isFinite(points) && points > 0 && Number.isSafeInteger(qty) && qty > 0 ? points * qty : 0);
    }, 0);
    const rates = [5, 30, 38, 43, 48];
    const money = value => (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2) + ' ر.س';

    let modal = document.getElementById('bmPricingQuoteModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bmPricingQuoteModal';
        modal.className = 'bm-pricing-quote-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'bmPricingQuoteTitle');
        document.body.appendChild(modal);
    }

    const rows = rates.map(rate => {
        const discount = catalogGross * rate / 100;
        const afterDiscount = catalogGross - discount;
        const net = afterDiscount / 1.15;
        const vat = afterDiscount - net;
        const total = afterDiscount + shipping;
        return `
            <div class="bm-quote-rate-card">
                <div class="bm-quote-rate-heading"><strong>${rate}%</strong><span>خصم ${money(discount)}</span></div>
                <div class="bm-quote-line"><span>قيمة المنتجات بعد الخصم</span><b>${money(afterDiscount)}</b></div>
                <div class="bm-quote-line"><span>القيمة قبل الضريبة</span><b>${money(net)}</b></div>
                <div class="bm-quote-line"><span>ضريبة القيمة المضافة 15%</span><b>${money(vat)}</b></div>
                <div class="bm-quote-line"><span>الشحن</span><b>${money(shipping)}</b></div>
                <div class="bm-quote-total"><span>الإجمالي النهائي</span><strong>${money(total)}</strong></div>
            </div>`;
    }).join('');

    modal.innerHTML = `
        <div class="bm-pricing-quote-panel">
            <div class="bm-pricing-quote-header">
                <div><span class="bm-pricing-quote-eyebrow">BIZMINDMAKERS · PRICE GUIDE</span>
                <h3 id="bmPricingQuoteTitle">عرض التسعيرة</h3>
                <p>مقارنة أسعار السلة حسب نسب الخصم المختلفة</p></div>
                <button type="button" class="bm-pricing-quote-close" aria-label="إغلاق">×</button>
            </div>
            <div class="bm-quote-catalog-summary">
                <span>إجمالي سعر الكتالوج للمنتجات</span><strong>${money(catalogGross)}</strong>
                <div style="grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;padding-top:8px;border-top:1px solid #e4e7e2;"><span>إجمالي نقاط CC في الطلبية</span><strong>${quotePoints.toFixed(3)} CC</strong></div>
            </div>
            <div class="bm-pricing-quote-grid">${rows}</div>
            <p class="bm-pricing-quote-note">هذه تسعيرة استرشادية للعرض فقط؛ لا تغيّر أسعار السلة أو خيار الخصم عند إتمام الطلب. اختر سعر الكتالوج أو خصم الزائر 5% داخل نموذج إتمام الطلب.</p>
        </div>`;

    const close = () => modal.classList.remove('is-open');
    modal.querySelector('.bm-pricing-quote-close').addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); }, { once: true });
    modal.classList.add('is-open');
};

