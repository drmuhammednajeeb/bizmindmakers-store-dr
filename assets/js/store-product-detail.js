
    function calculateMembershipPrice(basePrice, rate) {
        return Math.round((Number(basePrice) * (1 - Number(rate) / 100) + Number.EPSILON) * 100) / 100;
    }

    function goToProductDetail(productId) {
        const product = products.find(p => Number(p.id) === Number(productId));
        if (!product) return;
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'block';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        window.currentProductDetailId = Number(product.id);
        renderProductDetailPage(product);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Treat product fields from the shared catalogue as untrusted display data.
    function bmEscapeProductHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    function bmSafeProductImageUrl(value) {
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

    function renderProductDetailPage(product) {
        const host = document.getElementById('productDetailContent');
        if (!host || !product) return;
        const ar = currentLang === 'ar';
        const name = String((ar ? product.arName : product.enName) || '');
        const safeName = bmEscapeProductHtml(name);
        const safeImage = bmEscapeProductHtml(bmSafeProductImageUrl(product.img));
        const priceValue = Number(product.price);
        const pointsValue = Number(product.points);
        const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
        const points = Number.isFinite(pointsValue) && pointsValue >= 0 ? pointsValue : 0;
        const fixedPrice = product.fixedPrice === true || product.fixedPrice === 'true';
        const galleryImages = Array.isArray(product.galleryImages)
            ? product.galleryImages.map(item => ({
                src: bmEscapeProductHtml(bmSafeProductImageUrl(item && item.src)),
                label: bmEscapeProductHtml(ar ? (item && item.ar) : (item && item.en))
            })).filter(item => item.src)
            : [];
        const image = galleryImages.length > 1
            ? '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%;align-items:start">' +
                galleryImages.map(item => '<div style="min-width:0;text-align:center"><img src="' + item.src + '" alt="' + item.label + '" style="display:block;width:100%;height:clamp(110px,16vw,190px);object-fit:contain;background:#fff;border:1px solid #e8ece5;border-radius:12px;padding:5px;box-sizing:border-box"><small style="display:block;margin-top:7px;font-size:11px;line-height:1.5;color:#536454">' + item.label + '</small></div>').join('') +
              '</div>'
            : (safeImage
                ? '<img class="product-detail-image" src="' + safeImage + '" alt="' + safeName + '">'
                : '<div class="product-detail-image" style="min-height:220px;display:grid;place-items:center;font-size:64px">📦</div>');
        const mediaHeading = galleryImages.length > 1 ? (ar ? 'منتجات المجموعة' : 'ITEMS IN THIS SET') : (ar ? 'صورة المنتج' : 'PRODUCT IMAGE');
        const mediaCaption = galleryImages.length > 1 ? (ar ? 'ثلاثة منتجات ضمن نظام واحد' : 'Three products in one system') : (ar ? 'صورة المنتج المعروضة' : 'Product image');
        const rows = fixedPrice ? '' : membershipDiscountLevels.map((level, index) => {
            const levelName = bmEscapeProductHtml(ar ? level.ar : level.en);
            const savedPrice = product.membershipPrices && product.membershipPrices[String(level.rate)];
            const savedPriceValue = Number(savedPrice);
            const memberPrice = savedPrice !== undefined && savedPrice !== null && Number.isFinite(savedPriceValue) && savedPriceValue >= 0
                ? savedPriceValue
                : calculateMembershipPrice(price, level.rate);
            const rate = Number(level.rate) || 0;
            const rowLabel = bmEscapeProductHtml(ar
                ? 'عرض شروط خصم ' + rate + '% - ' + (level.ar || '')
                : 'View ' + rate + '% discount terms - ' + (level.en || ''));
            return '<tr class="membership-discount-row"><td><strong>' + levelName + '</strong></td><td class="discount-percent"><button type="button" class="membership-discount-trigger" aria-label="' + rowLabel + '" onclick="openDiscountRegistrationModalByIndex(' + index + ')">' + rate + '%</button></td><td><button type="button" class="membership-price-action" onclick="openDiscountRegistrationModalByIndex(' + index + ')">' + memberPrice.toFixed(2) + ' ' + (ar ? 'ر.س' : 'SAR') + '</button></td></tr>';
        }).join('');
        const buyLabel = bmEscapeProductHtml(ar ? 'أضف إلى السلة بالسعر الأساسي' : 'Add to cart at regular price');
        const note = bmEscapeProductHtml(fixedPrice
            ? (ar ? 'هذه الباقة بسعر ثابت معتمد، ولا تنطبق عليها مستويات خصومات العضوية.' : 'This pack has a fixed approved price and is not eligible for membership discount levels.')
            : (ar ? 'أسعار العضوية المعروضة توضيحية وتحفيزية وليست أسعار شراء متاحة للزائر. السعر الأساسي هو السعر المعتمد للشراء من هذا المتجر.' : 'Membership prices are for display only. The regular price is the only purchase price available in this store.'));
        const membershipPanel = fixedPrice ? '' : '<div class="membership-prices-panel"><h2 class="membership-prices-title">' + (ar ? 'جدول أسعار العضوية والخصومات' : 'Membership Discount Price Guide') + '</h2><p class="membership-prices-note">' + (ar ? 'اضغط على أي سعر توضيحي لمعرفة شروط الحصول عليه.' : 'Tap any indicative price to view eligibility and registration details.') + '</p><div style="overflow-x:auto"><table class="membership-prices-table"><thead><tr><th>' + (ar ? 'المستوى' : 'Level') + '</th><th>' + (ar ? 'الخصم' : 'Discount') + '</th><th>' + (ar ? 'السعر التوضيحي' : 'Indicative price') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
        const productCode = String(product.productCode || '').trim();
        const safeProductCode = bmEscapeProductHtml(productCode);
        const productCodeMarkup = safeProductCode
            ? '<span class="product-detail-code">' + (ar ? 'رقم الصنف' : 'Item No.') + ' <bdi>' + safeProductCode + '</bdi></span>'
            : '';
        host.innerHTML = '<div class="product-detail-layout"><div class="product-detail-media"><div class="product-detail-media-heading">' + mediaHeading + '</div>' + image + '<div class="product-detail-media-caption">' + mediaCaption + '</div></div><div class="product-detail-info"><div class="product-detail-kicker"><span>' + (ar ? 'تفاصيل المنتج' : 'PRODUCT DETAILS') + '</span>' + productCodeMarkup + '</div><h1 class="product-detail-title">' + safeName + '</h1><div class="product-detail-meta-grid"><div class="product-detail-price-card"><span>' + (ar ? 'السعر الأساسي للشراء' : 'REGULAR PURCHASE PRICE') + '</span><strong>' + price.toFixed(2) + ' <small>' + (ar ? 'ر.س' : 'SAR') + '</small></strong></div><div class="product-detail-points-card"><span>' + (ar ? 'نقاط المنتج' : 'PRODUCT POINTS') + '</span><strong>' + (points > 0 ? '<bdi>' + points.toFixed(3) + '</bdi> <small>CC</small>' : (ar ? 'قيد التحقق' : 'Pending verification')) + '</strong></div></div><button type="button" class="btn-add-cart product-detail-buy">' + buyLabel + '</button><p class="membership-prices-note product-detail-purchase-note">' + note + '</p></div></div>' + membershipPanel;
        const buyButton = host.querySelector('.product-detail-buy');
        if (buyButton) buyButton.addEventListener('click', () => addToCartDirect(name, price, bmSafeProductImageUrl(product.img), Number(product.id)));
        const back = document.getElementById('productDetailBackBtn');
        if (back) back.textContent = ar ? '← العودة للتسوق' : '← Back to shopping';
    }

    function openDiscountRegistrationModalByIndex(levelIndex) {
        const level = membershipDiscountLevels[Number(levelIndex)];
        if (!level) return;
        openDiscountRegistrationModal(currentLang === 'ar' ? level.ar : level.en);
    }

    function openDiscountRegistrationModal(levelName) {
        const modal = document.getElementById('discountRegistrationModal');
        const title = document.getElementById('discountModalTitle');
        const message = document.getElementById('discountModalMessage');
        const link = document.getElementById('discountRegisterLink');
        if (!modal) return;
        if (title) title.textContent = currentLang === 'ar' ? 'شروط الحصول على سعر الخصم' : 'Discount Price Eligibility';
        if (message) message.textContent = currentLang === 'ar'
            ? 'الأسعار المخفضة مخصصة للأعضاء المسجلين رسمياً فقط. للحصول على هذا الخصم، يجب إصدار عضوية جديدة.'
            : 'Discounted prices are exclusively for officially registered members. To receive this discount, a new membership must be issued.';
        if (link) {
            link.textContent = currentLang === 'ar' ? 'تسجيل عضوية جديدة' : 'Register a New Membership';
            link.href = 'https://foreverliving.com/join/sau/en-us/checkout/personalinfo';
        }
        modal.style.display = 'flex';
    }

    function closeDiscountRegistrationModal() {
        const modal = document.getElementById('discountRegistrationModal');
        if (modal) modal.style.display = 'none';
    }

    function showMainShop() {
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'block';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'flex';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function updateFavoritesCount() {
        const count = favorites.length;
        const badge = document.getElementById('favorites-count');
        const pageCount = document.getElementById('favorites-page-count');
        if (badge) badge.textContent = String(count);
        if (pageCount) pageCount.textContent = currentLang === 'ar' ? `${count} منتج` : `${count} product${count === 1 ? '' : 's'}`;
    }

    function showFavoritesPage() {
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        document.getElementById('favoritesPageContainer').classList.add('active');
        renderFavoriteProducts();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function renderFavoriteProducts() {
        const grid = document.getElementById('favorites-products-container');
        if (!grid) return;
        updateFavoritesCount();
        const favoriteProducts = products.filter(product => favorites.includes(Number(product.id)));
        const title = document.getElementById('favorites-page-title');
        const subtitle = document.getElementById('favorites-page-subtitle');
        const backButton = document.getElementById('favoritesBackBtn');
        if (title) title.textContent = currentLang === 'ar' ? '♥ منتجاتي المفضلة' : '♥ My Favorites';
        if (subtitle) subtitle.textContent = currentLang === 'ar' ? 'المنتجات التي حفظتها لتعود إليها وقتما تشاء' : 'Products you saved to revisit anytime';
        if (backButton) backButton.textContent = currentLang === 'ar' ? '← العودة للتسوق' : '← Back to shopping';

        if (!favoriteProducts.length) {
            grid.innerHTML = `<div class="favorites-empty-state" style="grid-column:1/-1"><div class="favorites-empty-icon" aria-hidden="true">♡</div><h3>${currentLang === 'ar' ? 'قائمة المفضلة فارغة حالياً' : 'Your favorites list is empty'}</h3><p>${currentLang === 'ar' ? 'أضف المنتجات التي تعجبك إلى المفضلة لتجدها هنا بسهولة.' : 'Save products you like and they will appear here.'}</p><button type="button" class="favorites-back-btn" data-favorites-back>${currentLang === 'ar' ? 'اكتشف المنتجات' : 'Explore products'}</button></div>`;
            grid.querySelector('[data-favorites-back]')?.addEventListener('click', showMainShop);
            return;
        }

        grid.innerHTML = favoriteProducts.map(product => {
            const id = Number(product.id);
            const name = String((currentLang === 'ar' ? product.arName : product.enName) || '');
            const safeName = bmEscapeProductHtml(name);
            const safeImage = bmEscapeProductHtml(bmSafeProductImageUrl(product.img));
            const priceValue = Number(product.price);
            const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
            const pointsValue = Number(product.points);
            const points = Number.isFinite(pointsValue) && pointsValue >= 0 ? pointsValue : 0;
            const img = safeImage
                ? `<img src="${safeImage}" alt="${safeName}" loading="lazy" data-product-detail="${id}" title="${currentLang === 'ar' ? 'عرض تفاصيل المنتج' : 'View product details'}">`
                : `<div style="height:150px;display:flex;align-items:center;justify-content:center;font-size:35px" data-product-detail="${id}">📦</div>`;
            const qty = getProductQtyInCart(name, id);
            const cartAction = qty > 0
                ? `<div class="product-qty-stepper"><button type="button" class="stepper-btn" data-store-action="qty" data-product-id="${id}" data-next-qty="${qty - 1}">-</button><input type="text" class="stepper-input" value="${qty}" readonly aria-label="${currentLang === 'ar' ? 'الكمية في السلة' : 'Quantity in cart'}"><button type="button" class="stepper-btn" data-store-action="qty" data-product-id="${id}" data-next-qty="${qty + 1}">+</button></div>`
                : `<button type="button" class="btn-add-cart" data-store-action="add" data-product-id="${id}">${translations[currentLang].addCartBtn}</button>`;
            const removeLabel = currentLang === 'ar' ? 'إزالة من المفضلة' : 'Remove from favorites';
            return `<article class="product-card dark:bg-gray-800 dark:border-gray-700"><div class="product-card-topline"><button type="button" class="favorite-btn is-favorite" aria-label="${removeLabel}" title="${removeLabel}" aria-pressed="true" data-toggle-favorite="${id}">♥</button></div>${img}<div><h3 class="dark:text-gray-200" data-product-detail="${id}">${safeName}</h3><div class="price dark:text-emerald-400">${price.toFixed(2)} ${translations[currentLang].sar}</div><div class="product-points">★ ${currentLang === 'ar' ? 'النقاط' : 'Points'}: ${points > 0 ? points.toFixed(3) + ' CC' : (currentLang === 'ar' ? 'قيد التحقق' : 'Pending verification')}</div></div><div class="favorites-product-actions">${cartAction}<button type="button" class="favorite-remove-btn" data-toggle-favorite="${id}">${currentLang === 'ar' ? 'إزالة من المفضلة ✕' : 'Remove from favorites ✕'}</button></div></article>`;
        }).join('');

        grid.querySelectorAll('[data-product-detail]').forEach(element => {
            element.addEventListener('click', () => goToProductDetail(Number(element.dataset.productDetail)));
        });
        grid.querySelectorAll('[data-toggle-favorite]').forEach(button => {
            button.addEventListener('click', () => toggleFavorite(Number(button.dataset.toggleFavorite)));
        });
        grid.querySelectorAll('[data-store-action]').forEach(button => {
            button.addEventListener('click', () => {
                const id = Number(button.dataset.productId);
                const product = favoriteProducts.find(item => Number(item.id) === id);
                if (!product) return;
                const name = String((currentLang === 'ar' ? product.arName : product.enName) || '');
                const priceValue = Number(product.price);
                const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
                const image = bmSafeProductImageUrl(product.img);
                if (button.dataset.storeAction === 'add') {
                    addToCartDirect(name, price, image);
                } else if (button.dataset.storeAction === 'qty') {
                    const nextQty = Number(button.dataset.nextQty);
                    if (Number.isSafeInteger(nextQty) && nextQty >= 0 && nextQty <= 99) {
                        updateItemQty(name, price, image, nextQty, id);
                    }
                }
            });
        });
    }

    function showMainShopProducts() {
        showMainShop();
        const target = document.getElementById('products-grid');
        if (target) {
            target.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function showCartPage() {
        document.getElementById('mainShopContent').style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        document.getElementById('cartPageContainer').classList.add('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        updateCartUI();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    // لوحة التحكم الإدارية المحمية بكلمة مرور
    async function showAdminDashboard() {
        const adminButton = document.getElementById('nav-admin');
        if (adminButton) adminButton.disabled = true;

        try {
            // Legacy client-side password removed. Supabase Auth is enforced by the final admin controller.

            const shop = document.getElementById('mainShopContent');
            if (shop) shop.style.display = 'none';
            const detailPage = document.getElementById('productDetailPage');
            if (detailPage) detailPage.style.display = 'none';
            document.getElementById('subNavBar').style.display = 'none';
            document.getElementById('cartPageContainer').classList.remove('active');
            document.getElementById('favoritesPageContainer').classList.remove('active');
            document.getElementById('adminDashboardContainer').classList.remove('hidden');
            renderAdminProductsTable();
            renderCharts();
            window.scrollTo({top: 0, behavior: 'smooth'});
        } catch (error) {
            console.error("خطأ:", error);
        } finally {
            if (adminButton) adminButton.disabled = false;
        }
    }


