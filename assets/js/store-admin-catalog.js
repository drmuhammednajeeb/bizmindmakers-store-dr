    // إدارة محتوى المنتجات (CMS) في لوحة التحكم
    function renderAdminProductsTable() {
        const tbody = document.getElementById('adminProductsTableBody');
        const total = document.getElementById('adminTotalProducts');
        if (!tbody) return;
        if (total) total.textContent = products.length + " منتج";
        const html = products.map(p => {
            const id = Number(p.id);
            if (!Number.isSafeInteger(id) || id < 1) return '';
            const name = bmEscapeStoreHtml(p.arName || p.name || '');
            const imageUrl = bmEscapeStoreHtml(bmSafeStoreImageUrl(p.img || p.image || ''));
            const priceValue = Number(p.price);
            const price = Number.isFinite(priceValue) && priceValue >= 0 ? priceValue : 0;
            const pointsValue = Number(p.points);
            const points = Number.isFinite(pointsValue) && pointsValue >= 0 ? pointsValue : 0;
            const category = bmEscapeStoreHtml(p.category || '');
            const image = imageUrl
                ? `<img src="${imageUrl}" class="w-10 h-10 object-contain bg-white rounded border" alt="${name}" loading="lazy">`
                : '<span class="w-10 h-10 inline-flex items-center justify-center bg-white rounded border" aria-label="لا توجد صورة">📦</span>';
            return `
                <tr class="border-b dark:border-gray-700">
                    <td class="p-3">${image}</td>
                    <td class="p-3 font-bold">${name}</td>
                    <td class="p-3 font-mono">${bmEscapeStoreHtml(p.productCode ?? "—")}</td>
                    <td class="p-3">${price.toFixed(2)} ر.س</td>
                    <td class="p-3 font-bold">${points.toFixed(3)}</td>
                    <td class="p-3">${category}</td>
                    <td class="p-3 flex gap-2">
                        <button type="button" onclick="editProduct(${id})" class="bg-blue-100 text-blue-600 px-2.5 py-1 rounded font-bold text-xs">تعديل</button>
                        <button type="button" onclick="deleteProduct(${id})" class="bg-red-100 text-red-600 px-2.5 py-1 rounded font-bold text-xs">حذف</button>
                    </td>
                </tr>
            `;
        }).join('');
        tbody.innerHTML = html;
    }

    function openProductModal(id = null) {
        document.getElementById('productModal').classList.remove('hidden');
        if (id != null && id !== '') {
            // استخدام تحويل النصوص لضمان مطابقة ID بدقة بغض النظر عن نوعه
            const p = products.find(x => String(x.id) === String(id));
            if (p) {
                document.getElementById('modalTitle').textContent = "تعديل المنتج";
                document.getElementById('editProductId').value = p.id;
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
            document.getElementById('modalArName').value = "";
            document.getElementById('modalEnName').value = "";
            document.getElementById('modalPrice').value = "";
            document.getElementById('modalPoints').value = "0";
            document.getElementById('modalCategory').value = "care";
            document.getElementById('modalImg').value = "";
        }
    }

    function closeProductModal() {
        document.getElementById('productModal').classList.add('hidden');
    }

    function saveProductFromModal() {
        const id = document.getElementById('editProductId').value;
        const arName = document.getElementById('modalArName').value;
        const enName = document.getElementById('modalEnName').value;
        const price = parseFloat(document.getElementById('modalPrice').value);
        const points = parseFloat(document.getElementById('modalPoints').value || '0');
        const category = document.getElementById('modalCategory').value;
        const img = document.getElementById('modalImg').value;

        if (!arName || !Number.isFinite(price) || price < 0 || !Number.isFinite(points) || points < 0) {
            alert("يرجى إدخال اسم المنتج وسعر ونقاط صحيحة (لا تقل عن صفر).");
            return;
        }

        if (id !== "") {
            const p = products.find(x => String(x.id) === String(id));
            if (p) {
                p.arName = arName;
                p.name = arName;
                p.enName = enName;
                p.price = price;
                p.points = points;
                p.category = category;
                p.img = img;
                p.image = img;
                showToast("تم تعديل المنتج بنجاح!");
            }
        } else {
            const newId = products.length > 0 ? Math.max(...products.map(p => Number(p.id) || 1)) + 1 : 1;
            products.push({
                id: newId,
                arName,
                name: arName,
                enName,
                price,
                points,
                category,
                img,
                image: img,
                keywords: [arName]
            });
            showToast("تمت إضافة المنتج الجديد بنجاح!");
        }

        localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
        closeProductModal();
        renderAdminProductsTable();
        renderProducts(products);
    }

    function editProduct(id) {
        openProductModal(id);
    }

    function deleteProduct(id) {
        if (confirm("هل أنت متأكد من حذف هذا المنتج؟")) {
            products = products.filter(p => String(p.id) !== String(id));
            favorites = favorites.filter(favoriteId => String(favoriteId) !== String(id));
            localStorage.setItem('forever_favorites', JSON.stringify(favorites));
            updateFavoritesCount();
            if (document.getElementById('favoritesPageContainer')?.classList.contains('active')) renderFavoriteProducts();
            localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
            renderAdminProductsTable();
            renderProducts(products);
            showToast("تم حذف المنتج بنجاح!");
        }
    }


    // Export product catalog with valid CSV quoting and spreadsheet formula protection.
    function exportData(type) {
        let blob;
        let filename;
        if (type === 'json') {
            blob = new Blob([JSON.stringify(products, null, 2)], {type: 'application/json;charset=utf-8'});
            filename = 'forever_products.json';
        } else if (type === 'csv') {
            const csvCell = value => {
                let cell = String(value == null ? '' : value);
                if (/^\s*[=+@-]/.test(cell)) cell = "'" + cell;
                return '"' + cell.replace(/"/g, '""') + '"';
            };
            const rows = [
                ['ID', 'SKU / Item#', 'Arabic Name', 'English Name', 'Price', 'Category'],
                ...products.map(p => [p.id, p.productCode, p.arName, p.enName, p.price, p.category])
            ];
            const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
            blob = new Blob([csv], {type: 'text/csv;charset=utf-8'});
            filename = 'forever_products.csv';
        } else {
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(type === 'csv' ? 'تم تصدير ملف CSV بنجاح!' : 'تم تصدير ملف JSON بنجاح!');
    }