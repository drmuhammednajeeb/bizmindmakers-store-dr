
    (function () {
        'use strict';

        // Shared product catalog: Supabase is the source of truth across all devices.
        window.products = products;
        const BM_SUPABASE_URL = "https://cvdgsdqlwlaoipwbscrz.supabase.co";
        const BM_SUPABASE_KEY = "sb_publishable_r-r-x_NGZ7vASqIQNIlVNA_GUjqV3Dx";
        const BM_PRODUCTS_API = BM_SUPABASE_URL + "/functions/v1/store-products";
        const bmSupabase = window.supabase.createClient(BM_SUPABASE_URL, BM_SUPABASE_KEY);
        window.bmSupabase = bmSupabase;

        async function bmLoadCloudProducts() {
            const response = await fetch(BM_PRODUCTS_API, { headers: { apikey: BM_SUPABASE_KEY } });
            const payload = await response.json();
            if (!response.ok || !Array.isArray(payload.products)) throw new Error(payload.error || "تعذر تحميل المنتجات من قاعدة البيانات");
            window.products = payload.products.map(p => ({...p, points: Number(p.points) || 0}));
            products = window.products;
            try { localStorage.setItem("store_custom_products_v2_2025", JSON.stringify(window.products)); } catch (_) {}
            if (typeof renderProducts === "function") renderProducts(window.products);
            if (typeof renderAdminProductsTable === "function" && document.getElementById("adminDashboardContainer")?.classList.contains("hidden") === false) renderAdminProductsTable();
            return window.products;
        }

        async function bmCloudMutation(method, body) {
            const { data: { session } } = await bmSupabase.auth.getSession();
            if (!session?.access_token) throw new Error("انتهت جلسة المدير. سجّل الدخول مجدداً.");
            const response = await fetch(BM_PRODUCTS_API, {
                method,
                headers: {
                    apikey: BM_SUPABASE_KEY,
                    Authorization: "Bearer " + session.access_token,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body || {})
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(payload.error || "تعذر حفظ التغيير في قاعدة البيانات");
            try {
                await bmLoadCloudProducts();
                return { payload, catalogueRefreshed: true, refreshError: null };
            } catch (refreshError) {
                console.error("تم حفظ التغيير لكن تعذر تحديث قائمة المنتجات:", refreshError);
                return {
                    payload,
                    catalogueRefreshed: false,
                    refreshError: refreshError instanceof Error ? refreshError.message : "تعذر تحديث قائمة المنتجات"
                };
            }
        }

        let bmProductsRealtimeChannel = null;
        async function bmStartProductsRealtime() {
            if (bmProductsRealtimeChannel) return;
            bmProductsRealtimeChannel = bmSupabase
                .channel("bm-store-products-live")
                .on("postgres_changes", { event: "*", schema: "public", table: "store_products" }, () => {
                    bmLoadCloudProducts().catch(error => console.error("تحديث المنتجات المباشر:", error));
                })
                .subscribe();
        }

        const ORDERS_STORAGE_KEY = 'bizmindmakers_saved_orders_v1';
        const WHATSAPP_NUMBER = '966546723820';

        function bmReadOrders() {
            try {
                const value = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
                return Array.isArray(value) ? value : [];
            } catch (error) {
                return [];
            }
        }

        function bmSaveOrders(orders) {
            try {
                localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
                return true;
            } catch (error) {
                alert('مساحة التخزين ممتلئة.');
                return false;
            }
        }

        function bmEscapeHtml(value) {
            return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
                return ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[character];
            });
        }

        function bmCurrency(value) {
            return (Number(value) || 0).toFixed(2) + ' ر.س';
        }

        // نافذة وتعديل المنتجات (محدثة لمنع اختفاء الصورة والبيانات)
        window.openProductModal = function (id = null) {
            const modal = document.getElementById('productModal');
            if (modal) modal.classList.remove('hidden');

            if (id != null && id !== '') {
                const p = window.products.find(x => String(x.id) === String(id));
                if (p) {
                    document.getElementById('modalTitle').textContent = "تعديل المنتج";
                    document.getElementById('editProductId').value = p.id;
                    document.getElementById('modalProductCode').value = String(p.productCode ?? '');
                    document.getElementById('modalArName').value = p.arName || p.name || '';
                    document.getElementById('modalEnName').value = p.enName || '';
                    document.getElementById('modalPrice').value = p.price || 0;
                    document.getElementById('modalPoints').value = Number(p.points) || 0;
                    document.getElementById('modalCategory').value = p.category || 'care';
                    document.getElementById('modalImg').value = p.img || p.image || '';
                }
            } else {
                document.getElementById('modalTitle').textContent = "إضافة منتج جديد";
                document.getElementById('editProductId').value = "";
                document.getElementById('modalProductCode').value = "";
                document.getElementById('modalArName').value = "";
                document.getElementById('modalEnName').value = "";
                document.getElementById('modalPrice').value = "";
                document.getElementById('modalPoints').value = "0";
                document.getElementById('modalCategory').value = "care";
                document.getElementById('modalImg').value = "";
            }
        };

        window.closeProductModal = function () {
            const modal = document.getElementById('productModal');
            if (modal) modal.classList.add('hidden');
        };

        window.saveProductFromModal = async function () {
            const id = document.getElementById('editProductId').value;
            const productCodeRaw = document.getElementById('modalProductCode').value.trim();
            const productCode = productCodeRaw.replace(/^0+(?=\\d)/, '');
            const arName = document.getElementById('modalArName').value.trim();
            const enName = document.getElementById('modalEnName').value.trim();
            const price = parseFloat(document.getElementById('modalPrice').value);
            const points = parseFloat(document.getElementById('modalPoints').value || '0');
            const category = document.getElementById('modalCategory').value;
            const img = document.getElementById('modalImg').value.trim();

            if (!/^\\d{1,10}$/.test(productCodeRaw) || !Number.isSafeInteger(Number(productCode)) || Number(productCode) < 1) {
                alert("رقم SKU / Item# الرسمي مطلوب ويجب أن يتكون من أرقام صحيحة.");
                return;
            }
            if (!arName || !enName || !Number.isFinite(price) || price < 0 || !Number.isFinite(points) || points < 0) {
                alert("يرجى إدخال الاسمين العربي والإنجليزي والسعر والنقاط بصورة صحيحة.");
                return;
            }

            const normalizeProductName = value => String(value || "").normalize("NFKC").toLocaleLowerCase()
                .replace(/[\\u064B-\\u065F\\u0670]/g, "")
                .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي")
                .replace(/[^\\p{L}\\p{N}]/gu, "");
            const otherProducts = (window.products || []).filter(p => String(p.id) !== String(id));
            const skuMatch = otherProducts.find(p => String(p.productCode ?? "").replace(/^0+(?=\\d)/, "") === productCode);
            if (skuMatch) {
                alert("تم منع الإضافة: رقم الصنف " + productCodeRaw + " مسجل مسبقاً للمنتج: " + (skuMatch.arName || skuMatch.name || skuMatch.enName) + ". لن يتم إنشاء نسخة ثانية.");
                return;
            }
            const normalizedAr = normalizeProductName(arName);
            const normalizedEn = normalizeProductName(enName);
            const nameMatch = otherProducts.find(p =>
                normalizeProductName(p.arName || p.name) === normalizedAr ||
                normalizeProductName(p.enName) === normalizedEn
            );
            if (nameMatch) {
                alert("تم منع الإضافة: اسم المنتج يطابق منتجاً موجوداً بالفعل (SKU " + (nameMatch.productCode ?? "غير مسجل") + "). راجع الصنف الرسمي بدلاً من إنشاء نسخة مكررة.");
                return;
            }

            let product;
            if (id !== "") {
                const existing = window.products.find(x => String(x.id) === String(id));
                if (!existing) { alert("المنتج المطلوب غير موجود."); return; }
                product = {...existing, productCode: productCodeRaw, arName, name: arName, enName, price, points, category, img, image: img};
            } else {
                const newId = window.products.length ? Math.max(...window.products.map(p => Number(p.id) || 0)) + 1 : 1;
                product = {id:newId, productCode:productCodeRaw, arName, name:arName, enName, price, points, category, img, image:img, keywords:[arName]};
            }

            try {
                const result = await bmCloudMutation("POST", id === "" ? {action:"create", product} : {product});
                window.closeProductModal();
                if (typeof showToast === "function") {
                    if (result.catalogueRefreshed) {
                        showToast(id !== "" ? "تم حفظ تعديل المنتج على جميع الأجهزة." : "تمت إضافة المنتج إلى قاعدة البيانات المشتركة.");
                    } else {
                        showToast("تم حفظ المنتج في قاعدة البيانات، لكن تعذر تحديث القائمة. أعد تحميل الصفحة.");
                    }
                }
            } catch (error) {
                console.error(error);
                alert(error.message || "فشل حفظ المنتج. لم يتم اعتماد التغيير.");
            }
        };

        window.editProduct = function (id) {
            openProductModal(id);
        };

        window.deleteProduct = async function (id) {
            if (!confirm("هل أنت متأكد من حذف هذا المنتج نهائياً من المتجر المشترك؟")) return;
            try {
                const result = await bmCloudMutation("DELETE", {id:Number(id)});
                if (typeof favorites !== "undefined") {
                    favorites = favorites.filter(favoriteId => String(favoriteId) !== String(id));
                    window.favorites = favorites;
                    localStorage.setItem("forever_favorites", JSON.stringify(favorites));
                    if (typeof updateFavoritesCount === "function") updateFavoritesCount();
                }
                if (typeof renderAdminProductsTable === "function") renderAdminProductsTable();
                if (typeof renderProducts === "function") renderProducts(window.products);
                if (typeof showToast === "function") {
                    showToast(result.catalogueRefreshed
                        ? "تم حذف المنتج من قاعدة البيانات المشتركة."
                        : "تم حذف المنتج من قاعدة البيانات، لكن تعذر تحديث القائمة. أعد تحميل الصفحة.");
                }
            } catch (error) {
                console.error(error);
                alert(error.message || "تعذر حذف المنتج.");
            }
        };
        window.bmEnsureOrdersPanel = function () {
            const dashboard = document.getElementById('adminDashboardContainer');
            if (!dashboard || document.getElementById('bmOrdersPanel')) return;
            const panel = document.createElement('section');
            panel.id = 'bmOrdersPanel';
            panel.className = 'bm-orders-panel';
            panel.innerHTML = `
                <div class="bm-orders-heading">
                    <div>
                        <h3>🧾 إدارة الطلبات والفواتير المتقدمة</h3>
                        <p style="font-size:12px;color:#6b7280;margin-top:4px">متابعة المبيعات، تحديث حالات الطلبات، نسخ الملخصات، وطباعة الفواتير كملف PDF.</p>
                    </div>
                    <button type="button" class="bm-action-btn bm-no-print" id="bmRefreshOrdersBtn">تحديث السجل ↻</button>
                </div>
                <div id="bmOrdersStatsHost"></div>
                <div id="bmOrdersTableHost"></div>
            `;
            const dashboardHeader = dashboard.firstElementChild;
            if (dashboardHeader && dashboardHeader.nextElementSibling) {
                dashboard.insertBefore(panel, dashboardHeader.nextElementSibling);
            } else {
                dashboard.prepend(panel);
            }
            document.getElementById('bmRefreshOrdersBtn').addEventListener('click', bmRenderOrders);
            bmRenderOrders();
        };

        async function bmRenderOrders() {
            const host = document.getElementById('bmOrdersTableHost');
            const statsHost = document.getElementById('bmOrdersStatsHost');
            if (!host || !statsHost) return;
            host.innerHTML = '<div class="bm-order-empty">جارٍ تحميل الطلبات المركزية...</div>';
            try {
                const { data: { session } } = await bmSupabase.auth.getSession();
                if (!session?.access_token) throw new Error('سجّل دخول المدير لعرض الطلبات المركزية.');
                const { data, error } = await bmSupabase
                    .from('store_orders')
                    .select('id,order_number,customer_name,customer_phone,customer_email,delivery_address,delivery_city,customer_notes,items,subtotal,vat_amount,shipping_fee,total,status,created_at,pricing_option,discount_percent,discount_amount,catalog_products_total,payment_method')
                    .order('created_at', { ascending: false })
                    .limit(500);
                if (error) throw error;
                const orders = (data || []).map(row => ({
                    id: row.order_number,
                    centralId: row.id,
                    createdAt: row.created_at,
                    createdAtLocal: new Date(row.created_at).toLocaleString('ar-SA'),
                    customerName: row.customer_name,
                    customerPhone: row.customer_phone,
                    customerEmail: row.customer_email,
                    deliveryAddress: row.delivery_address,
                    deliveryCity: row.delivery_city,
                    customerNotes: row.customer_notes,
                    pricingOption: row.pricing_option || 'catalog',
                    paymentMethod: row.payment_method || 'whatsapp',
                    discountPercent: Number(row.discount_percent) || 0,
                    discountAmount: Number(row.discount_amount) || 0,
                    catalogProductsTotal: Number(row.catalog_products_total) || (Number(row.subtotal) + Number(row.vat_amount)),
                    items: (row.items || []).map(item => ({
                        name: item.name,
                        qty: Number(item.quantity) || 0,
                        price: Number(item.unit_price_incl_vat ?? item.unit_price) || 0
                    })),
                    subtotal: Number(row.subtotal) + Number(row.vat_amount),
                    netSubtotal: Number(row.subtotal),
                    vatAmount: Number(row.vat_amount),
                    shippingFee: Number(row.shipping_fee),
                    total: Number(row.total),
                    status: ({new:'قيد المعالجة',processing:'قيد المعالجة',confirmed:'مؤكد',shipping:'جاري الشحن',completed:'مكتمل',cancelled:'ملغي'})[row.status] || 'قيد المعالجة',
                    dbStatus: row.status
                }));
                window.bmCentralOrders = orders;
                const totalOrdersCount = orders.length;
                const billableOrdersCount = orders.filter(ord => ord.dbStatus !== 'cancelled').length;
                const totalRevenue = orders.filter(ord => ord.dbStatus !== 'cancelled').reduce((sum, ord) => sum + (Number(ord.total) || 0), 0);
                const salesMetric = document.getElementById('adminTotalSales');
                if (salesMetric) salesMetric.textContent = bmCurrency(totalRevenue);
                // Cancelled orders remain in the order count, but must not dilute average order value.
                const avgCartValue = billableOrdersCount ? totalRevenue / billableOrdersCount : 0;
                statsHost.innerHTML = `
                    <div class="bm-stats-grid">
                        <div class="bm-stat-card"><div class="bm-stat-title">إجمالي الطلبات المركزية</div><div class="bm-stat-value">${totalOrdersCount} طلب</div></div>
                        <div class="bm-stat-card"><div class="bm-stat-title">إجمالي المبيعات</div><div class="bm-stat-value">${bmCurrency(totalRevenue)}</div></div>
                        <div class="bm-stat-card"><div class="bm-stat-title">متوسط قيمة الطلب</div><div class="bm-stat-value">${bmCurrency(avgCartValue)}</div></div>
                    </div>`;
                if (!orders.length) {
                    host.innerHTML = '<div class="bm-order-empty">لا توجد طلبات مسجلة في قاعدة البيانات المركزية حتى الآن.</div>';
                    return;
                }
                host.innerHTML = '<div class="bm-orders-scroll"><table class="bm-orders-table"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>التاريخ</th><th>القطع</th><th>طريقة التسعير</th><th>طريقة الدفع</th><th>الإجمالي</th><th>الحالة</th><th class="bm-no-print">الإجراءات</th></tr></thead><tbody>' + orders.map((order, index) => {
                    const pieces = order.items.reduce((sum, item) => sum + item.qty, 0);
                    return `<tr>
                        <td><strong>${bmEscapeHtml(order.id)}</strong></td>
                        <td>${bmEscapeHtml(order.customerName || '')}<br><small>${bmEscapeHtml(order.customerPhone || '')}</small></td>
                        <td>${bmEscapeHtml(order.createdAtLocal)}</td>
                        <td>${pieces}</td>
                        <td><strong>${order.pricingOption === 'visitor_5' ? 'خصم الزائر 5%' : 'سعر الكتالوج'}</strong>${order.discountAmount > 0 ? `<br><small style="color:#176b45;">وفر ${bmCurrency(order.discountAmount)}</small>` : ''}</td>
                        <td><strong>${({cash:'كاش عند الاستلام',transfer:'تحويل بنكي',whatsapp:'واتساب'})[order.paymentMethod] || 'غير محدد'}</strong></td>
                        <td><strong>${bmCurrency(order.total)}</strong></td>
                        <td><select class="bm-status-select" data-bm-status-index="${index}">
                            <option value="new" ${order.dbStatus === 'new' ? 'selected' : ''}>قيد المعالجة</option>
                            <option value="processing" ${order.dbStatus === 'processing' ? 'selected' : ''}>تحت التجهيز</option>
                            <option value="confirmed" ${order.dbStatus === 'confirmed' ? 'selected' : ''}>مؤكد</option>
                            <option value="shipping" ${order.dbStatus === 'shipping' ? 'selected' : ''}>جاري الشحن</option>
                            <option value="completed" ${order.dbStatus === 'completed' ? 'selected' : ''}>مكتمل</option>
                            <option value="cancelled" ${order.dbStatus === 'cancelled' ? 'selected' : ''}>ملغي</option>
                        </select></td>
                        <td class="bm-no-print"><div class="bm-btn-group">
                            <button type="button" class="bm-action-btn secondary" data-bm-copy-order="${index}">📋 نسخ</button>
                            <button type="button" class="bm-action-btn success" data-bm-print-order="${index}">📄 PDF / طباعة</button>
                        </div></td>
                    </tr>`;
                }).join('') + '</tbody></table></div>';
                host.querySelectorAll('.bm-status-select').forEach(select => {
                    select.addEventListener('change', async () => {
                        const order = orders[Number(select.dataset.bmStatusIndex)];
                        if (!order) return;
                        const nextStatus = select.value;
                        select.disabled = true;
                        try {
                            const { error } = await bmSupabase.from('store_orders').update({status:nextStatus}).eq('id',order.centralId);
                            if (error) throw error;
                            if (typeof showToast === 'function') showToast('تم تحديث حالة الطلب المركزية.');
                            await bmRenderOrders();
                        } catch (error) {
                            alert('تعذر تحديث حالة الطلب في قاعدة البيانات: ' + (error.message || 'خطأ غير معروف'));
                            await bmRenderOrders();
                        } finally {
                            select.disabled = false;
                        }
                    });
                });
                host.querySelectorAll('[data-bm-copy-order]').forEach(button => {
                    button.addEventListener('click', () => {
                        const order = orders[Number(button.dataset.bmCopyOrder)];
                        if (order) bmCopyOrderSummary(order);
                    });
                });
                host.querySelectorAll('[data-bm-print-order]').forEach(button => {
                    button.addEventListener('click', () => {
                        const order = orders[Number(button.dataset.bmPrintOrder)];
                        if (order) bmPrintInvoice(order);
                    });
                });
            } catch (error) {
                console.error('تعذر تحميل الطلبات المركزية:', error);
                host.innerHTML = '<div class="bm-order-empty">تعذر تحميل الطلبات من قاعدة البيانات. تحقق من جلسة المدير وصلاحيات Supabase ثم أعد المحاولة.<br>' + bmEscapeHtml(error.message || '') + '</div>';
                statsHost.innerHTML = '';
            }
        }

        function bmCopyOrderSummary(order) {
            const baseUrl = window.location.origin + window.location.pathname;
            let text = `📦 *ملخص طلب جديد (${order.id})*\n`;
            text += `📅 التاريخ: ${order.createdAtLocal || ''}\n\n`;
            (order.items || []).forEach((item, i) => {
                text += `${i + 1}. ${item.name} (الكمية: ${item.qty} - السعر: ${(item.price * item.qty).toFixed(2)} ر.س)\n`;
            });
            text += `\n-------------------\n`;
            text += `🔹 طريقة التسعير: ${order.pricingOption === 'visitor_5' ? 'خصم الزائر 5%' : 'سعر الكتالوج الرسمي'}\n`;
            text += `🔹 طريقة الدفع: ${({cash:'كاش عند الاستلام',transfer:'تحويل بنكي',whatsapp:'واتساب'})[order.paymentMethod] || 'غير محدد'}\n`;
            text += `🔹 قيمة المنتجات بسعر الكتالوج: ${Number(order.catalogProductsTotal || order.subtotal).toFixed(2)} ر.س\n`;
            if (order.discountAmount > 0) text += `🔹 خصم الزائر (5%): -${Number(order.discountAmount).toFixed(2)} ر.س\n`;
            text += `🔹 قيمة المنتجات قبل الضريبة: ${Number(order.netSubtotal ?? (order.subtotal - (order.vatAmount || 0))).toFixed(2)} ر.س\n`;
            text += `🔹 ضريبة المنتجات: ${Number(order.vatAmount || 0).toFixed(2)} ر.س\n`;
            text += `🔹 قيمة المنتجات بعد الضريبة: ${Number(order.subtotal).toFixed(2)} ر.س\n`;
            text += `🔹 رسوم الشحن: ${Number(order.shippingFee).toFixed(2)} ر.س\n`;
            text += `⭐ *الإجمالي النهائي: ${Number(order.total).toFixed(2)} ر.س*\n`;
            text += `🧾 احتفظ برقم الطلب ${order.id} لمتابعة طلبك.\n`;

            bmCopyText(text).then(() => {
                if (typeof showToast === 'function') showToast("تم نسخ ملخص الطلب بنجاح! 📋");
                else alert("تم نسخ ملخص الطلب بنجاح!");
            }).catch(error => {
                console.error('فشل نسخ ملخص الطلب:', error);
                if (typeof showToast === 'function') showToast("تعذر نسخ الملخص. حاول مرة أخرى.");
                else alert("تعذر نسخ الملخص. حاول مرة أخرى.");
            });
        }

        function bmPrintInvoice(order) {
            const printWindow = window.open('', '_blank', 'width=900,height=750');
            if (!printWindow) {
                alert('يرجى السماح بالنوافذ المنبثقة لطباعة الفاتورة.');
                return;
            }
            const itemRows = (order.items || []).map(function (item, index) {
                return '<tr><td>' + (index + 1) + '</td><td style="text-align:right;">' + bmEscapeHtml(item.name) + '</td><td>' + (Number(item.qty) || 0) + '</td><td>' + bmCurrency(item.price) + '</td><td>' + bmCurrency((Number(item.price) || 0) * (Number(item.qty) || 0)) + '</td></tr>';
            }).join('');

            const invoiceHtml = `<!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>فاتورة رقم ${bmEscapeHtml(order.id)}</title>
                <style>
                    * { box-sizing: border-box; }
                    body { font-family: Tahoma, Arial, sans-serif; color: #26352d; background: #fff; margin: 0; padding: 32px; line-height: 1.7; }
                    header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #163d2b; padding-bottom: 18px; margin-bottom: 22px; }
                    .brand { color: #163d2b; font-size: 24px; font-weight: 900; }
                    .muted { color: #777; font-size: 12px; }
                    .invoice-title { font-size: 22px; font-weight: 800; color: #163d2b; margin: 20px 0; }
                    .meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; margin: 15px 0 24px; }
                    .meta div { background: #f5f8f6; border: 1px solid #e2eae4; padding: 10px 12px; border-radius: 9px; flex: 1 1 180px; min-width: 160px; }
                    .invoice-items { width: 100%; border-collapse: collapse; margin: 22px 0; border: 1px solid #dce6df; border-radius: 8px; overflow: hidden; font-size: 13px; }
                    .invoice-items th { background: #163d2b; color: #fff; padding: 12px; text-align: center; }
                    .invoice-items td { padding: 12px; text-align: center; border-bottom: 1px solid #e7ece8; }
                    .totals { width: 320px; margin-right: auto; background: #fafcfb; border: 1px solid #e5ece7; border-radius: 10px; padding: 14px; }
                    .totals p { display: flex; justify-content: space-between; margin: 6px 0; font-size: 13px; }
                    .grand { font-size: 18px; font-weight: 900; color: #163d2b; border-top: 2px solid #163d2b; padding-top: 8px; }
                    .print-btn { background: #163d2b; color: white; border: 0; border-radius: 8px; padding: 12px 28px; font-weight: bold; cursor: pointer; font-size: 15px; margin-top: 20px; }
                    
                    /* تنسيقات الطباعة الاحترافية A4 */
                    @media print {
                        @page { size: A4; margin: 15mm; }
                        body { background: #fff !important; color: #111 !important; font-family: Tahoma, Arial, sans-serif !important; font-size: 13px !important; line-height: 1.5 !important; margin: 0 !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        .print-action, .no-print, button, header button { display: none !important; }
                        header { border-bottom: 2px solid #163d2b !important; padding-bottom: 12px !important; margin-bottom: 15px !important; }
                        .brand { color: #163d2b !important; font-size: 20px !important; font-weight: 900 !important; }
                        .invoice-title { font-size: 18px !important; font-weight: 800 !important; color: #163d2b !important; margin: 10px 0 !important; }
                        .meta { display: flex !important; justify-content: space-between !important; gap: 10px !important; margin: 10px 0 15px !important; }
                        .meta div { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; padding: 8px 12px !important; border-radius: 6px !important; flex: 1 !important; }
                        .invoice-items { width: 100% !important; border-collapse: collapse !important; margin: 15px 0 !important; border: 1px solid #cbd5e1 !important; font-size: 12px !important; }
                        .invoice-items tr { page-break-inside: avoid; }
                        .invoice-items th { background: #163d2b !important; color: #fff !important; padding: 10px 8px !important; text-align: center !important; font-weight: bold !important; border-bottom: 2px solid #163d2b !important; }
                        .invoice-items td { padding: 9px 8px !important; text-align: center !important; border-bottom: 1px solid #e2e8f0 !important; color: #1f2937 !important; }
                        .totals { width: 280px !important; margin-right: auto !important; margin-left: 0 !important; background: #f8fafc !important; border: 1px solid #cbd5e1 !important; border-radius: 8px !important; padding: 10px 14px !important; page-break-inside: avoid; }
                        .totals p { display: flex !important; justify-content: space-between !important; margin: 5px 0 !important; font-size: 12px !important; }
                        .grand { font-size: 16px !important; font-weight: 900 !important; color: #163d2b !important; border-top: 2px solid #163d2b !important; padding-top: 6px !important; margin-top: 6px !important; }
                        .note { margin-top: 20px !important; border-top: 1px solid #e2e8f0 !important; padding-top: 8px !important; font-size: 10px !important; color: #64748b !important; page-break-inside: avoid; }
                    }
                
/* Product detail and membership price guide */
.product-detail-page{max-width:1180px;margin:24px auto 48px;padding:18px 20px;min-height:55vh}
.product-detail-layout{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:28px;align-items:start;margin-top:20px}
.product-detail-media,.product-detail-info,.membership-prices-panel{background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:22px;box-shadow:0 8px 24px rgba(15,23,42,.06)}
.dark .product-detail-media,.dark .product-detail-info,.dark .membership-prices-panel{background:#1f2937;border-color:#374151;color:#f3f4f6}
.product-detail-image{width:100%;max-height:440px;object-fit:contain;border-radius:12px}
.product-detail-title{font-size:25px;font-weight:900;color:#166534;margin:0 0 12px}
.dark .product-detail-title{color:#6ee7b7}
.product-detail-base-price{font-size:25px;font-weight:900;color:#b7791f;margin:12px 0}
.product-detail-points{font-size:13px;color:#64748b;margin:8px 0 18px}
.product-detail-buy{width:100%;margin-top:12px}
.membership-prices-panel{margin-top:22px}
.membership-prices-title{font-size:20px;font-weight:900;margin:0 0 8px;color:#166534}
.dark .membership-prices-title{color:#6ee7b7}
.membership-prices-note{font-size:13px;color:#64748b;line-height:1.8;margin-bottom:14px}
.membership-prices-table{width:100%;border-collapse:collapse;min-width:420px}
.membership-prices-table th,.membership-prices-table td{padding:12px 10px;border-bottom:1px solid #e5e7eb;text-align:center}
.dark .membership-prices-table th,.dark .membership-prices-table td{border-color:#374151}
.membership-prices-table th{background:#f8fafc;font-weight:800}
.dark .membership-prices-table th{background:#111827}
.membership-price-action{border:0;background:transparent;color:#a66a12;font-weight:900;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.membership-prices-table .discount-percent{font-weight:800;color:#15803d}
.dark .membership-prices-table .discount-percent{color:#86efac}
.product-card-actions{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.btn-view-discounts{width:100%;border:1px solid #b7791f;background:#fff8e7;color:#805515;border-radius:9px;padding:9px 10px;font-size:13px;font-weight:800;cursor:pointer;transition:.2s}
.btn-view-discounts:hover{background:#f5dfae}
.dark .btn-view-discounts{background:#3b3020;border-color:#a87927;color:#f5d58c}
.discount-modal{position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,.72);align-items:center;justify-content:center;padding:18px}
.discount-modal-card{position:relative;width:min(100%,440px);background:#fff;border-radius:20px;padding:30px 24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.discount-modal-close{position:absolute;top:10px;inset-inline-end:14px;border:0;background:transparent;font-size:30px;color:#64748b;cursor:pointer}
.discount-modal-icon{font-size:38px;margin-bottom:10px}
.discount-modal-card h3{font-size:20px;font-weight:900;margin:0 0 12px}
.discount-modal-card p{line-height:1.9;color:#64748b;margin:0 0 20px}
.dark .discount-modal-card p{color:#cbd5e1}
.discount-register-link{display:block;background:#a66a12;color:#fff!important;text-decoration:none;padding:13px 18px;border-radius:11px;font-weight:900}
.discount-modal-secondary{margin-top:12px;border:1px solid #cbd5e1;background:transparent;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer}
@media(max-width:760px){.product-detail-page{padding:12px;margin:12px auto 30px}.product-detail-layout{grid-template-columns:1fr;gap:14px}.product-detail-media,.product-detail-info,.membership-prices-panel{padding:16px}.product-detail-title{font-size:21px}.membership-prices-table th,.membership-prices-table td{padding:10px 6px;font-size:12px}.membership-prices-table{min-width:360px}}



/* Center membership discount guide below product content */
#productDetailContent {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  width: 100% !important;
  min-width: 0 !important;
}
#productDetailContent .product-detail-layout {
  order: 1 !important;
  width: 100% !important;
}
#productDetailContent .membership-prices-panel {
  order: 2 !important;
  display: block !important;
  float: none !important;
  clear: both !important;
  width: min(100%, 900px) !important;
  max-width: 900px !important;
  margin: 24px auto 0 !important;
  align-self: center !important;
  position: relative !important;
  inset: auto !important;
  transform: none !important;
}
@media (max-width: 760px) {
  #productDetailContent .membership-prices-panel {
    width: 100% !important;
    max-width: 100% !important;
    margin: 16px auto 0 !important;
  }
}

/* Responsive repair: product detail page */
#productDetailPage,
#productDetailPage * { box-sizing: border-box; }
#productDetailPage { width: 100%; min-width: 0; overflow-x: hidden; }
#productDetailContent { width: 100%; min-width: 0; }
#productDetailContent .product-detail-layout {
  display: grid !important;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr) !important;
  align-items: start !important;
  gap: 24px !important;
  width: 100%;
  min-width: 0;
}
#productDetailContent .product-detail-media,
#productDetailContent .product-detail-info,
#productDetailContent .membership-prices-panel {
  position: relative !important;
  float: none !important;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  font-family: inherit;
  line-height: 1.75;
}
#productDetailContent .product-detail-media {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
}
#productDetailContent .product-detail-image {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  max-height: 420px;
  object-fit: contain;
  margin: 0 auto;
}
#productDetailContent .product-detail-info { color: #1f2937; overflow-wrap: anywhere; }
.dark #productDetailContent .product-detail-info { color: #f3f4f6; }
#productDetailContent .product-detail-title,
#productDetailContent .product-detail-base-price,
#productDetailContent .product-detail-points,
#productDetailContent .membership-prices-title,
#productDetailContent .membership-prices-note {
  display: block;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: normal;
  line-height: 1.75;
}
#productDetailContent .product-detail-title { font-size: clamp(20px, 2.2vw, 27px); }
#productDetailContent .product-detail-base-price { font-size: clamp(19px, 2vw, 25px); }
#productDetailContent .product-detail-buy { display: block; max-width: 100%; white-space: normal; line-height: 1.6; }
#productDetailContent .membership-prices-panel { clear: both; }
#productDetailContent .membership-prices-table { width: 100%; border-collapse: collapse; }
#productDetailContent .membership-prices-table th,
#productDetailContent .membership-prices-table td { white-space: normal; overflow-wrap: anywhere; line-height: 1.6; }
#productDetailContent .membership-price-action { display: inline-block; max-width: 100%; white-space: normal; line-height: 1.6; }
@media (max-width: 760px) {
  #productDetailPage { padding: 12px !important; margin: 10px auto 28px !important; }
  #productDetailContent .product-detail-layout {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 14px !important;
    margin-top: 14px !important;
  }
  #productDetailContent .product-detail-media,
  #productDetailContent .product-detail-info {
    display: block !important;
    position: relative !important;
    inset: auto !important;
    flex: 0 0 auto !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 15px !important;
    transform: none !important;
  }
  #productDetailContent .product-detail-media {
    display: flex !important;
    min-height: 190px;
    max-height: 330px;
  }
  #productDetailContent .product-detail-image {
    width: 100% !important;
    height: auto !important;
    max-height: 290px !important;
    object-fit: contain !important;
  }
  #productDetailContent .product-detail-info {
    overflow: visible !important;
    color: #1f2937 !important;
    font-size: 15px !important;
    line-height: 1.9 !important;
  }
  .dark #productDetailContent .product-detail-info { color: #f3f4f6 !important; }
  #productDetailContent .product-detail-title { font-size: 21px !important; margin: 0 0 10px !important; }
  #productDetailContent .product-detail-base-price { font-size: 19px !important; margin: 10px 0 !important; }
  #productDetailContent .product-detail-points { font-size: 14px !important; margin: 8px 0 14px !important; }
  #productDetailContent .product-detail-buy { width: 100% !important; min-height: 46px; }
  #productDetailContent .membership-prices-panel { margin-top: 16px !important; padding: 14px !important; }
  #productDetailContent .membership-prices-title { font-size: 18px !important; }
  #productDetailContent .membership-prices-note { font-size: 13px !important; }
  #productDetailContent .membership-prices-panel > div { max-width: 100%; overflow-x: auto !important; -webkit-overflow-scrolling: touch; }
  #productDetailContent .membership-prices-table { min-width: 340px !important; table-layout: auto; }
  #productDetailContent .membership-prices-table th,
  #productDetailContent .membership-prices-table td { padding: 9px 5px !important; font-size: 12px !important; }
  #productDetailContent .membership-price-action { font-size: 12px !important; }
}


/* Final layout override: keep the discount guide centered beneath product details */
#productDetailContent {
  display: block !important;
  width: 100% !important;
  min-width: 0 !important;
}
#productDetailContent > .product-detail-layout {
  display: grid !important;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr) !important;
  width: 100% !important;
  margin: 20px 0 0 !important;
}
#productDetailContent > .membership-prices-panel {
  display: block !important;
  float: none !important;
  clear: both !important;
  position: static !important;
  inset: auto !important;
  transform: none !important;
  width: min(100%, 900px) !important;
  max-width: 900px !important;
  margin: 24px auto 0 !important;
  justify-self: center !important;
  align-self: auto !important;
}
@media (max-width: 760px) {
  #productDetailContent > .product-detail-layout {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    gap: 14px !important;
  }
  #productDetailContent > .membership-prices-panel {
    width: 100% !important;
    max-width: 100% !important;
    margin: 16px auto 0 !important;
  }
}

/* Product detail alignment and interactive discount table */
#productDetailContent .product-detail-info {
  text-align: center !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
}
#productDetailContent .product-detail-title,
#productDetailContent .product-detail-base-price,
#productDetailContent .product-detail-points {
  width: 100% !important;
  text-align: center !important;
  margin-left: auto !important;
  margin-right: auto !important;
}
#productDetailContent .product-detail-title {
  font-size: clamp(24px, 3vw, 34px) !important;
  font-weight: 900 !important;
}
#productDetailContent .product-detail-base-price {
  font-size: clamp(21px, 2.5vw, 29px) !important;
  font-weight: 900 !important;
}
#productDetailContent .product-detail-buy {
  max-width: 520px !important;
  margin-left: auto !important;
  margin-right: auto !important;
}
#productDetailContent .membership-discount-row {
  cursor: pointer;
  transition: background-color .18s ease, box-shadow .18s ease;
}
#productDetailContent .membership-discount-row:hover {
  background: rgba(183, 121, 31, .12) !important;
  box-shadow: inset 0 0 0 1px rgba(183, 121, 31, .28);
}
#productDetailContent .membership-discount-trigger,
#productDetailContent .membership-price-action {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 7px 14px !important;
  border: 1px solid #b7791f !important;
  border-radius: 9px !important;
  background: #fff8e7 !important;
  color: #805515 !important;
  font: inherit;
  font-weight: 900 !important;
  cursor: pointer;
  text-decoration: none !important;
  transition: background-color .18s ease, transform .18s ease, box-shadow .18s ease;
}
#productDetailContent .membership-discount-trigger:hover,
#productDetailContent .membership-price-action:hover {
  background: #f4dfb4 !important;
  box-shadow: 0 3px 10px rgba(128, 85, 21, .16);
  transform: translateY(-1px);
}
#productDetailContent .membership-discount-trigger:focus-visible,
#productDetailContent .membership-price-action:focus-visible {
  outline: 3px solid rgba(183, 121, 31, .35);
  outline-offset: 2px;
}
.dark #productDetailContent .membership-discount-trigger,
.dark #productDetailContent .membership-price-action {
  background: #3b2f1d !important;
  color: #fcd98b !important;
  border-color: #a8792b !important;
}

/* Final product-detail-only refinement: centered, spacious title and base price */
#productDetailPage #productDetailContent .product-detail-info {
  width: 100% !important;
  min-width: 0 !important;
  padding: clamp(18px, 2.8vw, 34px) !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent .product-detail-title,
#productDetailPage #productDetailContent .product-detail-base-price {
  display: block !important;
  width: 100% !important;
  max-width: 100% !important;
  padding-inline: clamp(8px, 2vw, 22px) !important;
  margin-inline: auto !important;
  text-align: center !important;
  white-space: normal !important;
  overflow-wrap: anywhere !important;
}
#productDetailPage #productDetailContent .product-detail-title {
  margin-top: 0 !important;
  margin-bottom: 14px !important;
}
#productDetailPage #productDetailContent .product-detail-base-price {
  margin-top: 10px !important;
  margin-bottom: 14px !important;
}
#productDetailPage #productDetailContent .membership-discount-row:focus-visible {
  outline: 3px solid rgba(183, 121, 31, .45);
  outline-offset: -3px;
}
@media (max-width: 760px) {
  #productDetailPage #productDetailContent .product-detail-info {
    padding: 18px 16px !important;
  }
  #productDetailPage #productDetailContent .product-detail-title,
  #productDetailPage #productDetailContent .product-detail-base-price {
    padding-inline: 6px !important;
  }
}

/* Product detail centered composition — scoped only to the product detail page */
#productDetailPage #productDetailContent > .product-detail-layout {
  display: grid !important;
  grid-template-columns: minmax(0, 760px) !important;
  justify-content: center !important;
  justify-items: center !important;
  align-items: start !important;
  gap: 18px !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 20px auto 0 !important;
}
#productDetailPage #productDetailContent > .product-detail-layout > .product-detail-media,
#productDetailPage #productDetailContent > .product-detail-layout > .product-detail-info {
  width: 100% !important;
  max-width: 760px !important;
  min-width: 0 !important;
  margin: 0 auto !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent > .product-detail-layout > .product-detail-media {
  min-height: 0 !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
}
#productDetailPage #productDetailContent .product-detail-image {
  width: 100% !important;
  max-width: 440px !important;
  max-height: 400px !important;
  margin: 0 auto !important;
  object-fit: contain !important;
}
#productDetailPage #productDetailContent .product-detail-title,
#productDetailPage #productDetailContent .product-detail-base-price,
#productDetailPage #productDetailContent .product-detail-points {
  width: 100% !important;
  text-align: center !important;
  margin-left: auto !important;
  margin-right: auto !important;
}
#productDetailPage #productDetailContent .product-detail-buy {
  display: block !important;
  width: min(100%, 520px) !important;
  margin: 18px auto 0 !important;
}
#productDetailPage #productDetailContent > .membership-prices-panel {
  width: min(100%, 760px) !important;
  max-width: 760px !important;
  margin: 22px auto 0 !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent .membership-prices-table {
  width: 100% !important;
  min-width: 0 !important;
  table-layout: fixed !important;
}
#productDetailPage #productDetailContent .membership-discount-trigger,
#productDetailPage #productDetailContent .membership-price-action {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 76px !important;
  min-height: 40px !important;
  padding: 8px 14px !important;
  border: 1px solid rgba(183, 121, 31, .58) !important;
  border-radius: 10px !important;
  background: transparent !important;
  color: #93620f !important;
  box-shadow: none !important;
  text-decoration: none !important;
  cursor: pointer !important;
  transition: background-color .2s ease, border-color .2s ease, transform .2s ease !important;
}
#productDetailPage #productDetailContent .membership-discount-trigger:hover,
#productDetailPage #productDetailContent .membership-price-action:hover,
#productDetailPage #productDetailContent .membership-discount-trigger:focus-visible,
#productDetailPage #productDetailContent .membership-price-action:focus-visible {
  background: rgba(183, 121, 31, .10) !important;
  border-color: rgba(183, 121, 31, .95) !important;
  transform: translateY(-1px);
  outline: none;
}
.dark #productDetailPage #productDetailContent .membership-discount-trigger,
.dark #productDetailPage #productDetailContent .membership-price-action {
  background: transparent !important;
  color: #f5d58c !important;
  border-color: rgba(245, 213, 140, .55) !important;
}
.dark #productDetailPage #productDetailContent .membership-discount-trigger:hover,
.dark #productDetailPage #productDetailContent .membership-price-action:hover {
  background: rgba(245, 213, 140, .10) !important;
}
@media (max-width: 760px) {
  #productDetailPage #productDetailContent > .product-detail-layout {
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 14px !important;
    margin-top: 12px !important;
  }
  #productDetailPage #productDetailContent > .product-detail-layout > .product-detail-media,
  #productDetailPage #productDetailContent > .product-detail-layout > .product-detail-info {
    width: 100% !important;
    max-width: 100% !important;
    padding: 16px !important;
  }
  #productDetailPage #productDetailContent .product-detail-image {
    max-width: 100% !important;
    max-height: 320px !important;
  }
  #productDetailPage #productDetailContent .membership-prices-table {
    table-layout: auto !important;
  }
}


/* Final precision pass: centered product details and accessible discount rows */
#productDetailPage #productDetailContent {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  max-width: 100% !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent > .product-detail-layout {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  max-width: 760px !important;
  margin: 20px auto 0 !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent > .product-detail-layout > .product-detail-media,
#productDetailPage #productDetailContent > .product-detail-layout > .product-detail-info {
  width: 100% !important;
  max-width: 760px !important;
  margin-inline: auto !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent > .membership-prices-panel {
  width: 100% !important;
  max-width: 760px !important;
  margin: 22px auto 0 !important;
  text-align: center !important;
}
#productDetailPage #productDetailContent .membership-discount-row {
  cursor: pointer !important;
  transition: background-color .18s ease, box-shadow .18s ease !important;
}
#productDetailPage #productDetailContent .membership-discount-row:hover,
#productDetailPage #productDetailContent .membership-discount-row:focus-visible {
  background: rgba(183, 121, 31, .10) !important;
  box-shadow: inset 0 0 0 1px rgba(183, 121, 31, .28) !important;
  outline: none !important;
}
#productDetailPage #productDetailContent .membership-discount-row:focus-visible {
  outline: 2px solid rgba(183, 121, 31, .55) !important;
  outline-offset: -2px !important;
}
@media (max-width: 760px) {
  #productDetailPage #productDetailContent > .product-detail-layout,
  #productDetailPage #productDetailContent > .membership-prices-panel {
    width: 100% !important;
    max-width: 100% !important;
  }
}
</style>
            


</head>
            <body>
                <header>
                    <div>
                        <div class="brand">متجر د. محمد النبهاني</div>
                        <div class="muted">BizmindMakers | منتجات فوريفر ليفينج</div>
                    </div>
                    <div><strong>فاتورة رسمية</strong><br><span class="muted">Official Invoice</span></div>
                </header>
                <div class="invoice-title">رقم الطلب: ${bmEscapeHtml(order.id)}</div>
                <div class="meta">
                    <div><strong>التاريخ:</strong><br>${bmEscapeHtml(order.createdAtLocal || '')}</div>
                    <div><strong>حالة الطلب:</strong><br>${bmEscapeHtml(order.status || 'قيد المعالجة')}</div>
                    <div><strong>اسم العميل:</strong><br>${bmEscapeHtml(order.customerName || '—')}</div>
                    <div><strong>رقم الجوال:</strong><br>${bmEscapeHtml(order.customerPhone || '—')}</div>
                    <div><strong>المدينة والعنوان:</strong><br>${bmEscapeHtml([order.deliveryCity, order.deliveryAddress].filter(Boolean).join(' - ') || '—')}</div>
                </div>
                <table class="invoice-items">
                    <thead><tr><th>#</th><th>المنتج</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead>
                    <tbody>${itemRows}</tbody>
                </table>
                <div class="totals">
                    <p><span>طريقة التسعير:</span> <strong>${order.pricingOption === 'visitor_5' ? 'خصم الزائر 5%' : 'سعر الكتالوج الرسمي'}</strong></p>
                    <p><span>قيمة المنتجات بسعر الكتالوج:</span> <strong>${bmCurrency(order.catalogProductsTotal || order.subtotal)}</strong></p>
                    ${order.discountAmount > 0 ? `<p><span>خصم الزائر (5%):</span> <strong>−${bmCurrency(order.discountAmount)}</strong></p>` : ''}
                    <p><span>قيمة المنتجات قبل الضريبة:</span> <strong>${bmCurrency(order.netSubtotal ?? (order.subtotal - (order.vatAmount || 0)))}</strong></p>
                    <p><span>ضريبة المنتجات (15% مشمولة):</span> <strong>${bmCurrency(order.vatAmount)}</strong></p>
                    <p><span>قيمة المنتجات بعد الضريبة:</span> <strong>${bmCurrency(order.subtotal)}</strong></p>
                    <p><span>رسوم الشحن (غير خاضعة للضريبة):</span> <strong>${bmCurrency(order.shippingFee)}</strong></p>
                    <p class="grand"><span>الإجمالي النهائي:</span> <strong>${bmCurrency(order.total)}</strong></p>
                </div>
                <div style="text-align:center;" class="no-print">
                    <button class="print-btn" onclick="window.print()">📥 حفظ كملف PDF / طباعة الفاتورة</button>
                </div>
                <script>
                    window.addEventListener('DOMContentLoaded', () => {
                        setTimeout(() => { window.print(); }, 500);
                    });
                <\/script>
            </body>
            </html>`;

            printWindow.document.open();
            printWindow.document.write(invoiceHtml);
            printWindow.document.close();
        }


        // Password recovery UI: Supabase emits PASSWORD_RECOVERY after the email link is verified.
        let bmRecoveryModalReady = false;
        function bmShowPasswordRecovery() {
            if (!bmRecoveryModalReady) {
                const modal = document.createElement("div");
                modal.id = "bmPasswordRecoveryModal";
                modal.style.cssText = "position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.68);direction:rtl";
                modal.innerHTML = `
                    <section style="width:min(100%,440px);background:#fff;color:#1f2937;border-radius:18px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:Tajawal,sans-serif">
                        <h2 style="font-size:23px;font-weight:900;color:#163d2b;margin:0 0 8px">تعيين كلمة مرور جديدة</h2>
                        <p style="font-size:14px;color:#64748b;margin:0 0 18px">أدخل كلمة المرور الجديدة لحساب إدارة المتجر.</p>
                        <form id="bmPasswordRecoveryForm">
                            <label for="bmNewPassword" style="display:block;font-weight:700;margin:0 0 6px">كلمة المرور الجديدة</label>
                            <input id="bmNewPassword" type="password" minlength="8" autocomplete="new-password" required style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:14px">
                            <label for="bmConfirmPassword" style="display:block;font-weight:700;margin:0 0 6px">تأكيد كلمة المرور</label>
                            <input id="bmConfirmPassword" type="password" minlength="8" autocomplete="new-password" required style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:14px">
                            <p id="bmRecoveryMessage" role="status" style="font-size:13px;margin:0 0 12px;color:#b45309"></p>
                            <button id="bmRecoverySubmit" type="submit" style="width:100%;padding:12px;border:0;border-radius:10px;background:#163d2b;color:#fff;font-weight:800;cursor:pointer">حفظ كلمة المرور الجديدة</button>
                        </form>
                    </section>`;
                document.body.appendChild(modal);
                document.getElementById("bmPasswordRecoveryForm").addEventListener("submit", async function (event) {
                    event.preventDefault();
                    const password = document.getElementById("bmNewPassword").value;
                    const confirmation = document.getElementById("bmConfirmPassword").value;
                    const message = document.getElementById("bmRecoveryMessage");
                    const button = document.getElementById("bmRecoverySubmit");
                    if (password.length < 8) { message.textContent = "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."; return; }
                    if (password !== confirmation) { message.textContent = "كلمتا المرور غير متطابقتين."; return; }
                    button.disabled = true;
                    button.textContent = "جارٍ الحفظ...";
                    message.textContent = "";
                    try {
                        const { data, error } = await bmSupabase.auth.updateUser({ password });
                        if (error) throw error;
                        if (!data?.user) throw new Error("لم يؤكد Supabase تحديث كلمة المرور.");
                        message.style.color = "#15803d";
                        message.textContent = "تم تحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بها.";
                        document.getElementById("bmNewPassword").value = "";
                        document.getElementById("bmConfirmPassword").value = "";
                        if (window.history?.replaceState) {
                            const cleanUrl = new URL(window.location.href);
                            cleanUrl.searchParams.delete('recovery');
                            cleanUrl.hash = '';
                            window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search);
                        }
                        setTimeout(() => { modal.style.display = "none"; }, 1800);
                    } catch (error) {
                        message.style.color = "#b45309";
                        message.textContent = error.message || "تعذر تحديث كلمة المرور. اطلب رابط استعادة جديداً وحاول مرة أخرى.";
                    } finally {
                        button.disabled = false;
                        button.textContent = "حفظ كلمة المرور الجديدة";
                    }
                });
                bmRecoveryModalReady = true;
            }
            document.getElementById("bmPasswordRecoveryModal").style.display = "flex";
            setTimeout(() => document.getElementById("bmNewPassword")?.focus(), 50);
        }

        bmSupabase.auth.onAuthStateChange((event) => {
            if (event === "PASSWORD_RECOVERY") {
                setTimeout(bmShowPasswordRecovery, 0);
            }
        });
        // Recovery links may reload the page before the auth event listener is attached.
        setTimeout(async () => {
            const recoveryHash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
            const recoveryQuery = new URLSearchParams(window.location.search);
            if (recoveryHash.get('type') === 'recovery' || recoveryQuery.get('recovery') === '1') {
                const { data: { session }, error } = await bmSupabase.auth.getSession();
                if (session && !error) bmShowPasswordRecovery();
                else {
                    const message = document.createElement('div');
                    message.style.cssText = 'position:fixed;inset:auto 12px 12px;z-index:100001;background:#fff7ed;color:#9a3412;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.2);direction:rtl;font-family:Tajawal,sans-serif';
                    message.textContent = 'رابط الاستعادة غير صالح أو انتهت صلاحيته. ارجع إلى لوحة التحكم واطلب رابط استعادة جديداً.';
                    document.body.appendChild(message);
                }
            }
        }, 700);

        function bmInitializeStore() {
            const grid = document.getElementById("products-container");
            try {
                if (typeof renderProducts === "function") renderProducts(Array.isArray(window.products) ? window.products : products);
            } catch (error) {
                console.error("تعذر رسم النسخة المحلية من المنتجات:", error);
                if (grid) grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#b45309;padding:18px">تعذر عرض المنتجات. يرجى إعادة تحميل الصفحة، وإذا استمرت المشكلة راجع وحدة التحكم.</p>';
            }

            bmLoadCloudProducts().then(() => {
                console.info("تم تحميل كتالوج المنتجات:", window.products.length);
            }).catch(error => {
                console.error("تعذر جلب كتالوج Supabase:", error);
                try {
                    if (typeof renderProducts === "function") renderProducts(Array.isArray(products) ? products : []);
                } catch (renderError) {
                    console.error("تعذر رسم النسخة الاحتياطية من المنتجات:", renderError);
                }
                if (grid) grid.insertAdjacentHTML("afterbegin", '<p style="grid-column:1/-1;text-align:center;color:#b45309;padding:8px">تعذر تحديث المنتجات من قاعدة البيانات حالياً؛ يتم عرض آخر نسخة متاحة.</p>');
            });

            try { bmStartProductsRealtime(); } catch (error) { console.error("تعذر تشغيل مزامنة المنتجات:", error); }
        }

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", bmInitializeStore, { once: true });
        } else {
            bmInitializeStore();
        }

        // Admin sign-in modal with Supabase password recovery.
        let bmAdminLoginModalReady = false;
        // Keep the active Promise resolver current when the login modal is reopened.
        let bmAdminLoginResolve = null;
        function bmShowAdminLogin() {
            return new Promise((resolve) => {
                bmAdminLoginResolve = resolve;
                if (!bmAdminLoginModalReady) {
                    const modal = document.createElement("div");
                    modal.id = "bmAdminLoginModal";
                    modal.style.cssText = "position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.68);direction:rtl";
                    modal.innerHTML = `
                        <section style="width:min(100%,440px);background:#fff;color:#1f2937;border-radius:18px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:Tajawal,sans-serif">
                            <h2 style="font-size:23px;font-weight:900;color:#163d2b;margin:0 0 8px">دخول إدارة المتجر</h2>
                            <p style="font-size:14px;color:#64748b;margin:0 0 18px">أدخل كلمة مرور حساب المدير.</p>
                            <form id="bmAdminLoginForm">
                                <label for="bmAdminLoginPassword" style="display:block;font-weight:700;margin:0 0 6px">كلمة المرور</label>
                                <input id="bmAdminLoginPassword" type="password" autocomplete="current-password" required style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:12px">
                                <p id="bmAdminLoginMessage" role="status" style="font-size:13px;margin:0 0 12px;color:#b45309"></p>
                                <button id="bmAdminLoginSubmit" type="submit" style="width:100%;padding:12px;border:0;border-radius:10px;background:#163d2b;color:#fff;font-weight:800;cursor:pointer">تسجيل الدخول</button>
                                <button id="bmForgotPassword" type="button" style="display:block;width:100%;margin-top:14px;padding:8px;border:0;background:transparent;color:#176b45;font-weight:800;text-decoration:underline;cursor:pointer">نسيت كلمة المرور؟</button>
                                <button id="bmAdminLoginCancel" type="button" style="display:block;width:100%;margin-top:6px;padding:8px;border:0;background:transparent;color:#64748b;cursor:pointer">إلغاء</button>
                            </form>
                        </section>`;
                    document.body.appendChild(modal);
                    const form = document.getElementById("bmAdminLoginForm");
                    const message = document.getElementById("bmAdminLoginMessage");
                    const submit = document.getElementById("bmAdminLoginSubmit");
                    const close = (value) => {
                        modal.style.display = "none";
                        const settle = bmAdminLoginResolve;
                        bmAdminLoginResolve = null;
                        if (typeof settle === "function") settle(value);
                    };
                    form.addEventListener("submit", async (event) => {
                        event.preventDefault();
                        submit.disabled = true;
                        submit.textContent = "جارٍ التحقق...";
                        message.textContent = "";
                        try {
                            const password = document.getElementById("bmAdminLoginPassword").value;
                            const { data, error } = await bmSupabase.auth.signInWithPassword({ email: "drmuhammed.najeeb2020@gmail.com", password });
                            if (error) throw error;
                            if (!data?.session) throw new Error("لم يتم إنشاء جلسة دخول.");
                            document.getElementById("bmAdminLoginPassword").value = "";
                            close({session:data.session});
                        } catch (error) {
                            message.textContent = /invalid login credentials/i.test(error.message || "")
                                ? "بيانات الدخول غير صحيحة. تحقق من كلمة المرور أو استخدم استعادة كلمة المرور."
                                : (error.message || "تعذر تسجيل الدخول حالياً.");
                        } finally {
                            submit.disabled = false;
                            submit.textContent = "تسجيل الدخول";
                        }
                    });
                    document.getElementById("bmForgotPassword").addEventListener("click", async () => {
                        const button = document.getElementById("bmForgotPassword");
                        button.disabled = true;
                        message.style.color = "#b45309";
                        message.textContent = "جارٍ طلب رابط الاستعادة...";
                        try {
                            const redirectTo = window.location.origin + window.location.pathname + "?recovery=1";
                            const { error } = await bmSupabase.auth.resetPasswordForEmail("drmuhammed.najeeb2020@gmail.com", { redirectTo });
                            if (error) throw error;
                            message.style.color = "#15803d";
                            message.textContent = "إذا كان البريد مسجلاً، فسيصلك رابط استعادة. افحص الوارد والرسائل غير المرغوب فيها.";
                        } catch (error) {
                            message.style.color = "#b45309";
                            message.textContent = error.message || "تعذر إرسال رابط الاستعادة. تحقق من إعدادات Auth وروابط العودة المسموح بها.";
                        } finally {
                            button.disabled = false;
                        }
                    });
                    document.getElementById("bmAdminLoginCancel").addEventListener("click", () => close(null));
                    bmAdminLoginModalReady = true;
                }
                document.getElementById("bmAdminLoginMessage").textContent = "";
                document.getElementById("bmAdminLoginPassword").value = "";
                document.getElementById("bmAdminLoginModal").style.display = "flex";
                setTimeout(() => document.getElementById("bmAdminLoginPassword")?.focus(), 50);
            });
        }

        window.showAdminDashboard = async function () {
            try {
                let { data: { session } } = await bmSupabase.auth.getSession();
                if (!session) {
                    const loginResult = await bmShowAdminLogin();
                    if (!loginResult?.session) return;
                    session = loginResult.session;
                }
                const { data: { user }, error: userError } = await bmSupabase.auth.getUser();
                if (userError || !user || user.app_metadata?.store_admin !== true) {
                    await bmSupabase.auth.signOut();
                    throw new Error("هذا الحساب ليس مخولاً لإدارة المنتجات. يجب منح حسابك صلاحية store_admin في Supabase.");
                }
                await bmLoadCloudProducts();
                const shop = document.getElementById('mainShopContent');
                if (shop) shop.style.display = 'none';
                const subNav = document.getElementById('subNavBar');
                if (subNav) subNav.style.display = 'none';
                document.getElementById('cartPageContainer')?.classList.remove('active');
                document.getElementById('favoritesPageContainer')?.classList.remove('active');
                document.getElementById('adminDashboardContainer')?.classList.remove('hidden');
                if (typeof renderAdminProductsTable === 'function') renderAdminProductsTable();
                if (typeof renderCharts === 'function') renderCharts();
                bmEnsureOrdersPanel();
                bmRenderOrders();
                window.scrollTo({top:0,behavior:'smooth'});
            } catch (error) {
                console.error(error);
                alert(error.message || "تعذر فتح لوحة التحكم.");
            }
        };
    })();
